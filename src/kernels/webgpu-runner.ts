import type { WebGpuSupportStatus, WgslCompilationDiagnostic } from './types.ts'

// Standard W3C WebGPU usage & map-mode bitflags (avoids relying on ambient browser globals in Node/SSR)
export const GPU_BUFFER_USAGE = {
  MAP_READ: 0x0001,
  COPY_SRC: 0x0004,
  COPY_DST: 0x0008,
  UNIFORM: 0x0040,
  STORAGE: 0x0080,
  QUERY_RESOLVE: 0x0200,
} as const

export const GPU_MAP_MODE_READ = 0x0001

export interface GpuCompilationMessageLike {
  readonly type: 'error' | 'warning' | 'info'
  readonly lineNum: number
  readonly linePos: number
  readonly message: string
}

export interface GpuShaderModuleLike {
  getCompilationInfo?(): Promise<{ readonly messages: readonly GpuCompilationMessageLike[] }>
}

export interface GpuBufferLike {
  mapAsync(mode: number): Promise<void>
  getMappedRange(): ArrayBuffer
  unmap(): void
  destroy(): void
}

export interface GpuBindGroupLayoutLike {}
export interface GpuBindGroupLike {}

export interface GpuComputePipelineLike {
  getBindGroupLayout(index: number): GpuBindGroupLayoutLike
}

export interface GpuComputePassEncoderLike {
  setPipeline(pipeline: GpuComputePipelineLike): void
  setBindGroup(index: number, bindGroup: GpuBindGroupLike): void
  dispatchWorkgroups(x: number, y?: number, z?: number): void
  end(): void
}

export interface GpuQuerySetLike {
  destroy(): void
}

export interface GpuComputePassTimestampWritesLike {
  readonly querySet: GpuQuerySetLike
  readonly beginningOfPassWriteIndex?: number
  readonly endOfPassWriteIndex?: number
}

export interface GpuCommandBufferLike {}

export interface GpuCommandEncoderLike {
  beginComputePass(descriptor?: {
    readonly timestampWrites?: GpuComputePassTimestampWritesLike
  }): GpuComputePassEncoderLike
  resolveQuerySet?(
    querySet: GpuQuerySetLike,
    firstQuery: number,
    queryCount: number,
    destination: GpuBufferLike,
    destinationOffset: number,
  ): void
  copyBufferToBuffer(
    source: GpuBufferLike,
    sourceOffset: number,
    destination: GpuBufferLike,
    destinationOffset: number,
    size: number,
  ): void
  finish(): GpuCommandBufferLike
}

export interface GpuQueueLike {
  writeBuffer(
    buffer: GpuBufferLike,
    bufferOffset: number,
    data: ArrayBufferView | ArrayBuffer,
  ): void
  submit(commandBuffers: readonly GpuCommandBufferLike[]): void
  onSubmittedWorkDone?(): Promise<void>
}

export interface GpuDeviceLike {
  readonly queue: GpuQueueLike
  readonly features?: { has(feature: string): boolean }
  createShaderModule(descriptor: { readonly code: string }): GpuShaderModuleLike
  createBuffer(descriptor: {
    readonly size: number
    readonly usage: number
    readonly mappedAtCreation?: boolean
  }): GpuBufferLike
  createQuerySet?(descriptor: { readonly type: 'timestamp'; readonly count: number }): GpuQuerySetLike
  createComputePipelineAsync?(descriptor: {
    readonly layout: 'auto'
    readonly compute: { readonly module: GpuShaderModuleLike; readonly entryPoint: string }
  }): Promise<GpuComputePipelineLike>
  createComputePipeline(descriptor: {
    readonly layout: 'auto'
    readonly compute: { readonly module: GpuShaderModuleLike; readonly entryPoint: string }
  }): GpuComputePipelineLike
  createBindGroup(descriptor: {
    readonly layout: GpuBindGroupLayoutLike
    readonly entries: readonly {
      readonly binding: number
      readonly resource: { readonly buffer: GpuBufferLike }
    }[]
  }): GpuBindGroupLike
  createCommandEncoder(): GpuCommandEncoderLike
  pushErrorScope?(filter: 'validation' | 'out-of-memory' | 'internal'): void
  popErrorScope?(): Promise<{ readonly message: string } | null>
  destroy?(): void
}

export interface GpuAdapterInfoLike {
  readonly vendor?: string
  readonly architecture?: string
  readonly device?: string
  readonly description?: string
}

export interface GpuAdapterLike {
  readonly info?: GpuAdapterInfoLike
  readonly features?: { has(feature: string): boolean }
  requestAdapterInfo?(): Promise<GpuAdapterInfoLike>
  requestDevice(descriptor?: { readonly requiredFeatures?: readonly string[] }): Promise<GpuDeviceLike>
}

export interface GpuNavigatorLike {
  requestAdapter(options?: {
    readonly powerPreference?: 'high-performance' | 'low-power'
  }): Promise<GpuAdapterLike | null>
}

export class WgslCompilationError extends Error {
  readonly diagnostics: readonly WgslCompilationDiagnostic[]

  constructor(message: string, diagnostics: readonly WgslCompilationDiagnostic[]) {
    super(message)
    this.name = 'WgslCompilationError'
    this.diagnostics = diagnostics
  }
}

export interface WebGpuRunInput {
  readonly wgslSource: string
  readonly n: number
  readonly aF64: Float64Array
  readonly bF64: Float64Array
  readonly warmupRuns: number
  readonly timedRuns: number
}

export interface WebGpuRunOutput {
  readonly cOutput: Float32Array
  readonly samplesMs: readonly number[]
  readonly warmupRuns: number
  readonly shaderCompileMs: number
  readonly timingSource: 'gpu-timestamp-query' | 'gpu-queue-fence'
  readonly diagnostics: readonly WgslCompilationDiagnostic[]
}

export function parseWgslDispatchSpec(wgslSource: string): {
  readonly entryPoint: string
  readonly workgroupX: number
  readonly workgroupY: number
  readonly workgroupZ: number
  readonly threadCoarsening: number
  readonly effectiveTileX: number
  readonly effectiveTileY: number
} {
  const clean = wgslSource.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
  const wgMatch = clean.match(
    /@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?(?:\s*,\s*(\d+)u?)?)?\s*\)/,
  )
  const workgroupX = wgMatch?.[1] ? Math.max(1, Number.parseInt(wgMatch[1], 10)) : 16
  const workgroupY = wgMatch?.[2] ? Math.max(1, Number.parseInt(wgMatch[2], 10)) : 16
  const workgroupZ = wgMatch?.[3] ? Math.max(1, Number.parseInt(wgMatch[3], 10)) : 1

  const coarseMatch = clean.match(/\bconst\s+(?:COARSE|WPT|REG_TILE)\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i)
  const threadCoarsening = coarseMatch?.[1]
    ? Math.max(1, Number.parseInt(coarseMatch[1], 10))
    : 1

  const fnMatch = clean.match(/@compute(?:\s+@workgroup_size\([^)]*\))?\s+fn\s+([A-Za-z_]\w*)/)
  const entryPoint = fnMatch?.[1] ?? 'main'

  return {
    entryPoint,
    workgroupX,
    workgroupY,
    workgroupZ,
    threadCoarsening,
    effectiveTileX: workgroupX * threadCoarsening,
    effectiveTileY: workgroupY * threadCoarsening,
  }
}

function formatAdapterInfo(info: GpuAdapterInfoLike | undefined): string {
  if (!info) return 'WebGPU Adapter'
  const parts = [info.description, info.device, info.vendor, info.architecture].filter(
    (p): p is string => Boolean(p && p.trim()),
  )
  return parts[0] ?? 'WebGPU Adapter'
}

export class WebGpuRunner {
  private readonly injectedGpu: GpuNavigatorLike | null | undefined
  private device: GpuDeviceLike | null = null
  private hasTimestampQuery = false
  private status: WebGpuSupportStatus = {
    available: false,
    adapterLabel: 'Probing WebGPU…',
  }
  private probePromise: Promise<WebGpuSupportStatus> | null = null
  private disposed = false

  constructor(options: { readonly gpu?: GpuNavigatorLike | null } = {}) {
    this.injectedGpu = options.gpu
  }

  get supportStatus(): WebGpuSupportStatus {
    return this.status
  }

  async probe(): Promise<WebGpuSupportStatus> {
    if (!this.probePromise) {
      this.probePromise = this.initDevice()
    }
    return this.probePromise
  }

  private async initDevice(): Promise<WebGpuSupportStatus> {
    const gpu =
      this.injectedGpu !== undefined
        ? this.injectedGpu
        : ((globalThis.navigator as { readonly gpu?: GpuNavigatorLike } | undefined)?.gpu ?? null)

    if (!gpu || typeof gpu.requestAdapter !== 'function') {
      this.status = {
        available: false,
        adapterLabel: 'WebGPU unavailable',
        reason: 'navigator.gpu is not exposed in this browser or headless runtime (CPU Wasm SIMD128 active).',
      }
      return this.status
    }

    try {
      const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' })
      if (!adapter) {
        this.status = {
          available: false,
          adapterLabel: 'No WebGPU adapter',
          reason: 'Browser exposes navigator.gpu, but no compatible GPU adapter was returned.',
        }
        return this.status
      }

      let info = adapter.info
      if (!info && typeof adapter.requestAdapterInfo === 'function') {
        try {
          info = await adapter.requestAdapterInfo()
        } catch {
          // ignore blocked adapter info queries
        }
      }

      const wantsTimestamp = Boolean(adapter.features?.has('timestamp-query'))
      if (wantsTimestamp) {
        try {
          this.device = await adapter.requestDevice({ requiredFeatures: ['timestamp-query'] })
          this.hasTimestampQuery =
            Boolean(this.device.features?.has('timestamp-query') ?? true) &&
            typeof this.device.createQuerySet === 'function'
        } catch {
          this.device = await adapter.requestDevice()
          this.hasTimestampQuery = false
        }
      } else {
        this.device = await adapter.requestDevice()
        this.hasTimestampQuery = false
      }

      this.status = {
        available: true,
        adapterLabel: formatAdapterInfo(info),
        timestampQuery: this.hasTimestampQuery,
      }
      return this.status
    } catch (err) {
      this.status = {
        available: false,
        adapterLabel: 'WebGPU initialization failed',
        reason: err instanceof Error ? err.message : String(err),
      }
      return this.status
    }
  }

  async run(input: WebGpuRunInput): Promise<WebGpuRunOutput> {
    const status = await this.probe()
    if (this.disposed) throw new Error('WebGpuRunner has been disposed')
    if (!status.available || !this.device) {
      throw new Error(status.reason ?? 'WebGPU is not available on this device')
    }

    const device = this.device
    const dispatchSpec = parseWgslDispatchSpec(input.wgslSource)

    // 1. Compile live WGSL shader and capture structured diagnostics
    const tCompile0 = performance.now()
    device.pushErrorScope?.('validation')
    const shaderModule = device.createShaderModule({ code: input.wgslSource })

    const diagnostics: WgslCompilationDiagnostic[] = []
    if (typeof shaderModule.getCompilationInfo === 'function') {
      const info = await shaderModule.getCompilationInfo()
      for (const msg of info.messages) {
        diagnostics.push({
          severity: msg.type,
          line: msg.lineNum,
          column: msg.linePos,
          message: msg.message,
        })
      }
    }

    const errorDiag = diagnostics.find(d => d.severity === 'error')
    if (errorDiag) {
      await device.popErrorScope?.()
      throw new WgslCompilationError(
        `WGSL compile error (line ${errorDiag.line}:${errorDiag.column}): ${errorDiag.message}`,
        diagnostics,
      )
    }

    let pipeline: GpuComputePipelineLike
    try {
      if (typeof device.createComputePipelineAsync === 'function') {
        pipeline = await device.createComputePipelineAsync({
          layout: 'auto',
          compute: { module: shaderModule, entryPoint: dispatchSpec.entryPoint },
        })
      } else {
        pipeline = device.createComputePipeline({
          layout: 'auto',
          compute: { module: shaderModule, entryPoint: dispatchSpec.entryPoint },
        })
      }
    } catch (err) {
      await device.popErrorScope?.()
      const msg = err instanceof Error ? err.message : String(err)
      throw new WgslCompilationError(msg, [
        ...diagnostics,
        { severity: 'error', line: 1, column: 1, message: msg },
      ])
    }

    const validationErr = await device.popErrorScope?.()
    if (validationErr) {
      throw new WgslCompilationError(validationErr.message, [
        ...diagnostics,
        { severity: 'error', line: 1, column: 1, message: validationErr.message },
      ])
    }
    const shaderCompileMs = performance.now() - tCompile0

    // 2. Allocate uniform + storage + staging buffers
    const count = input.n * input.n
    const matrixBytes = Math.max(16, count * 4)
    const aF32 = Float32Array.from(input.aF64)
    const bF32 = Float32Array.from(input.bF64)
    const dimsData = new Uint32Array([input.n, 0, 0, 0])

    const uniformBuf = device.createBuffer({
      size: 16,
      usage: GPU_BUFFER_USAGE.UNIFORM | GPU_BUFFER_USAGE.COPY_DST,
    })
    const aBuf = device.createBuffer({
      size: matrixBytes,
      usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_DST,
    })
    const bBuf = device.createBuffer({
      size: matrixBytes,
      usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_DST,
    })
    const cBuf = device.createBuffer({
      size: matrixBytes,
      usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_SRC | GPU_BUFFER_USAGE.COPY_DST,
    })
    const readbackBuf = device.createBuffer({
      size: matrixBytes,
      usage: GPU_BUFFER_USAGE.MAP_READ | GPU_BUFFER_USAGE.COPY_DST,
    })

    try {
      device.queue.writeBuffer(uniformBuf, 0, dimsData)
      device.queue.writeBuffer(aBuf, 0, aF32)
      device.queue.writeBuffer(bBuf, 0, bF32)

      const bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: uniformBuf } },
          { binding: 1, resource: { buffer: aBuf } },
          { binding: 2, resource: { buffer: bBuf } },
          { binding: 3, resource: { buffer: cBuf } },
        ],
      })

      const groupsX = Math.ceil(input.n / dispatchSpec.effectiveTileX)
      const groupsY = Math.ceil(input.n / dispatchSpec.effectiveTileY)
      const warmups = Math.max(1, Math.trunc(input.warmupRuns))
      const timedRuns = Math.max(5, Math.trunc(input.timedRuns))

      const canUseTimestamps =
        this.hasTimestampQuery && typeof device.createQuerySet === 'function'
      let querySet: GpuQuerySetLike | null = null
      let queryResolveBuf: GpuBufferLike | null = null
      let queryReadBuf: GpuBufferLike | null = null
      if (canUseTimestamps) {
        querySet = device.createQuerySet!({ type: 'timestamp', count: 2 })
        queryResolveBuf = device.createBuffer({
          size: 16,
          usage: GPU_BUFFER_USAGE.QUERY_RESOLVE | GPU_BUFFER_USAGE.COPY_SRC,
        })
        queryReadBuf = device.createBuffer({
          size: 16,
          usage: GPU_BUFFER_USAGE.MAP_READ | GPU_BUFFER_USAGE.COPY_DST,
        })
      }

      try {
        const dispatchOnceAndSync = async (recordHwTimestamp: boolean): Promise<number> => {
          const encoder = device.createCommandEncoder()
          const useTs =
            recordHwTimestamp &&
            querySet !== null &&
            queryResolveBuf !== null &&
            queryReadBuf !== null &&
            typeof encoder.resolveQuerySet === 'function'

          const tWall0 = performance.now()
          const pass = useTs
            ? encoder.beginComputePass({
                timestampWrites: {
                  querySet: querySet!,
                  beginningOfPassWriteIndex: 0,
                  endOfPassWriteIndex: 1,
                },
              })
            : encoder.beginComputePass()
          pass.setPipeline(pipeline)
          pass.setBindGroup(0, bindGroup)
          pass.dispatchWorkgroups(groupsX, groupsY, 1)
          pass.end()

          if (useTs) {
            encoder.resolveQuerySet!(querySet!, 0, 2, queryResolveBuf!, 0)
            encoder.copyBufferToBuffer(queryResolveBuf!, 0, queryReadBuf!, 0, 16)
            device.queue.submit([encoder.finish()])
            await queryReadBuf!.mapAsync(GPU_MAP_MODE_READ)
            const ns = new BigUint64Array(queryReadBuf!.getMappedRange(), 0, 2)
            const deltaNs = ns[1]! >= ns[0]! ? Number(ns[1]! - ns[0]!) : 0
            queryReadBuf!.unmap()
            return deltaNs > 0 ? deltaNs / 1e6 : performance.now() - tWall0
          }

          if (typeof device.queue.onSubmittedWorkDone === 'function') {
            device.queue.submit([encoder.finish()])
            await device.queue.onSubmittedWorkDone()
          } else {
            encoder.copyBufferToBuffer(cBuf, 0, readbackBuf, 0, 16)
            device.queue.submit([encoder.finish()])
            await readbackBuf.mapAsync(GPU_MAP_MODE_READ)
            readbackBuf.unmap()
          }
          return performance.now() - tWall0
        }

        for (let w = 0; w < warmups; w++) {
          await dispatchOnceAndSync(false)
        }

        const samplesMs: number[] = []
        for (let r = 0; r < timedRuns; r++) {
          samplesMs.push(await dispatchOnceAndSync(true))
        }

        // Copy final C buffer back to host and verify against FP64 reference
        const copyEncoder = device.createCommandEncoder()
        copyEncoder.copyBufferToBuffer(cBuf, 0, readbackBuf, 0, count * 4)
        device.queue.submit([copyEncoder.finish()])
        await readbackBuf.mapAsync(GPU_MAP_MODE_READ)
        const mapped = new Float32Array(readbackBuf.getMappedRange(), 0, count)
        const cOutput = mapped.slice()
        readbackBuf.unmap()

        return {
          cOutput,
          samplesMs,
          warmupRuns: warmups,
          shaderCompileMs,
          timingSource: canUseTimestamps ? 'gpu-timestamp-query' : 'gpu-queue-fence',
          diagnostics,
        }
      } finally {
        querySet?.destroy()
        queryResolveBuf?.destroy()
        queryReadBuf?.destroy()
      }
    } finally {
      uniformBuf.destroy()
      aBuf.destroy()
      bBuf.destroy()
      cBuf.destroy()
      readbackBuf.destroy()
    }
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.device?.destroy?.()
    this.device = null
  }
}
