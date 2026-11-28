import { SandboxSession, type SandboxSessionOptions } from './session.ts'
import type { ProcessSpec } from './types.ts'

export interface CompatRunResult {
  readonly stdout: string
  readonly stderr: string
  readonly code: number
}

/**
 * Drop-in adapter shaped like hkust-asc/hub's legacy Practice Shell,
 * backed by real Bash AST execution (pipes, loops, globs, redirections, scripts).
 */
export class CompatShell {
  readonly session: SandboxSession

  constructor(options: SandboxSessionOptions = {}) {
    this.session = new SandboxSession({
      ...options,
      slurmDelaysMs: options.slurmDelaysMs ?? { pending: 0, run: 0 },
    })
  }

  get cwd(): string {
    return this.session.cwd
  }

  get env(): Readonly<Record<string, string>> {
    return this.session.env
  }

  get prompt(): string {
    return this.session.prompt
  }

  get pathDirectories(): readonly string[] {
    return (this.session.env.PATH ?? '/usr/local/bin:/usr/bin:/bin').split(':').filter(Boolean)
  }

  get processes(): ProcessSpec[] {
    return this.session.processes
  }

  async run(input: string): Promise<CompatRunResult> {
    const res = await this.session.run(input)
    return {
      stdout: res.stdout,
      stderr: res.stderr,
      code: res.exitCode,
    }
  }
}
