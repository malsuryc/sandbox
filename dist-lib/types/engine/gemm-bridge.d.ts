import type { Command, InMemoryFs } from 'just-bash/browser';
import { type WorkerFactory } from '../kernels/cpu-runner.js';
import { type GpuNavigatorLike } from '../kernels/webgpu-runner.js';
import type { BenchmarkRunRecord, ClusterProfile } from './types.js';
export declare const GEMM_CSV_HEADER = "kernel,precision,n,tile,host,backend,median_ms,stddev_ms,gflops,intensity_flop_byte,rel_error,verified";
export interface GemmBridgeHooks {
    readonly fs: InMemoryFs;
    readonly workerFactory?: WorkerFactory;
    readonly gpu?: GpuNavigatorLike | null;
    readonly recordBenchmarkRun: (rec: Omit<BenchmarkRunRecord, 'seq'>, env: ReadonlyMap<string, string>) => BenchmarkRunRecord;
}
export interface GemmBridgeController {
    readonly command: Command;
    dispose(): void;
}
export declare function createGemmBridgeCommand(profile: ClusterProfile, hooks: GemmBridgeHooks): GemmBridgeController;
