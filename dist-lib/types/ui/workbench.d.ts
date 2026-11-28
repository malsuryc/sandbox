import { SandboxSession, type SandboxSessionOptions } from '../engine/session.ts';
import type { MissionEvaluation } from '../engine/types.ts';
export type SandboxChromeMode = 'standalone' | 'embedded';
export interface MountSandboxOptions extends SandboxSessionOptions {
    readonly title?: string;
    /**
     * 'standalone' renders the top bar; 'embedded' omits page-level chrome so the
     * workbench drops cleanly inside a host page such as hkust-asc/hub.
     */
    readonly chrome?: SandboxChromeMode;
    /** Starter command chips shown in Playground mode when `mission` is omitted. */
    readonly playgroundStarters?: readonly string[];
    /** Fired the first time a guided mission reaches all checkpoints passed. */
    readonly onComplete?: (evaluation: MissionEvaluation) => void;
}
export interface SandboxWorkbenchHandle {
    readonly session: SandboxSession;
    runCommand(command: string): Promise<void>;
    dispose(): void;
}
export declare function mountSandbox(root: HTMLElement, options?: MountSandboxOptions): Promise<SandboxWorkbenchHandle>;
