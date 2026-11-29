import { type KernelSessionOptions } from './session.js';
import { type ComputeKernelSession, type KernelMissionEvaluation, type KernelRunResult } from './types.js';
export type KernelArenaChromeMode = 'standalone' | 'embedded';
export interface MountKernelArenaOptions extends KernelSessionOptions {
    readonly title?: string;
    readonly chrome?: KernelArenaChromeMode;
    readonly theme?: 'light' | 'dark';
    readonly session?: ComputeKernelSession;
    readonly autoRunInitial?: boolean;
    readonly onRunComplete?: (result: KernelRunResult) => void;
    /** Fired the first time a guided kernel mission reaches all checkpoints passed. */
    readonly onComplete?: (evaluation: KernelMissionEvaluation) => void;
}
export interface KernelArenaHandle {
    readonly session: ComputeKernelSession;
    runSelected(): Promise<KernelRunResult>;
    runLadder(): Promise<readonly KernelRunResult[]>;
    dispose(): void;
}
export declare function mountKernelArena(root: HTMLElement, options?: MountKernelArenaOptions): Promise<KernelArenaHandle>;
