import type { Command, InMemoryFs } from 'just-bash/browser';
import type { BenchmarkRunRecord, ClusterProfile, NodeSpec, Panel } from './types.js';
export declare const NUMA_ENV_CPU = "__HPC_NUMA_CPUNODEBIND";
export declare const NUMA_ENV_MEM = "__HPC_NUMA_MEMBIND";
export declare const NUMA_ENV_INTERLEAVE = "__HPC_NUMA_INTERLEAVE";
export declare const PERF_CAPTURE_ENV = "__HPC_PERF_CAPTURE_ID";
export declare const STAGE1_TLDR_PAGES: Readonly<Record<string, string>>;
export interface NodeRooflineSpec {
    readonly bw1SocketGBps: number;
    readonly bw2SocketGBps: number;
    readonly bwRemoteGBps: number;
    readonly bwInterleaveGBps: number;
    readonly peakCoreGflops: number;
    readonly peakNodeGflops: number;
    readonly llcBytesPerSocket: number;
    readonly clockGhz: number;
}
export declare function resolveNodeRooflineSpec(node: NodeSpec): NodeRooflineSpec;
export declare function parseNodeListSpec(raw: string, maxNodes: number): {
    nodes: number[];
} | {
    error: string;
};
export interface Stage1CommandHooks {
    readonly fs: InMemoryFs;
    readonly benchmarkRuns: BenchmarkRunRecord[];
    readonly getNodeUsedMemoryMiB?: (nodeName: string) => number;
    readonly execSubcommand: (argv: readonly string[], cwd: string, env: Record<string, string>) => Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
    }>;
    onHardwareInspect?: (cmd: string) => void;
    onBenchmarkRecorded?: (record: BenchmarkRunRecord) => void;
}
export interface Stage1CommandSuite {
    readonly commands: Command[];
    readonly recordBenchmarkRun: (rec: Omit<BenchmarkRunRecord, 'seq'>, env: ReadonlyMap<string, string>) => BenchmarkRunRecord;
}
export declare function createStage1Commands(profile: ClusterProfile, hooks: Stage1CommandHooks): Stage1CommandSuite;
export declare function buildRooflinePanel(runs: readonly BenchmarkRunRecord[], node: NodeSpec): Panel;
