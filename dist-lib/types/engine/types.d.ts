export interface GpuSpec {
    readonly model: string;
    readonly memoryMiB: number;
    readonly count: number;
}
export interface CacheSpec {
    readonly l1d: string;
    readonly l1i: string;
    readonly l2: string;
    readonly l3: string;
}
export interface NodeSpec {
    readonly name: string;
    readonly role: 'login' | 'compute';
    readonly partition?: string;
    readonly cpuModel: string;
    readonly sockets: number;
    readonly coresPerSocket: number;
    readonly memoryMiB: number;
    readonly caches?: CacheSpec;
    readonly gpu?: GpuSpec;
    readonly state?: 'idle' | 'mix' | 'alloc' | 'down';
}
export interface PartitionSpec {
    readonly name: string;
    readonly default?: boolean;
    readonly maxTimeMinutes: number;
    readonly nodes: readonly string[];
    readonly summary: string;
}
export interface ModuleExecutableSpec {
    readonly name: string;
    readonly script: string;
}
export interface ModuleSpec {
    readonly id: string;
    readonly family: string;
    readonly version: string;
    readonly default?: boolean;
    readonly summary: string;
    readonly prefix: string;
    readonly spackSpec?: string;
    readonly spackHash?: string;
    readonly spackVariants?: string;
    readonly spackDeps?: readonly string[];
    readonly prependPath?: readonly string[];
    readonly prependLdLibraryPath?: readonly string[];
    readonly setenv?: Readonly<Record<string, string>>;
    readonly prerequisites?: readonly string[];
    readonly executables?: readonly ModuleExecutableSpec[];
}
export interface MountSpec {
    readonly path: string;
    readonly label: string;
    readonly quotaSummary: string;
    readonly retentionSummary: string;
    readonly filesystem?: string;
    readonly sizeGiB?: number;
    readonly softQuotaGiB?: number;
    readonly baseUsedGiB?: number;
    readonly baseUsedInodes?: number;
    readonly inodeSoftLimit?: number;
    readonly inodeHardLimit?: number;
    readonly readOnly?: boolean;
}
export interface ProcessSpec {
    pid: number;
    user: string;
    cpu: number;
    memoryMiB: number;
    command: string;
}
export interface ClusterProfile {
    readonly id: string;
    readonly name: string;
    readonly loginHost: string;
    readonly user: string;
    readonly homeDir: string;
    readonly scratchDir: string;
    readonly mounts: readonly MountSpec[];
    readonly nodes: readonly NodeSpec[];
    readonly partitions: readonly PartitionSpec[];
    readonly modules: readonly ModuleSpec[];
    readonly initialProcesses?: readonly ProcessSpec[];
}
export type SlurmJobState = 'PD' | 'R' | 'CD' | 'F' | 'CA';
export interface SlurmJob {
    readonly id: number;
    readonly name: string;
    readonly user: string;
    readonly partition: string;
    readonly nodes: number;
    readonly ntasks?: number;
    readonly ntasksPerNode?: number;
    readonly cpusPerTask: number;
    readonly gpusPerNode: number;
    readonly gpusPerTask?: number;
    readonly memoryMiB: number;
    readonly timeLimit: string;
    readonly scriptPath: string;
    readonly workDir: string;
    readonly stdoutPath: string;
    readonly stderrPath: string;
    readonly submittedAtMs: number;
    state: SlurmJobState;
    reason: string;
    nodelist: string;
    exitCode: number;
    elapsedSeconds: number;
    loadedModulesAtFinish?: readonly string[];
}
export type RooflineBottleneck = '1-socket DRAM' | 'remote NUMA hop' | '2-socket DRAM' | 'compute';
export interface BenchmarkRunRecord {
    readonly seq: number;
    readonly kernel: 'stream' | 'stencil' | 'gemm';
    readonly label: string;
    readonly host: string;
    readonly jobId?: number;
    readonly n: number;
    readonly initPolicy?: 'serial' | 'parallel';
    readonly threads: number;
    readonly procBind: string;
    readonly cpuBindNodes: readonly number[];
    readonly memBindMode: 'first-touch' | 'membind' | 'interleave';
    readonly memNodes: readonly number[];
    readonly arithmeticIntensity: number;
    readonly achievedBandwidthGBps: number;
    readonly achievedGflops: number;
    readonly ceilingBandwidthGBps: number;
    readonly peakComputeGflops: number;
    readonly ridgeIntensity: number;
    readonly bottleneck: RooflineBottleneck;
    readonly elapsedSeconds: number;
    readonly llcLoadMisses: number;
    readonly l1dLoadMisses?: number;
    readonly cacheMissRatePct: number;
    readonly gemmKernelId?: string;
    readonly precision?: 'f64' | 'f32';
    readonly tileSize?: number;
    readonly frobeniusRelError?: number;
    readonly executionBackend?: 'wasm32-simd128' | 'webgpu-device' | 'webgpu-fallback';
}
/** didact-inspired structured inspector panels so any host UI can render state. */
export type Panel = {
    readonly kind: 'svg';
    readonly id: string;
    readonly title: string;
    readonly subtitle?: string;
    readonly svg: string;
    readonly metrics?: readonly {
        readonly key: string;
        readonly value: string;
        readonly tone?: 'neutral' | 'good' | 'warn' | 'bad';
    }[];
    readonly columns?: readonly string[];
    readonly rows?: readonly {
        readonly cells: readonly string[];
        readonly tone?: 'neutral' | 'good' | 'warn' | 'bad';
    }[];
} | {
    readonly kind: 'fields';
    readonly id: string;
    readonly title: string;
    readonly subtitle?: string;
    readonly fields: readonly {
        readonly key: string;
        readonly value: string;
        readonly sub?: string;
        readonly tone?: 'neutral' | 'good' | 'warn' | 'bad';
    }[];
} | {
    readonly kind: 'table';
    readonly id: string;
    readonly title: string;
    readonly subtitle?: string;
    readonly columns: readonly string[];
    readonly rows: readonly {
        readonly cells: readonly string[];
        readonly tone?: 'neutral' | 'good' | 'warn' | 'bad';
    }[];
    readonly emptyText: string;
} | {
    readonly kind: 'tree';
    readonly id: string;
    readonly title: string;
    readonly subtitle?: string;
    readonly entries: readonly {
        readonly path: string;
        readonly kind: 'file' | 'dir';
        readonly sizeBytes?: number;
    }[];
};
export interface CommandResult {
    readonly command: string;
    readonly stdout: string;
    readonly stderr: string;
    readonly exitCode: number;
    readonly cwd: string;
    readonly host: string;
    readonly env: Readonly<Record<string, string>>;
    readonly openedEditor?: EditorSessionState;
}
export interface EditorSessionState {
    readonly kind: 'nano' | 'vim';
    readonly path: string;
    readonly displayPath: string;
    readonly initialContent: string;
    readonly isNewFile: boolean;
}
export interface ShellFrameSummary {
    readonly depth: number;
    readonly host: string;
    readonly cwd: string;
    readonly jobId?: number;
    readonly partition?: string;
    readonly gpusPerNode?: number;
}
export interface MissionCheckpoint {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
}
export interface MissionCheckStatus {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
    readonly passed: boolean;
}
export interface MissionEvaluation {
    readonly completed: boolean;
    readonly checkpoints: readonly MissionCheckStatus[];
    readonly summary: string;
}
export interface SandboxCommandContext {
    readonly cwd: string;
    readonly env: Map<string, string>;
    readonly stdin: string;
}
export interface SandboxCommand {
    readonly name: string;
    readonly trusted?: boolean;
    execute(args: string[], ctx: SandboxCommandContext): Promise<{
        stdout: string;
        stderr: string;
        exitCode: number;
    }>;
}
export interface ExecutedCommandRecord {
    readonly command: string;
    readonly host: string;
    readonly cwd: string;
    readonly exitCode: number;
}
export interface SandboxInspection {
    readonly cwd: string;
    readonly env: Readonly<Record<string, string>>;
    readonly loadedModules: readonly string[];
    readonly jobs: readonly SlurmJob[];
    readonly commandHistory: readonly string[];
    readonly commands: readonly ExecutedCommandRecord[];
    readonly processes: readonly ProcessSpec[];
    readonly benchmarkRuns: readonly BenchmarkRunRecord[];
    fileExists(path: string): Promise<boolean>;
    isDirectory(path: string): Promise<boolean>;
    readFile(path: string): Promise<string | null>;
    listTree(rootPath: string): Promise<readonly {
        path: string;
        kind: 'file' | 'dir';
        sizeBytes?: number;
    }[]>;
}
export interface MissionSpec {
    readonly id: string;
    readonly eyebrow: string;
    readonly title: string;
    readonly summary: string;
    readonly objective: string;
    readonly initialCwd: string;
    readonly editableFile: {
        readonly path: string;
        readonly label: string;
        readonly initialContent: string;
    };
    readonly seedFiles: Readonly<Record<string, string | {
        content: string;
        mode?: number;
    }>>;
    readonly starterCommands: readonly string[];
    readonly hints: readonly string[];
    readonly checkpoints: readonly MissionCheckpoint[];
    evaluate(state: SandboxInspection): Promise<MissionEvaluation>;
}
