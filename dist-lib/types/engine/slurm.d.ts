import type { BashExecResult, Command, InMemoryFs } from 'just-bash/browser';
import type { ClusterProfile, SlurmJob } from './types.js';
export interface BatchExecInput {
    readonly scriptBody: string;
    readonly scriptArgs: readonly string[];
    readonly cwd: string;
    readonly env: Record<string, string>;
}
export interface InteractiveShellAllocation {
    readonly job: SlurmJob;
    readonly cwd: string;
    readonly env: Record<string, string>;
}
export interface SlurmSchedulerOptions {
    readonly profile: ClusterProfile;
    readonly fs: InMemoryFs;
    readonly pendingDelayMs?: number;
    readonly runDelayMs?: number;
    readonly firstJobId?: number;
    readonly executeOnCompute: (input: BatchExecInput) => Promise<BashExecResult>;
    readonly onEnterInteractiveShell?: (alloc: InteractiveShellAllocation) => void;
    readonly onCancelInteractiveJob?: (jobId: number) => void;
    readonly onStateChange?: () => void;
    readonly onCommandInspect?: (command: string) => void;
}
export declare class SlurmScheduler {
    readonly jobs: SlurmJob[];
    private nextJobId;
    private readonly inFlight;
    private readonly timers;
    private readonly cancelledIds;
    private readonly opts;
    constructor(opts: SlurmSchedulerOptions);
    private defaultPartition;
    private resolveAllocation;
    private waitDelay;
    flushJobs(): Promise<void>;
    reset(): void;
    finishInteractiveJob(jobId: number, exitCode?: number): void;
    private scheduleJobExecution;
    createCommands(): Command[];
}
