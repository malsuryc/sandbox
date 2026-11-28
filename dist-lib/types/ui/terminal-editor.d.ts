import type { SandboxSession } from '../engine/session.ts';
import type { EditorSessionState } from '../engine/types.ts';
export interface MountedTerminalEditor {
    focus(): void;
    destroy(): void;
}
export declare function mountTerminalEditor(container: HTMLElement, session: SandboxSession, state: EditorSessionState, onClosed: (summaryLine?: string) => void): MountedTerminalEditor;
