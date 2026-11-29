import { formatBytes, L1D_CACHE_CAPACITY_BYTES } from './math.ts'
import type { CpuTileSize, KernelPrecision, KernelPreset, WebGpuKernelId } from './types.ts'

export const WGSL_NAIVE_SHADER = `// WebGPU Track · Step 1: Naive Global-Memory GEMM (FP32)
// Live-editable! Click "Run Kernel" (or Ctrl/Cmd+Enter) to recompile in milliseconds.
struct Dims {
  n: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> c: array<f32>;

@compute @workgroup_size(16, 16, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let row = gid.y;
  let col = gid.x;
  let n = dims.n;
  if (row >= n || col >= n) {
    return;
  }

  var acc: f32 = 0.0;
  for (var k: u32 = 0u; k < n; k = k + 1u) {
    acc = acc + a[row * n + k] * b[k * n + col];
  }
  c[row * n + col] = acc;
}
`

export const WGSL_WORKGROUP_TILED_SHADER = `// WebGPU Track · Step 2: 16×16 Shared-Memory Tiled GEMM (var<workgroup>)
// Each 16×16 workgroup stages A & B tiles in on-chip SRAM, cutting VRAM reads 16×!
struct Dims {
  n: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

const TILE: u32 = 16u;

@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> c: array<f32>;

var<workgroup> tileA: array<f32, 256>;
var<workgroup> tileB: array<f32, 256>;

@compute @workgroup_size(16, 16, 1)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let row = gid.y;
  let col = gid.x;
  let localRow = lid.y;
  let localCol = lid.x;
  let n = dims.n;

  var acc: f32 = 0.0;
  let numTiles = (n + TILE - 1u) / TILE;

  for (var t: u32 = 0u; t < numTiles; t = t + 1u) {
    let aCol = t * TILE + localCol;
    let bRow = t * TILE + localRow;

    if (row < n && aCol < n) {
      tileA[localRow * TILE + localCol] = a[row * n + aCol];
    } else {
      tileA[localRow * TILE + localCol] = 0.0;
    }

    if (bRow < n && col < n) {
      tileB[localRow * TILE + localCol] = b[bRow * n + col];
    } else {
      tileB[localRow * TILE + localCol] = 0.0;
    }

    workgroupBarrier();

    for (var k: u32 = 0u; k < TILE; k = k + 1u) {
      acc = acc + tileA[localRow * TILE + k] * tileB[k * TILE + localCol];
    }

    workgroupBarrier();
  }

  if (row < n && col < n) {
    c[row * n + col] = acc;
  }
}
`

export const DEFAULT_WGSL_SOURCES: Readonly<Record<WebGpuKernelId, string>> = {
  wgsl_naive: WGSL_NAIVE_SHADER,
  wgsl_workgroup_tiled: WGSL_WORKGROUP_TILED_SHADER,
}

const C_NAIVE_IJK = `// Freestanding wasm32 · Step 1: Naive i-j-k Dot-Product GEMM
// Inner k-loop jumps N elements per step in B[k * N + j] → L1d cache thrashing.
void gemm_naive_ijk(const scalar_t* restrict A,
                    const scalar_t* restrict B,
                    scalar_t* restrict C, int N) {
  for (int i = 0; i < N; i++) {
    for (int j = 0; j < N; j++) {
      scalar_t sum = 0;
      for (int k = 0; k < N; k++) {
        sum += A[i * N + k] * B[k * N + j]; // B strides by N * sizeof(scalar_t)!
      }
      C[i * N + j] = sum;
    }
  }
}`

const C_REORDERED_IKJ = `// Freestanding wasm32 · Step 2: Loop-Reordered i-k-j SAXPY GEMM
// Hoists A[i, k] into a register and streams B[k, 0..N) & C[i, 0..N) at unit stride.
void gemm_reordered_ikj(const scalar_t* restrict A,
                        const scalar_t* restrict B,
                        scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int i = 0; i < N; i++) {
    for (int k = 0; k < N; k++) {
      const scalar_t aik = A[i * N + k];
      for (int j = 0; j < N; j++) {
        C[i * N + j] += aik * B[k * N + j]; // 100% 64B cache-line utilization
      }
    }
  }
}`

const C_TILED_B32 = `// Freestanding wasm32 · Step 3: L1 Cache-Blocked 32×32 + 2×2 Scalar Register Tile
// 3 tiles × 32² × 8B = 24 KiB fits inside L1d cache; 2×2 scalar regs cut C stores 32×.
void gemm_tiled_b32(const scalar_t* restrict A,
                    const scalar_t* restrict B,
                    scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int kk = 0; kk < N; kk += 32)
    for (int ii = 0; ii < N; ii += 32)
      for (int jj = 0; jj < N; jj += 32)
        for (int i = ii; i + 1 < min(ii + 32, N); i += 2)
          for (int j = jj; j + 1 < min(jj + 32, N); j += 2) {
            scalar_t c00 = C[i*N+j], c01 = C[i*N+j+1];
            scalar_t c10 = C[(i+1)*N+j], c11 = C[(i+1)*N+j+1];
            for (int k = kk; k < min(kk + 32, N); k++) {
              scalar_t a0 = A[i*N+k], a1 = A[(i+1)*N+k];
              scalar_t b0 = B[k*N+j], b1 = B[k*N+j+1];
              c00 += a0 * b0; c01 += a0 * b1;
              c10 += a1 * b0; c11 += a1 * b1;
            }
            C[i*N+j] = c00; C[i*N+j+1] = c01;
            C[(i+1)*N+j] = c10; C[(i+1)*N+j+1] = c11;
          } // (+ exact edge cleanup for odd N)
}`

const C_SIMD128 = `// Freestanding wasm32 + simd128 · Step 4: L1 32×32 + 4×(2·v128) Micro-Kernel
// 8 × 128-bit vector accumulators (f64x2 / f32x4) saturate dual FMA pipelines!
#include <wasm_simd128.h>

void gemm_simd128(const scalar_t* restrict A,
                  const scalar_t* restrict B,
                  scalar_t* restrict C, int N) {
  zero_v128(C, N * N);
  for (int kk = 0; kk < N; kk += 32)
    for (int ii = 0; ii < N; ii += 32)
      for (int jj = 0; jj < N; jj += 32)
        for (int i = ii; i + 3 < min(ii + 32, N); i += 4)
          for (int j = jj; j + 2*LANES <= min(jj + 32, N); j += 2*LANES) {
            v128_t c00 = wasm_v128_load(&C[(i+0)*N + j]), c01 = wasm_v128_load(&C[(i+0)*N + j + LANES]);
            v128_t c10 = wasm_v128_load(&C[(i+1)*N + j]), c11 = wasm_v128_load(&C[(i+1)*N + j + LANES]);
            v128_t c20 = wasm_v128_load(&C[(i+2)*N + j]), c21 = wasm_v128_load(&C[(i+2)*N + j + LANES]);
            v128_t c30 = wasm_v128_load(&C[(i+3)*N + j]), c31 = wasm_v128_load(&C[(i+3)*N + j + LANES]);
            for (int k = kk; k < min(kk + 32, N); k++) {
              v128_t b0 = wasm_v128_load(&B[k*N + j]);
              v128_t b1 = wasm_v128_load(&B[k*N + j + LANES]);
              v128_t a0 = wasm_v128_load_splat(&A[(i+0)*N + k]);
              v128_t a1 = wasm_v128_load_splat(&A[(i+1)*N + k]);
              v128_t a2 = wasm_v128_load_splat(&A[(i+2)*N + k]);
              v128_t a3 = wasm_v128_load_splat(&A[(i+3)*N + k]);
              c00 = vec_add(c00, vec_mul(a0, b0)); c01 = vec_add(c01, vec_mul(a0, b1));
              c10 = vec_add(c10, vec_mul(a1, b0)); c11 = vec_add(c11, vec_mul(a1, b1));
              c20 = vec_add(c20, vec_mul(a2, b0)); c21 = vec_add(c21, vec_mul(a2, b1));
              c30 = vec_add(c30, vec_mul(a3, b0)); c31 = vec_add(c31, vec_mul(a3, b1));
            }
            wasm_v128_store(&C[(i+0)*N + j], c00); wasm_v128_store(&C[(i+0)*N + j + LANES], c01);
            wasm_v128_store(&C[(i+1)*N + j], c10); wasm_v128_store(&C[(i+1)*N + j + LANES], c11);
            wasm_v128_store(&C[(i+2)*N + j], c20); wasm_v128_store(&C[(i+2)*N + j + LANES], c21);
            wasm_v128_store(&C[(i+3)*N + j], c30); wasm_v128_store(&C[(i+3)*N + j + LANES], c31);
          }
}`

export const KERNEL_PRESETS: readonly KernelPreset[] = [
  {
    id: 'naive_ijk',
    backend: 'wasm-cpu',
    title: '1. Naive i-j-k (Cache-Thrashing)',
    shortLabel: 'naive_ijk',
    stepNumber: 1,
    summary: 'Classic textbook triple loop. Stride-N column walks on B thrash L1d/L2 cache lines.',
    optimizationHint: 'Switch to reordered_ikj to eliminate stride-N jumps in B.',
    supportedPrecisions: ['f64', 'f32'],
    sourceLanguage: 'c-wasm-simd128',
    sourceCode: C_NAIVE_IJK,
    editable: false,
  },
  {
    id: 'reordered_ikj',
    backend: 'wasm-cpu',
    title: '2. Loop-Reordered i-k-j (Unit-Stride)',
    shortLabel: 'reordered_ikj',
    stepNumber: 2,
    summary: 'Hoists A[i,k] and streams B & C contiguously across 64 B cache lines.',
    optimizationHint: 'Tile into 32×32 blocks so A, B, and C stay hot inside L1d cache.',
    supportedPrecisions: ['f64', 'f32'],
    sourceLanguage: 'c-wasm-simd128',
    sourceCode: C_REORDERED_IKJ,
    editable: false,
  },
  {
    id: 'tiled_b32',
    backend: 'wasm-cpu',
    title: '3. L1-Tiled 32×32 (Cache + 2×2 Regs)',
    shortLabel: 'tiled_b32',
    stepNumber: 3,
    summary: 'Blocks 32×32 submatrices (24 KiB FP64 / 12 KiB FP32) inside L1d with 2×2 scalar accumulators.',
    optimizationHint: 'Vectorize inner micro-tile with 128-bit wasm_simd128 (f64x2 / f32x4).',
    supportedPrecisions: ['f64', 'f32'],
    sourceLanguage: 'c-wasm-simd128',
    sourceCode: C_TILED_B32,
    editable: false,
  },
  {
    id: 'simd128',
    backend: 'wasm-cpu',
    title: '4. Wasm SIMD128 Micro-Kernel (v128)',
    shortLabel: 'simd128',
    stepNumber: 4,
    summary: 'L1 32×32 tiling + 8 × v128 register accumulators (4×4 FP64 / 4×8 FP32) saturating SIMD FMA.',
    optimizationHint: 'Toggle FP64 → FP32 to double lanes/vector (f64x2 → f32x4), or try WebGPU WGSL!',
    supportedPrecisions: ['f64', 'f32'],
    sourceLanguage: 'c-wasm-simd128',
    sourceCode: C_SIMD128,
    editable: false,
  },
  {
    id: 'wgsl_naive',
    backend: 'webgpu',
    title: 'GPU 1. WGSL Naive Global VRAM',
    shortLabel: 'wgsl_naive',
    stepNumber: 5,
    summary: '2D compute grid where every invocation reads A and B directly from global storage buffers.',
    optimizationHint: 'Stage 16×16 tiles into var<workgroup> shared SRAM with workgroupBarrier().',
    supportedPrecisions: ['f32'],
    sourceLanguage: 'wgsl',
    sourceCode: WGSL_NAIVE_SHADER,
    editable: true,
  },
  {
    id: 'wgsl_workgroup_tiled',
    backend: 'webgpu',
    title: 'GPU 2. WGSL 16×16 var<workgroup> Tiled',
    shortLabel: 'wgsl_tiled',
    stepNumber: 6,
    summary: 'Cooperative 16×16 shared-memory tiling cuts global VRAM reads 16× and climbs toward GPU compute roof.',
    optimizationHint: 'Live-edit WGSL right in the buffer and re-run — accuracy is verified against FP64!',
    supportedPrecisions: ['f32'],
    sourceLanguage: 'wgsl',
    sourceCode: WGSL_WORKGROUP_TILED_SHADER,
    editable: true,
  },
]

/**
 * Formats the displayed C + wasm_simd128 reference source to reflect the active `precision`
 * and live-tunable `tileSize` (`B in {8, 16, 32, 64, 128}`).
 */
export function formatCpuKernelSource(
  preset: KernelPreset,
  tileSize: CpuTileSize,
  precision: KernelPrecision,
): string {
  if (preset.backend !== 'wasm-cpu') return preset.sourceCode
  const scalarType = precision === 'f64' ? 'double' : 'float'
  const elemBytes = precision === 'f64' ? 8 : 4
  const lanes = precision === 'f64' ? 2 : 4
  const wsBytes = 3 * tileSize * tileSize * elemBytes
  const l1Status =
    wsBytes <= L1D_CACHE_CAPACITY_BYTES
      ? `fits inside 48 KiB L1d`
      : `SPILLS 48 KiB L1d → L2 capacity misses!`

  if (preset.id === 'tiled_b32') {
    return `// Freestanding wasm32 · Step 3: Cache-Blocked ${tileSize}×${tileSize} + 2×2 Scalar Register Tile
// 3 tiles × ${tileSize}² × ${elemBytes}B = ${formatBytes(wsBytes)} (${l1Status})
typedef ${scalarType} scalar_t;
#define TILE_B ${tileSize}

void gemm_tiled(const scalar_t* restrict A,
                const scalar_t* restrict B,
                scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int kk = 0; kk < N; kk += TILE_B)
    for (int ii = 0; ii < N; ii += TILE_B)
      for (int jj = 0; jj < N; jj += TILE_B)
        for (int i = ii; i + 1 < min(ii + TILE_B, N); i += 2)
          for (int j = jj; j + 1 < min(jj + TILE_B, N); j += 2) {
            scalar_t c00 = C[i*N+j], c01 = C[i*N+j+1];
            scalar_t c10 = C[(i+1)*N+j], c11 = C[(i+1)*N+j+1];
            for (int k = kk; k < min(kk + TILE_B, N); k++) {
              scalar_t a0 = A[i*N+k], a1 = A[(i+1)*N+k];
              scalar_t b0 = B[k*N+j], b1 = B[k*N+j+1];
              c00 += a0 * b0; c01 += a0 * b1;
              c10 += a1 * b0; c11 += a1 * b1;
            }
            C[i*N+j] = c00; C[i*N+j+1] = c01;
            C[(i+1)*N+j] = c10; C[(i+1)*N+j+1] = c11;
          } // (+ exact edge cleanup for odd N)
}`
  }

  if (preset.id === 'simd128') {
    const splatFn = precision === 'f64' ? 'wasm_v128_load64_splat' : 'wasm_v128_load32_splat'
    const vecAddFn = precision === 'f64' ? 'wasm_f64x2_add' : 'wasm_f32x4_add'
    const vecMulFn = precision === 'f64' ? 'wasm_f64x2_mul' : 'wasm_f32x4_mul'
    return `// Freestanding wasm32 + simd128 · Step 4: Tile ${tileSize}×${tileSize} + 4×${lanes * 2} v128 Micro-Kernel
// 3 tiles = ${formatBytes(wsBytes)} (${l1Status}) · 8 × v128 (${lanes * 8} ${precision} accumulators)
#include <wasm_simd128.h>
typedef ${scalarType} scalar_t;
#define TILE_B ${tileSize}
#define LANES ${lanes}

void gemm_simd128(const scalar_t* restrict A,
                  const scalar_t* restrict B,
                  scalar_t* restrict C, int N) {
  zero_v128(C, N * N);
  for (int kk = 0; kk < N; kk += TILE_B)
    for (int ii = 0; ii < N; ii += TILE_B)
      for (int jj = 0; jj < N; jj += TILE_B)
        for (int i = ii; i + 3 < min(ii + TILE_B, N); i += 4)
          for (int j = jj; j + 2*LANES <= min(jj + TILE_B, N); j += 2*LANES) {
            v128_t c00 = wasm_v128_load(&C[(i+0)*N + j]), c01 = wasm_v128_load(&C[(i+0)*N + j + LANES]);
            v128_t c10 = wasm_v128_load(&C[(i+1)*N + j]), c11 = wasm_v128_load(&C[(i+1)*N + j + LANES]);
            v128_t c20 = wasm_v128_load(&C[(i+2)*N + j]), c21 = wasm_v128_load(&C[(i+2)*N + j + LANES]);
            v128_t c30 = wasm_v128_load(&C[(i+3)*N + j]), c31 = wasm_v128_load(&C[(i+3)*N + j + LANES]);
            for (int k = kk; k < min(kk + TILE_B, N); k++) {
              v128_t b0 = wasm_v128_load(&B[k*N + j]);
              v128_t b1 = wasm_v128_load(&B[k*N + j + LANES]);
              v128_t a0 = ${splatFn}(&A[(i+0)*N + k]);
              v128_t a1 = ${splatFn}(&A[(i+1)*N + k]);
              v128_t a2 = ${splatFn}(&A[(i+2)*N + k]);
              v128_t a3 = ${splatFn}(&A[(i+3)*N + k]);
              c00 = ${vecAddFn}(c00, ${vecMulFn}(a0, b0)); c01 = ${vecAddFn}(c01, ${vecMulFn}(a0, b1));
              c10 = ${vecAddFn}(c10, ${vecMulFn}(a1, b0)); c11 = ${vecAddFn}(c11, ${vecMulFn}(a1, b1));
              c20 = ${vecAddFn}(c20, ${vecMulFn}(a2, b0)); c21 = ${vecAddFn}(c21, ${vecMulFn}(a2, b1));
              c30 = ${vecAddFn}(c30, ${vecMulFn}(a3, b0)); c31 = ${vecAddFn}(c31, ${vecMulFn}(a3, b1));
            }
            wasm_v128_store(&C[(i+0)*N + j], c00); wasm_v128_store(&C[(i+0)*N + j + LANES], c01);
            wasm_v128_store(&C[(i+1)*N + j], c10); wasm_v128_store(&C[(i+1)*N + j + LANES], c11);
            wasm_v128_store(&C[(i+2)*N + j], c20); wasm_v128_store(&C[(i+2)*N + j + LANES], c21);
            wasm_v128_store(&C[(i+3)*N + j], c30); wasm_v128_store(&C[(i+3)*N + j + LANES], c31);
          }
}`
  }

  return `typedef ${scalarType} scalar_t;\n\n${preset.sourceCode}`
}
