import type { BashExecResult, Command, InMemoryFs } from 'just-bash/browser';
import type { ClusterProfile, NodeSpec, SlurmJob } from './types.js';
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
type NodeState = NonNullable<NodeSpec['state']>;
export declare function formatSlurmNodelist(names: readonly string[]): string;
export declare function expandSlurmNodelist(raw: string): string[];
export declare class SlurmScheduler {
    readonly jobs: SlurmJob[];
    private nextJobId;
    private nextStepSeq;
    private readonly inFlight;
    private readonly timers;
    private readonly cancelledIds;
    private readonly jobGpuIndices;
    private readonly opts;
    constructor(opts: SlurmSchedulerOptions);
    private defaultPartition;
    private clearJobResources;
    private assignJobResources;
    getJobVisibleGpus(jobId: number, nodeName: string): string;
    private getTaskVisibleGpus;
    private getNodeUsage;
    getNodeAllocatedMemoryMiB(nodeName: string): number;
    effectiveNodeState(node: NodeSpec): NodeState;
    private resolveAllocation;
    private waitDelay;
    flushJobs(): Promise<void>;
    reset(): void;
    finishInteractiveJob(jobId: number, exitCode?: number): void;
    private scheduleJobExecution;
    createCommands(): Command[];
}
export {};
