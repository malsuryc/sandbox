import type { CpuKernelId, CpuTileSize, KernelPrecision } from './types.js';
export interface WorkerMessageLike {
    readonly data: unknown;
}
export interface WorkerLike {
    onmessage: ((event: WorkerMessageLike) => void) | null;
    onerror: ((event: {
        readonly message?: string;
    }) => void) | null;
    postMessage(message: unknown, transfer?: Transferable[]): void;
    terminate(): void;
}
export type WorkerFactory = (workerScriptSource: string) => WorkerLike;
export interface CpuWasmRunInput {
    readonly kernelId: CpuKernelId;
    readonly precision: KernelPrecision;
    readonly n: number;
    readonly tileSize?: CpuTileSize;
    readonly aF64: Float64Array;
    readonly bF64: Float64Array;
    readonly warmupRuns: number;
    readonly timedRuns: number;
}
export interface CpuWasmRunOutput {
    readonly cOutput: Float64Array | Float32Array;
    readonly samplesMs: readonly number[];
    readonly warmupRuns: number;
    readonly executionContext: 'dedicated-worker' | 'inline-wasm';
    readonly wasmByteLength: number;
}
export interface CpuWasmRunnerOptions {
    readonly workerFactory?: WorkerFactory;
    readonly calibrateBandwidth?: boolean;
}
/**
 * Self-contained Dedicated Web Worker script executing freestanding wasm32+simd128 micro-kernels.
 * Zero external imports, zero WASI, zero JSPI — works across Vite, static ESM, and strict bundlers.
 */
export declare const CPU_WASM_WORKER_SOURCE = "'use strict';\nlet wasmMemory = null;\nlet wasmExports = null;\nconst wasmExportsByTile = new Map();\n\nfunction ensureCapacity(requiredBytes) {\n  const currentBytes = wasmMemory.buffer.byteLength;\n  if (requiredBytes <= currentBytes) return;\n  const extraPages = Math.ceil((requiredBytes - currentBytes) / 65536);\n  wasmMemory.grow(extraPages);\n}\n\nfunction measureStreamBandwidth() {\n  const len = 131072; // 1 MiB per array -> 3 MiB triad working set\n  const arrayBytes = len * 8;\n  ensureCapacity(arrayBytes * 3 + 64);\n  const aPtr = 0;\n  const bPtr = arrayBytes;\n  const cPtr = arrayBytes * 2;\n  const bView = new Float64Array(wasmMemory.buffer, bPtr, len);\n  const cView = new Float64Array(wasmMemory.buffer, cPtr, len);\n  bView.fill(1.25);\n  cView.fill(0.5);\n\n  wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);\n  const samples = [];\n  for (let r = 0; r < 5; r++) {\n    const t0 = performance.now();\n    wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);\n    samples.push(performance.now() - t0);\n  }\n  samples.sort((x, y) => x - y);\n  const medianMs = Math.max(samples[2], 0.01);\n  return (3 * arrayBytes) / (medianMs * 1e6);\n}\n\nself.onmessage = (event) => {\n  const msg = event.data;\n  if (!msg || typeof msg !== 'object') return;\n\n  try {\n    if (msg.type === 'init') {\n      wasmMemory = new WebAssembly.Memory({ initial: 128 });\n      const mod = new WebAssembly.Module(msg.wasmBytes);\n      const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });\n      wasmExports = inst.exports;\n      wasmExportsByTile.set(msg.tileSize || 32, wasmExports);\n      const calibratedBandwidthGBps = msg.calibrateBandwidth ? measureStreamBandwidth() : null;\n      self.postMessage({ type: 'ready', id: msg.id, calibratedBandwidthGBps });\n      return;\n    }\n\n    if (msg.type === 'run') {\n      const { id, exportName, precision, n, tileSize, wasmBytes, aBuffer, bBuffer, warmupRuns, timedRuns } = msg;\n      const bKey = tileSize || 32;\n      if (wasmBytes && !wasmExportsByTile.has(bKey)) {\n        const mod = new WebAssembly.Module(wasmBytes);\n        const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });\n        wasmExportsByTile.set(bKey, inst.exports);\n      }\n      const activeExports = wasmExportsByTile.get(bKey) || wasmExports;\n\n      const isF64 = precision === 'f64';\n      const elemBytes = isF64 ? 8 : 4;\n      const count = n * n;\n      const alignedMatBytes = Math.ceil((count * elemBytes) / 16) * 16;\n      ensureCapacity(alignedMatBytes * 3 + 64);\n\n      const aPtr = 0;\n      const bPtr = alignedMatBytes;\n      const cPtr = alignedMatBytes * 2;\n\n      if (isF64) {\n        new Float64Array(wasmMemory.buffer, aPtr, count).set(new Float64Array(aBuffer));\n        new Float64Array(wasmMemory.buffer, bPtr, count).set(new Float64Array(bBuffer));\n      } else {\n        new Float32Array(wasmMemory.buffer, aPtr, count).set(new Float32Array(aBuffer));\n        new Float32Array(wasmMemory.buffer, bPtr, count).set(new Float32Array(bBuffer));\n      }\n\n      const fn = activeExports[exportName];\n      if (typeof fn !== 'function') {\n        throw new Error('Missing Wasm kernel export: ' + exportName);\n      }\n\n      const warmups = Math.max(1, warmupRuns | 0);\n      const runs = Math.max(5, timedRuns | 0);\n      for (let w = 0; w < warmups; w++) {\n        fn(aPtr, bPtr, cPtr, n);\n      }\n\n      const samplesMs = [];\n      for (let r = 0; r < runs; r++) {\n        const t0 = performance.now();\n        fn(aPtr, bPtr, cPtr, n);\n        samplesMs.push(performance.now() - t0);\n      }\n\n      const cOut = isF64\n        ? new Float64Array(wasmMemory.buffer, cPtr, count).slice()\n        : new Float32Array(wasmMemory.buffer, cPtr, count).slice();\n\n      self.postMessage(\n        { type: 'result', id, samplesMs, warmups, cBuffer: cOut.buffer },\n        [cOut.buffer],\n      );\n    }\n  } catch (err) {\n    self.postMessage({\n      type: 'error',\n      id: msg.id,\n      message: err instanceof Error ? err.message : String(err),\n    });\n  }\n};\n";
export declare class CpuWasmRunner {
    private readonly options;
    private readonly wasmBytes;
    private worker;
    private readonly workerLoadedTiles;
    private blobUrl;
    private inlineMemory;
    private inlineExports;
    private readonly inlineExportsByTile;
    private initPromise;
    private nextRequestId;
    private readonly pending;
    private calibratedBwGBps;
    private disposed;
    constructor(options?: CpuWasmRunnerOptions);
    get wasmByteLength(): number;
    get calibratedBandwidthGBps(): number | null;
    ready(): Promise<void>;
    private initialize;
    private trySpawnWorker;
    private attachWorkerListeners;
    private ensureInlineCapacity;
    private measureInlineStreamBandwidth;
    run(input: CpuWasmRunInput): Promise<CpuWasmRunOutput>;
    private revokeBlobUrl;
    dispose(): void;
}
