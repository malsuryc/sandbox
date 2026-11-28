import type { Command } from 'just-bash/browser';
import type { ClusterProfile, ProcessSpec } from './types.js';
export interface SystemCommandHooks {
    readonly processes: ProcessSpec[];
    onHardwareInspect?: (cmd: string) => void;
    onProcessSeen?: (pids: readonly number[]) => void;
    onProcessKilled?: (pid: number) => void;
    onOpenEditor?: (kind: 'nano' | 'vim', rawPath: string, cwd: string) => Promise<{
        ok: true;
    } | {
        ok: false;
        message: string;
    }>;
    onAttachSshNode?: (targetHost: string, cwd: string, env: ReadonlyMap<string, string>) => Promise<{
        ok: true;
        message?: string;
    } | {
        ok: false;
        message: string;
        exitCode?: number;
    }>;
}
export declare function createSystemCommands(profile: ClusterProfile, hooks: SystemCommandHooks): Command[];
