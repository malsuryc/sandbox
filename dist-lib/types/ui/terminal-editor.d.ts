import type { SandboxSession } from '../engine/session.js';
import type { EditorSessionState } from '../engine/types.js';
export interface MountedTerminalEditor {
    focus(): void;
    destroy(): void;
}
export declare function mountTerminalEditor(container: HTMLElement, session: SandboxSession, state: EditorSessionState, onClosed: (summaryLine?: string) => void): MountedTerminalEditor;
