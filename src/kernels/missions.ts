import { L1D_CACHE_CAPACITY_BYTES } from './math.ts'
import type { KernelMissionSpec } from './types.ts'

export const climbTheRooflineMission: KernelMissionSpec = {
  id: 'climb-the-roofline',
  eyebrow: 'Guided Kernel Lab · Cache Blocking, SIMD128 & Roofline Physics',
  title: 'Climb the GEMM Roofline from Cache Thrash to Vector Peak',
  summary:
    'Measure stride-N L1d cache thrashing, tune cache-blocking Tile B against the 48 KiB L1d ceiling, cross Ridge Point I* with 128-bit SIMD, and double lane throughput in FP32 or WebGPU shared SRAM.',
  objective:
    'Complete all 4 Roofline milestones at N ≥ 256 while keeping Frobenius relative error within strict verification bounds (< 1e-12 for FP64, < 1e-5 for FP32).',
  initialKernelId: 'naive_ijk',
  initialPrecision: 'f64',
  initialMatrixSize: 256,
  initialTileSize: 32,
  hints: [
    'Start by clicking `Run Kernel` on `1. naive_ijk` (`N = 256`, `FP64`) to anchor your memory-bound baseline (`I ≈ 0.25 FLOP/B`).',
    'Select `3. tiled_b32` (or `4. simd128`) and compare `Tile B = 32` (`24.0 KiB`, fits inside `48 KiB` L1d) against `Tile B = 128` (`384.0 KiB`, spills L1d to L2!). Watch both the Memory Layout panel and sustained GFLOP/s.',
    'Run `4. simd128` with an L1d-resident tile (`B = 16` or `32`, `N ≥ 256`) so 8 × 128-bit vector accumulators push Operational Intensity `I` past Ridge Point `I*` into the green `compute-bound` zone.',
    'Switch `Precision` from `FP64` to `FP32` and run `4. simd128` (`f32x4` packs 4 floats per 128-bit register instead of 2 doubles) — or run `G2. wgsl_tiled` on WebGPU — verifying `frobeniusRelError < 1e-5`.',
  ],
  checkpoints: [
    {
      id: 'measure-baseline',
      label: 'Measure stride-N cache-thrashing baseline',
      detail: 'Run `1. naive_ijk` at `N ≥ 256` to record the memory-bound dot-product baseline.',
    },
    {
      id: 'explore-tile-sizes',
      label: 'Compare Tile B sizes & fit working set inside 48 KiB L1d',
      detail:
        'Run `3. tiled_b32` or `4. simd128` at `N ≥ 256` across at least 2 different `Tile B` sizes, including one L1d-resident tile (`≤ 48 KiB`).',
    },
    {
      id: 'cross-ridge-simd',
      label: 'Cross Ridge Point I* into the compute-bound regime',
      detail:
        'Reach `compute-bound` at `N ≥ 256` using `4. simd128` (`v128` register tile) or `G2. wgsl_tiled` with verified accuracy.',
    },
    {
      id: 'double-lanes-fp32',
      label: 'Double SIMD lane density in FP32 (or WebGPU var<workgroup>)',
      detail:
        'Run `4. simd128` in `FP32` (`f32x4`) or `G2. wgsl_tiled` at `N ≥ 256` with Frobenius relative error `< 1e-5`.',
    },
  ],
  evaluate(state) {
    const hasBaseline = state.history.some(
      r => r.kernelId === 'naive_ijk' && r.n >= 256 && r.accuracy.passed,
    )

    const cpuTiledRuns = state.history.filter(
      r =>
        (r.kernelId === 'tiled_b32' || r.kernelId === 'simd128') &&
        r.n >= 256 &&
        r.accuracy.passed,
    )
    const distinctTiles = new Set(cpuTiledRuns.map(r => r.tileSize))
    const hasL1ResidentRun = cpuTiledRuns.some(
      r =>
        r.memoryLayout.tileWorkingSetBytes > 0 &&
        r.memoryLayout.tileWorkingSetBytes <= L1D_CACHE_CAPACITY_BYTES,
    )
    const exploredTiles = distinctTiles.size >= 2 && hasL1ResidentRun

    const crossedRidge = state.history.some(
      r =>
        (r.kernelId === 'simd128' ||
          r.kernelId === 'wgsl_workgroup_tiled' ||
          r.kernelId === 'wgsl_coarsened_4x4') &&
        r.n >= 256 &&
        r.accuracy.passed &&
        r.rooflinePoint.regime === 'compute-bound',
    )

    const doubledLanesFp32 = state.history.some(
      r =>
        (r.kernelId === 'simd128' ||
          r.kernelId === 'wgsl_workgroup_tiled' ||
          r.kernelId === 'wgsl_coarsened_4x4') &&
        r.precision === 'f32' &&
        r.n >= 256 &&
        r.accuracy.passed,
    )

    const statuses = [
      { ...this.checkpoints[0]!, passed: hasBaseline },
      { ...this.checkpoints[1]!, passed: exploredTiles },
      { ...this.checkpoints[2]!, passed: crossedRidge },
      { ...this.checkpoints[3]!, passed: doubledLanesFp32 },
    ]
    const passedCount = statuses.filter(c => c.passed).length
    const completed = passedCount === statuses.length

    return {
      completed,
      checkpoints: statuses,
      summary: completed
        ? 'Roofline climbed! You diagnosed stride-N L1d thrashing, sized tiles for the 48 KiB L1d budget, crossed Ridge Point I* with SIMD128, and doubled lane throughput in FP32.'
        : `${passedCount} / ${statuses.length} Roofline checkpoints complete`,
    }
  },
}
