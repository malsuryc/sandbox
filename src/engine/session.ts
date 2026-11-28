import { Bash, InMemoryFs } from 'just-bash/browser'
import type { Command } from 'just-bash/browser'
import { hpc4Profile } from './hpc4-profile.ts'
import { BASE_SYSTEM_PATH, createLmodCommand, parseLoadedModules, seedModuleFilesystem } from './lmod.ts'
import { SlurmScheduler } from './slurm.ts'
import { createSystemCommands } from './system-commands.ts'
import type {
  ClusterProfile,
  CommandResult,
  MissionEvaluation,
  MissionSpec,
  Panel,
  ProcessSpec,
  SandboxInspection,
  SlurmJob,
} from './types.ts'

export interface SandboxSessionOptions {
  readonly profile?: ClusterProfile
  readonly mission?: MissionSpec
  readonly customCommands?: readonly Command[]
  readonly slurmDelaysMs?: { readonly pending?: number; readonly run?: number }
  readonly storageKeyPrefix?: string
}

const SHELL_PRELUDE = 'source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})'

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

const COMMON_COMPLETION_COMMANDS = [
  'module',
  'ml',
  'sinfo',
  'sbatch',
  'squeue',
  'sacct',
  'scancel',
  'scontrol',
  'srun',
  'nvidia-smi',
  'lscpu',
  'free',
  'hostname',
  'tldr',
  'ls',
  'cd',
  'pwd',
  'cat',
  'head',
  'tail',
  'grep',
  'awk',
  'sed',
  'sort',
  'uniq',
  'wc',
  'cut',
  'column',
  'mkdir',
  'cp',
  'mv',
  'rm',
  'chmod',
  'touch',
  'find',
  'which',
  'env',
  'export',
  'source',
  'bash',
  'ps',
  'kill',
  'clear',
]

export class SandboxSession {
  readonly profile: ClusterProfile
  readonly mission?: MissionSpec
  private fs!: InMemoryFs
  private bash!: Bash
  private slurm!: SlurmScheduler
  private currentCwd!: string
  private currentEnv!: Record<string, string>
  private lastExitCode = 0
  private readonly customCommands: readonly Command[]
  private readonly slurmDelaysMs: { readonly pending?: number; readonly run?: number }
  private readonly storagePrefix: string | null
  private readonly listeners = new Set<() => void>()
  readonly history: string[] = []
  processes: ProcessSpec[] = []
  private readyPromise: Promise<void>

  constructor(options: SandboxSessionOptions = {}) {
    this.profile = options.profile ?? hpc4Profile
    this.mission = options.mission
    this.customCommands = options.customCommands ?? []
    this.slurmDelaysMs = options.slurmDelaysMs ?? {}
    this.storagePrefix = options.storageKeyPrefix ?? null
    this.readyPromise = this.initialize(true)
  }

  async ready(): Promise<void> {
    await this.readyPromise
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    for (const listener of this.listeners) listener()
  }

  private readDraftStorage(): string | null {
    if (!this.storagePrefix || !this.mission || typeof localStorage === 'undefined') return null
    try {
      return localStorage.getItem(`${this.storagePrefix}:draft:${this.mission.id}`)
    } catch {
      return null
    }
  }

  private writeDraftStorage(content: string): void {
    if (!this.storagePrefix || !this.mission || typeof localStorage === 'undefined') return
    try {
      const key = `${this.storagePrefix}:draft:${this.mission.id}`
      if (content === this.mission.editableFile.initialContent) {
        localStorage.removeItem(key)
      } else {
        localStorage.setItem(key, content)
      }
    } catch {
      // Best-effort storage (never fail in private mode or sandboxes)
    }
  }

  private async initialize(restoreSavedDraft: boolean): Promise<void> {
    this.slurm?.reset()
    this.fs = new InMemoryFs()
    this.processes = (this.profile.initialProcesses ?? []).map(p => ({ ...p }))
    this.lastExitCode = 0

    await this.fs.mkdir(this.profile.homeDir, { recursive: true })
    await this.fs.mkdir(this.profile.scratchDir, { recursive: true })
    await this.fs.mkdir('/tmp', { recursive: true })
    await seedModuleFilesystem(this.fs, this.profile)

    await this.fs.writeFile(
      `${this.profile.homeDir}/.bashrc`,
      [
        '# ~/.bashrc — sourced for interactive login shells on login01',
        'export EDITOR=nano',
        `export SCRATCH=${this.profile.scratchDir}`,
        '',
      ].join('\n'),
    )

    if (this.mission) {
      for (const [path, spec] of Object.entries(this.mission.seedFiles)) {
        const idx = path.lastIndexOf('/')
        if (idx > 0) await this.fs.mkdir(path.slice(0, idx), { recursive: true })
        const content = typeof spec === 'string' ? spec : spec.content
        await this.fs.writeFile(path, content)
        if (typeof spec === 'object' && spec.mode !== undefined) {
          await this.fs.chmod(path, spec.mode)
        }
      }

      const editPath = this.mission.editableFile.path
      const editDir = editPath.slice(0, editPath.lastIndexOf('/'))
      if (editDir) await this.fs.mkdir(editDir, { recursive: true })
      const savedDraft = restoreSavedDraft ? this.readDraftStorage() : null
      await this.fs.writeFile(editPath, savedDraft ?? this.mission.editableFile.initialContent)
    }

    this.slurm = new SlurmScheduler({
      profile: this.profile,
      fs: this.fs,
      pendingDelayMs: this.slurmDelaysMs.pending,
      runDelayMs: this.slurmDelaysMs.run,
      executeOnCompute: async ({ scriptBody, scriptArgs, cwd, env }) => {
        const argSetup = scriptArgs.length
          ? `set -- ${scriptArgs.map(shellQuote).join(' ')}`
          : 'set --'
        const fullScript = `source /etc/profile.d/lmod.sh\n${argSetup}\n${scriptBody}`
        return this.bash.exec(fullScript, {
          cwd,
          env,
          replaceEnv: true,
          rawScript: true,
        })
      },
      onStateChange: () => {
        this.notify()
      },
    })

    const lmodCmd = createLmodCommand(this.profile)
    const sysCmds = createSystemCommands(this.profile, {
      processes: this.processes,
    })
    const slurmCmds = this.slurm.createCommands()

    this.currentCwd = this.mission?.initialCwd ?? this.profile.homeDir
    await this.fs.mkdir(this.currentCwd, { recursive: true })

    this.currentEnv = {
      HOME: this.profile.homeDir,
      USER: this.profile.user,
      LOGNAME: this.profile.user,
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      HOSTNAME: this.profile.loginHost,
      SCRATCH: this.profile.scratchDir,
      PATH: BASE_SYSTEM_PATH,
      PWD: this.currentCwd,
    }

    this.bash = new Bash({
      fs: this.fs,
      cwd: this.currentCwd,
      env: this.currentEnv,
      customCommands: [lmodCmd, ...sysCmds, ...slurmCmds, ...this.customCommands],
    })
  }

  get cwd(): string {
    return this.currentCwd
  }

  get env(): Readonly<Record<string, string>> {
    return this.currentEnv
  }

  get jobs(): readonly SlurmJob[] {
    return this.slurm.jobs
  }

  get loadedModules(): readonly string[] {
    return parseLoadedModules(this.currentEnv)
  }

  get prompt(): string {
    const home = this.currentEnv.HOME || this.profile.homeDir
    let displayPath = this.currentCwd
    if (displayPath === home) displayPath = '~'
    else if (displayPath.startsWith(`${home}/`)) displayPath = `~${displayPath.slice(home.length)}`
    const host = this.currentEnv.HOSTNAME || this.profile.loginHost
    const user = this.currentEnv.USER || this.profile.user
    return `${user}@${host}:${displayPath}$ `
  }

  async run(commandLine: string): Promise<CommandResult> {
    await this.ready()
    const trimmed = commandLine.trim()
    if (!trimmed) {
      return {
        command: commandLine,
        stdout: '',
        stderr: '',
        exitCode: this.lastExitCode,
        cwd: this.currentCwd,
        env: { ...this.currentEnv },
      }
    }

    this.history.push(trimmed)

    const envForTurn: Record<string, string> = {
      ...this.currentEnv,
      PWD: this.currentCwd,
      __HPC_PREV_EXIT: String(this.lastExitCode),
      BASH_HISTORY: JSON.stringify(this.history),
    }

    const wrapped = `${SHELL_PRELUDE}\n${commandLine}`
    const result = await this.bash.exec(wrapped, {
      cwd: this.currentCwd,
      env: envForTurn,
      replaceEnv: true,
      rawScript: true,
    })

    const nextEnv: Record<string, string> = {}
    for (const [k, v] of Object.entries(result.env)) {
      if (k === '?' || k === '__HPC_PREV_EXIT' || k === 'BASH_HISTORY') continue
      nextEnv[k] = v
    }
    if (!nextEnv.HOSTNAME) nextEnv.HOSTNAME = this.profile.loginHost
    if (!nextEnv.HOME) nextEnv.HOME = this.profile.homeDir
    if (!nextEnv.USER) nextEnv.USER = this.profile.user
    if (!nextEnv.PATH) nextEnv.PATH = BASE_SYSTEM_PATH

    this.currentCwd = nextEnv.PWD || this.currentCwd
    this.currentEnv = nextEnv
    this.lastExitCode = result.exitCode

    if (this.mission) {
      const currentDraft = await this.readFile(this.mission.editableFile.path)
      if (currentDraft !== null) this.writeDraftStorage(currentDraft)
    }

    this.notify()
    return {
      command: commandLine,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      cwd: this.currentCwd,
      env: { ...this.currentEnv },
    }
  }

  async flushJobs(): Promise<void> {
    await this.ready()
    await this.slurm.flushJobs()
  }

  /** Reset machine state (jobs, modules, temporary files) while keeping edited script text, like didact's Reset machine. */
  async resetMachine(): Promise<void> {
    await this.ready()
    const preservedScript = this.mission ? await this.readFile(this.mission.editableFile.path) : null
    this.history.length = 0
    this.readyPromise = this.initialize(false)
    await this.readyPromise
    if (this.mission && preservedScript !== null) {
      await this.writeFile(this.mission.editableFile.path, preservedScript)
    }
    this.notify()
  }

  /** Revert the mission's editable script back to its starter template without wiping shell history, like didact's Revert code. */
  async revertEditableFile(): Promise<void> {
    await this.ready()
    if (!this.mission) return
    await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent)
    this.writeDraftStorage(this.mission.editableFile.initialContent)
    this.notify()
  }

  /** Full reset of both sandbox state and saved starter script. */
  async resetAll(): Promise<void> {
    await this.ready()
    if (this.mission) this.writeDraftStorage(this.mission.editableFile.initialContent)
    this.history.length = 0
    this.readyPromise = this.initialize(false)
    await this.readyPromise
    this.notify()
  }

  async fileExists(path: string): Promise<boolean> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.currentCwd, path)
    return this.fs.exists(resolved)
  }

  async isDirectory(path: string): Promise<boolean> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.currentCwd, path)
    try {
      const st = await this.fs.stat(resolved)
      return st.isDirectory
    } catch {
      return false
    }
  }

  async readFile(path: string): Promise<string | null> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.currentCwd, path)
    try {
      return await this.fs.readFile(resolved)
    } catch {
      return null
    }
  }

  async writeFile(path: string, content: string): Promise<void> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.currentCwd, path)
    const slash = resolved.lastIndexOf('/')
    if (slash > 0) await this.fs.mkdir(resolved.slice(0, slash), { recursive: true })
    await this.fs.writeFile(resolved, content)
    if (this.mission && resolved === this.mission.editableFile.path) {
      this.writeDraftStorage(content)
    }
    this.notify()
  }

  async listTree(
    rootPath: string,
    maxEntries = 48,
  ): Promise<readonly { path: string; kind: 'file' | 'dir'; sizeBytes?: number }[]> {
    await this.ready()
    const resolvedRoot = this.fs.resolvePath(this.currentCwd, rootPath)
    const out: { path: string; kind: 'file' | 'dir'; sizeBytes?: number }[] = []

    const walk = async (dir: string): Promise<void> => {
      if (out.length >= maxEntries) return
      let names: string[]
      try {
        names = [...(await this.fs.readdir(dir))].sort()
      } catch {
        return
      }
      for (const name of names) {
        if (out.length >= maxEntries) return
        if (name.startsWith('.')) continue
        const full = dir === '/' ? `/${name}` : `${dir}/${name}`
        try {
          const st = await this.fs.stat(full)
          if (st.isDirectory) {
            out.push({ path: full, kind: 'dir' })
            await walk(full)
          } else {
            out.push({ path: full, kind: 'file', sizeBytes: st.size })
          }
        } catch {
          // Ignore transient entries
        }
      }
    }

    await walk(resolvedRoot)
    return out
  }

  async complete(line: string, cursor = line.length): Promise<readonly string[]> {
    await this.ready()
    const before = line.slice(0, cursor)
    const tokens = before.split(/\s+/)
    const current = tokens.at(-1) ?? ''

    if (tokens.length <= 1 && !current.includes('/')) {
      return COMMON_COMPLETION_COMMANDS.filter(cmd => cmd.startsWith(current)).sort()
    }

    // Context-aware completion for `module load <tab>` and `-p <tab>`
    const first = tokens[0]
    const second = tokens[1]
    if ((first === 'module' || first === 'ml') && tokens.length === 2) {
      const subs = ['avail', 'list', 'load', 'unload', 'swap', 'purge', 'show', 'spider']
      return subs.filter(s => s.startsWith(current))
    }
    if (
      (first === 'module' && ['load', 'add', 'show', 'unload', 'swap'].includes(second ?? '')) ||
      (first === 'ml' && tokens.length >= 2)
    ) {
      return this.profile.modules.map(m => m.id).filter(id => id.startsWith(current))
    }
    if (tokens.at(-2) === '-p' || tokens.at(-2) === '--partition') {
      return this.profile.partitions.map(p => p.name).filter(n => n.startsWith(current))
    }

    const slashIdx = current.lastIndexOf('/')
    const dirPrefix = slashIdx >= 0 ? current.slice(0, slashIdx + 1) : ''
    const baseFragment = slashIdx >= 0 ? current.slice(slashIdx + 1) : current
    const targetDir = dirPrefix
      ? this.fs.resolvePath(this.currentCwd, dirPrefix.replace(/^~(?=\/|$)/, this.profile.homeDir))
      : this.currentCwd

    try {
      const entries = await this.fs.readdir(targetDir)
      const matches: string[] = []
      for (const name of entries.sort()) {
        if (!baseFragment && name.startsWith('.')) continue
        if (!name.startsWith(baseFragment)) continue
        const full = targetDir === '/' ? `/${name}` : `${targetDir}/${name}`
        const st = await this.fs.stat(full)
        matches.push(`${dirPrefix}${name}${st.isDirectory ? '/' : ''}`)
      }
      return matches
    } catch {
      return []
    }
  }

  private inspectionSnapshot(): SandboxInspection {
    return {
      cwd: this.currentCwd,
      env: { ...this.currentEnv },
      loadedModules: this.loadedModules,
      jobs: this.jobs.map(j => ({ ...j })),
      commandHistory: [...this.history],
      processes: this.processes.map(p => ({ ...p })),
      fileExists: path => this.fileExists(path),
      isDirectory: path => this.isDirectory(path),
      readFile: path => this.readFile(path),
      listTree: rootPath => this.listTree(rootPath),
    }
  }

  async evaluateMission(): Promise<MissionEvaluation | null> {
    await this.ready()
    if (!this.mission) return null
    return this.mission.evaluate(this.inspectionSnapshot())
  }

  async panels(): Promise<readonly Panel[]> {
    await this.ready()
    const homeEntries = await this.listTree(this.profile.homeDir, 24)
    const scratchEntries = await this.listTree(this.profile.scratchDir, 24)
    const loaded = this.loadedModules
    const pathDirs = (this.currentEnv.PATH || BASE_SYSTEM_PATH).split(':').filter(Boolean)

    const queuePanel: Panel = {
      kind: 'table',
      id: 'slurm-queue',
      title: 'Slurm Jobs',
      subtitle: 'Live sbatch queue & recent job accounting (PD → R → CD / F)',
      columns: ['JobID', 'Name', 'Part', 'Node', 'GPUs', 'State', 'Exit'],
      rows: [...this.jobs].reverse().map(j => ({
        cells: [
          String(j.id),
          j.name,
          j.partition,
          j.nodelist,
          String(j.gpusPerNode * j.nodes),
          j.state,
          `${j.exitCode}:0`,
        ],
        tone: j.state === 'CD' ? 'good' : j.state === 'F' || j.state === 'CA' ? 'bad' : 'warn',
      })),
      emptyText: 'No batch jobs submitted yet. Run "sbatch job.sh" on login01.',
    }

    const envPanel: Panel = {
      kind: 'fields',
      id: 'shell-env',
      title: 'Shell & Lmod State',
      subtitle: `Active interactive shell on ${this.currentEnv.HOSTNAME || this.profile.loginHost} (batch jobs start a separate shell)`,
      fields: [
        {
          key: 'HOST · CWD',
          value: `${this.currentEnv.HOSTNAME || this.profile.loginHost}:${this.currentCwd}`,
          tone: 'neutral',
        },
        {
          key: 'LOADEDMODULES',
          value: loaded.length ? loaded.join(', ') : '(none loaded in login shell)',
          sub: 'Run "module load cuda/12.8" inside job.sh for batch runs',
          tone: loaded.length ? 'good' : 'neutral',
        },
        {
          key: 'CUDA_HOME',
          value: this.currentEnv.CUDA_HOME ?? '(unset)',
          tone: this.currentEnv.CUDA_HOME ? 'good' : 'neutral',
        },
        {
          key: 'PATH',
          value: pathDirs.join(':'),
          sub: `${pathDirs.length} search directories`,
          tone: 'neutral',
        },
      ],
    }

    const storagePanel: Panel = {
      kind: 'tree',
      id: 'shared-fs',
      title: 'Shared Storage (/home & /scratch)',
      subtitle: 'Click any file in the workbench to inspect its contents',
      entries: [
        { path: this.profile.homeDir, kind: 'dir' },
        ...homeEntries,
        { path: this.profile.scratchDir, kind: 'dir' },
        ...scratchEntries,
      ],
    }

    return [queuePanel, envPanel, storagePanel]
  }
}
