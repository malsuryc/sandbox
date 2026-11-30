import { KERNEL_ARENA_CSS } from './arena-styles.ts'
import { describeMemoryAndIntensity } from './math.ts'
import { formatCpuKernelSource } from './presets.ts'
import { renderRooflineSvg } from './roofline-svg.ts'
import { createKernelSession, type KernelSessionOptions } from './session.ts'
import {
  CPU_TILE_SIZES,
  type AccuracyPanel,
  type ComputeKernelSession,
  type CpuTileSize,
  type KernelId,
  type KernelMissionEvaluation,
  type KernelPrecision,
  type KernelRunResult,
  type MemoryLayoutPanel,
  type RooflinePanel,
  type TimingPanel,
  type WebGpuKernelId,
} from './types.ts'

export type KernelArenaChromeMode = 'standalone' | 'embedded'

export interface MountKernelArenaOptions extends KernelSessionOptions {
  readonly title?: string
  readonly chrome?: KernelArenaChromeMode
  readonly theme?: 'light' | 'dark'
  readonly session?: ComputeKernelSession
  readonly autoRunInitial?: boolean
  readonly onRunComplete?: (result: KernelRunResult) => void
  /** Fired the first time a guided kernel mission reaches all checkpoints passed. */
  readonly onComplete?: (evaluation: KernelMissionEvaluation) => void
}

export interface KernelArenaHandle {
  readonly session: ComputeKernelSession
  runSelected(): Promise<KernelRunResult>
  runLadder(): Promise<readonly KernelRunResult[]>
  dispose(): void
}

const MATRIX_SIZES = [64, 128, 256, 384, 512] as const
const STYLE_ELEMENT_ID = 'sb-kernels-arena-styles'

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

function ensureScopedStyles(ownerDoc: Document): void {
  if (ownerDoc.getElementById(STYLE_ELEMENT_ID)) return
  const styleEl = ownerDoc.createElement('style')
  styleEl.id = STYLE_ELEMENT_ID
  styleEl.textContent = KERNEL_ARENA_CSS
  ownerDoc.head.appendChild(styleEl)
}

function isWebGpuPresetId(id: KernelId): id is WebGpuKernelId {
  return (
    id === 'wgsl_naive' || id === 'wgsl_workgroup_tiled' || id === 'wgsl_coarsened_4x4'
  )
}

export async function mountKernelArena(
  root: HTMLElement,
  options: MountKernelArenaOptions = {},
): Promise<KernelArenaHandle> {
  ensureScopedStyles(root.ownerDocument)

  const ownsSession = !options.session
  const session =
    options.session ??
    createKernelSession({
      ...options,
      storageKeyPrefix:
        options.storageKeyPrefix === undefined ? 'hpc4-kernels' : options.storageKeyPrefix,
    })
  await session.ready()

  const mission = session.mission
  const chrome: KernelArenaChromeMode = options.chrome ?? 'standalone'
  const shellTag = chrome === 'standalone' ? 'main' : 'div'
  const themeAttr = options.theme ? ` data-theme="${options.theme}"` : ''
  const uiAbort = new AbortController()
  const listenerOpts = { signal: uiAbort.signal }

  const wasmKb = (session.state.wasmByteLength / 1024).toFixed(1)
  const cpuPresets = session.presets.filter(p => p.backend === 'wasm-cpu')
  const gpuPresets = session.presets.filter(p => p.backend === 'webgpu')

  const topbarHtml =
    chrome === 'standalone'
      ? `<header class="ka-topbar">
          <div class="ka-brand">
            <span class="ka-mark" aria-hidden="true"></span>
            <span class="ka-title">${escapeHtml(options.title ?? (mission ? 'HPC4 Guided Kernel Lab' : 'HPC4 Compute Kernel Arena'))}</span>
            <span class="ka-badge" data-tone="good">wasm32+simd128 · ${wasmKb} KB · Worker</span>
            <span class="ka-badge" data-role="webgpu-badge">WebGPU</span>
            <span class="ka-badge" data-role="accuracy-badge">FP64 / FP32 Reference</span>
            ${
              mission
                ? `<span class="ka-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${mission.checkpoints.length}</span>`
                : ''
            }
          </div>
          <div class="ka-actions">
            <button type="button" class="ka-btn ka-btn-primary" data-action="run-kernel">Run Kernel</button>
            <button type="button" class="ka-btn" data-action="run-ladder" title="Sweep all kernels on the active track and watch them climb the Roofline">Run Optimization Ladder</button>
            <button type="button" class="ka-btn" data-action="clear-history">Clear Runs</button>
          </div>
        </header>`
      : ''

  const briefHtml = mission
    ? `<section class="ka-brief" aria-label="Kernel lab brief">
        <div>
          <p class="ka-eyebrow">${escapeHtml(mission.eyebrow)}</p>
          <h2 class="ka-brief-title">${escapeHtml(mission.title)}</h2>
          <p class="ka-objective">${escapeHtml(mission.objective)}</p>
          <details class="ka-hints">
            <summary>Need a nudge? (${mission.hints.length} progressive hints)</summary>
            <ol>
              ${mission.hints.map(h => `<li>${formatInlineCode(h)}</li>`).join('')}
            </ol>
          </details>
        </div>
        <div>
          <ul class="ka-checkpoints" data-role="checkpoint-list" aria-label="Mission checkpoints"></ul>
          <div class="ka-complete-banner" data-role="complete-banner" hidden></div>
        </div>
      </section>`
    : ''

  root.innerHTML = `
    <div class="sb-root" data-chrome="${chrome}"${themeAttr}>
      <${shellTag} class="ka-shell" data-chrome="${chrome}">
        ${topbarHtml}
        ${briefHtml}
        <section class="ka-controls" aria-label="Kernel controls">
          <div class="ka-stepper">
            <span class="ka-group-label">CPU Wasm:</span>
            ${cpuPresets
              .map(
                p =>
                  `<button type="button" class="ka-preset-btn" data-backend="wasm-cpu" data-preset="${escapeHtml(p.id)}" aria-pressed="false">${escapeHtml(`${p.stepNumber}. ${p.shortLabel}`)}</button>`,
              )
              .join('')}
            <span class="ka-group-label" style="margin-left:6px">WebGPU WGSL:</span>
            ${gpuPresets
              .map(
                (p, idx) =>
                  `<button type="button" class="ka-preset-btn" data-backend="webgpu" data-preset="${escapeHtml(p.id)}" aria-pressed="false">${escapeHtml(`G${idx + 1}. ${p.shortLabel}`)}</button>`,
              )
              .join('')}
          </div>
          <div class="ka-knobs">
            <div>
              <span class="ka-group-label">N:</span>
              <div class="ka-seg" role="group" aria-label="Matrix size N">
                ${MATRIX_SIZES.map(
                  sz =>
                    `<button type="button" class="ka-seg-btn" data-size="${sz}" aria-pressed="false">${sz}</button>`,
                ).join('')}
              </div>
            </div>
            <div title="Cache-blocking tile dimension B for Step 3 (tiled) and Step 4 (simd128) — try B=32 (fits L1d) vs B=128 (spills L1d)">
              <span class="ka-group-label">Tile B:</span>
              <div class="ka-seg" role="group" aria-label="CPU cache block size B">
                ${CPU_TILE_SIZES.map(
                  b =>
                    `<button type="button" class="ka-seg-btn" data-tile="${b}" aria-pressed="false">${b}</button>`,
                ).join('')}
              </div>
            </div>
            <div>
              <span class="ka-group-label">Precision:</span>
              <div class="ka-seg" role="group" aria-label="Floating point precision">
                <button type="button" class="ka-seg-btn" data-precision="f64" aria-pressed="false">FP64</button>
                <button type="button" class="ka-seg-btn" data-precision="f32" aria-pressed="false">FP32</button>
              </div>
            </div>
            ${
              chrome === 'embedded'
                ? `<div class="ka-actions">
                    <button type="button" class="ka-btn ka-btn-primary" data-action="run-kernel">Run</button>
                    <button type="button" class="ka-btn" data-action="run-ladder">Run Ladder</button>
                    <button type="button" class="ka-btn" data-action="clear-history">Clear</button>
                  </div>`
                : ''
            }
          </div>
        </section>

        <div class="ka-grid">
          <section class="ka-left" aria-label="Kernel implementation">
            <div class="ka-pane-head">
              <span class="ka-pane-title" data-role="editor-title">Micro-Kernel Source</span>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="ka-badge" data-role="editor-mode-badge">Read-only C reference</span>
                <span class="ka-pane-meta" data-role="editor-meta"></span>
                <button type="button" class="ka-btn" data-action="reset-wgsl" style="padding:2px 7px;font-size:11px" hidden>Reset WGSL</button>
              </div>
            </div>
            <div class="ka-summary-strip">
              <p data-role="preset-summary"></p>
              <p class="ka-summary-hint" data-role="preset-hint"></p>
            </div>
            <textarea class="ka-code-editor" data-role="code-editor" spellcheck="false" aria-label="Kernel source code"></textarea>
            <div class="ka-error-banner" data-role="error-banner" hidden></div>
            <div class="ka-editor-foot">
              <span data-role="foot-left">Warmup + ≥5 performance.now() runs</span>
              <span data-role="foot-right">Ctrl/Cmd+Enter to run</span>
            </div>
          </section>

          <section class="ka-right" aria-label="Roofline and structured inspector panels">
            <div class="ka-roofline-card" data-panel="roofline">
              <div class="ka-card-head">
                <h3 data-role="roofline-title">Roofline Model (I, GFLOP/s)</h3>
                <span class="ka-card-sub" data-role="roofline-sub"></span>
              </div>
              <div data-role="roofline-svg-host"></div>
            </div>
            <div class="ka-panels" data-role="inspector-panels"></div>
          </section>
        </div>
      </${shellTag}>
    </div>
  `

  const webgpuBadge = root.querySelector<HTMLElement>('[data-role="webgpu-badge"]')
  const accuracyBadge = root.querySelector<HTMLElement>('[data-role="accuracy-badge"]')
  const progressBadge = root.querySelector<HTMLElement>('[data-role="progress-badge"]')
  const checkpointList = root.querySelector<HTMLElement>('[data-role="checkpoint-list"]')
  const completeBanner = root.querySelector<HTMLElement>('[data-role="complete-banner"]')
  const editorTitle = root.querySelector<HTMLElement>('[data-role="editor-title"]')!
  const editorModeBadge = root.querySelector<HTMLElement>('[data-role="editor-mode-badge"]')!
  const editorMeta = root.querySelector<HTMLElement>('[data-role="editor-meta"]')!
  const resetWgslBtn = root.querySelector<HTMLButtonElement>('[data-action="reset-wgsl"]')!
  const presetSummary = root.querySelector<HTMLElement>('[data-role="preset-summary"]')!
  const presetHint = root.querySelector<HTMLElement>('[data-role="preset-hint"]')!
  const codeEditor = root.querySelector<HTMLTextAreaElement>('[data-role="code-editor"]')!
  const errorBanner = root.querySelector<HTMLElement>('[data-role="error-banner"]')!
  const footLeft = root.querySelector<HTMLElement>('[data-role="foot-left"]')!
  const footRight = root.querySelector<HTMLElement>('[data-role="foot-right"]')!
  const rooflineTitle = root.querySelector<HTMLElement>('[data-role="roofline-title"]')!
  const rooflineSub = root.querySelector<HTMLElement>('[data-role="roofline-sub"]')!
  const rooflineSvgHost = root.querySelector<HTMLElement>('[data-role="roofline-svg-host"]')!
  const inspectorPanels = root.querySelector<HTMLElement>('[data-role="inspector-panels"]')!

  const runBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-action="run-kernel"]')]
  const ladderBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-action="run-ladder"]')]
  const clearBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-action="clear-history"]')]
  const presetBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-preset]')]
  const sizeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-size]')]
  const tileBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-tile]')]
  const precBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-precision]')]

  let editorFocused = false
  let lastRenderedCodeKey = ''
  let notifiedCompletion = false

  function renderSubPanels(
    timing: TimingPanel,
    accuracy: AccuracyPanel,
    memoryLayout: MemoryLayoutPanel,
  ): string {
    const timingBody = timing.rows.length
      ? `<table class="ka-table">
          <thead><tr>${timing.columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
          <tbody>
            ${timing.rows
              .map(
                r =>
                  `<tr data-tone="${r.tone ?? 'neutral'}">${r.cells.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`,
              )
              .join('')}
          </tbody>
        </table>`
      : `<p class="ka-empty">${escapeHtml(timing.emptyText)}</p>`

    const renderFields = (fields: AccuracyPanel['fields']): string =>
      `<div class="ka-fields">
        ${fields
          .map(
            f => `<div>
              <div class="ka-field-key">${escapeHtml(f.key)}</div>
              <div class="ka-field-val" data-tone="${f.tone ?? 'neutral'}">${escapeHtml(f.value)}</div>
            </div>`,
          )
          .join('')}
      </div>`

    return `
      <section class="ka-panel" data-panel="accuracy">
        <h3>${escapeHtml(accuracy.title)}</h3>
        <p class="ka-panel-sub">${escapeHtml(accuracy.subtitle)}</p>
        ${renderFields(accuracy.fields)}
      </section>
      <section class="ka-panel" data-panel="memory-layout">
        <h3>${escapeHtml(memoryLayout.title)}</h3>
        <p class="ka-panel-sub">${escapeHtml(memoryLayout.subtitle)}</p>
        ${renderFields(memoryLayout.fields)}
        <ul class="ka-notes">
          ${memoryLayout.layout.notes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}
        </ul>
      </section>
      <section class="ka-panel" data-panel="timing">
        <h3>${escapeHtml(timing.title)}</h3>
        <p class="ka-panel-sub">${escapeHtml(timing.subtitle)}</p>
        ${timingBody}
      </section>
    `
  }

  function renderMissionCheckpoints(evaluation: KernelMissionEvaluation | null): void {
    if (!evaluation) return
    const passedCount = evaluation.checkpoints.filter(c => c.passed).length
    if (progressBadge) {
      progressBadge.textContent = `Checkpoints: ${passedCount} / ${evaluation.checkpoints.length}`
      progressBadge.dataset.tone = evaluation.completed ? 'good' : 'warn'
    }
    if (checkpointList) {
      checkpointList.innerHTML = evaluation.checkpoints
        .map(
          cp => `<li class="ka-checkpoint" data-passed="${cp.passed}">
            <span class="ka-check-icon" aria-hidden="true">${cp.passed ? '✓' : '·'}</span>
            <div>
              <strong>${escapeHtml(cp.label)}</strong>
              <small>${formatInlineCode(cp.detail)}</small>
            </div>
          </li>`,
        )
        .join('')
    }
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

  function syncUi(): void {
    const st = session.state
    const preset = session.presets.find(p => p.id === st.selectedKernelId)!
    const isWgsl = isWebGpuPresetId(preset.id)
    const usesCpuTile = preset.id === 'tiled_b32' || preset.id === 'simd128'
    const canExecuteSelected = !isWgsl || st.webgpu.available

    if (webgpuBadge) {
      if (st.webgpu.available) {
        const tsTag = st.webgpu.timestampQuery ? ' · hw-ns' : ''
        webgpuBadge.textContent = `WebGPU · ${st.webgpu.adapterLabel}${tsTag}`
        webgpuBadge.dataset.tone = 'good'
      } else {
        webgpuBadge.textContent = 'WebGPU N/A · CPU Wasm Active'
        webgpuBadge.dataset.tone = 'neutral'
      }
    }

    const latest = st.history.at(-1)
    if (accuracyBadge) {
      if (!latest) {
        accuracyBadge.textContent = 'Ref: FP64 < 1e-12 · FP32 < 1e-5'
        accuracyBadge.dataset.tone = 'neutral'
      } else if (latest.accuracy.passed) {
        accuracyBadge.textContent = `Verified: relErr ${latest.accuracy.frobeniusRelError.toExponential(2)}`
        accuracyBadge.dataset.tone = 'good'
      } else {
        accuracyBadge.textContent = `Accuracy FAIL: ${latest.accuracy.frobeniusRelError.toExponential(2)}`
        accuracyBadge.dataset.tone = 'bad'
      }
    }

    renderMissionCheckpoints(session.evaluateMission())

    for (const btn of presetBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.preset === st.selectedKernelId))
    }
    for (const btn of sizeBtns) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.size) === st.n))
      btn.disabled = st.running
    }
    for (const btn of tileBtns) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.tile) === st.tileSize))
      btn.disabled = st.running || !usesCpuTile
    }
    for (const btn of precBtns) {
      const p = btn.dataset.precision as KernelPrecision
      btn.setAttribute('aria-pressed', String(p === st.precision))
      btn.disabled = st.running || !preset.supportedPrecisions.includes(p)
    }

    for (const btn of runBtns) {
      btn.disabled = st.running || !canExecuteSelected
      btn.textContent = st.running
        ? 'Running…'
        : !canExecuteSelected
          ? 'WebGPU Unavailable'
          : isWgsl
            ? 'Compile & Run WGSL'
            : 'Run Kernel'
    }
    for (const btn of ladderBtns) {
      btn.disabled = st.running || !canExecuteSelected
    }
    for (const btn of clearBtns) {
      btn.disabled = st.running || st.history.length === 0
    }

    editorTitle.textContent = isWgsl
      ? `Live WebGPU Compute Shader · ${preset.shortLabel}.wgsl`
      : usesCpuTile
        ? `Freestanding C + SIMD128 Reference · ${preset.shortLabel} (B=${st.tileSize}, ${st.precision.toUpperCase()}).c`
        : `Freestanding C + SIMD128 Reference · ${preset.shortLabel} (${st.precision.toUpperCase()}).c`
    editorModeBadge.textContent = isWgsl ? 'Editable WGSL' : 'Read-only C reference'
    editorModeBadge.dataset.tone = isWgsl ? 'good' : 'neutral'
    editorMeta.textContent = isWgsl
      ? st.webgpu.available
        ? 'Compiled natively via GPUDevice'
        : 'navigator.gpu unavailable here'
      : `Synthesized to ${wasmKb} KB wasm32`
    resetWgslBtn.hidden = !isWgsl

    presetSummary.textContent = preset.summary
    presetHint.textContent = `Next step → ${preset.optimizationHint}`

    codeEditor.readOnly = !preset.editable
    codeEditor.setAttribute(
      'aria-label',
      isWgsl ? 'Editable WebGPU WGSL shader source' : 'Read-only C and SIMD128 reference source',
    )
    const codeKey = isWgsl ? preset.id : `${preset.id}:${st.tileSize}:${st.precision}`
    const targetCode = isWgsl
      ? st.wgslSources[preset.id as WebGpuKernelId]
      : formatCpuKernelSource(preset, st.tileSize, st.precision)
    if (!editorFocused || lastRenderedCodeKey !== codeKey) {
      if (codeEditor.value !== targetCode) {
        codeEditor.value = targetCode
      }
      lastRenderedCodeKey = codeKey
    }

    const bannerMsg =
      st.lastError ?? (!canExecuteSelected ? (st.webgpu.reason ?? 'WebGPU unavailable.') : null)
    if (bannerMsg) {
      errorBanner.hidden = false
      errorBanner.textContent = bannerMsg
    } else {
      errorBanner.hidden = true
      errorBanner.textContent = ''
    }

    footLeft.textContent = `${st.warmupRuns} warmup + ${st.timedRuns} timed runs · 2N³ = ${(2 * st.n ** 3).toLocaleString('en-US')} FLOPs`
    if (isWgsl) {
      footRight.textContent = 'Ctrl/Cmd+Enter to compile & run'
    } else {
      const knobLabel = usesCpuTile ? 'Use N / Tile B / Precision knobs' : 'Use N / Precision knobs'
      footRight.innerHTML = `${knobLabel} · <button type="button" class="ka-foot-link" data-preset="wgsl_naive">Switch to G1–G3 WGSL to edit code →</button>`
    }

    const panels = session.panels()
    const timingPanel = panels.find((p): p is TimingPanel => p.id === 'timing')!
    const accuracyPanel = panels.find((p): p is AccuracyPanel => p.id === 'accuracy')!
    const rooflinePanel = panels.find((p): p is RooflinePanel => p.id === 'roofline')!
    const memoryPanel = panels.find((p): p is MemoryLayoutPanel => p.id === 'memory-layout')!

    const projected = describeMemoryAndIntensity(st.selectedKernelId, st.precision, st.n, {
      tileSize: st.tileSize,
      wgslSource: isWgsl ? st.wgslSources[preset.id as WebGpuKernelId] : undefined,
    })

    rooflineTitle.textContent = rooflinePanel.title
    rooflineSub.textContent = rooflinePanel.subtitle
    rooflineSvgHost.innerHTML = renderRooflineSvg(rooflinePanel, {
      projectedIntensity: projected.arithmeticIntensity,
    })
    inspectorPanels.innerHTML = renderSubPanels(timingPanel, accuracyPanel, memoryPanel)
  }

  async function runSelected(): Promise<KernelRunResult> {
    const id = session.state.selectedKernelId
    if (isWebGpuPresetId(id)) {
      session.setWgslSource(id, codeEditor.value)
    }
    const res = await session.run()
    options.onRunComplete?.(res)
    return res
  }

  async function runLadder(): Promise<readonly KernelRunResult[]> {
    const id = session.state.selectedKernelId
    if (isWebGpuPresetId(id)) {
      session.setWgslSource(id, codeEditor.value)
    }
    const results = await session.runLadder()
    const last = results.at(-1)
    if (last) options.onRunComplete?.(last)
    return results
  }

  root.addEventListener(
    'click',
    event => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('button')
      if (!target) return

      if (target.dataset.preset) {
        session.selectKernel(target.dataset.preset as KernelId)
        return
      }
      if (target.dataset.size) {
        session.setMatrixSize(Number(target.dataset.size))
        return
      }
      if (target.dataset.tile) {
        session.setTileSize(Number(target.dataset.tile) as CpuTileSize)
        return
      }
      if (target.dataset.precision) {
        session.setPrecision(target.dataset.precision as KernelPrecision)
        return
      }

      const action = target.dataset.action
      if (action === 'run-kernel') {
        void runSelected().catch(() => {})
      } else if (action === 'run-ladder') {
        void runLadder().catch(() => {})
      } else if (action === 'clear-history') {
        session.clearHistory()
      } else if (action === 'reset-wgsl') {
        const cur = session.state.selectedKernelId
        if (isWebGpuPresetId(cur)) {
          session.resetWgslSource(cur)
          codeEditor.value = session.state.wgslSources[cur]
        }
      }
    },
    listenerOpts,
  )

  codeEditor.addEventListener(
    'focus',
    () => {
      editorFocused = true
    },
    listenerOpts,
  )
  codeEditor.addEventListener(
    'blur',
    () => {
      editorFocused = false
    },
    listenerOpts,
  )
  codeEditor.addEventListener(
    'input',
    () => {
      const cur = session.state.selectedKernelId
      if (isWebGpuPresetId(cur)) {
        session.setWgslSource(cur, codeEditor.value)
      }
    },
    listenerOpts,
  )
  codeEditor.addEventListener(
    'keydown',
    event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        void runSelected().catch(() => {})
        return
      }
      if (event.key === 'Tab' && !codeEditor.readOnly) {
        event.preventDefault()
        const start = codeEditor.selectionStart
        const end = codeEditor.selectionEnd
        codeEditor.value = `${codeEditor.value.slice(0, start)}  ${codeEditor.value.slice(end)}`
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 2
        const cur = session.state.selectedKernelId
        if (isWebGpuPresetId(cur)) {
          session.setWgslSource(cur, codeEditor.value)
        }
      }
    },
    listenerOpts,
  )

  const unsubscribe = session.subscribe(() => {
    syncUi()
  })

  syncUi()

  if (options.autoRunInitial) {
    await runSelected().catch(() => {})
  }

  return {
    session,
    runSelected,
    runLadder,
    dispose(): void {
      uiAbort.abort()
      unsubscribe()
      if (ownsSession) {
        session.dispose()
      }
      root.innerHTML = ''
    },
  }
}
