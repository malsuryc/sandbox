import type { Command, InMemoryFs } from 'just-bash/browser'
import { CpuWasmRunner, type WorkerFactory } from '../kernels/cpu-runner.ts'
import {
  computeReferenceGemmF64,
  computeTimingStats,
  describeMemoryAndIntensity,
  fillDeterministicMatricesF64,
  formatBytes,
  L1D_CACHE_CAPACITY_BYTES,
  verifyFrobeniusAccuracy,
} from '../kernels/math.ts'
import { DEFAULT_WGSL_SOURCES } from '../kernels/presets.ts'
import {
  CPU_TILE_SIZES,
  type CpuKernelId,
  type CpuTileSize,
  type KernelId,
  type KernelPrecision,
  type WebGpuKernelId,
} from '../kernels/types.ts'
import {
  parseWgslDispatchSpec,
  WebGpuRunner,
  WgslCompilationError,
  type GpuNavigatorLike,
} from '../kernels/webgpu-runner.ts'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import { resolveNodeRooflineSpec } from './stage1-tools.ts'
import type { BenchmarkRunRecord, ClusterProfile, NodeSpec, RooflineBottleneck } from './types.ts'

export const GEMM_CSV_HEADER =
  'kernel,precision,n,tile,host,backend,median_ms,stddev_ms,gflops,intensity_flop_byte,rel_error,verified'

const KERNEL_ALIASES: Readonly<Record<string, KernelId>> = {
  naive: 'naive_ijk',
  naive_ijk: 'naive_ijk',
  ikj: 'reordered_ikj',
  reordered_ikj: 'reordered_ikj',
  tiled: 'tiled_b32',
  tiled_b32: 'tiled_b32',
  simd: 'simd128',
  simd128: 'simd128',
  wgsl_naive: 'wgsl_naive',
  wgsl_tiled: 'wgsl_workgroup_tiled',
  wgsl_workgroup_tiled: 'wgsl_workgroup_tiled',
  wgsl_4x4: 'wgsl_coarsened_4x4',
  wgsl_coarsened_4x4: 'wgsl_coarsened_4x4',
}

function isGpuKernel(id: KernelId): id is WebGpuKernelId {
  return (
    id === 'wgsl_naive' || id === 'wgsl_workgroup_tiled' || id === 'wgsl_coarsened_4x4'
  )
}

function resolveCurrentNode(profile: ClusterProfile, hostname: string): NodeSpec {
  return (
    profile.nodes.find(n => n.name === hostname) ??
    profile.nodes.find(n => n.name === profile.loginHost) ??
    profile.nodes[0]!
  )
}

export interface GemmBridgeHooks {
  readonly fs: InMemoryFs
  readonly workerFactory?: WorkerFactory
  readonly gpu?: GpuNavigatorLike | null
  readonly recordBenchmarkRun: (
    rec: Omit<BenchmarkRunRecord, 'seq'>,
    env: ReadonlyMap<string, string>,
  ) => BenchmarkRunRecord
}

export interface GemmBridgeController {
  readonly command: Command
  dispose(): void
}

interface CachedRef {
  readonly a: Float64Array
  readonly b: Float64Array
  readonly refF64: Float64Array
}

export function createGemmBridgeCommand(
  profile: ClusterProfile,
  hooks: GemmBridgeHooks,
): GemmBridgeController {
  let cpuRunner: CpuWasmRunner | null = null
  let gpuRunner: WebGpuRunner | null = null
  const refCache = new Map<number, CachedRef>()

  const getCpuRunner = (): CpuWasmRunner => {
    if (!cpuRunner) {
      cpuRunner = new CpuWasmRunner({
        workerFactory: hooks.workerFactory,
        calibrateBandwidth: false,
      })
    }
    return cpuRunner
  }

  const getGpuRunner = (): WebGpuRunner => {
    if (!gpuRunner) {
      gpuRunner = new WebGpuRunner({ gpu: hooks.gpu })
    }
    return gpuRunner
  }

  const getDataset = (n: number): CachedRef => {
    const hit = refCache.get(n)
    if (hit) return hit
    const { a, b } = fillDeterministicMatricesF64(n)
    const refF64 = computeReferenceGemmF64(a, b, n)
    const entry: CachedRef = { a, b, refF64 }
    refCache.set(n, entry)
    return entry
  }

  const command = defineCommand('__hpc_gemm_bench', async (args, ctx) => {
    let toolchain = 'gcc-13.2'
    let rawKernel = 'naive_ijk'
    let explicitPrecision: KernelPrecision | undefined
    let n = 256
    let tileSize: CpuTileSize = 32
    let warmupRuns = 1
    let timedRuns = 5
    let wgslFile: string | undefined
    let csvMode = false
    let strictGpu = false

    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--help' || a === '-h') {
        return {
          stdout: [
            'gemm_bench — Freestanding Wasm SIMD128 & WebGPU WGSL dense GEMM micro-benchmark',
            'Usage: gemm_bench [options]',
            '',
            'Options:',
            '  -k, --kernel <id>        naive_ijk | reordered_ikj | tiled_b32 | simd128 |',
            '                           wgsl_naive | wgsl_workgroup_tiled | wgsl_coarsened_4x4',
            '  -n, --n <size>           Matrix dimension N in [16..1024] (default: 256)',
            '  -b, --tile <B>           CPU cache block size B in {8,16,32,64,128} (default: 32)',
            '  -p, --precision <prec>   f64 | f32 (default: f64 for CPU, f32 for WGSL)',
            '      --wgsl <path>        Compile & benchmark a custom .wgsl shader file on GPU',
            '      --runs <count>       Timed runs >= 5 (default: 5)',
            '      --warmup <count>     Warmup runs >= 1 (default: 1)',
            '      --csv-header         Print CSV header row and exit',
            '      --csv                Emit single verified CSV row for batch sweeps',
            '      --strict-gpu         Require browser WebGPU hardware (disable fallback)',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }
      if (a === '--csv-header') {
        return { stdout: `${GEMM_CSV_HEADER}\n`, stderr: '', exitCode: 0 }
      }
      if (a === '--csv') {
        csvMode = true
      } else if (a === '--strict-gpu') {
        strictGpu = true
      } else if (a === '--toolchain' && args[i + 1]) {
        toolchain = args[++i]!
      } else if ((a === '-k' || a === '--kernel') && args[i + 1]) {
        rawKernel = args[++i]!
      } else if (a.startsWith('--kernel=')) {
        rawKernel = a.slice('--kernel='.length)
      } else if ((a === '-n' || a === '--n') && args[i + 1]) {
        n = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--n=')) {
        n = Number.parseInt(a.slice('--n='.length), 10)
      } else if ((a === '-b' || a === '--tile') && args[i + 1]) {
        tileSize = Number.parseInt(args[++i]!, 10) as CpuTileSize
      } else if (a.startsWith('--tile=')) {
        tileSize = Number.parseInt(a.slice('--tile='.length), 10) as CpuTileSize
      } else if ((a === '-p' || a === '--precision') && args[i + 1]) {
        const p = args[++i]!.toLowerCase()
        if (p !== 'f64' && p !== 'f32') {
          return {
            stdout: '',
            stderr: `gemm_bench: invalid precision "${p}" (expected f64 or f32)\n`,
            exitCode: 1,
          }
        }
        explicitPrecision = p
      } else if (a.startsWith('--precision=')) {
        const p = a.slice('--precision='.length).toLowerCase()
        if (p !== 'f64' && p !== 'f32') {
          return {
            stdout: '',
            stderr: `gemm_bench: invalid precision "${p}" (expected f64 or f32)\n`,
            exitCode: 1,
          }
        }
        explicitPrecision = p
      } else if (a === '--wgsl' && args[i + 1]) {
        wgslFile = args[++i]!
      } else if (a.startsWith('--wgsl=')) {
        wgslFile = a.slice('--wgsl='.length)
      } else if (a === '--runs' && args[i + 1]) {
        timedRuns = Math.max(5, Number.parseInt(args[++i]!, 10) || 5)
      } else if (a === '--warmup' && args[i + 1]) {
        warmupRuns = Math.max(1, Number.parseInt(args[++i]!, 10) || 1)
      } else {
        return {
          stdout: '',
          stderr: `gemm_bench: unrecognized option "${a}" (try "gemm_bench --help")\n`,
          exitCode: 1,
        }
      }
    }

    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    if (node.role === 'login') {
      return {
        stdout: '',
        stderr: [
          `gemm_bench: refused on shared login node ${host} to protect interactive SSH users.`,
          'Hint: Allocate a compute node with "srun -p cpu -c 4 ..." or "srun -p gpu-a30 -G 1 ..." or "sbatch"!',
          '',
        ].join('\n'),
        exitCode: 2,
      }
    }

    const kernelId = KERNEL_ALIASES[rawKernel]
    if (!kernelId) {
      return {
        stdout: '',
        stderr: `gemm_bench: unknown kernel "${rawKernel}". Supported: naive_ijk, reordered_ikj, tiled_b32, simd128, wgsl_naive, wgsl_workgroup_tiled, wgsl_coarsened_4x4\n`,
        exitCode: 1,
      }
    }

    if (!Number.isFinite(n) || n < 16 || n > 1024) {
      return {
        stdout: '',
        stderr: 'gemm_bench: --n must be an integer between 16 and 1024\n',
        exitCode: 1,
      }
    }

    if (!(CPU_TILE_SIZES as readonly number[]).includes(tileSize)) {
      return {
        stdout: '',
        stderr: `gemm_bench: --tile must be one of ${CPU_TILE_SIZES.join(', ')}\n`,
        exitCode: 1,
      }
    }

    const gpuTarget = isGpuKernel(kernelId)
    if (!gpuTarget && wgslFile) {
      return {
        stdout: '',
        stderr: 'gemm_bench: --wgsl requires a GPU WGSL kernel (e.g. --kernel wgsl_workgroup_tiled)\n',
        exitCode: 1,
      }
    }

    if (gpuTarget) {
      const loadedMods = (ctx.env.get('LOADEDMODULES') ?? '').split(':').filter(Boolean)
      const hasCudaModule =
        toolchain.startsWith('cuda-') || loadedMods.some(m => m.startsWith('cuda/'))
      if (!hasCudaModule) {
        return {
          stdout: '',
          stderr: `gemm_bench: GPU kernel "${kernelId}" requires a CUDA toolkit module (run "module load cuda/12.8").\n`,
          exitCode: 1,
        }
      }
      const visibleGpus = ctx.env.get('CUDA_VISIBLE_DEVICES') ?? ''
      if (!node.gpu || !visibleGpus.trim()) {
        return {
          stdout: '',
          stderr: `gemm_bench: GPU kernel "${kernelId}" requires an active GPU allocation on ${host} (request --gpus-per-node=1 on gpu-a30 or gpu-4090d).\n`,
          exitCode: 1,
        }
      }
      if (explicitPrecision === 'f64') {
        return {
          stdout: '',
          stderr: `gemm_bench: WebGPU WGSL kernel "${kernelId}" supports --precision f32 only.\n`,
          exitCode: 1,
        }
      }
    }

    const precision: KernelPrecision = gpuTarget ? 'f32' : (explicitPrecision ?? 'f64')
    const dataset = getDataset(n)

    let wgslSource: string | undefined
    if (gpuTarget) {
      if (wgslFile) {
        const expanded = wgslFile.replace(/^~(?=\/|$)/, profile.homeDir)
        const resolvedPath = hooks.fs.resolvePath(ctx.cwd, expanded)
        if (!(await hooks.fs.exists(resolvedPath))) {
          return {
            stdout: '',
            stderr: `gemm_bench: cannot read WGSL shader "${wgslFile}": No such file or directory\n`,
            exitCode: 1,
          }
        }
        wgslSource = await hooks.fs.readFile(resolvedPath)
      } else {
        wgslSource = DEFAULT_WGSL_SOURCES[kernelId]
      }
    }

    let cOutput: Float64Array | Float32Array
    let samplesMs: readonly number[]
    let executionBackend: 'wasm32-simd128' | 'webgpu-device' | 'webgpu-fallback'

    if (gpuTarget) {
      const runner = getGpuRunner()
      const status = await runner.probe()
      if (status.available) {
        try {
          const gpuOut = await runner.run({
            wgslSource: wgslSource!,
            n,
            aF64: dataset.a,
            bF64: dataset.b,
            warmupRuns,
            timedRuns,
          })
          cOutput = gpuOut.cOutput
          samplesMs = gpuOut.samplesMs
          executionBackend = 'webgpu-device'
        } catch (err) {
          const msg =
            err instanceof WgslCompilationError
              ? err.message
              : err instanceof Error
                ? err.message
                : String(err)
          return {
            stdout: '',
            stderr: `gemm_bench: ${msg}\n`,
            exitCode: 1,
          }
        }
      } else {
        if (strictGpu) {
          return {
            stdout: '',
            stderr: `gemm_bench: WebGPU hardware required (--strict-gpu): ${status.reason ?? 'navigator.gpu unavailable'}\n`,
            exitCode: 1,
          }
        }
        // Validate basic WGSL compute entry syntax even in fallback mode
        if (!/@compute\b/.test(wgslSource!) || /\bSYNTAX_ERROR\b/.test(wgslSource!)) {
          return {
            stdout: '',
            stderr: 'gemm_bench: WGSL compile error: missing @compute entry point or invalid WGSL syntax\n',
            exitCode: 1,
          }
        }
        const dispatchSpec = parseWgslDispatchSpec(wgslSource!)
        const cpuFallback = await getCpuRunner().run({
          kernelId: 'simd128',
          precision: 'f32',
          n,
          tileSize: 32,
          aF64: dataset.a,
          bF64: dataset.b,
          warmupRuns: 1,
          timedRuns: 5,
        })
        cOutput = cpuFallback.cOutput
        // Model node GPU throughput (A30 vs RTX 4090D) scaled by global vs shared vs 4x4 coarsened shader
        const is4090d = (node.gpu?.model ?? '').includes('4090')
        const peakGpuFp32 = is4090d ? 3600 : 1850
        const usesShared = /\bvar\s*<\s*workgroup\s*>/.test(wgslSource!)
        const effFactor = !usesShared
          ? 0.085
          : dispatchSpec.threadCoarsening >= 4
            ? 0.72
            : 0.38
        const simGflops = peakGpuFp32 * effFactor
        const flops = 2 * n * n * n
        const baseMs = Math.max(0.02, flops / (simGflops * 1e6))
        samplesMs = [baseMs * 1.02, baseMs * 0.99, baseMs, baseMs * 1.01, baseMs]
        executionBackend = 'webgpu-fallback'
      }
    } else {
      const cpuOut = await getCpuRunner().run({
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
      executionBackend = 'wasm32-simd128'
    }

    const timing = computeTimingStats(samplesMs, n, warmupRuns)
    const accuracy = verifyFrobeniusAccuracy(cOutput, dataset.refF64, precision)
    const { layout, effectiveBytes, arithmeticIntensity } = describeMemoryAndIntensity(
      kernelId,
      precision,
      n,
      { tileSize, wgslSource },
    )

    const spec = resolveNodeRooflineSpec(node)
    const singleCoreRidge = spec.peakCoreGflops / spec.bw1SocketGBps
    const isComputeBound =
      gpuTarget
        ? layout.localityPattern !== 'global-vram-naive'
        : arithmeticIntensity >= Math.max(1.5, singleCoreRidge * 5) &&
          layout.localityPattern !== 'l1-spill-to-l2'

    const bottleneck: RooflineBottleneck = isComputeBound ? 'compute' : '1-socket DRAM'
    const achievedBandwidthGBps = Number(
      (timing.gflops / Math.max(0.05, arithmeticIntensity)).toFixed(1),
    )
    const elapsedSeconds = Number((timing.medianMs / 1000).toFixed(6))

    // Hardware cache counter telemetry for `perf stat` composition
    const l1dLoadMisses =
      layout.localityPattern === 'strided-cache-thrash'
        ? n * n * n
        : Math.max(256, Math.round(effectiveBytes / 64))
    const llcLoadMisses =
      layout.totalFootprintBytes > spec.llcBytesPerSocket
        ? Math.round(effectiveBytes / 64)
        : Math.max(128, Math.round(layout.totalFootprintBytes / 64))
    const cacheMissRatePct =
      layout.localityPattern === 'strided-cache-thrash'
        ? 71.4
        : layout.localityPattern === 'l1-spill-to-l2'
          ? 28.6
          : layout.localityPattern === 'unit-stride-stream'
            ? 14.2
            : 2.4

    const jobIdRaw = Number.parseInt(ctx.env.get('SLURM_JOB_ID') ?? '', 10)
    const shortLabel =
      kernelId === 'tiled_b32' && tileSize !== 32
        ? `tiled_b${tileSize}`
        : kernelId === 'simd128' && tileSize !== 32
          ? `simd128_b${tileSize}`
          : kernelId

    hooks.recordBenchmarkRun(
      {
        kernel: 'gemm',
        label: `${shortLabel} (${precision.toUpperCase()} N=${n})`,
        host,
        jobId: Number.isFinite(jobIdRaw) ? jobIdRaw : undefined,
        n,
        threads: 1,
        procBind: 'close',
        cpuBindNodes: [0],
        memBindMode: 'first-touch',
        memNodes: [0],
        arithmeticIntensity: Number(arithmeticIntensity.toFixed(2)),
        achievedBandwidthGBps,
        achievedGflops: Number(timing.gflops.toFixed(2)),
        ceilingBandwidthGBps: spec.bw1SocketGBps,
        peakComputeGflops: gpuTarget ? 1850 : spec.peakCoreGflops * (precision === 'f32' ? 2 : 1),
        ridgeIntensity: Number(singleCoreRidge.toFixed(2)),
        bottleneck,
        elapsedSeconds,
        llcLoadMisses,
        l1dLoadMisses,
        cacheMissRatePct,
        gemmKernelId: kernelId,
        precision,
        tileSize: gpuTarget ? undefined : tileSize,
        frobeniusRelError: accuracy.frobeniusRelError,
        executionBackend,
      },
      ctx.env,
    )

    const tileField = gpuTarget ? `${layout.tileShape.split(' ')[0]}` : String(tileSize)

    if (csvMode) {
      const row = [
        shortLabel,
        precision,
        String(n),
        tileField,
        host,
        executionBackend,
        timing.medianMs.toFixed(3),
        timing.stdDevMs.toFixed(3),
        timing.gflops.toFixed(2),
        arithmeticIntensity.toFixed(2),
        accuracy.frobeniusRelError.toExponential(3),
        accuracy.passed ? 'PASS' : 'FAIL',
      ].join(',')
      return {
        stdout: `${row}\n`,
        stderr: '',
        exitCode: accuracy.passed ? 0 : 1,
      }
    }

    const lines = [
      `gemm_bench: kernel=${shortLabel} precision=${precision} n=${n} tile=${gpuTarget ? layout.tileShape : `${tileSize}x${tileSize}`} host=${host} backend=${executionBackend}`,
      `timing: warmup=${warmupRuns} runs=${timing.timedRuns} median_ms=${timing.medianMs.toFixed(3)} stddev_ms=${timing.stdDevMs.toFixed(3)} gflops=${timing.gflops.toFixed(2)} intensity=${arithmeticIntensity.toFixed(2)} FLOP/B`,
      `locality: pattern=${layout.localityPattern} working_set=${layout.tileWorkingSetBytes > 0 ? formatBytes(layout.tileWorkingSetBytes) : formatBytes(layout.totalFootprintBytes)}${layout.tileWorkingSetBytes > L1D_CACHE_CAPACITY_BYTES && !gpuTarget ? ' [L1d SPILL -> L2]' : ''} bottleneck="${bottleneck}"`,
      `verification: frobenius_rel_error=${accuracy.frobeniusRelError.toExponential(3)} threshold=${accuracy.threshold.toExponential(0)} [${accuracy.passed ? 'PASS' : 'FAIL'}]`,
      '',
    ]
    return {
      stdout: lines.join('\n'),
      stderr: '',
      exitCode: accuracy.passed ? 0 : 1,
    }
  })

  return {
    command,
    dispose() {
      cpuRunner?.dispose()
      cpuRunner = null
      gpuRunner?.dispose()
      gpuRunner = null
      refCache.clear()
    },
  }
}
