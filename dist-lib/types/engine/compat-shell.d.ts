import { SandboxSession, type SandboxSessionOptions } from './session.ts';
import type { ProcessSpec } from './types.ts';
export interface CompatRunResult {
    readonly stdout: string;
    readonly stderr: string;
    readonly code: number;
}
/**
 * Drop-in adapter shaped like hkust-asc/hub's legacy Practice Shell,
 * backed by real Bash AST execution (pipes, loops, globs, redirections, scripts).
 */
export declare class CompatShell {
    readonly session: SandboxSession;
    constructor(options?: SandboxSessionOptions);
    get cwd(): string;
    get env(): Readonly<Record<string, string>>;
    get prompt(): string;
    get pathDirectories(): readonly string[];
    get processes(): ProcessSpec[];
    run(input: string): Promise<CompatRunResult>;
}
