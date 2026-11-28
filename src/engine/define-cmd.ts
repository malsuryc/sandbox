import type { Command, ExecResult, ResolvedCommandContext } from 'just-bash/browser'

export function defineLocalCommand(
  name: string,
  execute: (args: string[], ctx: ResolvedCommandContext) => Promise<ExecResult>,
): Command {
  return { name, trusted: true, execute }
}
