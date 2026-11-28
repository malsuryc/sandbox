import type { Command, ExecResult, ResolvedCommandContext } from 'just-bash/browser';
export declare function defineLocalCommand(name: string, execute: (args: string[], ctx: ResolvedCommandContext) => Promise<ExecResult>): Command;
