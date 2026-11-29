/**
 * @malsuryc/sandbox/kernels — ComputeKernelSession & didact-inspired Panel[] contract
 *
 * Strictly decoupled from Engine A (`src/engine/*`) so CPU Wasm SIMD128 and WebGPU WGSL
 * micro-kernel benchmarking merges cleanly alongside cluster simulation work.
 */
export type KernelBackend = 'wasm-cpu' | 'webgpu';
export type KernelPrecision = 'f64' | 'f32';
export type CpuTileSize = 8 | 16 | 32 | 64 | 128;
export declare const CPU_TILE_SIZES: readonly CpuTileSize[];
export type CpuKernelId = 'naive_ijk' | 'reordered_ikj' | 'tiled_b32' | 'simd128';
export type WebGpuKernelId = 'wgsl_naive' | 'wgsl_workgroup_tiled' | 'wgsl_coarsened_4x4';
export type KernelId = CpuKernelId | WebGpuKernelId;
export type PanelTone = 'neutral' | 'good' | 'warn' | 'bad';
export type PanelId = 'timing' | 'accuracy' | 'roofline' | 'memory-layout';
export interface PanelField {
    readonly key: string;
    readonly value: string;
    readonly sub?: string;
    readonly tone?: PanelTone;
}
export interface PanelTableRow {
    readonly cells: readonly string[];
    readonly tone?: PanelTone;
}
export interface KernelPreset {
    readonly id: KernelId;
    readonly backend: KernelBackend;
    readonly title: string;
    readonly shortLabel: string;
    readonly stepNumber: number;
    readonly summary: string;
    readonly optimizationHint: string;
    readonly supportedPrecisions: readonly KernelPrecision[];
    readonly sourceLanguage: 'c-wasm-simd128' | 'wgsl';
    readonly sourceCode: string;
    readonly editable: boolean;
}
export interface TimingStats {
    readonly warmupRuns: number;
    readonly timedRuns: number;
    readonly samplesMs: readonly number[];
    readonly medianMs: number;
    readonly meanMs: number;
    readonly stdDevMs: number;
    readonly minMs: number;
    readonly maxMs: number;
    /** Exact dense GEMM floating-point operations: 2 * N^3 (N^3 mul + N^3 add). */
    readonly flops: number;
    /** Sustained throughput computed from medianMs: (2 * N^3) / (medianMs * 1e6). */
    readonly gflops: number;
}
export interface AccuracyReport {
    readonly precision: KernelPrecision;
    /** ||C - C_ref||_F / ||C_ref||_F computed in FP64 against an independent FP64 GEMM reference. */
    readonly frobeniusRelError: number;
    /** Strict acceptance bound: 1e-12 for FP64, 1e-5 for FP32. */
    readonly threshold: number;
    readonly maxAbsError: number;
    readonly referenceFrobeniusNorm: number;
    readonly diffFrobeniusNorm: number;
    readonly nonFiniteCount: number;
    readonly passed: boolean;
}
export type RooflineRegime = 'memory-bound' | 'compute-bound';
export interface RooflineCeilings {
    /** Empirical or configured memory streaming bandwidth ceiling in GB/s (10^9 B/s). */
    readonly peakBandwidthGBps: number;
    /** Single-core scalar FMA/mul-add ceiling in GFLOP/s. */
    readonly cpuScalarPeakGflops: number;
    /** Single-core 128-bit SIMD vector ceiling in GFLOP/s (f64x2 / f32x4). */
    readonly cpuSimdPeakGflops: number;
    /** GPU shader compute ceiling in GFLOP/s when WebGPU is active. */
    readonly webgpuComputePeakGflops: number;
    /** Active horizontal compute roof for the current backend & precision. */
    readonly activeComputePeakGflops: number;
    /** Ridge point I* = activeComputePeakGflops / peakBandwidthGBps (FLOP/byte). */
    readonly ridgePointFlopsPerByte: number;
    readonly calibratedFromHardware: boolean;
}
export interface RooflinePoint {
    readonly runId: number;
    readonly kernelId: KernelId;
    readonly label: string;
    readonly backend: KernelBackend;
    readonly precision: KernelPrecision;
    readonly n: number;
    /** Operational intensity I = flops / effectiveBytes (FLOP/byte). */
    readonly arithmeticIntensity: number;
    readonly effectiveBytes: number;
    readonly flops: number;
    readonly gflops: number;
    /** Roofline bound at I: min(peakBandwidthGBps * I, activeComputePeakGflops). */
    readonly roofBoundGflops: number;
    readonly pctOfRoof: number;
    readonly regime: RooflineRegime;
    readonly passedAccuracy: boolean;
    readonly isLatest: boolean;
}
export type LocalityPattern = 'strided-cache-thrash' | 'unit-stride-stream' | 'l1-tiled-block' | 'l1-tiled-simd128' | 'l1-spill-to-l2' | 'global-vram-naive' | 'workgroup-shared-tile' | 'workgroup-coarsened-4x4';
export interface MemoryLayoutSummary {
    readonly kernelId: KernelId;
    readonly backend: KernelBackend;
    readonly precision: KernelPrecision;
    readonly n: number;
    readonly elementBytes: 4 | 8;
    readonly singleMatrixBytes: number;
    readonly totalFootprintBytes: number;
    readonly loopOrder: string;
    readonly strideA: string;
    readonly strideB: string;
    readonly strideC: string;
    readonly tileShape: string;
    readonly vectorLanes: number;
    readonly tileWorkingSetBytes: number;
    readonly localityPattern: LocalityPattern;
    readonly notes: readonly string[];
}
export interface WgslCompilationDiagnostic {
    readonly severity: 'error' | 'warning' | 'info';
    readonly line: number;
    readonly column: number;
    readonly message: string;
}
export interface KernelRunResult {
    readonly runId: number;
    readonly kernelId: KernelId;
    readonly label: string;
    readonly backend: KernelBackend;
    readonly precision: KernelPrecision;
    readonly n: number;
    readonly tileSize: CpuTileSize;
    readonly timing: TimingStats;
    readonly accuracy: AccuracyReport;
    readonly rooflinePoint: RooflinePoint;
    readonly memoryLayout: MemoryLayoutSummary;
    readonly executionContext: 'dedicated-worker' | 'inline-wasm' | 'webgpu-device';
    readonly timingSource?: 'cpu-perf-now' | 'gpu-timestamp-query' | 'gpu-queue-fence';
    readonly wasmByteLength?: number;
    readonly shaderCompileMs?: number;
    readonly wgslDiagnostics?: readonly WgslCompilationDiagnostic[];
    readonly speedupVsBaseline: number;
}
export interface TimingPanel {
    readonly id: 'timing';
    readonly kind: 'table';
    readonly title: string;
    readonly subtitle: string;
    readonly columns: readonly string[];
    readonly rows: readonly PanelTableRow[];
    readonly emptyText: string;
    readonly latest?: TimingStats;
}
export interface AccuracyPanel {
    readonly id: 'accuracy';
    readonly kind: 'fields';
    readonly title: string;
    readonly subtitle: string;
    readonly fields: readonly PanelField[];
    readonly latest?: AccuracyReport;
}
export interface RooflinePanel {
    readonly id: 'roofline';
    readonly kind: 'roofline';
    readonly title: string;
    readonly subtitle: string;
    readonly ceilings: RooflineCeilings;
    readonly points: readonly RooflinePoint[];
    readonly fields: readonly PanelField[];
}
export interface MemoryLayoutPanel {
    readonly id: 'memory-layout';
    readonly kind: 'memory-layout';
    readonly title: string;
    readonly subtitle: string;
    readonly layout: MemoryLayoutSummary;
    readonly fields: readonly PanelField[];
}
/**
 * didact-inspired structured inspector panels (`timing`, `accuracy`, `roofline`, `memory-layout`)
 * so both standalone Arena chrome and embedded host shells can render kernel state deterministically.
 */
export type Panel = TimingPanel | AccuracyPanel | RooflinePanel | MemoryLayoutPanel;
export interface KernelRunOptions {
    readonly kernelId?: KernelId;
    readonly precision?: KernelPrecision;
    readonly n?: number;
    readonly tileSize?: CpuTileSize;
    readonly warmupRuns?: number;
    readonly timedRuns?: number;
    /** Optional custom WGSL compute shader override when running on the WebGPU track. */
    readonly wgslSource?: string;
}
export interface WebGpuSupportStatus {
    readonly available: boolean;
    readonly adapterLabel: string;
    readonly timestampQuery?: boolean;
    readonly reason?: string;
}
export interface KernelMissionCheckpoint {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
}
export interface KernelMissionCheckStatus {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
    readonly passed: boolean;
}
export interface KernelMissionEvaluation {
    readonly completed: boolean;
    readonly checkpoints: readonly KernelMissionCheckStatus[];
    readonly summary: string;
}
export interface KernelMissionSpec {
    readonly id: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly summary: string;
    readonly objective: string;
    readonly initialKernelId?: KernelId;
    readonly initialPrecision?: KernelPrecision;
    readonly initialMatrixSize?: number;
    readonly initialTileSize?: CpuTileSize;
    readonly hints: readonly string[];
    readonly checkpoints: readonly KernelMissionCheckpoint[];
    evaluate(state: ComputeKernelSessionState): KernelMissionEvaluation;
}
export interface ComputeKernelSessionState {
    readonly selectedKernelId: KernelId;
    readonly precision: KernelPrecision;
    readonly n: number;
    readonly tileSize: CpuTileSize;
    readonly warmupRuns: number;
    readonly timedRuns: number;
    readonly wgslSources: Readonly<Record<WebGpuKernelId, string>>;
    readonly running: boolean;
    readonly webgpu: WebGpuSupportStatus;
    readonly history: readonly KernelRunResult[];
    readonly lastError: string | null;
    readonly wasmByteLength: number;
}
export interface ComputeKernelSession {
    readonly state: ComputeKernelSessionState;
    readonly presets: readonly KernelPreset[];
    readonly mission: KernelMissionSpec | null;
    ready(): Promise<void>;
    selectKernel(kernelId: KernelId): void;
    setPrecision(precision: KernelPrecision): void;
    setMatrixSize(n: number): void;
    setTileSize(tileSize: CpuTileSize): void;
    setWgslSource(kernelId: WebGpuKernelId, source: string): void;
    resetWgslSource(kernelId?: WebGpuKernelId): void;
    run(options?: KernelRunOptions): Promise<KernelRunResult>;
    runLadder(backend?: KernelBackend): Promise<readonly KernelRunResult[]>;
    evaluateMission(): KernelMissionEvaluation | null;
    clearHistory(): void;
    panels(): readonly Panel[];
    subscribe(listener: () => void): () => void;
    dispose(): void;
}
