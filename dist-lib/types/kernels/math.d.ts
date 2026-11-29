import type { AccuracyReport, KernelBackend, KernelId, KernelPrecision, MemoryLayoutSummary, RooflineCeilings, RooflinePoint, TimingStats } from './types.js';
export declare const ACCURACY_THRESHOLDS: Readonly<Record<KernelPrecision, number>>;
/**
 * Deterministic, full-rank pseudo-random test matrices (sin/cos Golden-angle lattice)
 * bounded in [-1, 1] so condition numbers stay well-behaved across all N without RNG state drift.
 */
export declare function fillDeterministicMatricesF64(n: number): {
    readonly a: Float64Array;
    readonly b: Float64Array;
};
/**
 * Independent pure-JS FP64 reference GEMM (ikj unit-stride order) used as the ground truth
 * for both CPU Wasm (FP64 & FP32) and WebGPU WGSL (FP32) verification.
 */
export declare function computeReferenceGemmF64(a: Float64Array, b: Float64Array, n: number): Float64Array;
/**
 * Computes Frobenius relative error ||C - C_ref||_F / ||C_ref||_F in double precision.
 * Any NaN or Infinity immediately fails verification.
 */
export declare function verifyFrobeniusAccuracy(actual: Float64Array | Float32Array, reference: Float64Array, precision: KernelPrecision): AccuracyReport;
/**
 * Computes median, mean, sample standard deviation, and sustained 2N^3 GFLOP/s
 * across >= 5 timed samples.
 */
export declare function computeTimingStats(samplesMs: readonly number[], n: number, warmupRuns: number): TimingStats;
export interface WgslStaticFeatures {
    readonly usesWorkgroupShared: boolean;
    readonly detectedTileSize: number;
    readonly threadCoarsening: number;
}
export declare function analyzeWgslSource(source: string): WgslStaticFeatures;
export declare const L1D_CACHE_CAPACITY_BYTES = 49152;
export interface DescribeMemoryOptions {
    readonly tileSize?: number;
    readonly wgslSource?: string;
}
/**
 * Models effective memory hierarchy traffic and memory-access geometry for each GEMM kernel
 * so learners watch operational intensity I (FLOP/B) progress rightward as locality improves,
 * or regress if tile working sets overflow the 48 KiB L1d cache!
 */
export declare function describeMemoryAndIntensity(kernelId: KernelId, precision: KernelPrecision, n: number, optionsOrWgsl?: string | DescribeMemoryOptions): {
    readonly layout: MemoryLayoutSummary;
    readonly effectiveBytes: number;
    readonly arithmeticIntensity: number;
};
export declare function computeRooflineCeilings(params: {
    readonly backend: KernelBackend;
    readonly precision: KernelPrecision;
    readonly calibratedBandwidthGBps: number | null;
    readonly observedSimdGflops: number | null;
    readonly observedWebGpuGflops: number | null;
    readonly overrides?: Partial<{
        readonly peakBandwidthGBps: number;
        readonly cpuScalarPeakGflops: number;
        readonly cpuSimdPeakGflops: number;
        readonly webgpuComputePeakGflops: number;
    }>;
}): RooflineCeilings;
export declare function buildRooflinePoint(params: {
    readonly runId: number;
    readonly kernelId: KernelId;
    readonly label: string;
    readonly backend: KernelBackend;
    readonly precision: KernelPrecision;
    readonly n: number;
    readonly arithmeticIntensity: number;
    readonly effectiveBytes: number;
    readonly flops: number;
    readonly gflops: number;
    readonly passedAccuracy: boolean;
    readonly isLatest: boolean;
    readonly ceilings: RooflineCeilings;
}): RooflinePoint;
export declare function formatBytes(bytes: number): string;
