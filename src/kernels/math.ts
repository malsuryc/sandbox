import type {
  AccuracyReport,
  KernelBackend,
  KernelId,
  KernelPrecision,
  MemoryLayoutSummary,
  RooflineCeilings,
  RooflinePoint,
  TimingStats,
} from './types.ts'

export const ACCURACY_THRESHOLDS: Readonly<Record<KernelPrecision, number>> = {
  f64: 1e-12,
  f32: 1e-5,
}

/**
 * Deterministic, full-rank pseudo-random test matrices (sin/cos Golden-angle lattice)
 * bounded in [-1, 1] so condition numbers stay well-behaved across all N without RNG state drift.
 */
export function fillDeterministicMatricesF64(n: number): {
  readonly a: Float64Array
  readonly b: Float64Array
} {
  const len = n * n
  const a = new Float64Array(len)
  const b = new Float64Array(len)
  for (let i = 0; i < n; i++) {
    const rowOff = i * n
    for (let j = 0; j < n; j++) {
      const idx = rowOff + j
      a[idx] = Math.sin((i + 1) * 0.6180339887498949 + (j + 1) * 0.4142135623730951)
      b[idx] = Math.cos((i + 1) * 0.7320508075688772 - (j + 1) * 0.31622776601683794)
    }
  }
  return { a, b }
}

/**
 * Independent pure-JS FP64 reference GEMM (ikj unit-stride order) used as the ground truth
 * for both CPU Wasm (FP64 & FP32) and WebGPU WGSL (FP32) verification.
 */
export function computeReferenceGemmF64(a: Float64Array, b: Float64Array, n: number): Float64Array {
  const c = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    const iRow = i * n
    for (let k = 0; k < n; k++) {
      const aik = a[iRow + k]!
      const kRow = k * n
      for (let j = 0; j < n; j++) {
        c[iRow + j] = c[iRow + j]! + aik * b[kRow + j]!
      }
    }
  }
  return c
}

/**
 * Computes Frobenius relative error ||C - C_ref||_F / ||C_ref||_F in double precision.
 * Any NaN or Infinity immediately fails verification.
 */
export function verifyFrobeniusAccuracy(
  actual: Float64Array | Float32Array,
  reference: Float64Array,
  precision: KernelPrecision,
): AccuracyReport {
  const threshold = ACCURACY_THRESHOLDS[precision]
  const len = reference.length
  let diffSqSum = 0
  let refSqSum = 0
  let maxAbsError = 0
  let nonFiniteCount = 0

  for (let idx = 0; idx < len; idx++) {
    const got = actual[idx]!
    const ref = reference[idx]!
    if (!Number.isFinite(got)) {
      nonFiniteCount++
      continue
    }
    const diff = got - ref
    const absDiff = Math.abs(diff)
    if (absDiff > maxAbsError) maxAbsError = absDiff
    diffSqSum += diff * diff
    refSqSum += ref * ref
  }

  const diffFrobeniusNorm = Math.sqrt(diffSqSum)
  const referenceFrobeniusNorm = Math.sqrt(refSqSum)
  const frobeniusRelError =
    nonFiniteCount > 0
      ? Number.POSITIVE_INFINITY
      : referenceFrobeniusNorm > 0
        ? diffFrobeniusNorm / referenceFrobeniusNorm
        : diffFrobeniusNorm

  return {
    precision,
    frobeniusRelError,
    threshold,
    maxAbsError,
    referenceFrobeniusNorm,
    diffFrobeniusNorm,
    nonFiniteCount,
    passed: nonFiniteCount === 0 && frobeniusRelError < threshold,
  }
}

/**
 * Computes median, mean, sample standard deviation, and sustained 2N^3 GFLOP/s
 * across >= 5 timed samples.
 */
export function computeTimingStats(
  samplesMs: readonly number[],
  n: number,
  warmupRuns: number,
): TimingStats {
  if (samplesMs.length === 0) {
    throw new Error('computeTimingStats requires at least 1 timed sample')
  }
  const sorted = [...samplesMs].sort((x, y) => x - y)
  const mid = Math.floor(sorted.length / 2)
  const medianMs =
    sorted.length % 2 === 1 ? sorted[mid]! : 0.5 * (sorted[mid - 1]! + sorted[mid]!)

  let sum = 0
  for (const s of samplesMs) sum += s
  const meanMs = sum / samplesMs.length

  let varSum = 0
  for (const s of samplesMs) {
    const d = s - meanMs
    varSum += d * d
  }
  const stdDevMs = samplesMs.length > 1 ? Math.sqrt(varSum / (samplesMs.length - 1)) : 0

  const flops = 2 * n * n * n
  const safeMedianMs = Math.max(medianMs, 1e-6)
  const gflops = flops / (safeMedianMs * 1e6)

  return {
    warmupRuns,
    timedRuns: samplesMs.length,
    samplesMs: [...samplesMs],
    medianMs,
    meanMs,
    stdDevMs,
    minMs: sorted[0]!,
    maxMs: sorted[sorted.length - 1]!,
    flops,
    gflops,
  }
}

export interface WgslStaticFeatures {
  readonly usesWorkgroupShared: boolean
  readonly detectedTileSize: number
  readonly threadCoarsening: number
}

export function analyzeWgslSource(source: string): WgslStaticFeatures {
  const clean = source.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
  const usesWorkgroupShared = /\bvar\s*<\s*workgroup\s*>/.test(clean)

  let detectedTileSize = 16
  const constTileMatch = clean.match(/\bconst\s+TILE(?:_SIZE)?\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i)
  const wgMatch = clean.match(/@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?)?/)
  if (constTileMatch?.[1]) {
    detectedTileSize = Math.max(1, Number.parseInt(constTileMatch[1], 10))
  } else if (wgMatch?.[1]) {
    detectedTileSize = Math.max(1, Number.parseInt(wgMatch[1], 10))
  }

  let threadCoarsening = 1
  const coarseMatch = clean.match(/\bconst\s+(?:COARSE|WPT|REG_TILE)\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i)
  if (coarseMatch?.[1]) {
    threadCoarsening = Math.max(1, Number.parseInt(coarseMatch[1], 10))
  }

  return {
    usesWorkgroupShared,
    detectedTileSize,
    threadCoarsening,
  }
}

export const L1D_CACHE_CAPACITY_BYTES = 49152 // 48 KiB modern per-core L1d capacity

export interface DescribeMemoryOptions {
  readonly tileSize?: number
  readonly wgslSource?: string
}

/**
 * Models effective memory hierarchy traffic and memory-access geometry for each GEMM kernel
 * so learners watch operational intensity I (FLOP/B) progress rightward as locality improves,
 * or regress if tile working sets overflow the 48 KiB L1d cache!
 */
export function describeMemoryAndIntensity(
  kernelId: KernelId,
  precision: KernelPrecision,
  n: number,
  optionsOrWgsl?: string | DescribeMemoryOptions,
): {
  readonly layout: MemoryLayoutSummary
  readonly effectiveBytes: number
  readonly arithmeticIntensity: number
} {
  const opts: DescribeMemoryOptions =
    typeof optionsOrWgsl === 'string' ? { wgslSource: optionsOrWgsl } : (optionsOrWgsl ?? {})
  const wgslSource = opts.wgslSource
  const requestedTile = Math.max(4, Math.trunc(opts.tileSize ?? 32))
  const elementBytes: 4 | 8 = precision === 'f64' ? 8 : 4
  const singleMatrixBytes = n * n * elementBytes
  const totalFootprintBytes = 3 * singleMatrixBytes
  const flops = 2 * n * n * n

  switch (kernelId) {
    case 'naive_ijk': {
      // Strided B[k*N + j] misses L1d on every step once N*s exceeds cache capacity; ~1 element load of B + amortized A per FMA.
      const effectiveBytes = (n * n * n + 2 * n * n) * elementBytes
      return {
        effectiveBytes,
        arithmeticIntensity: flops / effectiveBytes,
        layout: {
          kernelId,
          backend: 'wasm-cpu',
          precision,
          n,
          elementBytes,
          singleMatrixBytes,
          totalFootprintBytes,
          loopOrder: 'i → j → k (dot-product)',
          strideA: `stride-1 (${elementBytes} B contiguous)`,
          strideB: `stride-N (${n * elementBytes} B jump / iter)`,
          strideC: `register scalar → 1 store / N iters`,
          tileShape: 'None (unblocked)',
          vectorLanes: 1,
          tileWorkingSetBytes: (n + 1) * elementBytes * n,
          localityPattern: 'strided-cache-thrash',
          notes: [
            `Inner k-loop jumps ${n * elementBytes} B per step across rows of B, wasting ${Math.max(0, 64 - elementBytes)} B of every 64 B cache line.`,
            `Single scalar accumulator creates a loop-carried FP add dependency chain.`,
          ],
        },
      }
    }

    case 'reordered_ikj': {
      // Hoists A[i,k]; streams B[k,0..N) and C[i,0..N) at unit stride, reusing C row in L1d and utilizing full 64B cache lines (~4x less miss traffic).
      const effectiveBytes = (0.25 * n * n * n + 2 * n * n) * elementBytes
      return {
        effectiveBytes,
        arithmeticIntensity: flops / effectiveBytes,
        layout: {
          kernelId,
          backend: 'wasm-cpu',
          precision,
          n,
          elementBytes,
          singleMatrixBytes,
          totalFootprintBytes,
          loopOrder: 'i → k → j (SAXPY row-broadcast)',
          strideA: 'invariant scalar hoisted out of j-loop',
          strideB: `stride-1 (${elementBytes} B contiguous)`,
          strideC: `stride-1 (${elementBytes} B load+store)`,
          tileShape: `1 × ${n} row strip`,
          vectorLanes: 1,
          tileWorkingSetBytes: 2 * n * elementBytes,
          localityPattern: 'unit-stride-stream',
          notes: [
            `Unit-stride streaming on B and C utilizes 100% of every 64 B cache line (${64 / elementBytes} ${precision} elements/line).`,
            `Row C[i, 0..N) (${n * elementBytes} B) stays hot in L1d, but B (${formatBytes(singleMatrixBytes)}) still streams per i-row.`,
          ],
        },
      }
    }

    case 'tiled_b32': {
      const bTile = Math.min(requestedTile, n)
      const tileWorkingSetBytes = 3 * bTile * bTile * elementBytes
      const spillsL1 = tileWorkingSetBytes > L1D_CACHE_CAPACITY_BYTES
      const effectiveReuse = spillsL1
        ? Math.max(4, bTile * (L1D_CACHE_CAPACITY_BYTES / tileWorkingSetBytes) * 0.55)
        : bTile
      const effectiveBytes = ((2 * n * n * n) / effectiveReuse + 2 * n * n) * elementBytes
      return {
        effectiveBytes,
        arithmeticIntensity: flops / effectiveBytes,
        layout: {
          kernelId,
          backend: 'wasm-cpu',
          precision,
          n,
          elementBytes,
          singleMatrixBytes,
          totalFootprintBytes,
          loopOrder: `kk → ii → jj → 2×2 reg (B=${requestedTile})`,
          strideA: `${bTile}×${bTile} tile (2-row scalar broadcast)`,
          strideB: `stride-1 within ${bTile}-col tile (${bTile * elementBytes} B)`,
          strideC: `2×2 scalar accumulators (stored once / k-tile)`,
          tileShape: `${bTile} × ${bTile} ${spillsL1 ? 'L2-spilling' : 'L1'} block`,
          vectorLanes: 1,
          tileWorkingSetBytes,
          localityPattern: spillsL1 ? 'l1-spill-to-l2' : 'l1-tiled-block',
          notes: spillsL1
            ? [
                `Three ${bTile}×${bTile} tiles require ${formatBytes(tileWorkingSetBytes)}, exceeding 48 KiB L1d — capacity misses spill to L2!`,
                `Shrink Tile B to 32 or 16 so all three tiles stay resident inside L1d cache.`,
              ]
            : [
                `Three ${bTile}×${bTile} tiles occupy ${formatBytes(tileWorkingSetBytes)} — fitting inside a 32–48 KiB L1d cache.`,
                `Each tile element is reused ${bTile}× before eviction, lifting operational intensity to ${(flops / effectiveBytes).toFixed(2)} FLOP/B.`,
              ],
        },
      }
    }

    case 'simd128': {
      const lanes = precision === 'f64' ? 2 : 4
      const regCols = lanes * 2
      const bTile = Math.min(requestedTile, n)
      const tileWorkingSetBytes = 3 * bTile * bTile * elementBytes
      const spillsL1 = tileWorkingSetBytes > L1D_CACHE_CAPACITY_BYTES
      const effectiveBlock = spillsL1
        ? Math.max(8, bTile * (L1D_CACHE_CAPACITY_BYTES / tileWorkingSetBytes) * 1.1)
        : Math.min(n, bTile * 2)
      const effectiveBytes = Math.max(
        4 * singleMatrixBytes,
        ((2 * n * n * n) / effectiveBlock + 2 * n * n) * elementBytes,
      )
      return {
        effectiveBytes,
        arithmeticIntensity: flops / effectiveBytes,
        layout: {
          kernelId,
          backend: 'wasm-cpu',
          precision,
          n,
          elementBytes,
          singleMatrixBytes,
          totalFootprintBytes,
          loopOrder: `Tile ${requestedTile}×${requestedTile} + 4×${regCols} wasm_simd128`,
          strideA: `v128.load${precision === 'f64' ? '64' : '32'}_splat × 4 rows`,
          strideB: `2 × v128.load (${regCols} ${precision} lanes / k)`,
          strideC: `8 × v128 register accumulators (stored once / k-tile)`,
          tileShape: `${bTile}×${bTile} ${spillsL1 ? '(L1 spill)' : 'L1'} + 4×${regCols} v128 regs`,
          vectorLanes: lanes,
          tileWorkingSetBytes,
          localityPattern: spillsL1 ? 'l1-spill-to-l2' : 'l1-tiled-simd128',
          notes: spillsL1
            ? [
                `Three ${bTile}×${bTile} tiles occupy ${formatBytes(tileWorkingSetBytes)}, overflowing 48 KiB L1d and throttling vector FMA feed from L2!`,
                `8×128-bit register accumulators still hide FMA latency, but B=32 (${formatBytes(3 * 32 * 32 * elementBytes)}) keeps tiles hot in L1d.`,
              ]
            : [
                `Holds 8×128-bit SIMD accumulators (${4 * regCols} ${precision} values) in registers across k, cutting C memory stores by ${bTile}×.`,
                `8 independent ${precision === 'f64' ? 'f64x2' : 'f32x4'} mul+add ops per k hide FMA pipeline latency and cross into the SIMD compute zone.`,
              ],
        },
      }
    }

    case 'wgsl_naive':
    case 'wgsl_workgroup_tiled':
    case 'wgsl_coarsened_4x4': {
      const features = wgslSource
        ? analyzeWgslSource(wgslSource)
        : {
            usesWorkgroupShared: kernelId !== 'wgsl_naive',
            detectedTileSize: 16,
            threadCoarsening: kernelId === 'wgsl_coarsened_4x4' ? 4 : 1,
          }

      if (!features.usesWorkgroupShared) {
        // Each GPU invocation reads A[row, k] + B[k, col] from global storage buffers without shared-memory tile reuse
        const effectiveBytes = (2 * n * n * n + n * n) * elementBytes
        return {
          effectiveBytes,
          arithmeticIntensity: flops / effectiveBytes,
          layout: {
            kernelId,
            backend: 'webgpu',
            precision,
            n,
            elementBytes,
            singleMatrixBytes,
            totalFootprintBytes,
            loopOrder: '2D global (row, col) → k loop',
            strideA: 'global storage broadcast (4 B along k)',
            strideB: `coalesced across local_id.x (${n * 4} B along k)`,
            strideC: '1 global storage write / thread',
            tileShape: `${features.detectedTileSize}×${features.detectedTileSize} threads (no shared mem)`,
            vectorLanes: 32,
            tileWorkingSetBytes: 0,
            localityPattern: 'global-vram-naive',
            notes: [
              `Every thread fetches A and B directly from global storage buffers across all ${n} k-steps (I ≈ ${(flops / effectiveBytes).toFixed(2)} FLOP/B).`,
              `Add var<workgroup> shared tiles + workgroupBarrier() to cut global VRAM reads by ${features.detectedTileSize}×.`,
            ],
          },
        }
      }

      const wpt = Math.max(1, features.threadCoarsening)
      const blockDim = features.detectedTileSize * wpt
      const tile = Math.min(n, blockDim)
      const effectiveBytes = ((2 * n * n * n) / tile + 2 * n * n) * elementBytes
      const wgTileBytes = 2 * blockDim * features.detectedTileSize * elementBytes
      return {
        effectiveBytes,
        arithmeticIntensity: flops / effectiveBytes,
        layout: {
          kernelId,
          backend: 'webgpu',
          precision,
          n,
          elementBytes,
          singleMatrixBytes,
          totalFootprintBytes,
          loopOrder:
            wpt > 1
              ? `${blockDim}×${blockDim} workgroup + ${wpt}×${wpt} vec4<f32> reg tile`
              : `workgroup tile (T=${features.detectedTileSize}) + workgroupBarrier()`,
          strideA: `coalesced load → var<workgroup> tileA[${blockDim * features.detectedTileSize}]`,
          strideB: `coalesced load → var<workgroup> tileB[${features.detectedTileSize * blockDim}]`,
          strideC:
            wpt > 1
              ? `${wpt} × vec4<f32> VGPR accumulators → ${wpt * wpt} writes/thread`
              : 'private f32 register → 1 coalesced write',
          tileShape:
            wpt > 1
              ? `${blockDim}×${blockDim} SRAM + ${wpt}×${wpt} VGPR`
              : `${features.detectedTileSize} × ${features.detectedTileSize} var<workgroup>`,
          vectorLanes: 32,
          tileWorkingSetBytes: wgTileBytes,
          localityPattern: wpt > 1 ? 'workgroup-coarsened-4x4' : 'workgroup-shared-tile',
          notes:
            wpt > 1
              ? [
                  `Stages ${formatBytes(wgTileBytes)} in var<workgroup> SRAM while each thread computes ${wpt * wpt} outputs in vec4<f32> registers.`,
                  `Cuts shared-SRAM reads ${wpt}× and global VRAM reads ${tile}× (I = ${(flops / effectiveBytes).toFixed(2)} FLOP/B).`,
                ]
              : [
                  `Uses ${formatBytes(wgTileBytes)} of on-chip var<workgroup> shared memory per workgroup.`,
                  `Cooperative tile loads reuse every global f32 ${tile}× before eviction (I = ${(flops / effectiveBytes).toFixed(2)} FLOP/B).`,
                ],
        },
      }
    }
  }
}

export function computeRooflineCeilings(params: {
  readonly backend: KernelBackend
  readonly precision: KernelPrecision
  readonly calibratedBandwidthGBps: number | null
  readonly observedSimdGflops: number | null
  readonly observedWebGpuGflops: number | null
  readonly overrides?: Partial<{
    readonly peakBandwidthGBps: number
    readonly cpuScalarPeakGflops: number
    readonly cpuSimdPeakGflops: number
    readonly webgpuComputePeakGflops: number
  }>
}): RooflineCeilings {
  const precisionScale = params.precision === 'f32' ? 2 : 1
  const rawBw = params.overrides?.peakBandwidthGBps ?? params.calibratedBandwidthGBps ?? 28
  const peakBandwidthGBps = Math.max(4, rawBw)

  const defaultScalar = 9 * precisionScale
  const defaultSimd = 28 * precisionScale
  const cpuSimdPeakGflops =
    params.overrides?.cpuSimdPeakGflops ??
    Math.max(defaultSimd, (params.observedSimdGflops ?? 0) * 1.18)
  const cpuScalarPeakGflops =
    params.overrides?.cpuScalarPeakGflops ?? Math.min(cpuSimdPeakGflops * 0.45, Math.max(defaultScalar, cpuSimdPeakGflops / (2.2 * precisionScale)))

  const webgpuComputePeakGflops =
    params.overrides?.webgpuComputePeakGflops ??
    Math.max(320, (params.observedWebGpuGflops ?? 0) * 1.25)

  const activeComputePeakGflops =
    params.backend === 'webgpu' ? webgpuComputePeakGflops : cpuSimdPeakGflops

  return {
    peakBandwidthGBps,
    cpuScalarPeakGflops,
    cpuSimdPeakGflops,
    webgpuComputePeakGflops,
    activeComputePeakGflops,
    ridgePointFlopsPerByte: activeComputePeakGflops / peakBandwidthGBps,
    calibratedFromHardware: params.calibratedBandwidthGBps !== null,
  }
}

export function buildRooflinePoint(params: {
  readonly runId: number
  readonly kernelId: KernelId
  readonly label: string
  readonly backend: KernelBackend
  readonly precision: KernelPrecision
  readonly n: number
  readonly arithmeticIntensity: number
  readonly effectiveBytes: number
  readonly flops: number
  readonly gflops: number
  readonly passedAccuracy: boolean
  readonly isLatest: boolean
  readonly ceilings: RooflineCeilings
}): RooflinePoint {
  const memBound = params.ceilings.peakBandwidthGBps * params.arithmeticIntensity
  const compBound = params.ceilings.activeComputePeakGflops
  const roofBoundGflops = Math.min(memBound, compBound)
  const regime =
    params.arithmeticIntensity < params.ceilings.ridgePointFlopsPerByte
      ? 'memory-bound'
      : 'compute-bound'
  const pctOfRoof = roofBoundGflops > 0 ? Math.min(100, (params.gflops / roofBoundGflops) * 100) : 0

  return {
    runId: params.runId,
    kernelId: params.kernelId,
    label: params.label,
    backend: params.backend,
    precision: params.precision,
    n: params.n,
    arithmeticIntensity: params.arithmeticIntensity,
    effectiveBytes: params.effectiveBytes,
    flops: params.flops,
    gflops: params.gflops,
    roofBoundGflops,
    pctOfRoof,
    regime,
    passedAccuracy: params.passedAccuracy,
    isLatest: params.isLatest,
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`
}
