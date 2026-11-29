import { CpuWasmRunner, type WorkerFactory } from './cpu-runner.ts'
import {
  buildRooflinePoint,
  computeReferenceGemmF64,
  computeRooflineCeilings,
  computeTimingStats,
  describeMemoryAndIntensity,
  fillDeterministicMatricesF64,
  formatBytes,
  L1D_CACHE_CAPACITY_BYTES,
  verifyFrobeniusAccuracy,
} from './math.ts'
import { DEFAULT_WGSL_SOURCES, KERNEL_PRESETS } from './presets.ts'
import {
  CPU_TILE_SIZES,
  type AccuracyPanel,
  type ComputeKernelSession,
  type ComputeKernelSessionState,
  type CpuKernelId,
  type CpuTileSize,
  type KernelBackend,
  type KernelId,
  type KernelMissionEvaluation,
  type KernelMissionSpec,
  type KernelPrecision,
  type KernelPreset,
  type KernelRunOptions,
  type KernelRunResult,
  type MemoryLayoutPanel,
  type Panel,
  type RooflinePanel,
  type TimingPanel,
  type WebGpuKernelId,
} from './types.ts'
import { WebGpuRunner, WgslCompilationError, type GpuNavigatorLike } from './webgpu-runner.ts'

export interface KernelStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface KernelSessionOptions {
  readonly mission?: KernelMissionSpec
  readonly initialKernelId?: KernelId
  readonly initialPrecision?: KernelPrecision
  readonly initialMatrixSize?: number
  readonly initialTileSize?: CpuTileSize
  readonly warmupRuns?: number
  readonly timedRuns?: number
  readonly storageKeyPrefix?: string | null
  readonly storage?: KernelStorageLike | null
  readonly workerFactory?: WorkerFactory
  readonly calibrateBandwidth?: boolean
  readonly gpu?: GpuNavigatorLike | null
  readonly ceilingOverrides?: Partial<{
    readonly peakBandwidthGBps: number
    readonly cpuScalarPeakGflops: number
    readonly cpuSimdPeakGflops: number
    readonly webgpuComputePeakGflops: number
  }>
}

interface CachedDataset {
  readonly n: number
  readonly a: Float64Array
  readonly b: Float64Array
  readonly referenceF64: Float64Array
}

function isWebGpuKernel(id: KernelId): id is WebGpuKernelId {
  return (
    id === 'wgsl_naive' || id === 'wgsl_workgroup_tiled' || id === 'wgsl_coarsened_4x4'
  )
}

function normalizeTileSize(val: number | undefined, fallback: CpuTileSize = 32): CpuTileSize {
  if (val !== undefined && (CPU_TILE_SIZES as readonly number[]).includes(val)) {
    return val as CpuTileSize
  }
  return fallback
}

function formatRunLabel(preset: KernelPreset, tileSize: CpuTileSize): string {
  if (preset.id === 'tiled_b32') {
    return tileSize === 32 ? 'tiled_b32' : `tiled_b${tileSize}`
  }
  if (preset.id === 'simd128') {
    return tileSize === 32 ? 'simd128' : `simd128_b${tileSize}`
  }
  return preset.shortLabel
}

function resolveBrowserStorage(): KernelStorageLike | null {
  try {
    const ls = (globalThis as { readonly localStorage?: KernelStorageLike }).localStorage
    if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') {
      return ls
    }
  } catch {
    // ignore storage access errors in sandboxed iframes
  }
  return null
}

interface PersistedKnobs {
  readonly kernelId?: KernelId
  readonly precision?: KernelPrecision
  readonly n?: number
  readonly tileSize?: CpuTileSize
}

export class KernelBenchmarkSession implements ComputeKernelSession {
  readonly presets: readonly KernelPreset[] = KERNEL_PRESETS
  readonly mission: KernelMissionSpec | null

  private readonly cpuRunner: CpuWasmRunner
  private readonly webgpuRunner: WebGpuRunner
  private readonly ceilingOverrides: KernelSessionOptions['ceilingOverrides']
  private readonly storagePrefix: string | null
  private readonly storage: KernelStorageLike | null
  private readonly listeners = new Set<() => void>()
  private readonly datasetCache = new Map<number, CachedDataset>()

  private selectedKernelId: KernelId
  private precision: KernelPrecision
  private n: number
  private tileSize: CpuTileSize
  private warmupRuns: number
  private timedRuns: number
  private wgslSources: Record<WebGpuKernelId, string>
  private running = false
  private history: KernelRunResult[] = []
  private lastError: string | null = null
  private nextRunId = 1
  private readyPromise: Promise<void> | null = null

  constructor(options: KernelSessionOptions = {}) {
    this.mission = options.mission ?? null
    this.storagePrefix = options.storageKeyPrefix ?? null
    this.storage =
      this.storagePrefix !== null
        ? (options.storage !== undefined ? options.storage : resolveBrowserStorage())
        : null

    const savedKnobs = this.loadPersistedKnobs()
    const rawKernelId =
      options.initialKernelId ??
      savedKnobs?.kernelId ??
      this.mission?.initialKernelId ??
      'naive_ijk'
    this.selectedKernelId = this.presets.some(p => p.id === rawKernelId) ? rawKernelId : 'naive_ijk'
    const initialPreset = this.getPreset(this.selectedKernelId)

    const reqPrecision =
      options.initialPrecision ??
      savedKnobs?.precision ??
      this.mission?.initialPrecision ??
      'f64'
    this.precision = initialPreset.supportedPrecisions.includes(reqPrecision)
      ? reqPrecision
      : initialPreset.supportedPrecisions[0]!

    const reqN =
      options.initialMatrixSize ?? savedKnobs?.n ?? this.mission?.initialMatrixSize ?? 256
    this.n = Math.max(1, Math.min(1024, Math.trunc(reqN)))

    this.tileSize = normalizeTileSize(
      options.initialTileSize ?? savedKnobs?.tileSize ?? this.mission?.initialTileSize,
      32,
    )

    this.warmupRuns = Math.max(1, Math.trunc(options.warmupRuns ?? 2))
    this.timedRuns = Math.max(5, Math.trunc(options.timedRuns ?? 7))
    this.wgslSources = {
      wgsl_naive: this.loadPersistedWgsl('wgsl_naive') ?? DEFAULT_WGSL_SOURCES.wgsl_naive,
      wgsl_workgroup_tiled:
        this.loadPersistedWgsl('wgsl_workgroup_tiled') ??
        DEFAULT_WGSL_SOURCES.wgsl_workgroup_tiled,
      wgsl_coarsened_4x4:
        this.loadPersistedWgsl('wgsl_coarsened_4x4') ??
        DEFAULT_WGSL_SOURCES.wgsl_coarsened_4x4,
    }
    this.ceilingOverrides = options.ceilingOverrides

    this.cpuRunner = new CpuWasmRunner({
      workerFactory: options.workerFactory,
      calibrateBandwidth: options.calibrateBandwidth ?? true,
    })
    this.webgpuRunner = new WebGpuRunner({ gpu: options.gpu })
  }

  get state(): ComputeKernelSessionState {
    return {
      selectedKernelId: this.selectedKernelId,
      precision: this.precision,
      n: this.n,
      tileSize: this.tileSize,
      warmupRuns: this.warmupRuns,
      timedRuns: this.timedRuns,
      wgslSources: { ...this.wgslSources },
      running: this.running,
      webgpu: this.webgpuRunner.supportStatus,
      history: [...this.history],
      lastError: this.lastError,
      wasmByteLength: this.cpuRunner.wasmByteLength,
    }
  }

  async ready(): Promise<void> {
    if (!this.readyPromise) {
      this.readyPromise = Promise.all([
        this.cpuRunner.ready(),
        this.webgpuRunner.probe(),
      ]).then(() => {
        this.emit()
      })
    }
    return this.readyPromise
  }

  selectKernel(kernelId: KernelId): void {
    const preset = this.getPreset(kernelId)
    this.selectedKernelId = preset.id
    if (!preset.supportedPrecisions.includes(this.precision)) {
      this.precision = preset.supportedPrecisions[0]!
    }
    this.lastError = null
    this.savePersistedKnobs()
    this.emit()
  }

  setPrecision(precision: KernelPrecision): void {
    const preset = this.getPreset(this.selectedKernelId)
    if (!preset.supportedPrecisions.includes(precision)) {
      return
    }
    this.precision = precision
    this.savePersistedKnobs()
    this.emit()
  }

  setMatrixSize(n: number): void {
    const clamped = Math.max(1, Math.min(1024, Math.trunc(n)))
    if (!Number.isFinite(clamped)) return
    this.n = clamped
    this.savePersistedKnobs()
    this.emit()
  }

  setTileSize(tileSize: CpuTileSize): void {
    const normalized = normalizeTileSize(tileSize, this.tileSize)
    this.tileSize = normalized
    this.lastError = null
    this.savePersistedKnobs()
    this.emit()
  }

  setWgslSource(kernelId: WebGpuKernelId, source: string): void {
    this.wgslSources[kernelId] = source
    this.lastError = null
    this.savePersistedWgsl(kernelId, source)
    this.emit()
  }

  resetWgslSource(kernelId?: WebGpuKernelId): void {
    if (kernelId) {
      this.wgslSources[kernelId] = DEFAULT_WGSL_SOURCES[kernelId]
      this.removePersistedWgsl(kernelId)
    } else {
      this.wgslSources = { ...DEFAULT_WGSL_SOURCES }
      this.removePersistedWgsl('wgsl_naive')
      this.removePersistedWgsl('wgsl_workgroup_tiled')
      this.removePersistedWgsl('wgsl_coarsened_4x4')
    }
    this.lastError = null
    this.emit()
  }

  evaluateMission(): KernelMissionEvaluation | null {
    if (!this.mission) return null
    return this.mission.evaluate(this.state)
  }

  clearHistory(): void {
    this.history = []
    this.lastError = null
    this.emit()
  }

  async run(options: KernelRunOptions = {}): Promise<KernelRunResult> {
    await this.ready()

    const kernelId = options.kernelId ?? this.selectedKernelId
    const preset = this.getPreset(kernelId)
    const requestedPrecision = options.precision ?? this.precision
    const precision = preset.supportedPrecisions.includes(requestedPrecision)
      ? requestedPrecision
      : preset.supportedPrecisions[0]!
    const n = Math.max(1, Math.min(1024, Math.trunc(options.n ?? this.n)))
    const tileSize = normalizeTileSize(options.tileSize, this.tileSize)
    const warmupRuns = Math.max(1, Math.trunc(options.warmupRuns ?? this.warmupRuns))
    const timedRuns = Math.max(5, Math.trunc(options.timedRuns ?? this.timedRuns))

    this.selectedKernelId = kernelId
    this.precision = precision
    this.n = n
    this.tileSize = tileSize
    this.savePersistedKnobs()
    this.running = true
    this.lastError = null
    this.emit()

    try {
      const dataset = this.getOrComputeDataset(n)
      const wgslSource = isWebGpuKernel(kernelId)
        ? (options.wgslSource ?? this.wgslSources[kernelId])
        : undefined
      if (isWebGpuKernel(kernelId) && options.wgslSource !== undefined) {
        this.wgslSources[kernelId] = options.wgslSource
        this.savePersistedWgsl(kernelId, options.wgslSource)
      }

      let cOutput: Float64Array | Float32Array
      let samplesMs: readonly number[]
      let actualWarmup: number
      let executionContext: KernelRunResult['executionContext']
      let timingSource: KernelRunResult['timingSource']
      let wasmByteLength: number | undefined
      let shaderCompileMs: number | undefined
      let wgslDiagnostics: KernelRunResult['wgslDiagnostics']

      if (isWebGpuKernel(kernelId)) {
        const gpuOut = await this.webgpuRunner.run({
          wgslSource: wgslSource!,
          n,
          aF64: dataset.a,
          bF64: dataset.b,
          warmupRuns,
          timedRuns,
        })
        cOutput = gpuOut.cOutput
        samplesMs = gpuOut.samplesMs
        actualWarmup = gpuOut.warmupRuns
        executionContext = 'webgpu-device'
        timingSource = gpuOut.timingSource
        shaderCompileMs = gpuOut.shaderCompileMs
        wgslDiagnostics = gpuOut.diagnostics
      } else {
        const cpuOut = await this.cpuRunner.run({
          kernelId: kernelId as CpuKernelId,
          precision,
          n,
          tileSize,
          aF64: dataset.a,
          bF64: dataset.b,
          warmupRuns,
          timedRuns,
        })
        cOutput = cpuOut.cOutput
        samplesMs = cpuOut.samplesMs
        actualWarmup = cpuOut.warmupRuns
        executionContext = cpuOut.executionContext
        timingSource = 'cpu-perf-now'
        wasmByteLength = cpuOut.wasmByteLength
      }

      const timing = computeTimingStats(samplesMs, n, actualWarmup)
      const accuracy = verifyFrobeniusAccuracy(cOutput, dataset.referenceF64, precision)
      const { layout, effectiveBytes, arithmeticIntensity } = describeMemoryAndIntensity(
        kernelId,
        precision,
        n,
        { tileSize, wgslSource },
      )

      const runId = this.nextRunId++
      const runLabel = formatRunLabel(preset, tileSize)
      const ceilings = this.computeActiveCeilings(preset.backend, precision, timing.gflops, arithmeticIntensity)
      const rooflinePoint = buildRooflinePoint({
        runId,
        kernelId,
        label: runLabel,
        backend: preset.backend,
        precision,
        n,
        arithmeticIntensity,
        effectiveBytes,
        flops: timing.flops,
        gflops: timing.gflops,
        passedAccuracy: accuracy.passed,
        isLatest: true,
        ceilings,
      })

      const baselineGflops = this.findBaselineGflops(preset.backend, precision, n, kernelId, timing.gflops)
      const speedupVsBaseline = baselineGflops > 0 ? timing.gflops / baselineGflops : 1

      const result: KernelRunResult = {
        runId,
        kernelId,
        label: runLabel,
        backend: preset.backend,
        precision,
        n,
        tileSize,
        timing,
        accuracy,
        rooflinePoint,
        memoryLayout: layout,
        executionContext,
        timingSource,
        wasmByteLength,
        shaderCompileMs,
        wgslDiagnostics,
        speedupVsBaseline,
      }

      this.history.push(result)
      this.recomputeHistoryRooflineAndSpeedups()
      return this.history.at(-1)!
    } catch (err) {
      const msg =
        err instanceof WgslCompilationError
          ? err.message
          : err instanceof Error
            ? err.message
            : String(err)
      this.lastError = msg
      throw err
    } finally {
      this.running = false
      this.emit()
    }
  }

  async runLadder(backend?: KernelBackend): Promise<readonly KernelRunResult[]> {
    await this.ready()
    const targetBackend =
      backend ?? (isWebGpuKernel(this.selectedKernelId) ? 'webgpu' : 'wasm-cpu')

    const ids: readonly KernelId[] =
      targetBackend === 'webgpu'
        ? ['wgsl_naive', 'wgsl_workgroup_tiled', 'wgsl_coarsened_4x4']
        : ['naive_ijk', 'reordered_ikj', 'tiled_b32', 'simd128']

    const results: KernelRunResult[] = []
    for (const id of ids) {
      const res = await this.run({ kernelId: id })
      results.push(res)
    }
    return results
  }

  panels(): readonly Panel[] {
    const latest = this.history.at(-1)
    const activePreset = this.getPreset(this.selectedKernelId)
    const activeWgsl = isWebGpuKernel(this.selectedKernelId)
      ? this.wgslSources[this.selectedKernelId]
      : undefined
    const activeLayoutInfo = describeMemoryAndIntensity(
      this.selectedKernelId,
      this.precision,
      this.n,
      { tileSize: this.tileSize, wgslSource: activeWgsl },
    )
    const ceilings = this.computeActiveCeilings(activePreset.backend, this.precision)

    const timingPanel: TimingPanel = {
      id: 'timing',
      kind: 'table',
      title: 'Execution Timing & Throughput',
      subtitle: `Warmup ${this.warmupRuns}× + ${this.timedRuns}× performance.now() runs · 2N³ = ${(2 * this.n ** 3).toLocaleString('en-US')} FLOPs`,
      columns: ['Kernel', 'Track', 'Prec', 'N', 'Median', '±Std', 'GFLOP/s', 'Speedup'],
      rows: [...this.history].reverse().map((entry, idx) => ({
        cells: [
          entry.label,
          entry.backend === 'webgpu' ? 'WebGPU' : 'Wasm',
          entry.precision.toUpperCase(),
          String(entry.n),
          `${entry.timing.medianMs.toFixed(2)} ms`,
          `±${entry.timing.stdDevMs.toFixed(2)}`,
          entry.timing.gflops.toFixed(2),
          `${entry.speedupVsBaseline.toFixed(2)}×`,
        ],
        tone: !entry.accuracy.passed
          ? 'bad'
          : idx === 0
            ? 'good'
            : entry.speedupVsBaseline >= 2
              ? 'good'
              : 'neutral',
      })),
      emptyText: 'No kernel runs recorded yet. Click "Run Kernel" or "Run Optimization Ladder".',
      latest: latest?.timing,
    }

    const accuracyPanel: AccuracyPanel = {
      id: 'accuracy',
      kind: 'fields',
      title: 'Numerical Accuracy (vs FP64 Reference)',
      subtitle: 'Frobenius relative error ||C − C_ref||_F / ||C_ref||_F',
      latest: latest?.accuracy,
      fields: latest
        ? [
            {
              key: 'Verification Verdict',
              value: latest.accuracy.passed
                ? `PASS (${latest.precision.toUpperCase()} < ${latest.accuracy.threshold.toExponential(0)})`
                : `FAIL (exceeded ${latest.accuracy.threshold.toExponential(0)})`,
              tone: latest.accuracy.passed ? 'good' : 'bad',
            },
            {
              key: 'Frobenius Rel Error',
              value: latest.accuracy.frobeniusRelError.toExponential(3),
              tone: latest.accuracy.passed ? 'good' : 'bad',
            },
            {
              key: 'Max |C_ij − C_ref,ij|',
              value: latest.accuracy.maxAbsError.toExponential(3),
            },
            {
              key: 'Reference ||C_ref||_F',
              value: latest.accuracy.referenceFrobeniusNorm.toFixed(4),
              sub: `Golden FP64 ikj reference (${latest.n}×${latest.n})`,
            },
          ]
        : [
            {
              key: 'Verification Verdict',
              value: 'Pending first kernel run',
              tone: 'warn',
            },
            {
              key: 'Acceptance Thresholds',
              value: 'FP64 < 1e-12 · FP32 < 1e-5',
            },
          ],
    }

    const points = this.history.map((entry, idx) =>
      buildRooflinePoint({
        runId: entry.runId,
        kernelId: entry.kernelId,
        label: entry.label,
        backend: entry.backend,
        precision: entry.precision,
        n: entry.n,
        arithmeticIntensity: entry.rooflinePoint.arithmeticIntensity,
        effectiveBytes: entry.rooflinePoint.effectiveBytes,
        flops: entry.timing.flops,
        gflops: entry.timing.gflops,
        passedAccuracy: entry.accuracy.passed,
        isLatest: idx === this.history.length - 1,
        ceilings,
      }),
    )

    const latestPoint = points.at(-1)
    const rooflinePanel: RooflinePanel = {
      id: 'roofline',
      kind: 'roofline',
      title: 'Roofline Model (I, GFLOP/s)',
      subtitle: `Peak BW ${ceilings.peakBandwidthGBps.toFixed(1)} GB/s · Ridge I* = ${ceilings.ridgePointFlopsPerByte.toFixed(2)} FLOP/B`,
      ceilings,
      points,
      fields: [
        {
          key: 'Memory Bandwidth Ceiling',
          value: `${ceilings.peakBandwidthGBps.toFixed(1)} GB/s`,
          sub: ceilings.calibratedFromHardware ? 'STREAM triad calibrated' : 'Reference profile',
        },
        {
          key: 'Compute Roof (Active)',
          value: `${ceilings.activeComputePeakGflops.toFixed(1)} GFLOP/s`,
        },
        {
          key: 'Ridge Point (I*)',
          value: `${ceilings.ridgePointFlopsPerByte.toFixed(2)} FLOP/Byte`,
        },
        {
          key: 'Current Regime',
          value: latestPoint
            ? `${latestPoint.regime} (I = ${latestPoint.arithmeticIntensity.toFixed(2)} FLOP/B · ${latestPoint.pctOfRoof.toFixed(0)}% of roof)`
            : `Projected I = ${activeLayoutInfo.arithmeticIntensity.toFixed(2)} FLOP/B`,
          tone: latestPoint?.regime === 'compute-bound' ? 'good' : 'warn',
        },
      ],
    }

    const layout = activeLayoutInfo.layout
    const spillsL1 = layout.localityPattern === 'l1-spill-to-l2'
    const memoryLayoutPanel: MemoryLayoutPanel = {
      id: 'memory-layout',
      kind: 'memory-layout',
      title: 'Memory Layout & Cache Locality',
      subtitle: `${formatRunLabel(activePreset, this.tileSize)} · ${this.n}×${this.n} ${this.precision.toUpperCase()} (${formatBytes(layout.totalFootprintBytes)} total A+B+C)`,
      layout,
      fields: [
        {
          key: 'Loop / Dispatch Order',
          value: layout.loopOrder,
        },
        {
          key: 'Inner Access (A / B)',
          value: `A: ${layout.strideA} · B: ${layout.strideB}`,
          tone:
            layout.localityPattern === 'strided-cache-thrash' ||
            layout.localityPattern === 'global-vram-naive' ||
            spillsL1
              ? 'warn'
              : 'good',
        },
        {
          key: 'Tile / Register Blocking',
          value: `${layout.tileShape} (${layout.vectorLanes} lane${layout.vectorLanes === 1 ? '' : 's'})`,
          tone: spillsL1 ? 'warn' : 'neutral',
        },
        {
          key: 'Active Tile Working Set',
          value:
            layout.tileWorkingSetBytes > 0
              ? spillsL1
                ? `${formatBytes(layout.tileWorkingSetBytes)} (exceeds 48 KiB L1d → L2 spill!)`
                : `${formatBytes(layout.tileWorkingSetBytes)} (vs 32–48 KiB L1d / SRAM)`
              : `${formatBytes(layout.totalFootprintBytes)} uncached global stream`,
          tone:
            layout.tileWorkingSetBytes > 0
              ? layout.tileWorkingSetBytes <= L1D_CACHE_CAPACITY_BYTES
                ? 'good'
                : 'warn'
              : 'neutral',
        },
        {
          key: 'Operational Intensity (I)',
          value: `${activeLayoutInfo.arithmeticIntensity.toFixed(2)} FLOP/Byte`,
        },
      ],
    }

    return [timingPanel, accuracyPanel, rooflinePanel, memoryLayoutPanel]
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  dispose(): void {
    this.listeners.clear()
    this.datasetCache.clear()
    this.cpuRunner.dispose()
    this.webgpuRunner.dispose()
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }

  private knobsStorageKey(): string | null {
    if (!this.storagePrefix) return null
    return this.mission
      ? `${this.storagePrefix}:knobs:${this.mission.id}`
      : `${this.storagePrefix}:knobs`
  }

  private wgslStorageKey(kernelId: WebGpuKernelId): string | null {
    if (!this.storagePrefix) return null
    return `${this.storagePrefix}:wgsl:${kernelId}`
  }

  private loadPersistedKnobs(): PersistedKnobs | null {
    const key = this.knobsStorageKey()
    if (!this.storage || !key) return null
    try {
      const raw = this.storage.getItem(key)
      if (!raw) return null
      return JSON.parse(raw) as PersistedKnobs
    } catch {
      return null
    }
  }

  private savePersistedKnobs(): void {
    const key = this.knobsStorageKey()
    if (!this.storage || !key) return
    try {
      const payload: PersistedKnobs = {
        kernelId: this.selectedKernelId,
        precision: this.precision,
        n: this.n,
        tileSize: this.tileSize,
      }
      this.storage.setItem(key, JSON.stringify(payload))
    } catch {
      // ignore quota / storage errors
    }
  }

  private loadPersistedWgsl(kernelId: WebGpuKernelId): string | null {
    const key = this.wgslStorageKey(kernelId)
    if (!this.storage || !key) return null
    try {
      return this.storage.getItem(key)
    } catch {
      return null
    }
  }

  private savePersistedWgsl(kernelId: WebGpuKernelId, source: string): void {
    const key = this.wgslStorageKey(kernelId)
    if (!this.storage || !key) return
    try {
      if (source === DEFAULT_WGSL_SOURCES[kernelId]) {
        this.storage.removeItem(key)
      } else {
        this.storage.setItem(key, source)
      }
    } catch {
      // ignore quota / storage errors
    }
  }

  private removePersistedWgsl(kernelId: WebGpuKernelId): void {
    const key = this.wgslStorageKey(kernelId)
    if (!this.storage || !key) return
    try {
      this.storage.removeItem(key)
    } catch {
      // ignore storage errors
    }
  }

  private getPreset(id: KernelId): KernelPreset {
    const found = this.presets.find(p => p.id === id)
    if (!found) {
      throw new Error(`Unknown kernel preset "${id}"`)
    }
    return found
  }

  private getOrComputeDataset(n: number): CachedDataset {
    const existing = this.datasetCache.get(n)
    if (existing) return existing
    const { a, b } = fillDeterministicMatricesF64(n)
    const referenceF64 = computeReferenceGemmF64(a, b, n)
    const entry: CachedDataset = { n, a, b, referenceF64 }
    this.datasetCache.set(n, entry)
    return entry
  }

  private findBaselineGflops(
    backend: KernelBackend,
    precision: KernelPrecision,
    n: number,
    currentKernelId: KernelId,
    currentGflops: number,
  ): number {
    const baselineId: KernelId = backend === 'webgpu' ? 'wgsl_naive' : 'naive_ijk'
    const exactMatch = this.history.find(
      h => h.kernelId === baselineId && h.precision === precision && h.n === n,
    )
    if (exactMatch) return exactMatch.timing.gflops
    if (currentKernelId === baselineId && precision === 'f64') return currentGflops

    const crossPrecisionBaseline = this.history.find(
      h => h.kernelId === baselineId && h.n === n,
    )
    if (crossPrecisionBaseline) return crossPrecisionBaseline.timing.gflops
    if (currentKernelId === baselineId) return currentGflops

    const sameSizeAndPrec = this.history.find(
      h => h.backend === backend && h.precision === precision && h.n === n,
    )
    if (sameSizeAndPrec) return sameSizeAndPrec.timing.gflops

    const sameSizeAnyPrec = this.history.find(h => h.backend === backend && h.n === n)
    return sameSizeAnyPrec ? sameSizeAnyPrec.timing.gflops : currentGflops
  }

  private computeActiveCeilings(
    backend: KernelBackend,
    precision: KernelPrecision,
    extraGflops?: number,
    extraIntensity?: number,
  ) {
    let maxSimd: number | null = null
    let maxGpu: number | null = null
    let maxImpliedBw = this.cpuRunner.calibratedBandwidthGBps ?? 0

    for (const h of this.history) {
      if (h.backend === 'wasm-cpu' && h.precision === precision) {
        if (maxSimd === null || h.timing.gflops > maxSimd) maxSimd = h.timing.gflops
      }
      if (h.backend === 'webgpu') {
        if (maxGpu === null || h.timing.gflops > maxGpu) maxGpu = h.timing.gflops
      }
      if (h.rooflinePoint.arithmeticIntensity <= 2.5) {
        const implied = h.timing.gflops / Math.max(h.rooflinePoint.arithmeticIntensity, 0.05)
        if (implied > maxImpliedBw) maxImpliedBw = implied * 1.08
      }
    }

    if (extraGflops !== undefined) {
      if (backend === 'webgpu') {
        maxGpu = Math.max(maxGpu ?? 0, extraGflops)
      } else {
        maxSimd = Math.max(maxSimd ?? 0, extraGflops)
      }
      if (extraIntensity !== undefined && extraIntensity <= 2.5) {
        maxImpliedBw = Math.max(maxImpliedBw, (extraGflops / Math.max(extraIntensity, 0.05)) * 1.08)
      }
    }

    const calibratedBw =
      this.cpuRunner.calibratedBandwidthGBps !== null
        ? Math.max(this.cpuRunner.calibratedBandwidthGBps, maxImpliedBw)
        : maxImpliedBw > 0
          ? maxImpliedBw
          : null

    return computeRooflineCeilings({
      backend,
      precision,
      calibratedBandwidthGBps: calibratedBw,
      observedSimdGflops: maxSimd,
      observedWebGpuGflops: maxGpu,
      overrides: this.ceilingOverrides,
    })
  }

  private recomputeHistoryRooflineAndSpeedups(): void {
    this.history = this.history.map((entry, idx) => {
      const ceilings = this.computeActiveCeilings(entry.backend, entry.precision)
      const rooflinePoint = buildRooflinePoint({
        runId: entry.runId,
        kernelId: entry.kernelId,
        label: entry.label,
        backend: entry.backend,
        precision: entry.precision,
        n: entry.n,
        arithmeticIntensity: entry.rooflinePoint.arithmeticIntensity,
        effectiveBytes: entry.rooflinePoint.effectiveBytes,
        flops: entry.timing.flops,
        gflops: entry.timing.gflops,
        passedAccuracy: entry.accuracy.passed,
        isLatest: idx === this.history.length - 1,
        ceilings,
      })
      const baseline = this.findBaselineGflops(
        entry.backend,
        entry.precision,
        entry.n,
        entry.kernelId,
        entry.timing.gflops,
      )
      return {
        ...entry,
        rooflinePoint,
        speedupVsBaseline: baseline > 0 ? entry.timing.gflops / baseline : 1,
      }
    })
  }
}

export function createKernelSession(options: KernelSessionOptions = {}): ComputeKernelSession {
  return new KernelBenchmarkSession(options)
}
