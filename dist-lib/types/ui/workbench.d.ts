import { SandboxSession, type SandboxSessionOptions } from '../engine/session.js';
import type { MissionEvaluation } from '../engine/types.js';
export type SandboxChromeMode = 'standalone' | 'embedded';
export interface MountSandboxOptions extends SandboxSessionOptions {
    readonly title?: string;
    /**
     * 'standalone' renders the top bar and <main>; 'embedded' omits page-level chrome
     * and uses <div> landmarks so the workbench drops cleanly inside an existing host <main>.
     */
    readonly chrome?: SandboxChromeMode;
    /** Optional explicit color theme on `.sb-root` (or override `--sb-*` CSS custom properties). */
    readonly theme?: 'light' | 'dark';
    /** Starter command chips shown in Playground mode when `mission` is omitted. */
    readonly playgroundStarters?: readonly string[];
    /**
     * Show the side-by-side batch script `<textarea>` pane in Guided Mission mode.
     * Defaults to `false` so the interactive terminal (`vim` / `nano`) and live Inspector
     * share the full width; pass `true` to opt into the legacy 3-column script pane.
     */
    readonly showScriptEditor?: boolean;
    /** Fired the first time a guided mission reaches all checkpoints passed. */
    readonly onComplete?: (evaluation: MissionEvaluation) => void;
}
export interface SandboxWorkbenchHandle {
    readonly session: SandboxSession;
    runCommand(command: string): Promise<void>;
    dispose(): void;
}
export declare function mountSandbox(root: HTMLElement, options?: MountSandboxOptions): Promise<SandboxWorkbenchHandle>;
