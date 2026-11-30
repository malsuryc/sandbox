import { SandboxSession, type SandboxSessionOptions } from '../engine/session.ts'
import type { MissionEvaluation, Panel } from '../engine/types.ts'
import { mountTerminalEditor, type MountedTerminalEditor } from './terminal-editor.ts'

export type SandboxChromeMode = 'standalone' | 'embedded'

export interface MountSandboxOptions extends SandboxSessionOptions {
  readonly title?: string
  /**
   * 'standalone' renders the top bar and <main>; 'embedded' omits page-level chrome
   * and uses <div> landmarks so the workbench drops cleanly inside an existing host <main>.
   */
  readonly chrome?: SandboxChromeMode
  /** Optional explicit color theme on `.sb-root` (or override `--sb-*` CSS custom properties). */
  readonly theme?: 'light' | 'dark'
  /** Starter command chips shown in Playground mode when `mission` is omitted. */
  readonly playgroundStarters?: readonly string[]
  /**
   * Show the side-by-side batch script `<textarea>` pane in Guided Mission mode.
   * Defaults to `false` so the interactive terminal (`vim` / `nano`) and live Inspector
   * share the full width; pass `true` to opt into the legacy 3-column script pane.
   */
  readonly showScriptEditor?: boolean
  /** Fired the first time a guided mission reaches all checkpoints passed. */
  readonly onComplete?: (evaluation: MissionEvaluation) => void
}

export interface SandboxWorkbenchHandle {
  readonly session: SandboxSession
  runCommand(command: string): Promise<void>
  dispose(): void
}

const DEFAULT_PLAYGROUND_STARTERS: readonly string[] = [
  'sinfo',
  'lscpu',
  'module avail',
  'srun -p gpu-a30 -G 1 --pty /bin/bash',
  'vim examples/gpu_probe.sbatch',
  'sbatch examples/gpu_probe.sbatch',
]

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
  const mission = options.mission
  const showScriptEditor = Boolean(mission && options.showScriptEditor)
  const chrome: SandboxChromeMode = options.chrome ?? 'standalone'
  const layout = mission ? 'mission' : 'playground'
  const editorPaneAttr = showScriptEditor ? ' data-editor-pane="true"' : ''
  const starters = mission ? mission.starterCommands : (options.playgroundStarters ?? DEFAULT_PLAYGROUND_STARTERS)

  const session = new SandboxSession({
    ...options,
    mission,
    storageKeyPrefix: options.storageKeyPrefix ?? 'hpc4-sandbox',
  })
  await session.ready()

  let previewPath: string | null = null
  let historyCursor = session.history.length
  let editorFocused = false
  let notifiedCompletion = false
  let mountedTedit: MountedTerminalEditor | null = null
  let mountedTeditKey = ''
  const uiAbort = new AbortController()
  const listenerOpts = { signal: uiAbort.signal }
  const workbenchTag = chrome === 'standalone' ? 'main' : 'div'
  const themeAttr = options.theme ? ` data-theme="${options.theme}"` : ''

  const actionsHtml = mission
    ? `<button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited script">Reset machine</button>
       <button type="button" data-action="revert-script" title="Restore ${escapeHtml(mission.editableFile.label)} back to the starter template">Revert ${escapeHtml(mission.editableFile.label.split('/').at(-1) ?? 'script')}</button>`
    : `<button type="button" data-action="reset-machine" title="Clear Slurm queue, loaded modules, and /scratch while keeping your /home files">Reset session</button>
       <button type="button" data-action="reset-all" title="Restore default /home/cadet files and clear saved playground files">Reset /home files</button>`

  const topbarHtml =
    chrome === 'standalone'
      ? `<header class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-brand-mark" aria-hidden="true"></span>
            <span class="sb-brand-title">${escapeHtml(options.title ?? (mission ? 'HPC4 Cluster Sandbox' : 'HPC4 Cluster Playground'))}</span>
            <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
            <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
            ${
              mission
                ? `<span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${mission.checkpoints.length}</span>`
                : `<span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>`
            }
          </div>
          <div class="sb-actions">${actionsHtml}</div>
        </header>`
      : ''

  const briefHtml = mission
    ? `<section class="sb-brief" aria-label="Practice brief">
        <div>
          <p class="sb-eyebrow">${escapeHtml(mission.eyebrow)}</p>
          <h2 class="sb-title">${escapeHtml(mission.title)}</h2>
          <p class="sb-objective">${escapeHtml(mission.objective)}</p>
          <details class="sb-hints">
            <summary>Need a nudge? (${mission.hints.length} progressive hints)</summary>
            <ol>
              ${mission.hints.map(h => `<li>${formatInlineCode(h)}</li>`).join('')}
            </ol>
          </details>
          <div class="sb-complete-banner" data-role="complete-banner" hidden></div>
        </div>
        <div>
          ${chrome === 'embedded' ? `<div class="sb-actions" style="margin-bottom:8px;justify-content:flex-end">${actionsHtml}</div>` : ''}
          <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
        </div>
      </section>`
    : chrome === 'embedded'
      ? `<div class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-badge">Simulated cluster · offline</span>
            <span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>
          </div>
          <div class="sb-actions">${actionsHtml}</div>
        </div>`
      : ''

  const scriptPaneHtml =
    mission && showScriptEditor
      ? `<section class="sb-pane" aria-label="Batch script editor">
          <div class="sb-pane-head">
            <span class="sb-pane-title">${escapeHtml(mission.editableFile.label)}</span>
            <button type="button" class="sb-btn-primary" data-action="submit-sbatch" title="Save and run sbatch on login01 (Ctrl/Cmd+Enter)">sbatch ${escapeHtml(mission.editableFile.path.split('/').at(-1) ?? 'job.sh')}</button>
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
        </section>`
      : ''

  root.innerHTML = `
    <div class="sb-root" data-chrome="${chrome}"${themeAttr}>
      <div class="sb-shell" data-chrome="${chrome}">
        ${topbarHtml}
        ${briefHtml}
        <${workbenchTag} class="sb-workbench is-${layout}" data-layout="${layout}"${editorPaneAttr}>
          ${scriptPaneHtml}

          <section class="sb-pane sb-terminal-pane" aria-label="Interactive cluster shell">
            <div class="sb-pane-head">
              <span class="sb-pane-title" data-role="terminal-title">SSH Terminal · ${escapeHtml(session.host)}</span>
              <span class="sb-pane-meta" data-role="terminal-meta">srun --pty, vim/nano, pipes &amp; loops</span>
            </div>
            <div class="sb-starters">
              <span class="sb-starter-label">Try:</span>
              ${starters
                .map(cmd => `<button type="button" class="sb-chip" data-starter="${escapeHtml(cmd)}">${escapeHtml(cmd)}</button>`)
                .join('')}
            </div>
            <div class="sb-terminal-wrap">
              <div data-role="tedit-host" hidden style="display:flex;flex:1;flex-direction:column;min-height:0"></div>
              <div data-role="shell-io" style="display:flex;flex:1;flex-direction:column;min-height:0">
                <div class="sb-transcript" data-role="transcript" aria-live="polite">
                  <div class="sb-banner-note">
                    Connected to <strong>${escapeHtml(session.profile.loginHost)}</strong> (${escapeHtml(session.profile.name)}).
                    Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                    Try <code>srun -p gpu-a30 -G 1 --pty /bin/bash</code> or <code>vim</code> / <code>nano</code>.
                  </div>
                </div>
                <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
                <form class="sb-input-row" data-role="cmd-form">
                  <label class="sb-prompt-label" data-role="prompt-label">${escapeHtml(session.prompt)}</label>
                  <input
                    class="sb-cmd-input"
                    data-role="cmd-input"
                    type="text"
                    aria-label="Shell command input"
                    autocomplete="off"
                    autocapitalize="off"
                    spellcheck="false"
                    placeholder="Enter a Bash, Lmod, Slurm, or vim/nano command…"
                  />
                </form>
              </div>
            </div>
          </section>

          <aside class="sb-pane sb-inspector-pane" aria-label="Cluster state inspector">
            <div class="sb-pane-head">
              <span class="sb-pane-title">Cluster Inspector</span>
              <span class="sb-pane-meta">Live state</span>
            </div>
            <div class="sb-inspector" data-role="inspector"></div>
          </aside>
        </${workbenchTag}>
      </div>
    </div>
  `

  const progressBadge = root.querySelector<HTMLElement>('[data-role="progress-badge"]')
  const checkpointsEl = root.querySelector<HTMLElement>('[data-role="checkpoints"]')
  const completeBanner = root.querySelector<HTMLElement>('[data-role="complete-banner"]')
  const editor = root.querySelector<HTMLTextAreaElement>('[data-role="script-editor"]')
  const syncStatus = root.querySelector<HTMLElement>('[data-role="sync-status"]')
  const terminalTitle = root.querySelector<HTMLElement>('[data-role="terminal-title"]')!
  const terminalMeta = root.querySelector<HTMLElement>('[data-role="terminal-meta"]')!
  const teditHost = root.querySelector<HTMLElement>('[data-role="tedit-host"]')!
  const shellIo = root.querySelector<HTMLElement>('[data-role="shell-io"]')!
  const transcript = root.querySelector<HTMLElement>('[data-role="transcript"]')!
  const completionHint = root.querySelector<HTMLElement>('[data-role="completion-hint"]')!
  const cmdForm = root.querySelector<HTMLFormElement>('[data-role="cmd-form"]')!
  const promptLabel = root.querySelector<HTMLElement>('[data-role="prompt-label"]')!
  const cmdInput = root.querySelector<HTMLInputElement>('[data-role="cmd-input"]')!
  const inspector = root.querySelector<HTMLElement>('[data-role="inspector"]')!

  if (mission && editor) {
    editor.value = (await session.readFile(mission.editableFile.path)) ?? mission.editableFile.initialContent
  }

  function renderCheckpoints(evaluation: MissionEvaluation | null): void {
    if (!evaluation || !checkpointsEl) return
    const passed = evaluation.checkpoints.filter(c => c.passed).length
    const total = evaluation.checkpoints.length
    if (progressBadge) {
      progressBadge.textContent = `Checkpoints: ${passed} / ${total}`
      progressBadge.dataset.tone = evaluation.completed ? 'good' : passed > 0 ? 'warn' : 'neutral'
    }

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

    if (completeBanner) {
      if (evaluation.completed) {
        completeBanner.hidden = false
        completeBanner.textContent = evaluation.summary
      } else {
        completeBanner.hidden = true
      }
    }

    if (evaluation.completed && !notifiedCompletion) {
      notifiedCompletion = true
      options.onComplete?.(evaluation)
    } else if (!evaluation.completed) {
      notifiedCompletion = false
    }
  }

  async function renderPanelHtml(panel: Panel): Promise<string> {
    if (panel.kind === 'svg') {
      const metricsHtml = panel.metrics?.length
        ? `<div class="sb-svg-metrics">
            ${panel.metrics
              .map(
                m => `<div class="sb-svg-metric">
                  <span class="sb-field-key">${escapeHtml(m.key)}</span>
                  <span class="sb-field-val" data-tone="${m.tone ?? 'neutral'}">${escapeHtml(m.value)}</span>
                </div>`,
              )
              .join('')}
          </div>`
        : ''
      const tableHtml =
        panel.columns?.length && panel.rows?.length
          ? `<table class="sb-table sb-svg-table">
              <thead><tr>${panel.columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
              <tbody>
                ${panel.rows
                  .map(
                    r => `<tr data-tone="${r.tone ?? 'neutral'}">${r.cells.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`,
                  )
                  .join('')}
              </tbody>
            </table>`
          : ''
      return `
        <section class="sb-panel-card" data-panel="${escapeHtml(panel.id)}">
          <h3>${escapeHtml(panel.title)}</h3>
          ${panel.subtitle ? `<p class="sb-panel-sub">${escapeHtml(panel.subtitle)}</p>` : ''}
          <div class="sb-roofline-svg">${panel.svg}</div>
          ${metricsHtml}
          ${tableHtml}
        </section>
      `
    }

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
              <div style="display:flex;gap:4px">
                <button type="button" data-edit-file="${escapeHtml(previewPath)}" data-edit-kind="vim">vim</button>
                <button type="button" data-edit-file="${escapeHtml(previewPath)}" data-edit-kind="nano">nano</button>
                <button type="button" data-action="close-preview">Close</button>
              </div>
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

  function syncTerminalEditorOverlay(): void {
    const ed = session.editor
    if (!ed) {
      if (mountedTedit) {
        mountedTedit.destroy()
        mountedTedit = null
        mountedTeditKey = ''
      }
      teditHost.hidden = true
      shellIo.hidden = false
      return
    }

    const key = `${ed.kind}:${ed.path}`
    teditHost.hidden = false
    shellIo.hidden = true
    if (mountedTeditKey !== key) {
      mountedTedit?.destroy()
      mountedTeditKey = key
      mountedTedit = mountTerminalEditor(teditHost, session, ed, summaryLine => {
        mountedTedit = null
        mountedTeditKey = ''
        teditHost.hidden = true
        shellIo.hidden = false
        if (summaryLine) {
          const note = document.createElement('div')
          note.className = 'sb-banner-note'
          note.textContent = summaryLine
          transcript.appendChild(note)
          transcript.scrollTop = transcript.scrollHeight
        }
        cmdInput.focus()
        void refreshUi()
      })
      mountedTedit.focus()
    }
  }

  let refreshSeq = 0
  async function refreshUi(): Promise<void> {
    const seq = ++refreshSeq
    const stack = session.shellStack
    const onCompute = stack.length > 1
    promptLabel.textContent = session.prompt
    promptLabel.dataset.compute = onCompute ? 'true' : 'false'

    if (onCompute) {
      const top = stack.at(-1)!
      terminalTitle.textContent = `Compute Shell · ${top.host}${top.jobId ? ` (Job ${top.jobId})` : ''}`
      terminalMeta.textContent = 'Interactive node shell · type "exit" or Ctrl+D to return'
    } else {
      terminalTitle.textContent = `SSH Terminal · ${session.host}`
      terminalMeta.textContent = 'srun --pty, vim/nano, pipes & loops'
    }

    syncTerminalEditorOverlay()

    if (mission && editor && !editorFocused) {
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
    if (session.editor) session.closeEditor()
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

  if (mission && editor && syncStatus) {
    editor.addEventListener(
      'focus',
      () => {
        editorFocused = true
      },
      listenerOpts,
    )

    editor.addEventListener(
      'blur',
      () => {
        editorFocused = false
      },
      listenerOpts,
    )

    editor.addEventListener(
      'input',
      () => {
        syncStatus.textContent = 'Saving…'
        void session.writeFile(mission.editableFile.path, editor.value).then(() => {
          syncStatus.textContent = `Synced with ${mission.editableFile.path}`
        })
      },
      listenerOpts,
    )

    editor.addEventListener(
      'keydown',
      e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault()
          const scriptName = mission.editableFile.path.split('/').at(-1) ?? 'job.sh'
          void session.writeFile(mission.editableFile.path, editor.value).then(() => runCommand(`sbatch ${scriptName}`))
        }
      },
      listenerOpts,
    )
  }

  cmdForm.addEventListener(
    'submit',
    e => {
      e.preventDefault()
      const value = cmdInput.value
      cmdInput.value = ''
      void runCommand(value)
    },
    listenerOpts,
  )

  cmdInput.addEventListener(
    'keydown',
    e => {
      if (e.ctrlKey && e.key.toLowerCase() === 'd' && cmdInput.value === '') {
        e.preventDefault()
        void runCommand('exit')
        return
      }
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
    },
    listenerOpts,
  )

  root.addEventListener(
    'click',
    e => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-action], [data-starter], [data-preview-file], [data-edit-file]',
      )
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

      const fileToEdit = target.dataset.editFile
      if (fileToEdit) {
        const kind = target.dataset.editKind === 'nano' ? 'nano' : 'vim'
        void session.openEditor(kind, fileToEdit)
        return
      }

      const action = target.dataset.action
      if (action === 'close-preview') {
        previewPath = null
        void refreshUi()
      } else if (action === 'submit-sbatch' && mission && editor) {
        const scriptName = mission.editableFile.path.split('/').at(-1) ?? 'job.sh'
        void session.writeFile(mission.editableFile.path, editor.value).then(() => runCommand(`sbatch ${scriptName}`))
      } else if (action === 'reset-machine') {
        previewPath = null
        void session.resetMachine().then(() => {
          transcript.innerHTML = `<div class="sb-banner-note">Session reset (Slurm queue, loaded modules, and /scratch cleared; your files were preserved).</div>`
          return refreshUi()
        })
      } else if (action === 'reset-all') {
        previewPath = null
        void session.resetAll().then(() => {
          transcript.innerHTML = `<div class="sb-banner-note">Playground reset to clean starter files.</div>`
          return refreshUi()
        })
      } else if (action === 'revert-script' && mission) {
        void session.revertEditableFile().then(async () => {
          if (editor && syncStatus) {
            editor.value = (await session.readFile(mission.editableFile.path)) ?? mission.editableFile.initialContent
            syncStatus.textContent = `Reverted ${mission.editableFile.path} to starter`
          } else {
            const note = document.createElement('div')
            note.className = 'sb-banner-note'
            note.textContent = `Reverted ${mission.editableFile.label} back to the starter template.`
            transcript.appendChild(note)
            transcript.scrollTop = transcript.scrollHeight
          }
          await refreshUi()
        })
      }
    },
    listenerOpts,
  )

  await refreshUi()

  return {
    session,
    runCommand,
    dispose() {
      uiAbort.abort()
      mountedTedit?.destroy()
      unsubscribe()
      session.dispose()
      root.innerHTML = ''
    },
  }
}
