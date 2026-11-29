import {
  buildFreestandingGemmWasmBinary,
  getWasmGemmExportName,
  instantiateFreestandingGemmWasm,
  type FreestandingGemmWasmExports,
} from './wasm-gemm.ts'
import type { CpuKernelId, CpuTileSize, KernelPrecision } from './types.ts'

export interface WorkerMessageLike {
  readonly data: unknown
}

export interface WorkerLike {
  onmessage: ((event: WorkerMessageLike) => void) | null
  onerror: ((event: { readonly message?: string }) => void) | null
  postMessage(message: unknown, transfer?: Transferable[]): void
  terminate(): void
}

export type WorkerFactory = (workerScriptSource: string) => WorkerLike

export interface CpuWasmRunInput {
  readonly kernelId: CpuKernelId
  readonly precision: KernelPrecision
  readonly n: number
  readonly tileSize?: CpuTileSize
  readonly aF64: Float64Array
  readonly bF64: Float64Array
  readonly warmupRuns: number
  readonly timedRuns: number
}

export interface CpuWasmRunOutput {
  readonly cOutput: Float64Array | Float32Array
  readonly samplesMs: readonly number[]
  readonly warmupRuns: number
  readonly executionContext: 'dedicated-worker' | 'inline-wasm'
  readonly wasmByteLength: number
}

export interface CpuWasmRunnerOptions {
  readonly workerFactory?: WorkerFactory
  readonly calibrateBandwidth?: boolean
}

/**
 * Self-contained Dedicated Web Worker script executing freestanding wasm32+simd128 micro-kernels.
 * Zero external imports, zero WASI, zero JSPI — works across Vite, static ESM, and strict bundlers.
 */
export const CPU_WASM_WORKER_SOURCE = `'use strict';
let wasmMemory = null;
let wasmExports = null;
const wasmExportsByTile = new Map();

function ensureCapacity(requiredBytes) {
  const currentBytes = wasmMemory.buffer.byteLength;
  if (requiredBytes <= currentBytes) return;
  const extraPages = Math.ceil((requiredBytes - currentBytes) / 65536);
  wasmMemory.grow(extraPages);
}

function measureStreamBandwidth() {
  const len = 131072; // 1 MiB per array -> 3 MiB triad working set
  const arrayBytes = len * 8;
  ensureCapacity(arrayBytes * 3 + 64);
  const aPtr = 0;
  const bPtr = arrayBytes;
  const cPtr = arrayBytes * 2;
  const bView = new Float64Array(wasmMemory.buffer, bPtr, len);
  const cView = new Float64Array(wasmMemory.buffer, cPtr, len);
  bView.fill(1.25);
  cView.fill(0.5);

  wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);
  const samples = [];
  for (let r = 0; r < 5; r++) {
    const t0 = performance.now();
    wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);
    samples.push(performance.now() - t0);
  }
  samples.sort((x, y) => x - y);
  const medianMs = Math.max(samples[2], 0.01);
  return (3 * arrayBytes) / (medianMs * 1e6);
}

self.onmessage = (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  try {
    if (msg.type === 'init') {
      wasmMemory = new WebAssembly.Memory({ initial: 128 });
      const mod = new WebAssembly.Module(msg.wasmBytes);
      const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });
      wasmExports = inst.exports;
      wasmExportsByTile.set(msg.tileSize || 32, wasmExports);
      const calibratedBandwidthGBps = msg.calibrateBandwidth ? measureStreamBandwidth() : null;
      self.postMessage({ type: 'ready', id: msg.id, calibratedBandwidthGBps });
      return;
    }

    if (msg.type === 'run') {
      const { id, exportName, precision, n, tileSize, wasmBytes, aBuffer, bBuffer, warmupRuns, timedRuns } = msg;
      const bKey = tileSize || 32;
      if (wasmBytes && !wasmExportsByTile.has(bKey)) {
        const mod = new WebAssembly.Module(wasmBytes);
        const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });
        wasmExportsByTile.set(bKey, inst.exports);
      }
      const activeExports = wasmExportsByTile.get(bKey) || wasmExports;

      const isF64 = precision === 'f64';
      const elemBytes = isF64 ? 8 : 4;
      const count = n * n;
      const alignedMatBytes = Math.ceil((count * elemBytes) / 16) * 16;
      ensureCapacity(alignedMatBytes * 3 + 64);

      const aPtr = 0;
      const bPtr = alignedMatBytes;
      const cPtr = alignedMatBytes * 2;

      if (isF64) {
        new Float64Array(wasmMemory.buffer, aPtr, count).set(new Float64Array(aBuffer));
        new Float64Array(wasmMemory.buffer, bPtr, count).set(new Float64Array(bBuffer));
      } else {
        new Float32Array(wasmMemory.buffer, aPtr, count).set(new Float32Array(aBuffer));
        new Float32Array(wasmMemory.buffer, bPtr, count).set(new Float32Array(bBuffer));
      }

      const fn = activeExports[exportName];
      if (typeof fn !== 'function') {
        throw new Error('Missing Wasm kernel export: ' + exportName);
      }

      const warmups = Math.max(1, warmupRuns | 0);
      const runs = Math.max(5, timedRuns | 0);
      for (let w = 0; w < warmups; w++) {
        fn(aPtr, bPtr, cPtr, n);
      }

      const samplesMs = [];
      for (let r = 0; r < runs; r++) {
        const t0 = performance.now();
        fn(aPtr, bPtr, cPtr, n);
        samplesMs.push(performance.now() - t0);
      }

      const cOut = isF64
        ? new Float64Array(wasmMemory.buffer, cPtr, count).slice()
        : new Float32Array(wasmMemory.buffer, cPtr, count).slice();

      self.postMessage(
        { type: 'result', id, samplesMs, warmups, cBuffer: cOut.buffer },
        [cOut.buffer],
      );
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      id: msg.id,
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
`

interface PendingRequest {
  resolve(value: unknown): void
  reject(reason: Error): void
}

export class CpuWasmRunner {
  private readonly options: CpuWasmRunnerOptions
  private readonly wasmBytes: Uint8Array
  private worker: WorkerLike | null = null
  private readonly workerLoadedTiles = new Set<number>([32])
  private blobUrl: string | null = null
  private inlineMemory: WebAssembly.Memory | null = null
  private inlineExports: FreestandingGemmWasmExports | null = null
  private readonly inlineExportsByTile = new Map<number, FreestandingGemmWasmExports>()
  private initPromise: Promise<void> | null = null
  private nextRequestId = 1
  private readonly pending = new Map<number, PendingRequest>()
  private calibratedBwGBps: number | null = null
  private disposed = false

  constructor(options: CpuWasmRunnerOptions = {}) {
    this.options = options
    this.wasmBytes = buildFreestandingGemmWasmBinary()
  }

  get wasmByteLength(): number {
    return this.wasmBytes.byteLength
  }

  get calibratedBandwidthGBps(): number | null {
    return this.calibratedBwGBps
  }

  async ready(): Promise<void> {
    if (this.disposed) throw new Error('CpuWasmRunner has been disposed')
    if (!this.initPromise) {
      this.initPromise = this.initialize()
    }
    return this.initPromise
  }

  private async initialize(): Promise<void> {
    const calibrate = this.options.calibrateBandwidth ?? true
    const created = this.trySpawnWorker()

    if (created) {
      try {
        const id = this.nextRequestId++
        const readyPromise = new Promise<{ calibratedBandwidthGBps: number | null }>((resolve, reject) => {
          this.pending.set(id, {
            resolve: val => resolve(val as { calibratedBandwidthGBps: number | null }),
            reject,
          })
        })
        const bytesCopy = this.wasmBytes.slice()
        created.postMessage(
          { type: 'init', id, wasmBytes: bytesCopy.buffer, calibrateBandwidth: calibrate },
          [bytesCopy.buffer],
        )
        const res = await readyPromise
        this.worker = created
        this.calibratedBwGBps = res.calibratedBandwidthGBps
        return
      } catch {
        created.terminate()
        this.revokeBlobUrl()
      }
    }

    // Fallback when running in headless Node without Worker global or strict CSP blocking blob: workers
    this.inlineMemory = new WebAssembly.Memory({ initial: 128 })
    const instantiated = instantiateFreestandingGemmWasm(this.inlineMemory, 32)
    this.inlineExports = instantiated.exports
    this.inlineExportsByTile.set(32, instantiated.exports)
    if (calibrate) {
      this.calibratedBwGBps = this.measureInlineStreamBandwidth()
    }
  }

  private trySpawnWorker(): WorkerLike | null {
    if (this.options.workerFactory) {
      const w = this.options.workerFactory(CPU_WASM_WORKER_SOURCE)
      this.attachWorkerListeners(w)
      return w
    }

    if (
      typeof globalThis.Worker === 'function' &&
      typeof globalThis.Blob === 'function' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        const blob = new Blob([CPU_WASM_WORKER_SOURCE], { type: 'application/javascript' })
        this.blobUrl = URL.createObjectURL(blob)
        const w = new globalThis.Worker(this.blobUrl) as unknown as WorkerLike
        this.attachWorkerListeners(w)
        return w
      } catch {
        this.revokeBlobUrl()
        return null
      }
    }
    return null
  }

  private attachWorkerListeners(worker: WorkerLike): void {
    worker.onmessage = event => {
      const data = event.data as
        | { type: 'ready'; id: number; calibratedBandwidthGBps: number | null }
        | { type: 'result'; id: number; samplesMs: number[]; warmups: number; cBuffer: ArrayBuffer }
        | { type: 'error'; id: number; message: string }
        | undefined
      if (!data || typeof data.id !== 'number') return
      const req = this.pending.get(data.id)
      if (!req) return
      this.pending.delete(data.id)

      if (data.type === 'error') {
        req.reject(new Error(data.message))
      } else {
        req.resolve(data)
      }
    }

    worker.onerror = event => {
      const err = new Error(event.message ?? 'Dedicated Wasm Worker error')
      for (const [, req] of this.pending) {
        req.reject(err)
      }
      this.pending.clear()
    }
  }

  private ensureInlineCapacity(requiredBytes: number): WebAssembly.Memory {
    const mem = this.inlineMemory!
    const currentBytes = mem.buffer.byteLength
    if (requiredBytes > currentBytes) {
      mem.grow(Math.ceil((requiredBytes - currentBytes) / 65536))
    }
    return mem
  }

  private measureInlineStreamBandwidth(): number {
    const len = 131072
    const arrayBytes = len * 8
    const mem = this.ensureInlineCapacity(arrayBytes * 3 + 64)
    const exports = this.inlineExports!
    const aPtr = 0
    const bPtr = arrayBytes
    const cPtr = arrayBytes * 2
    new Float64Array(mem.buffer, bPtr, len).fill(1.25)
    new Float64Array(mem.buffer, cPtr, len).fill(0.5)

    exports.stream_triad_f64(aPtr, bPtr, cPtr, len)
    const samples: number[] = []
    for (let r = 0; r < 5; r++) {
      const t0 = performance.now()
      exports.stream_triad_f64(aPtr, bPtr, cPtr, len)
      samples.push(performance.now() - t0)
    }
    samples.sort((x, y) => x - y)
    const medianMs = Math.max(samples[2]!, 0.01)
    return (3 * arrayBytes) / (medianMs * 1e6)
  }

  async run(input: CpuWasmRunInput): Promise<CpuWasmRunOutput> {
    await this.ready()
    if (this.disposed) throw new Error('CpuWasmRunner has been disposed')

    const tileSize = input.tileSize ?? 32
    const tileWasmBytes = buildFreestandingGemmWasmBinary(tileSize)
    const exportName = getWasmGemmExportName(input.precision, input.kernelId)
    const warmups = Math.max(1, Math.trunc(input.warmupRuns))
    const timedRuns = Math.max(5, Math.trunc(input.timedRuns))
    const isF64 = input.precision === 'f64'

    if (this.worker) {
      const id = this.nextRequestId++
      const aTyped = isF64 ? input.aF64.slice() : Float32Array.from(input.aF64)
      const bTyped = isF64 ? input.bF64.slice() : Float32Array.from(input.bF64)
      const needsTileModule = !this.workerLoadedTiles.has(tileSize)
      const wasmTransfer = needsTileModule ? tileWasmBytes.slice() : null

      const workerRes = await new Promise<{
        samplesMs: number[]
        warmups: number
        cBuffer: ArrayBuffer
      }>((resolve, reject) => {
        this.pending.set(id, {
          resolve: val =>
            resolve(val as { samplesMs: number[]; warmups: number; cBuffer: ArrayBuffer }),
          reject,
        })
        const transfers: Transferable[] = [aTyped.buffer, bTyped.buffer]
        if (wasmTransfer) transfers.push(wasmTransfer.buffer)
        this.worker!.postMessage(
          {
            type: 'run',
            id,
            exportName,
            precision: input.precision,
            n: input.n,
            tileSize,
            wasmBytes: wasmTransfer ? wasmTransfer.buffer : undefined,
            aBuffer: aTyped.buffer,
            bBuffer: bTyped.buffer,
            warmupRuns: warmups,
            timedRuns,
          },
          transfers,
        )
      })
      this.workerLoadedTiles.add(tileSize)

      return {
        cOutput: isF64 ? new Float64Array(workerRes.cBuffer) : new Float32Array(workerRes.cBuffer),
        samplesMs: workerRes.samplesMs,
        warmupRuns: workerRes.warmups,
        executionContext: 'dedicated-worker',
        wasmByteLength: tileWasmBytes.byteLength,
      }
    }

    // Inline Wasm execution path (identical freestanding Wasm module)
    const count = input.n * input.n
    const elemBytes = isF64 ? 8 : 4
    const alignedMatBytes = Math.ceil((count * elemBytes) / 16) * 16
    const mem = this.ensureInlineCapacity(alignedMatBytes * 3 + 64)
    const aPtr = 0
    const bPtr = alignedMatBytes
    const cPtr = alignedMatBytes * 2

    if (isF64) {
      new Float64Array(mem.buffer, aPtr, count).set(input.aF64)
      new Float64Array(mem.buffer, bPtr, count).set(input.bF64)
    } else {
      new Float32Array(mem.buffer, aPtr, count).set(input.aF64)
      new Float32Array(mem.buffer, bPtr, count).set(input.bF64)
    }

    let tileExports = this.inlineExportsByTile.get(tileSize)
    if (!tileExports) {
      tileExports = instantiateFreestandingGemmWasm(mem, tileSize).exports
      this.inlineExportsByTile.set(tileSize, tileExports)
    }

    const fn = tileExports[exportName]
    for (let w = 0; w < warmups; w++) {
      fn(aPtr, bPtr, cPtr, input.n)
    }

    const samplesMs: number[] = []
    for (let r = 0; r < timedRuns; r++) {
      const t0 = performance.now()
      fn(aPtr, bPtr, cPtr, input.n)
      samplesMs.push(performance.now() - t0)
    }

    const cOutput = isF64
      ? new Float64Array(mem.buffer, cPtr, count).slice()
      : new Float32Array(mem.buffer, cPtr, count).slice()

    return {
      cOutput,
      samplesMs,
      warmupRuns: warmups,
      executionContext: 'inline-wasm',
      wasmByteLength: tileWasmBytes.byteLength,
    }
  }

  private revokeBlobUrl(): void {
    if (this.blobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try {
        URL.revokeObjectURL(this.blobUrl)
      } catch {
        // ignore
      }
    }
    this.blobUrl = null
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
    this.revokeBlobUrl()
    const err = new Error('CpuWasmRunner disposed')
    for (const [, req] of this.pending) {
      req.reject(err)
    }
    this.pending.clear()
  }
}
