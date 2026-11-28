import { SandboxSession, type SandboxSessionOptions } from '../engine/session.ts'
import type { MissionEvaluation, Panel } from '../engine/types.ts'
import { firstGpuSweepMission } from '../missions/first-gpu-sweep.ts'

export interface MountSandboxOptions extends SandboxSessionOptions {
  readonly title?: string
}

export interface SandboxWorkbenchHandle {
  readonly session: SandboxSession
  runCommand(command: string): Promise<void>
  dispose(): void
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatInlineCode(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>')
}

function commonPrefix(items: readonly string[]): string {
  if (!items.length) return ''
  let prefix = items[0]!
  for (const item of items.slice(1)) {
    let i = 0
    while (i < prefix.length && i < item.length && prefix[i] === item[i]) i++
    prefix = prefix.slice(0, i)
  }
  return prefix
}

export async function mountSandbox(
  root: HTMLElement,
  options: MountSandboxOptions = {},
): Promise<SandboxWorkbenchHandle> {
  const mission = options.mission ?? firstGpuSweepMission
  const session = new SandboxSession({
    ...options,
    mission,
    storageKeyPrefix: options.storageKeyPrefix ?? 'hpc4-sandbox',
  })
  await session.ready()

  let previewPath: string | null = null
  let historyCursor = session.history.length
  let editorFocused = false

  root.innerHTML = `
    <div class="sb-shell">
      <header class="sb-topbar">
        <div class="sb-brand">
          <span class="sb-brand-mark" aria-hidden="true"></span>
          <span class="sb-brand-title">${escapeHtml(options.title ?? 'HPC4 Cluster Sandbox')}</span>
          <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
          <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
          <span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${mission.checkpoints.length}</span>
        </div>
        <div class="sb-actions">
          <button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited job.sh">Reset machine</button>
          <button type="button" data-action="revert-script" title="Restore job.sh back to the starter template">Revert job.sh</button>
        </div>
      </header>

      <section class="sb-brief" aria-label="Practice brief">
        <div>
          <p class="sb-eyebrow">${escapeHtml(mission.eyebrow)}</p>
          <h1 class="sb-title">${escapeHtml(mission.title)}</h1>
          <p class="sb-objective">${escapeHtml(mission.objective)}</p>
          <details class="sb-hints">
            <summary>Need a nudge? (${mission.hints.length} progressive hints)</summary>
            <ol>
              ${mission.hints.map(h => `<li>${formatInlineCode(h)}</li>`).join('')}
            </ol>
          </details>
          <div class="sb-complete-banner" data-role="complete-banner" hidden></div>
        </div>
        <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
      </section>

      <main class="sb-workbench">
        <section class="sb-pane" aria-label="Batch script editor">
          <div class="sb-pane-head">
            <span class="sb-pane-title">${escapeHtml(mission.editableFile.label)}</span>
            <button type="button" class="sb-btn-primary" data-action="submit-sbatch" title="Save and run sbatch job.sh on login01 (Ctrl/Cmd+Enter)">sbatch job.sh</button>
          </div>
          <textarea
            class="sb-editor"
            data-role="script-editor"
            spellcheck="false"
            aria-label="${escapeHtml(mission.editableFile.label)} editor"
          ></textarea>
          <div class="sb-editor-foot">
            <span data-role="sync-status">Synced with ${escapeHtml(mission.editableFile.path)}</span>
            <span>Ctrl/Cmd+Enter submits</span>
          </div>
        </section>

        <section class="sb-pane" aria-label="Interactive login01 shell">
          <div class="sb-pane-head">
            <span class="sb-pane-title">SSH Terminal · ${escapeHtml(session.profile.loginHost)}</span>
            <span class="sb-pane-meta">Real pipes, loops, awk/sed, Tab completion</span>
          </div>
          <div class="sb-starters">
            <span class="sb-starter-label">Try:</span>
            ${mission.starterCommands
              .map(cmd => `<button type="button" class="sb-chip" data-starter="${escapeHtml(cmd)}">${escapeHtml(cmd)}</button>`)
              .join('')}
          </div>
          <div class="sb-terminal-wrap">
            <div class="sb-transcript" data-role="transcript" aria-live="polite">
              <div class="sb-banner-note">
                Connected to <strong>${escapeHtml(session.profile.loginHost)}</strong> (${escapeHtml(session.profile.name)}).
                Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                Type <code>tldr sbatch</code> or <code>module avail</code> to explore.
              </div>
            </div>
            <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
            <form class="sb-input-row" data-role="cmd-form">
              <label class="sb-prompt-label" data-role="prompt-label" for="sb-cmd-input">${escapeHtml(session.prompt)}</label>
              <input
                id="sb-cmd-input"
                class="sb-cmd-input"
                data-role="cmd-input"
                type="text"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                placeholder="Enter a Bash, Lmod, or Slurm command…"
              />
            </form>
          </div>
        </section>

        <aside class="sb-pane" aria-label="Cluster state inspector">
          <div class="sb-pane-head">
            <span class="sb-pane-title">Cluster Inspector</span>
            <span class="sb-pane-meta">Live state</span>
          </div>
          <div class="sb-inspector" data-role="inspector"></div>
        </aside>
      </main>
    </div>
  `

  const progressBadge = root.querySelector<HTMLElement>('[data-role="progress-badge"]')!
  const checkpointsEl = root.querySelector<HTMLElement>('[data-role="checkpoints"]')!
  const completeBanner = root.querySelector<HTMLElement>('[data-role="complete-banner"]')!
  const editor = root.querySelector<HTMLTextAreaElement>('[data-role="script-editor"]')!
  const syncStatus = root.querySelector<HTMLElement>('[data-role="sync-status"]')!
  const transcript = root.querySelector<HTMLElement>('[data-role="transcript"]')!
  const completionHint = root.querySelector<HTMLElement>('[data-role="completion-hint"]')!
  const cmdForm = root.querySelector<HTMLFormElement>('[data-role="cmd-form"]')!
  const promptLabel = root.querySelector<HTMLElement>('[data-role="prompt-label"]')!
  const cmdInput = root.querySelector<HTMLInputElement>('[data-role="cmd-input"]')!
  const inspector = root.querySelector<HTMLElement>('[data-role="inspector"]')!

  editor.value = (await session.readFile(mission.editableFile.path)) ?? mission.editableFile.initialContent

  function renderCheckpoints(evaluation: MissionEvaluation | null): void {
    if (!evaluation) return
    const passed = evaluation.checkpoints.filter(c => c.passed).length
    const total = evaluation.checkpoints.length
    progressBadge.textContent = `Checkpoints: ${passed} / ${total}`
    progressBadge.dataset.tone = evaluation.completed ? 'good' : passed > 0 ? 'warn' : 'neutral'

    checkpointsEl.innerHTML = evaluation.checkpoints
      .map(
        cp => `
        <li class="sb-checkpoint" data-passed="${cp.passed}">
          <span class="sb-check-icon" aria-hidden="true">${cp.passed ? '✓' : '·'}</span>
          <div>
            <strong>${escapeHtml(cp.label)}</strong>
            <small>${formatInlineCode(cp.detail)}</small>
          </div>
        </li>
      `,
      )
      .join('')

    if (evaluation.completed) {
      completeBanner.hidden = false
      completeBanner.textContent = evaluation.summary
    } else {
      completeBanner.hidden = true
    }
  }

  async function renderPanelHtml(panel: Panel): Promise<string> {
    if (panel.kind === 'table') {
      const body = panel.rows.length
        ? `<table class="sb-table">
            <thead><tr>${panel.columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
            <tbody>
              ${panel.rows
                .map(
                  r => `<tr data-tone="${r.tone ?? 'neutral'}">${r.cells.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`,
                )
                .join('')}
            </tbody>
          </table>`
        : `<p class="sb-empty">${escapeHtml(panel.emptyText)}</p>`
      return `
        <section class="sb-panel-card" data-panel="${escapeHtml(panel.id)}">
          <h3>${escapeHtml(panel.title)}</h3>
          ${panel.subtitle ? `<p class="sb-panel-sub">${escapeHtml(panel.subtitle)}</p>` : ''}
          ${body}
        </section>
      `
    }

    if (panel.kind === 'fields') {
      return `
        <section class="sb-panel-card" data-panel="${escapeHtml(panel.id)}">
          <h3>${escapeHtml(panel.title)}</h3>
          ${panel.subtitle ? `<p class="sb-panel-sub">${escapeHtml(panel.subtitle)}</p>` : ''}
          <div class="sb-fields">
            ${panel.fields
              .map(
                f => `<div>
                  <div class="sb-field-key">${escapeHtml(f.key)}</div>
                  <div class="sb-field-val" data-tone="${f.tone ?? 'neutral'}">${escapeHtml(f.value)}</div>
                </div>`,
              )
              .join('')}
          </div>
        </section>
      `
    }

    let previewHtml = ''
    if (previewPath) {
      const content = await session.readFile(previewPath)
      if (content !== null) {
        previewHtml = `
          <div class="sb-preview">
            <div class="sb-preview-head">
              <span>${escapeHtml(previewPath)}</span>
              <button type="button" data-action="close-preview">Close</button>
            </div>
            <pre>${escapeHtml(content || '(empty file)')}</pre>
          </div>
        `
      } else {
        previewPath = null
      }
    }

    return `
      <section class="sb-panel-card" data-panel="${escapeHtml(panel.id)}">
        <h3>${escapeHtml(panel.title)}</h3>
        ${panel.subtitle ? `<p class="sb-panel-sub">${escapeHtml(panel.subtitle)}</p>` : ''}
        <ul class="sb-tree">
          ${panel.entries
            .map(entry =>
              entry.kind === 'dir'
                ? `<li class="sb-tree-dir">${escapeHtml(entry.path)}/</li>`
                : `<li><button type="button" class="sb-tree-file" data-preview-file="${escapeHtml(entry.path)}">${escapeHtml(entry.path)} (${entry.sizeBytes ?? 0} B)</button></li>`,
            )
            .join('')}
        </ul>
        ${previewHtml}
      </section>
    `
  }

  let refreshSeq = 0
  async function refreshUi(): Promise<void> {
    const seq = ++refreshSeq
    promptLabel.textContent = session.prompt

    if (!editorFocused) {
      const latestScript = await session.readFile(mission.editableFile.path)
      if (seq !== refreshSeq) return
      if (latestScript !== null && editor.value !== latestScript) {
        editor.value = latestScript
      }
    }

    const [evaluation, panels] = await Promise.all([session.evaluateMission(), session.panels()])
    if (seq !== refreshSeq) return
    renderCheckpoints(evaluation)
    const renderedPanels = await Promise.all(panels.map(renderPanelHtml))
    if (seq !== refreshSeq) return
    inspector.innerHTML = renderedPanels.join('')
  }

  const unsubscribe = session.subscribe(() => {
    void refreshUi()
  })

  function appendEntry(promptSnapshot: string, command: string, stdout: string, stderr: string, exitCode: number): void {
    const item = document.createElement('div')
    item.className = 'sb-entry'
    item.innerHTML = `
      <div class="sb-entry-cmd"><span class="sb-entry-prompt">${escapeHtml(promptSnapshot)}</span>${escapeHtml(command)}</div>
      ${stdout ? `<pre class="sb-entry-out">${escapeHtml(stdout.replace(/\n$/, ''))}</pre>` : ''}
      ${stderr ? `<pre class="sb-entry-err">${escapeHtml(stderr.replace(/\n$/, ''))}</pre>` : ''}
      ${exitCode !== 0 ? `<span class="sb-entry-exit">exit ${exitCode}</span>` : ''}
    `
    transcript.appendChild(item)
    transcript.scrollTop = transcript.scrollHeight
  }

  async function runCommand(command: string): Promise<void> {
    const trimmed = command.trim()
    completionHint.hidden = true
    if (!trimmed) return
    if (trimmed === 'clear') {
      transcript.innerHTML = ''
      return
    }
    const promptBefore = session.prompt
    const res = await session.run(command)
    historyCursor = session.history.length
    appendEntry(promptBefore, command, res.stdout, res.stderr, res.exitCode)
    await refreshUi()
  }

  editor.addEventListener('focus', () => {
    editorFocused = true
  })

  editor.addEventListener('blur', () => {
    editorFocused = false
  })

  editor.addEventListener('input', () => {
    syncStatus.textContent = 'Saving…'
    void session.writeFile(mission.editableFile.path, editor.value).then(() => {
      syncStatus.textContent = `Synced with ${mission.editableFile.path}`
    })
  })

  editor.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      void session.writeFile(mission.editableFile.path, editor.value).then(() => runCommand('sbatch job.sh'))
    }
  })

  cmdForm.addEventListener('submit', e => {
    e.preventDefault()
    const value = cmdInput.value
    cmdInput.value = ''
    void runCommand(value)
  })

  cmdInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (historyCursor > 0) {
        historyCursor--
        cmdInput.value = session.history[historyCursor] ?? ''
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyCursor < session.history.length - 1) {
        historyCursor++
        cmdInput.value = session.history[historyCursor] ?? ''
      } else {
        historyCursor = session.history.length
        cmdInput.value = ''
      }
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      transcript.innerHTML = ''
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const line = cmdInput.value
      const cursor = cmdInput.selectionStart ?? line.length
      void session.complete(line, cursor).then(matches => {
        if (!matches.length) {
          completionHint.hidden = true
          return
        }
        const before = line.slice(0, cursor)
        const after = line.slice(cursor)
        const tokenStart = Math.max(before.lastIndexOf(' ') + 1, 0)
        const currentToken = before.slice(tokenStart)
        if (matches.length === 1) {
          const single = matches[0]!
          const suffix = single.endsWith('/') ? '' : ' '
          const updatedBefore = `${before.slice(0, tokenStart)}${single}${suffix}`
          cmdInput.value = `${updatedBefore}${after}`
          cmdInput.setSelectionRange(updatedBefore.length, updatedBefore.length)
          completionHint.hidden = true
        } else {
          const shared = commonPrefix(matches)
          if (shared.length > currentToken.length) {
            const updatedBefore = `${before.slice(0, tokenStart)}${shared}`
            cmdInput.value = `${updatedBefore}${after}`
            cmdInput.setSelectionRange(updatedBefore.length, updatedBefore.length)
          }
          completionHint.hidden = false
          completionHint.textContent = matches.join('  ')
        }
      })
    }
  })

  root.addEventListener('click', e => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-action], [data-starter], [data-preview-file]')
    if (!target) return

    const starter = target.dataset.starter
    if (starter) {
      cmdInput.focus()
      void runCommand(starter)
      return
    }

    const fileToPreview = target.dataset.previewFile
    if (fileToPreview) {
      previewPath = fileToPreview
      void refreshUi()
      return
    }

    const action = target.dataset.action
    if (action === 'close-preview') {
      previewPath = null
      void refreshUi()
    } else if (action === 'submit-sbatch') {
      void session.writeFile(mission.editableFile.path, editor.value).then(() => runCommand('sbatch job.sh'))
    } else if (action === 'reset-machine') {
      previewPath = null
      void session.resetMachine().then(() => {
        transcript.innerHTML = `<div class="sb-banner-note">Machine state reset (Slurm queue, loaded modules, and /scratch cleared; your edited ${escapeHtml(mission.editableFile.label)} was kept).</div>`
        return refreshUi()
      })
    } else if (action === 'revert-script') {
      void session.revertEditableFile().then(async () => {
        editor.value = (await session.readFile(mission.editableFile.path)) ?? mission.editableFile.initialContent
        syncStatus.textContent = `Reverted ${mission.editableFile.path} to starter`
        await refreshUi()
      })
    }
  })

  await refreshUi()

  return {
    session,
    runCommand,
    dispose() {
      unsubscribe()
      root.innerHTML = ''
    },
  }
}
