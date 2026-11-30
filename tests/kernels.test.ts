import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Worker as NodeWorker } from 'node:worker_threads'
import {
  buildFreestandingGemmWasmBinary,
  climbTheRooflineMission,
  computeReferenceGemmF64,
  CPU_TILE_SIZES,
  createKernelSession,
  fillDeterministicMatricesF64,
  formatCpuKernelSource,
  GPU_BUFFER_USAGE,
  instantiateFreestandingGemmWasm,
  KERNEL_ARENA_CSS,
  parseWgslDispatchSpec,
  renderRooflineSvg,
  verifyFrobeniusAccuracy,
  WgslCompilationError,
  type AccuracyPanel,
  type GpuBufferLike,
  type GpuNavigatorLike,
  type KernelStorageLike,
  type MemoryLayoutPanel,
  type RooflinePanel,
  type TimingPanel,
  type WorkerFactory,
} from '../src/kernels/index.ts'

/**
 * Bridges Node's `worker_threads` to the standard browser Dedicated `Worker` interface
 * so `CPU_WASM_WORKER_SOURCE` runs verbatim inside a real OS worker thread during tests.
 */
const createNodeDedicatedWorker: WorkerFactory = (workerScriptSource: string) => {
  const bridgedSource = `
    const { parentPort } = require('node:worker_threads');
    globalThis.self = globalThis;
    globalThis.postMessage = (data, transfer) => parentPort.postMessage(data, transfer);
    ${workerScriptSource}
    parentPort.on('message', (data) => {
      if (typeof globalThis.onmessage === 'function') {
        globalThis.onmessage({ data });
      }
    });
  `
  const nw = new NodeWorker(bridgedSource, { eval: true })
  const wrapper = {
    onmessage: null as ((event: { readonly data: unknown }) => void) | null,
    onerror: null as ((event: { readonly message?: string }) => void) | null,
    postMessage(message: unknown, transfer?: Transferable[]) {
      nw.postMessage(message, transfer as unknown as readonly import('node:worker_threads').TransferListItem[])
    },
    terminate() {
      void nw.terminate()
    },
  }
  nw.on('message', data => {
    wrapper.onmessage?.({ data })
  })
  nw.on('error', err => {
    wrapper.onerror?.({ message: err.message })
  })
  return wrapper
}

/**
 * Deterministic in-memory WebGPU device test double validating buffer layouts, 16B uniform alignment,
 * workgroup dispatch dimensions, live WGSL compile diagnostics, and staging buffer readback.
 */
function createSimulatedWebGpu(
  options: { readonly corruptOutput?: boolean; readonly timestampQuery?: boolean } = {},
): {
  readonly gpu: GpuNavigatorLike
  readonly stats: { dispatches: number; lastGroups: [number, number, number] }
} {
  const stats = { dispatches: 0, lastGroups: [0, 0, 0] as [number, number, number] }

  class SimBuffer implements GpuBufferLike {
    readonly bytes: Uint8Array<ArrayBuffer>
    readonly usage: number
    destroyed = false

    constructor(size: number, usage: number) {
      this.bytes = new Uint8Array(size)
      this.usage = usage
    }

    async mapAsync(): Promise<void> {
      assert.ok((this.usage & GPU_BUFFER_USAGE.MAP_READ) !== 0, 'mapAsync requires MAP_READ usage')
    }

    getMappedRange(): ArrayBuffer {
      return this.bytes.buffer.slice(0)
    }

    unmap(): void {}

    destroy(): void {
      this.destroyed = true
    }
  }

  const gpu: GpuNavigatorLike = {
    async requestAdapter() {
      return {
        info: { description: 'Simulated Dawn WebGPU Adapter' },
        features: {
          has(feature: string) {
            return Boolean(options.timestampQuery && feature === 'timestamp-query')
          },
        },
        async requestDevice() {
          let activeCode = ''
          let boundEntries = new Map<number, SimBuffer>()

          return {
            features: {
              has(feature: string) {
                return Boolean(options.timestampQuery && feature === 'timestamp-query')
              },
            },
            createQuerySet() {
              return { destroy() {} }
            },
            createShaderModule({ code }) {
              activeCode = code
              return {
                async getCompilationInfo() {
                  if (code.includes('SYNTAX_ERROR')) {
                    return {
                      messages: [
                        {
                          type: 'error' as const,
                          lineNum: 12,
                          linePos: 5,
                          message: "unexpected token 'SYNTAX_ERROR'",
                        },
                      ],
                    }
                  }
                  return { messages: [] }
                },
              }
            },
            createBuffer({ size, usage }) {
              if ((usage & GPU_BUFFER_USAGE.UNIFORM) !== 0) {
                assert.equal(size % 16, 0, 'WebGPU uniform buffer must be 16-byte aligned')
              }
              return new SimBuffer(size, usage)
            },
            createComputePipeline({ compute }) {
              assert.ok(activeCode.includes(`fn ${compute.entryPoint}`), 'Entry point must exist in WGSL')
              return {
                getBindGroupLayout() {
                  return {}
                },
              }
            },
            createBindGroup({ entries }) {
              boundEntries = new Map(
                entries.map(e => [e.binding, e.resource.buffer as SimBuffer]),
              )
              return {}
            },
            createCommandEncoder() {
              const ops: (() => void)[] = []
              return {
                beginComputePass() {
                  let gx = 0
                  let gy = 0
                  let gz = 0
                  return {
                    setPipeline() {},
                    setBindGroup() {},
                    dispatchWorkgroups(x: number, y = 1, z = 1) {
                      gx = x
                      gy = y
                      gz = z
                    },
                    end() {
                      ops.push(() => {
                        stats.dispatches++
                        stats.lastGroups = [gx, gy, gz]
                        const uBuf = boundEntries.get(0)!
                        const aBuf = boundEntries.get(1)!
                        const bBuf = boundEntries.get(2)!
                        const cBuf = boundEntries.get(3)!
                        const n = new Uint32Array(uBuf.bytes.buffer)[0]!
                        const a = new Float32Array(aBuf.bytes.buffer, 0, n * n)
                        const b = new Float32Array(bBuf.bytes.buffer, 0, n * n)
                        const c = new Float32Array(cBuf.bytes.buffer, 0, n * n)
                        for (let i = 0; i < n; i++) {
                          for (let j = 0; j < n; j++) {
                            let acc = 0
                            for (let k = 0; k < n; k++) {
                              acc = Math.fround(
                                acc + Math.fround(a[i * n + k]! * b[k * n + j]!),
                              )
                            }
                            c[i * n + j] = options.corruptOutput ? acc + 5 : acc
                          }
                        }
                      })
                    },
                  }
                },
                copyBufferToBuffer(src, srcOff, dst, dstOff, size) {
                  ops.push(() => {
                    const s = src as SimBuffer
                    const d = dst as SimBuffer
                    d.bytes.set(s.bytes.subarray(srcOff, srcOff + size), dstOff)
                  })
                },
                resolveQuerySet(_qs, _first, _count, dst, dstOff) {
                  ops.push(() => {
                    const d = dst as SimBuffer
                    const ns = new BigUint64Array(d.bytes.buffer, dstOff, 2)
                    ns[0] = 1_000_000n
                    ns[1] = 1_450_000n // 0.45 ms hardware GPU pass duration
                  })
                },
                finish() {
                  return { ops }
                },
              }
            },
            queue: {
              writeBuffer(buffer, bufferOffset, data) {
                const sim = buffer as SimBuffer
                const srcBytes = ArrayBuffer.isView(data)
                  ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
                  : new Uint8Array(data)
                sim.bytes.set(srcBytes, bufferOffset)
              },
              submit(cmdBuffers) {
                for (const cb of cmdBuffers as readonly { ops: (() => void)[] }[]) {
                  for (const op of cb.ops) op()
                }
              },
              async onSubmittedWorkDone() {},
            },
            pushErrorScope() {},
            async popErrorScope() {
              return null
            },
          }
        },
      }
    },
  }

  return { gpu, stats }
}

describe('Freestanding wasm32 + simd128 GEMM micro-kernels', () => {
  it('emits a < 20 KB freestanding Wasm module with zero WASI/JSPI imports and passes FP64/FP32 accuracy across prime & aligned N', () => {
    const bytes = buildFreestandingGemmWasmBinary()
    assert.ok(bytes.byteLength < 20_000, `Expected < 20 KB Wasm binary, got ${bytes.byteLength} B`)
    assert.equal(WebAssembly.validate(bytes as Uint8Array<ArrayBuffer>), true)

    const mod = new WebAssembly.Module(bytes as Uint8Array<ArrayBuffer>)
    const imports = WebAssembly.Module.imports(mod)
    assert.deepEqual(imports, [{ module: 'env', name: 'memory', kind: 'memory' }])

    const mem = new WebAssembly.Memory({ initial: 64 })
    const { exports } = instantiateFreestandingGemmWasm(mem)

    // Exercise prime, odd, small, and tile-aligned matrix dimensions
    for (const n of [1, 3, 7, 33, 37, 64]) {
      const { a, b } = fillDeterministicMatricesF64(n)
      const ref = computeReferenceGemmF64(a, b, n)

      for (const precision of ['f64', 'f32'] as const) {
        const isF64 = precision === 'f64'
        const elemBytes = isF64 ? 8 : 4
        const stride = Math.ceil((n * n * elemBytes) / 16) * 16
        const aPtr = 0
        const bPtr = stride
        const cPtr = stride * 2

        if (isF64) {
          new Float64Array(mem.buffer, aPtr, n * n).set(a)
          new Float64Array(mem.buffer, bPtr, n * n).set(b)
        } else {
          new Float32Array(mem.buffer, aPtr, n * n).set(a)
          new Float32Array(mem.buffer, bPtr, n * n).set(b)
        }

        for (const kernel of ['naive_ijk', 'reordered_ikj', 'tiled_b32', 'simd128'] as const) {
          // Poison C before each call to ensure every kernel zeroes its output buffer cleanly
          new Uint8Array(mem.buffer, cPtr, n * n * elemBytes).fill(0x7f)
          exports[`gemm_${precision}_${kernel}`](aPtr, bPtr, cPtr, n)

          const out = isF64
            ? new Float64Array(mem.buffer, cPtr, n * n)
            : new Float32Array(mem.buffer, cPtr, n * n)
          const report = verifyFrobeniusAccuracy(out, ref, precision)
          assert.equal(
            report.passed,
            true,
            `${precision} ${kernel} N=${n} failed accuracy: ${report.frobeniusRelError}`,
          )
        }
      }
    }

    // Corrupted & NaN outputs must fail verification
    const { a, b } = fillDeterministicMatricesF64(8)
    const ref8 = computeReferenceGemmF64(a, b, 8)
    const bad = ref8.slice()
    bad[0] = Number.NaN
    assert.equal(verifyFrobeniusAccuracy(bad, ref8, 'f64').passed, false)
  })
})

describe('CPU Wasm Dedicated Worker Track & ComputeKernelSession Panels', () => {
  it('executes the GEMM ladder inside a Dedicated Worker with >=5 runs, 2N^3 GFLOP/s, and memory->compute Roofline climb', async () => {
    const session = createKernelSession({
      initialMatrixSize: 128,
      initialPrecision: 'f32',
      warmupRuns: 2,
      timedRuns: 5,
      workerFactory: createNodeDedicatedWorker,
      ceilingOverrides: {
        peakBandwidthGBps: 20,
        cpuScalarPeakGflops: 18,
        cpuSimdPeakGflops: 64,
      },
    })

    try {
      await session.ready()
      assert.equal(session.state.webgpu.available, false)

      const results = await session.runLadder('wasm-cpu')
      assert.equal(results.length, 4)

      for (const res of results) {
        assert.equal(res.executionContext, 'dedicated-worker')
        assert.equal(res.timing.warmupRuns, 2)
        assert.ok(res.timing.timedRuns >= 5)
        assert.equal(res.timing.samplesMs.length, 5)
        assert.equal(res.timing.flops, 2 * 128 ** 3)
        assert.equal(res.accuracy.passed, true)
        assert.ok(res.accuracy.frobeniusRelError < 1e-5)
      }

      // Operational intensity climbs strictly across naive_ijk -> reordered_ikj -> tiled_b32 -> simd128
      const intensities = results.map(r => r.rooflinePoint.arithmeticIntensity)
      assert.ok(intensities[0]! < intensities[1]!)
      assert.ok(intensities[1]! < intensities[2]!)
      assert.ok(intensities[2]! < intensities[3]!)

      // Transitions from memory-bound (I < 3.2 FLOP/B) to compute-bound (I >= 3.2 FLOP/B)
      assert.equal(results[0]!.rooflinePoint.regime, 'memory-bound')
      assert.equal(results[3]!.rooflinePoint.regime, 'compute-bound')
      assert.ok(
        results[3]!.timing.gflops > results[0]!.timing.gflops * 2,
        `Expected simd128 (${results[3]!.timing.gflops.toFixed(2)} GFLOP/s) to beat naive_ijk (${results[0]!.timing.gflops.toFixed(2)} GFLOP/s) by >2x`,
      )

      // Inspect all 4 didact-inspired panels
      const panels = session.panels()
      assert.deepEqual(
        panels.map(p => p.id),
        ['timing', 'accuracy', 'roofline', 'memory-layout'],
      )

      const timingPanel = panels[0] as TimingPanel
      const accuracyPanel = panels[1] as AccuracyPanel
      const rooflinePanel = panels[2] as RooflinePanel
      const memoryPanel = panels[3] as MemoryLayoutPanel

      assert.equal(timingPanel.rows.length, 4)
      assert.equal(accuracyPanel.latest?.passed, true)
      assert.equal(rooflinePanel.points.length, 4)
      assert.equal(rooflinePanel.points.filter(p => p.isLatest).length, 1)
      assert.equal(memoryPanel.layout.kernelId, 'simd128')

      // Render Roofline SVG and verify key structural elements
      const svg = renderRooflineSvg(rooflinePanel)
      assert.match(svg, /^<svg class="ka-roofline-svg"/)
      assert.match(svg, /class="ka-rf-envelope"/)
      assert.match(svg, /class="ka-rf-trajectory"/)
      assert.match(svg, /data-kernel="naive_ijk"/)
      assert.match(svg, /data-kernel="simd128"/)
    } finally {
      session.dispose()
    }
  })
})

describe('WebGPU Progressive Enhancement & Live-Editable WGSL Runner', () => {
  it('compiles naive, var<workgroup>, & 4x4 register-coarsened WGSL with timestamp-query timing and reports syntax errors', async () => {
    const { gpu, stats } = createSimulatedWebGpu({ timestampQuery: true })
    const session = createKernelSession({
      initialKernelId: 'wgsl_naive',
      initialMatrixSize: 40, // Non-multiple of 16 & 64 tests ceil(40/16)=3 and ceil(40/64)=1 workgroups
      warmupRuns: 1,
      timedRuns: 5,
      calibrateBandwidth: false,
      gpu,
    })

    try {
      await session.ready()
      assert.equal(session.state.webgpu.available, true)
      assert.equal(session.state.webgpu.timestampQuery, true)
      assert.equal(session.state.webgpu.adapterLabel, 'Simulated Dawn WebGPU Adapter')
      assert.equal(session.state.precision, 'f32')

      const naiveRes = await session.run({ kernelId: 'wgsl_naive' })
      assert.equal(naiveRes.executionContext, 'webgpu-device')
      assert.equal(naiveRes.timingSource, 'gpu-timestamp-query')
      assert.ok(Math.abs(naiveRes.timing.medianMs - 0.45) < 1e-6)
      assert.equal(naiveRes.accuracy.passed, true)
      assert.ok(naiveRes.accuracy.frobeniusRelError < 1e-5)
      assert.deepEqual(stats.lastGroups, [3, 3, 1]) // ceil(40 / 16) = 3

      const tiledRes = await session.run({ kernelId: 'wgsl_workgroup_tiled' })
      assert.equal(tiledRes.accuracy.passed, true)
      assert.equal(tiledRes.memoryLayout.localityPattern, 'workgroup-shared-tile')
      assert.ok(
        tiledRes.rooflinePoint.arithmeticIntensity >
          naiveRes.rooflinePoint.arithmeticIntensity * 5,
      )

      const coarsenedRes = await session.run({ kernelId: 'wgsl_coarsened_4x4' })
      assert.equal(coarsenedRes.accuracy.passed, true)
      assert.equal(coarsenedRes.memoryLayout.localityPattern, 'workgroup-coarsened-4x4')
      assert.deepEqual(stats.lastGroups, [1, 1, 1]) // ceil(40 / (16 * 4)) = 1
      assert.ok(
        coarsenedRes.rooflinePoint.arithmeticIntensity >
          tiledRes.rooflinePoint.arithmeticIntensity * 1.5,
      )

      // Live-editing WGSL with an intentional syntax error surfaces line/col diagnostics cleanly
      await assert.rejects(
        () =>
          session.run({
            kernelId: 'wgsl_workgroup_tiled',
            wgslSource: `${session.state.wgslSources.wgsl_workgroup_tiled}\nSYNTAX_ERROR`,
          }),
        (err: unknown) => {
          assert.ok(err instanceof WgslCompilationError)
          assert.equal(err.diagnostics[0]?.line, 12)
          return true
        },
      )
      assert.match(session.state.lastError ?? '', /line 12:5/)

      // Resetting WGSL restores valid shader
      session.resetWgslSource('wgsl_workgroup_tiled')
      assert.deepEqual(parseWgslDispatchSpec(session.state.wgslSources.wgsl_coarsened_4x4), {
        entryPoint: 'main',
        workgroupX: 16,
        workgroupY: 16,
        workgroupZ: 1,
        threadCoarsening: 4,
        effectiveTileX: 64,
        effectiveTileY: 64,
      })
    } finally {
      session.dispose()
    }
  })
})

describe('Parametric Tile B Explorer, climbTheRooflineMission & Draft Persistence', () => {
  it('synthesizes B={8,16,32,64,128} Wasm tiles, flags L1d cache spills, grades all 4 mission checkpoints, and persists drafts', async () => {
    const storeMap = new Map<string, string>()
    const memoryStorage: KernelStorageLike = {
      getItem: key => storeMap.get(key) ?? null,
      setItem: (key, val) => {
        storeMap.set(key, val)
      },
      removeItem: key => {
        storeMap.delete(key)
      },
    }

    const session = createKernelSession({
      mission: climbTheRooflineMission,
      warmupRuns: 1,
      timedRuns: 5,
      calibrateBandwidth: false,
      storageKeyPrefix: 'test-kernels',
      storage: memoryStorage,
      workerFactory: createNodeDedicatedWorker,
      ceilingOverrides: {
        peakBandwidthGBps: 24,
        cpuScalarPeakGflops: 12,
        cpuSimdPeakGflops: 40,
      },
    })

    try {
      await session.ready()

      // Verify parametric Wasm accuracy across all 5 supported CPU tile sizes on prime N=37
      for (const b of CPU_TILE_SIZES) {
        const res = await session.run({
          kernelId: 'simd128',
          precision: 'f64',
          n: 37,
          tileSize: b,
        })
        assert.equal(res.tileSize, b)
        assert.equal(res.accuracy.passed, true)
      }
      session.clearHistory()

      // Initial mission state: 0 / 4 checkpoints passed
      const eval0 = session.evaluateMission()!
      assert.equal(eval0.completed, false)
      assert.equal(eval0.checkpoints.filter(c => c.passed).length, 0)

      // Step 1: Run naive_ijk at N=256 (FP64) -> Checkpoint 1 passes
      const baseRun = await session.run({
        kernelId: 'naive_ijk',
        precision: 'f64',
        n: 256,
      })
      assert.equal(baseRun.accuracy.passed, true)
      const eval1 = session.evaluateMission()!
      assert.equal(eval1.checkpoints[0]?.passed, true)
      assert.equal(eval1.checkpoints[1]?.passed, false)

      // Step 2: Compare Tile B=32 (24 KiB, fits 48 KiB L1d) vs Oversized Tile B=128 (384 KiB, spills L1d -> L2)
      const fitTileRun = await session.run({
        kernelId: 'tiled_b32',
        precision: 'f64',
        n: 256,
        tileSize: 32,
      })
      assert.equal(fitTileRun.label, 'tiled_b32')
      assert.equal(fitTileRun.memoryLayout.localityPattern, 'l1-tiled-block')
      assert.equal(fitTileRun.memoryLayout.tileWorkingSetBytes, 24 * 1024)

      const spillTileRun = await session.run({
        kernelId: 'tiled_b32',
        precision: 'f64',
        n: 256,
        tileSize: 128,
      })
      assert.equal(spillTileRun.label, 'tiled_b128')
      assert.equal(spillTileRun.memoryLayout.localityPattern, 'l1-spill-to-l2')
      assert.equal(spillTileRun.memoryLayout.tileWorkingSetBytes, 384 * 1024)
      assert.ok(
        spillTileRun.rooflinePoint.arithmeticIntensity <
          fitTileRun.rooflinePoint.arithmeticIntensity,
        'Oversized B=128 tile spilling L1d should report lower effective operational intensity than L1-resident B=32',
      )

      // Dynamic C reference reflects #define TILE_B 128 and L1 spill warning
      const tiledPreset = session.presets.find(p => p.id === 'tiled_b32')!
      const formattedC = formatCpuKernelSource(tiledPreset, 128, 'f64')
      assert.match(formattedC, /#define TILE_B 128/)
      assert.match(formattedC, /SPILLS 48 KiB L1d/)

      const eval2 = session.evaluateMission()!
      assert.equal(eval2.checkpoints[1]?.passed, true)

      // Step 3: Run simd128 with L1-resident B=32 in FP64 -> crosses Ridge Point I* into compute-bound
      const simdF64 = await session.run({
        kernelId: 'simd128',
        precision: 'f64',
        n: 256,
        tileSize: 32,
      })
      assert.equal(simdF64.rooflinePoint.regime, 'compute-bound')
      const eval3 = session.evaluateMission()!
      assert.equal(eval3.checkpoints[2]?.passed, true)
      assert.equal(eval3.checkpoints[3]?.passed, false)

      // Step 4: Switch to FP32 (f32x4) and run simd128 -> completes all 4 checkpoints!
      const simdF32 = await session.run({
        kernelId: 'simd128',
        precision: 'f32',
        n: 256,
        tileSize: 32,
      })
      assert.equal(simdF32.accuracy.passed, true)
      assert.ok(simdF32.accuracy.frobeniusRelError < 1e-5)
      assert.ok(
        simdF32.speedupVsBaseline > 2,
        `Expected simd128 FP32 speedupVsBaseline (${simdF32.speedupVsBaseline.toFixed(2)}x) to reference the FP64 naive_ijk baseline`,
      )

      const eval4 = session.evaluateMission()!
      assert.equal(eval4.completed, true, eval4.summary)
      assert.ok(eval4.checkpoints.every(c => c.passed))

      // Draft persistence: edit WGSL source & tile knob, then reload a fresh session on the same storage
      session.setTileSize(64)
      const customWgsl = `${session.state.wgslSources.wgsl_naive}\n// persisted user note`
      session.setWgslSource('wgsl_naive', customWgsl)
    } finally {
      session.dispose()
    }

    const reloaded = createKernelSession({
      mission: climbTheRooflineMission,
      calibrateBandwidth: false,
      storageKeyPrefix: 'test-kernels',
      storage: memoryStorage,
    })
    try {
      assert.equal(reloaded.state.tileSize, 64)
      assert.equal(reloaded.state.precision, 'f32')
      assert.match(reloaded.state.wgslSources.wgsl_naive, /persisted user note/)

      reloaded.resetWgslSource('wgsl_naive')
      assert.equal(storeMap.has('test-kernels:wgsl:wgsl_naive'), false)
    } finally {
      reloaded.dispose()
    }
  })
})

describe('Kernel Arena CSS scoping & ./kernels package export invariants', () => {
  it('keeps CSS strictly scoped under .sb-root and ships clean dist-lib/kernels artifacts', () => {
    assert.doesNotMatch(KERNEL_ARENA_CSS, /(^|\})\s*(:root|html|body|\*|button)\s*[,{]/m)
    assert.doesNotMatch(KERNEL_ARENA_CSS, /resize:\s*vertical/)
    assert.match(KERNEL_ARENA_CSS, /\.ka-code-editor\s*\{[\s\S]*?resize:\s*none;/)
    assert.match(KERNEL_ARENA_CSS, /\.ka-code-editor\[readonly\]\s*\{[\s\S]*?cursor:\s*default;/)

    const distLibDir = fileURLToPath(new URL('../dist-lib', import.meta.url))
    const kernelsJs = join(distLibDir, 'kernels.js')
    const kernelsDts = join(distLibDir, 'types/kernels/index.d.ts')
    if (!existsSync(kernelsJs) || !existsSync(kernelsDts)) return

    // Entire self-contained engine + parametric Wasm emitter + Worker + WebGPU + Mission + Arena UI stays compact (< 125 KB, ~28 KB gzip)
    assert.ok(statSync(kernelsJs).size < 125_000, `dist-lib/kernels.js stays compact (${statSync(kernelsJs).size} B)`)

    const dtsVisited = new Set<string>()
    const verifyDts = (dtsPath: string): void => {
      if (dtsVisited.has(dtsPath)) return
      dtsVisited.add(dtsPath)
      const src = readFileSync(dtsPath, 'utf8')
      assert.doesNotMatch(src, /from\s+['"][^'"]+\.ts['"]/, `.ts leaked in ${dtsPath}`)
      assert.doesNotMatch(src, /node:/, `node: type leaked in ${dtsPath}`)
      for (const m of src.matchAll(/from\s+['"](\.\.?\/[^'"]+)\.js['"]/g)) {
        verifyDts(join(dtsPath, '..', `${m[1]}.d.ts`))
      }
    }
    verifyDts(kernelsDts)
    assert.ok(dtsVisited.size >= 5)
  })
})
