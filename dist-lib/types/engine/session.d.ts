import type { WorkerFactory } from '../kernels/cpu-runner.js';
import type { GpuNavigatorLike } from '../kernels/webgpu-runner.js';
import type { BenchmarkRunRecord, ClusterProfile, CommandResult, EditorSessionState, ExecutedCommandRecord, MissionEvaluation, MissionSpec, Panel, ProcessSpec, SandboxCommand, ShellFrameSummary, SlurmJob } from './types.js';
export interface SandboxSessionOptions {
    readonly profile?: ClusterProfile;
    readonly mission?: MissionSpec;
    readonly seedFiles?: Readonly<Record<string, string | {
        content: string;
        mode?: number;
    }>>;
    readonly initialCwd?: string;
    readonly customCommands?: readonly SandboxCommand[];
    readonly slurmDelaysMs?: {
        readonly pending?: number;
        readonly run?: number;
    };
    readonly storageKeyPrefix?: string;
    /** Set true (default) to allow `nano` / `vim` to open an interactive buffer state. */
    readonly interactiveEditors?: boolean;
    /** Optional WebGPU navigator override for `gemm_bench` GPU WGSL kernels. */
    readonly gpu?: GpuNavigatorLike | null;
    /** Optional Dedicated Worker factory override for `gemm_bench` Wasm CPU kernels. */
    readonly kernelWorkerFactory?: WorkerFactory;
}
export declare class SandboxSession {
    readonly profile: ClusterProfile;
    readonly mission?: MissionSpec;
    private readonly extraSeedFiles;
    private readonly explicitInitialCwd?;
    private readonly interactiveEditors;
    private fs;
    private bash;
    private slurm;
    private gemmBridge;
    private frames;
    private activeEditorState;
    private readonly customCommands;
    private readonly slurmDelaysMs;
    private readonly storagePrefix;
    private readonly gpuOverride;
    private readonly kernelWorkerFactory?;
    private readonly listeners;
    readonly history: string[];
    readonly commandLog: ExecutedCommandRecord[];
    readonly benchmarkRuns: BenchmarkRunRecord[];
    processes: ProcessSpec[];
    private readyPromise;
    private markTurnStart;
    private didTurnSurvive;
    private consumeFrameTransitions;
    constructor(options?: SandboxSessionOptions);
    ready(): Promise<void>;
    subscribe(listener: () => void): () => void;
    private notify;
    private get topFrame();
    private formatDisplayPath;
    private readDraftStorage;
    private writeDraftStorage;
    private readPlaygroundStorage;
    private clearPlaygroundStorage;
    private persistPlaygroundStorage;
    private writeSeedMap;
    private initialize;
    get cwd(): string;
    get host(): string;
    get env(): Readonly<Record<string, string>>;
    get jobs(): readonly SlurmJob[];
    get loadedModules(): readonly string[];
    get editor(): EditorSessionState | null;
    get shellStack(): readonly ShellFrameSummary[];
    get prompt(): string;
    exitInteractiveShell(exitCode?: number): Promise<CommandResult>;
    openEditor(kind: 'nano' | 'vim', path: string): Promise<EditorSessionState>;
    saveEditor(content: string): Promise<void>;
    closeEditor(): void;
    run(commandLine: string): Promise<CommandResult>;
    flushJobs(): Promise<void>;
    resetMachine(): Promise<void>;
    revertEditableFile(): Promise<void>;
    resetAll(): Promise<void>;
    fileExists(path: string): Promise<boolean>;
    isDirectory(path: string): Promise<boolean>;
    readFile(path: string): Promise<string | null>;
    writeFile(path: string, content: string): Promise<void>;
    listTree(rootPath: string, maxEntries?: number): Promise<readonly {
        path: string;
        kind: 'file' | 'dir';
        sizeBytes?: number;
    }[]>;
    complete(line: string, cursor?: number): Promise<readonly string[]>;
    private inspectionSnapshot;
    evaluateMission(): Promise<MissionEvaluation | null>;
    dispose(): void;
    panels(): Promise<readonly Panel[]>;
}
