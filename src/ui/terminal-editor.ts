import type { SandboxSession } from '../engine/session.ts'
import type { EditorSessionState } from '../engine/types.ts'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function lineColAt(text: string, pos: number): { line: number; col: number; lineStart: number; lineEnd: number } {
  const clamped = Math.max(0, Math.min(text.length, pos))
  const before = text.slice(0, clamped)
  const line = (before.match(/\n/g)?.length ?? 0) + 1
  const lastNl = before.lastIndexOf('\n')
  const lineStart = lastNl + 1
  const nextNl = text.indexOf('\n', clamped)
  const lineEnd = nextNl < 0 ? text.length : nextNl
  return { line, col: clamped - lineStart + 1, lineStart, lineEnd }
}

function offsetForLineCol(text: string, targetLine: number, targetCol: number): number {
  const lines = text.split('\n')
  const clampedLine = Math.max(1, Math.min(lines.length, targetLine))
  let offset = 0
  for (let i = 0; i < clampedLine - 1; i++) {
    offset += lines[i]!.length + 1
  }
  const lineLen = lines[clampedLine - 1]!.length
  return offset + Math.max(0, Math.min(lineLen, targetCol - 1))
}

export interface MountedTerminalEditor {
  focus(): void
  destroy(): void
}

export function mountTerminalEditor(
  container: HTMLElement,
  session: SandboxSession,
  state: EditorSessionState,
  onClosed: (summaryLine?: string) => void,
): MountedTerminalEditor {
  const abort = new AbortController()
  const opts = { signal: abort.signal }
  let savedText = state.initialContent
  let dirty = false
  let vimMode: 'normal' | 'insert' | 'command' = state.kind === 'vim' ? 'normal' : 'insert'
  let pendingNormalKey = ''
  let nanoConfirmExit = false
  const undoStack: string[] = [state.initialContent]

  container.innerHTML = `
    <div class="sb-tedit" data-editor-kind="${state.kind}">
      <div class="sb-tedit-bar">
        <span class="sb-tedit-title">
          ${state.kind === 'nano' ? 'GNU nano' : 'VIM'} · ${escapeHtml(state.displayPath)}
          <em data-role="dirty-flag">${state.isNewFile ? '[New File]' : ''}</em>
        </span>
        <div class="sb-tedit-quick">
          ${
            state.kind === 'vim'
              ? `<button type="button" class="sb-tedit-btn" data-ed-action="vim-insert">i Insert</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="vim-wq">:wq Save &amp; Quit</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="vim-qbang">:q! Quit</button>`
              : `<button type="button" class="sb-tedit-btn" data-ed-action="nano-save">^O Write Out</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="nano-exit">^X Exit</button>`
          }
        </div>
      </div>
      <textarea
        class="sb-tedit-area"
        data-role="tedit-area"
        spellcheck="false"
        aria-label="${state.kind} buffer for ${escapeHtml(state.displayPath)}"
      ></textarea>
      <div class="sb-tedit-foot">
        <span class="sb-tedit-status" data-role="tedit-status"></span>
        <input
          class="sb-tedit-ex"
          data-role="tedit-ex"
          type="text"
          spellcheck="false"
          autocomplete="off"
          hidden
          aria-label="Vim command line"
        />
        <span class="sb-tedit-pos" data-role="tedit-pos">Ln 1, Col 1</span>
      </div>
    </div>
  `

  const area = container.querySelector<HTMLTextAreaElement>('[data-role="tedit-area"]')!
  const dirtyFlag = container.querySelector<HTMLElement>('[data-role="dirty-flag"]')!
  const statusEl = container.querySelector<HTMLElement>('[data-role="tedit-status"]')!
  const exInput = container.querySelector<HTMLInputElement>('[data-role="tedit-ex"]')!
  const posEl = container.querySelector<HTMLElement>('[data-role="tedit-pos"]')!

  area.value = state.initialContent
  area.setSelectionRange(0, 0)

  function updateCursorLabel(): void {
    const { line, col } = lineColAt(area.value, area.selectionStart)
    posEl.textContent = `Ln ${line}, Col ${col}`
  }

  function setStatus(message: string, isError = false): void {
    statusEl.textContent = message
    statusEl.dataset.error = isError ? 'true' : 'false'
  }

  function syncDirtyState(): void {
    dirty = area.value !== savedText
    dirtyFlag.textContent = dirty ? '[Modified]' : state.isNewFile && savedText === '' ? '[New File]' : ''
  }

  function applyVimMode(next: 'normal' | 'insert' | 'command', customStatus?: string): void {
    vimMode = next
    pendingNormalKey = ''
    if (next === 'normal') {
      area.readOnly = true
      exInput.hidden = true
      statusEl.hidden = false
      setStatus(customStatus ?? '-- NORMAL -- (press "i" to edit, ":wq" to save & quit)')
      area.focus()
    } else if (next === 'insert') {
      area.readOnly = false
      exInput.hidden = true
      statusEl.hidden = false
      setStatus(customStatus ?? '-- INSERT -- (press Esc for Normal mode)')
      area.focus()
    } else {
      area.readOnly = true
      statusEl.hidden = true
      exInput.hidden = false
      exInput.value = ':'
      exInput.focus()
      exInput.setSelectionRange(1, 1)
    }
  }

  async function writeBuffer(): Promise<number> {
    const content = area.value.endsWith('\n') || area.value === '' ? area.value : `${area.value}\n`
    area.value = content
    await session.saveEditor(content)
    savedText = content
    syncDirtyState()
    return content === '' ? 0 : content.split('\n').length - (content.endsWith('\n') ? 1 : 0)
  }

  function closeWith(summary?: string): void {
    session.closeEditor()
    onClosed(summary)
  }

  if (state.kind === 'nano') {
    area.readOnly = false
    setStatus('^O Write Out (Ctrl+S)   ^X Exit (Esc)')
  } else {
    applyVimMode('normal')
  }
  updateCursorLabel()

  area.addEventListener(
    'input',
    () => {
      if (undoStack.at(-1) !== area.value) {
        undoStack.push(area.value)
        if (undoStack.length > 50) undoStack.shift()
      }
      nanoConfirmExit = false
      syncDirtyState()
      updateCursorLabel()
    },
    opts,
  )

  area.addEventListener('click', updateCursorLabel, opts)
  area.addEventListener('keyup', updateCursorLabel, opts)

  area.addEventListener(
    'keydown',
    e => {
    if (state.kind === 'nano') {
      if (nanoConfirmExit) {
        if (e.key.toLowerCase() === 'y') {
          e.preventDefault()
          void writeBuffer().then(lines => closeWith(`[nano: saved ${state.displayPath} (${lines} lines)]`))
          return
        }
        if (e.key.toLowerCase() === 'n') {
          e.preventDefault()
          closeWith(`[nano: closed ${state.displayPath} without saving]`)
          return
        }
        if (e.key === 'Escape' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
          e.preventDefault()
          nanoConfirmExit = false
          setStatus('^O Write Out (Ctrl+S)   ^X Exit (Esc)')
          return
        }
      }

      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'o' || e.key.toLowerCase() === 's')) {
        e.preventDefault()
        void writeBuffer().then(lines => {
          setStatus(`[ Wrote ${lines} lines to ${state.displayPath} ]   ^X Exit`)
        })
        return
      }
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x') || e.key === 'Escape') {
        e.preventDefault()
        if (!dirty) {
          closeWith()
        } else {
          nanoConfirmExit = true
          setStatus('Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)', true)
        }
      }
      return
    }

    // Vim handling
    if (vimMode === 'insert') {
      if (e.key === 'Escape' || (e.ctrlKey && e.key === '[')) {
        e.preventDefault()
        applyVimMode('normal')
      }
      return
    }

    if (vimMode !== 'normal') return
    if (e.ctrlKey || e.metaKey || e.altKey) return

    const pos = area.selectionStart
    const info = lineColAt(area.value, pos)

    if (pendingNormalKey === 'd') {
      e.preventDefault()
      pendingNormalKey = ''
      if (e.key === 'd') {
        undoStack.push(area.value)
        const hasTrailingNl = info.lineEnd < area.value.length
        const cutStart = hasTrailingNl ? info.lineStart : Math.max(0, info.lineStart - 1)
        const cutEnd = hasTrailingNl ? info.lineEnd + 1 : info.lineEnd
        area.value = area.value.slice(0, cutStart) + area.value.slice(cutEnd)
        const nextPos = Math.min(info.lineStart, area.value.length)
        area.setSelectionRange(nextPos, nextPos)
        syncDirtyState()
        updateCursorLabel()
        setStatus('1 line deleted')
      }
      return
    }

    if (pendingNormalKey === 'g') {
      e.preventDefault()
      pendingNormalKey = ''
      if (e.key === 'g') {
        area.setSelectionRange(0, 0)
        updateCursorLabel()
      }
      return
    }

    if (pendingNormalKey === 'Z') {
      e.preventDefault()
      pendingNormalKey = ''
      if (e.key === 'Z') {
        void writeBuffer().then(lines => closeWith(`[vim: "${state.displayPath}" ${lines}L written]`))
      }
      return
    }

    switch (e.key) {
      case 'i':
        e.preventDefault()
        applyVimMode('insert')
        break
      case 'a': {
        e.preventDefault()
        const next = Math.min(info.lineEnd, pos + 1)
        area.setSelectionRange(next, next)
        applyVimMode('insert')
        break
      }
      case 'I':
        e.preventDefault()
        area.setSelectionRange(info.lineStart, info.lineStart)
        applyVimMode('insert')
        break
      case 'A':
        e.preventDefault()
        area.setSelectionRange(info.lineEnd, info.lineEnd)
        applyVimMode('insert')
        break
      case 'o': {
        e.preventDefault()
        undoStack.push(area.value)
        area.value = `${area.value.slice(0, info.lineEnd)}\n${area.value.slice(info.lineEnd)}`
        const next = info.lineEnd + 1
        area.setSelectionRange(next, next)
        syncDirtyState()
        applyVimMode('insert')
        break
      }
      case 'h':
        e.preventDefault()
        area.setSelectionRange(Math.max(info.lineStart, pos - 1), Math.max(info.lineStart, pos - 1))
        updateCursorLabel()
        break
      case 'l':
        e.preventDefault()
        area.setSelectionRange(Math.min(info.lineEnd, pos + 1), Math.min(info.lineEnd, pos + 1))
        updateCursorLabel()
        break
      case 'j': {
        e.preventDefault()
        const next = offsetForLineCol(area.value, info.line + 1, info.col)
        area.setSelectionRange(next, next)
        updateCursorLabel()
        break
      }
      case 'k': {
        e.preventDefault()
        const next = offsetForLineCol(area.value, info.line - 1, info.col)
        area.setSelectionRange(next, next)
        updateCursorLabel()
        break
      }
      case '0':
        e.preventDefault()
        area.setSelectionRange(info.lineStart, info.lineStart)
        updateCursorLabel()
        break
      case '$':
        e.preventDefault()
        area.setSelectionRange(info.lineEnd, info.lineEnd)
        updateCursorLabel()
        break
      case 'G':
        e.preventDefault()
        area.setSelectionRange(area.value.length, area.value.length)
        updateCursorLabel()
        break
      case 'x':
        e.preventDefault()
        if (pos < info.lineEnd) {
          undoStack.push(area.value)
          area.value = area.value.slice(0, pos) + area.value.slice(pos + 1)
          area.setSelectionRange(pos, pos)
          syncDirtyState()
          updateCursorLabel()
        }
        break
      case 'u':
        e.preventDefault()
        if (undoStack.length > 1) {
          undoStack.pop()
          area.value = undoStack.at(-1)!
          syncDirtyState()
          updateCursorLabel()
          setStatus('Undo')
        } else {
          setStatus('Already at oldest change')
        }
        break
      case 'd':
      case 'g':
      case 'Z':
        e.preventDefault()
        pendingNormalKey = e.key
        break
      case ':':
        e.preventDefault()
        applyVimMode('command')
        break
      default:
        break
    }
  },
  opts,
  )

  async function executeVimExCommand(raw: string): Promise<void> {
    const cmd = raw.replace(/^:+/, '').trim()
    if (!cmd) {
      applyVimMode('normal')
      return
    }
    if (/^\d+$/.test(cmd)) {
      const lineNum = Number.parseInt(cmd, 10)
      const next = offsetForLineCol(area.value, lineNum, 1)
      area.setSelectionRange(next, next)
      updateCursorLabel()
      applyVimMode('normal')
      return
    }
    if (cmd === 'w' || cmd === 'write') {
      const lines = await writeBuffer()
      applyVimMode('normal', `"${state.displayPath}" ${lines}L, ${savedText.length}B written`)
      return
    }
    if (cmd === 'wq' || cmd === 'wq!' || cmd === 'x') {
      const lines = await writeBuffer()
      closeWith(`[vim: "${state.displayPath}" ${lines}L written]`)
      return
    }
    if (cmd === 'q' || cmd === 'quit') {
      if (dirty) {
        applyVimMode('normal', 'E37: No write since last change (add ! to override, e.g. :q! or :wq)')
        statusEl.dataset.error = 'true'
      } else {
        closeWith()
      }
      return
    }
    if (cmd === 'q!' || cmd === 'quit!') {
      closeWith(`[vim: closed ${state.displayPath} without saving]`)
      return
    }
    applyVimMode('normal', `E492: Not an editor command: ${cmd}`)
    statusEl.dataset.error = 'true'
  }

  exInput.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        applyVimMode('normal')
        return
      }
      if (e.key === 'Backspace' && exInput.value.length <= 1) {
        e.preventDefault()
        applyVimMode('normal')
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        void executeVimExCommand(exInput.value)
      }
    },
    opts,
  )

  container.addEventListener(
    'click',
    e => {
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-ed-action]')
      if (!btn) return
      const act = btn.dataset.edAction
      if (act === 'vim-insert') applyVimMode('insert')
      else if (act === 'vim-wq') void executeVimExCommand('wq')
      else if (act === 'vim-qbang') void executeVimExCommand('q!')
      else if (act === 'nano-save') {
        void writeBuffer().then(lines => setStatus(`[ Wrote ${lines} lines to ${state.displayPath} ]   ^X Exit`))
      } else if (act === 'nano-exit') {
        if (!dirty) closeWith()
        else {
          nanoConfirmExit = true
          setStatus('Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)', true)
          area.focus()
        }
      }
    },
    opts,
  )

  return {
    focus() {
      if (vimMode === 'command') exInput.focus()
      else area.focus()
    },
    destroy() {
      abort.abort()
      container.innerHTML = ''
    },
  }
}
