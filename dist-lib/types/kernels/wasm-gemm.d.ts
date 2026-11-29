import type { CpuKernelId, KernelPrecision } from './types.js';
export type WasmGemmExportName = `gemm_${KernelPrecision}_${CpuKernelId}`;
export interface FreestandingGemmWasmExports {
    gemm_f64_naive_ijk(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f64_reordered_ikj(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f64_tiled_b32(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f64_simd128(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f32_naive_ijk(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f32_reordered_ikj(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f32_tiled_b32(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    gemm_f32_simd128(aPtr: number, bPtr: number, cPtr: number, n: number): void;
    stream_triad_f64(aPtr: number, bPtr: number, cPtr: number, len: number): void;
}
/**
 * Builds the freestanding ~5.4 KB wasm32 + simd128 micro-kernel binary
 * parameterized by outer cache-blocking tile size `tileSize` (default 32).
 * Zero WASI, zero libc, zero JSPI — imports only `env.memory`.
 */
export declare function buildFreestandingGemmWasmBinary(tileSize?: number): Uint8Array;
export declare function getWasmGemmExportName(precision: KernelPrecision, kernelId: CpuKernelId): WasmGemmExportName;
export declare function instantiateFreestandingGemmWasm(memory: WebAssembly.Memory, tileSize?: number): {
    readonly bytes: Uint8Array;
    readonly exports: FreestandingGemmWasmExports;
};
