import type { Bash, InMemoryFs } from 'just-bash/browser'
import type { WorkerFactory } from '../kernels/cpu-runner.ts'
import type { GpuNavigatorLike } from '../kernels/webgpu-runner.ts'
import { defineLocalCommand } from './define-cmd.ts'
import { createGemmBridgeCommand, type GemmBridgeController } from './gemm-bridge.ts'
import { hpc4Profile } from './hpc4-profile.ts'
import { BASE_SYSTEM_PATH, createLmodCommand, parseLoadedModules, seedModuleFilesystem } from './lmod.ts'
import { expandSlurmNodelist, SlurmScheduler } from './slurm.ts'
import { createSpackCommand } from './spack.ts'
import { buildRooflinePanel, createStage1Commands } from './stage1-tools.ts'
import { createSystemCommands } from './system-commands.ts'
import type {
  BenchmarkRunRecord,
  ClusterProfile,
  CommandResult,
  EditorSessionState,
  ExecutedCommandRecord,
  MissionEvaluation,
  MissionSpec,
  Panel,
  ProcessSpec,
  SandboxCommand,
  SandboxInspection,
  ShellFrameSummary,
  SlurmJob,
} from './types.ts'

export interface SandboxSessionOptions {
  readonly profile?: ClusterProfile
  readonly mission?: MissionSpec
  readonly seedFiles?: Readonly<Record<string, string | { content: string; mode?: number }>>
  readonly initialCwd?: string
  readonly customCommands?: readonly SandboxCommand[]
  readonly slurmDelaysMs?: { readonly pending?: number; readonly run?: number }
  readonly storageKeyPrefix?: string
  /** Set true (default) to allow `nano` / `vim` to open an interactive buffer state. */
  readonly interactiveEditors?: boolean
  /** Optional WebGPU navigator override for `gemm_bench` GPU WGSL kernels. */
  readonly gpu?: GpuNavigatorLike | null
  /** Optional Dedicated Worker factory override for `gemm_bench` Wasm CPU kernels. */
  readonly kernelWorkerFactory?: WorkerFactory
}

interface InternalShellFrame {
  cwd: string
  env: Record<string, string>
  lastExitCode: number
  jobId?: number
  origin: 'login' | 'srun' | 'ssh'
  partition?: string
  gpusPerNode?: number
}

const SHELL_PRELUDE = 'source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})'
const MAX_PLAYGROUND_PERSIST_BYTES = 180_000

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

const PLAYGROUND_DEFAULT_FILES: Readonly<Record<string, string>> = {
  '/home/cadet/README.txt': [
    'HPC4 Cluster Playground (Simulated · Offline)',
    '=============================================',
    '',
    'You are on login01. Try exploring the simulated cluster:',
    '  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)',
    '  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches',
    '  spack find -p && module show cuda/12.8 # Trace /opt/spack builds -> Lmod PATH & CUDA_HOME',
    '  df -h && quota -s                      # Compare /home inode caps vs /scratch parallel storage',
    '  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30',
    '  sbatch examples/gemm_roofline.sbatch   # Sweep real Wasm SIMD128 GEMM kernels onto Roofline',
    '  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!',
    '  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano',
    '',
  ].join('\n'),
  '/home/cadet/examples/gpu_probe.sbatch': [
    '#!/bin/bash',
    '#SBATCH --job-name=gpu-probe',
    '#SBATCH --partition=gpu-a30',
    '#SBATCH --gpus-per-node=1',
    '#SBATCH --cpus-per-task=4',
    '#SBATCH --output=/scratch/cadet/probe-%j.out',
    '',
    'module load cuda/12.8',
    'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"',
    'nvidia-smi -L',
    'vec_bench --n 4096',
    '',
  ].join('\n'),
  '/home/cadet/examples/gemm_roofline.sbatch': [
    '#!/bin/bash',
    '#SBATCH --job-name=gemm-roofline',
    '#SBATCH --partition=cpu',
    '#SBATCH --cpus-per-task=4',
    '#SBATCH --output=/scratch/cadet/gemm-%j.out',
    '',
    'module load gcc/13.2',
    'OUT_CSV="/scratch/cadet/gemm_roofline.csv"',
    'gemm_bench --csv-header > "$OUT_CSV"',
    '',
    'for k in naive_ijk reordered_ikj tiled_b32 simd128; do',
    '  gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"',
    'done',
    'cat "$OUT_CSV"',
    '',
  ].join('\n'),
}

const COMMON_COMPLETION_COMMANDS = [
  'module',
  'ml',
  'spack',
  'sinfo',
  'sbatch',
  'squeue',
  'sacct',
  'scancel',
  'scontrol',
  'srun',
  'ssh',
  'nano',
  'vim',
  'vi',
  'nvidia-smi',
  'gpu_train',
  'numactl',
  'perf',
  'stream',
  'stencil',
  'gemm_bench',
  'lscpu',
  'free',
  'df',
  'quota',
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
  'diff',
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
  'exit',
  'clear',
]

export class SandboxSession {
  readonly profile: ClusterProfile
  readonly mission?: MissionSpec
  private readonly extraSeedFiles: Readonly<Record<string, string | { content: string; mode?: number }>>
  private readonly explicitInitialCwd?: string
  private readonly interactiveEditors: boolean
  private fs!: InMemoryFs
  private bash!: Bash
  private slurm!: SlurmScheduler
  private gemmBridge: GemmBridgeController | null = null
  private frames: InternalShellFrame[] = []
  private activeEditorState: EditorSessionState | null = null
  private readonly customCommands: readonly SandboxCommand[]
  private readonly slurmDelaysMs: { readonly pending?: number; readonly run?: number }
  private readonly storagePrefix: string | null
  private readonly gpuOverride: GpuNavigatorLike | null | undefined
  private readonly kernelWorkerFactory?: WorkerFactory
  private readonly listeners = new Set<() => void>()
  readonly history: string[] = []
  readonly commandLog: ExecutedCommandRecord[] = []
  readonly benchmarkRuns: BenchmarkRunRecord[] = []
  processes: ProcessSpec[] = []
  private readyPromise: Promise<void>
  private markTurnStart!: () => void
  private didTurnSurvive!: () => boolean
  private consumeFrameTransitions!: () => {
    pushed: InternalShellFrame | null
    cancelled: number[]
  }

  constructor(options: SandboxSessionOptions = {}) {
    this.profile = options.profile ?? hpc4Profile
    this.mission = options.mission
    this.extraSeedFiles = options.seedFiles ?? {}
    this.explicitInitialCwd = options.initialCwd
    this.customCommands = options.customCommands ?? []
    this.slurmDelaysMs = options.slurmDelaysMs ?? {}
    this.storagePrefix = options.storageKeyPrefix ?? null
    this.interactiveEditors = options.interactiveEditors ?? true
    this.gpuOverride = options.gpu
    this.kernelWorkerFactory = options.kernelWorkerFactory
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

  private get topFrame(): InternalShellFrame {
    return this.frames[this.frames.length - 1]!
  }

  private formatDisplayPath(fullPath: string): string {
    const home = this.topFrame.env.HOME || this.profile.homeDir
    if (fullPath === home) return '~'
    if (fullPath.startsWith(`${home}/`)) return `~${fullPath.slice(home.length)}`
    return fullPath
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
      // Best-effort storage
    }
  }

  private readPlaygroundStorage(): Record<string, string> | null {
    if (!this.storagePrefix || this.mission || typeof localStorage === 'undefined') return null
    try {
      const raw = localStorage.getItem(`${this.storagePrefix}:playground-files`)
      if (!raw) return null
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
      const out: Record<string, string> = {}
      for (const [k, v] of Object.entries(parsed)) {
        if (k.startsWith(`${this.profile.homeDir}/`) && typeof v === 'string') {
          out[k] = v
        }
      }
      return out
    } catch {
      return null
    }
  }

  private clearPlaygroundStorage(): void {
    if (!this.storagePrefix || typeof localStorage === 'undefined') return
    try {
      localStorage.removeItem(`${this.storagePrefix}:playground-files`)
    } catch {
      // Ignore storage errors
    }
  }

  private async persistPlaygroundStorage(): Promise<void> {
    if (!this.storagePrefix || this.mission || typeof localStorage === 'undefined') return
    try {
      const entries = await this.listTree(this.profile.homeDir, 64)
      const snapshot: Record<string, string> = {}
      let totalBytes = 0
      for (const entry of entries) {
        if (entry.kind !== 'file') continue
        const text = await this.fs.readFile(entry.path)
        totalBytes += text.length
        if (totalBytes > MAX_PLAYGROUND_PERSIST_BYTES) break
        snapshot[entry.path] = text
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(snapshot))
    } catch {
      // Best-effort storage
    }
  }

  private async writeSeedMap(
    seeds: Readonly<Record<string, string | { content: string; mode?: number }>>,
  ): Promise<void> {
    for (const [path, spec] of Object.entries(seeds)) {
      const idx = path.lastIndexOf('/')
      if (idx > 0) await this.fs.mkdir(path.slice(0, idx), { recursive: true })
      const content = typeof spec === 'string' ? spec : spec.content
      await this.fs.writeFile(path, content)
      if (typeof spec === 'object' && spec.mode !== undefined) {
        await this.fs.chmod(path, spec.mode)
      }
    }
  }

  private async initialize(restoreSavedState: boolean): Promise<void> {
    const { Bash, InMemoryFs } = await import('./bash-runtime.ts')
    this.slurm?.reset()
    this.gemmBridge?.dispose()
    this.gemmBridge = null
    this.activeEditorState = null
    this.fs = new InMemoryFs()
    this.processes = (this.profile.initialProcesses ?? []).map(p => ({ ...p }))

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
      await this.writeSeedMap(this.mission.seedFiles)
      await this.writeSeedMap(this.extraSeedFiles)
      const editPath = this.mission.editableFile.path
      const editDir = editPath.slice(0, editPath.lastIndexOf('/'))
      if (editDir) await this.fs.mkdir(editDir, { recursive: true })
      const savedDraft = restoreSavedState ? this.readDraftStorage() : null
      await this.fs.writeFile(editPath, savedDraft ?? this.mission.editableFile.initialContent)
    } else {
      await this.writeSeedMap(PLAYGROUND_DEFAULT_FILES)
      await this.writeSeedMap(this.extraSeedFiles)
      if (restoreSavedState) {
        const savedPlayground = this.readPlaygroundStorage()
        if (savedPlayground) await this.writeSeedMap(savedPlayground)
      }
    }

    let pendingFramePush: InternalShellFrame | null = null
    const cancelledJobIds = new Set<number>()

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
      onEnterInteractiveShell: ({ job, cwd, env }) => {
        pendingFramePush = {
          cwd,
          env,
          lastExitCode: 0,
          jobId: job.id,
          origin: 'srun',
          partition: job.partition,
          gpusPerNode: job.gpusPerNode,
        }
      },
      onCancelInteractiveJob: jobId => {
        cancelledJobIds.add(jobId)
        if (this.frames.some(f => f.jobId === jobId)) {
          this.frames = this.frames.filter((f, idx) => idx === 0 || f.jobId !== jobId)
        }
      },
      onStateChange: () => {
        this.notify()
      },
    })

    const execSubcommand = async (
      argv: readonly string[],
      cwd: string,
      env: Record<string, string>,
    ) => {
      const quoted = argv.map(shellQuote).join(' ')
      const sub = await this.bash.exec(`source /etc/profile.d/lmod.sh\n${quoted}`, {
        cwd,
        env,
        replaceEnv: true,
        rawScript: true,
      })
      return { stdout: sub.stdout, stderr: sub.stderr, exitCode: sub.exitCode }
    }

    const lmodCmd = createLmodCommand(this.profile)
    const spackCmd = createSpackCommand(this.profile)
    const sysCmds = createSystemCommands(this.profile, {
      fs: this.fs,
      processes: this.processes,
      getNodeAllocatedMemMiB: nodeName => this.slurm.getNodeAllocatedMemoryMiB(nodeName),
      execSubcommand,
      onOpenEditor: async (kind, rawPath, cwd) => {
        if (!this.interactiveEditors) {
          return { ok: false, message: 'interactive editors are disabled in this session' }
        }
        const expanded = rawPath.replace(/^~(?=\/|$)/, this.profile.homeDir)
        const resolved = this.fs.resolvePath(cwd, expanded)
        const slashIdx = resolved.lastIndexOf('/')
        const parentDir = slashIdx <= 0 ? '/' : resolved.slice(0, slashIdx)
        if (!(await this.fs.exists(parentDir))) {
          return { ok: false, message: `cannot open "${rawPath}": parent directory "${parentDir}" does not exist` }
        }
        if (await this.fs.exists(resolved)) {
          const st = await this.fs.stat(resolved)
          if (st.isDirectory) {
            return { ok: false, message: `"${rawPath}" is a directory` }
          }
          const content = await this.fs.readFile(resolved)
          this.activeEditorState = {
            kind,
            path: resolved,
            displayPath: this.formatDisplayPath(resolved),
            initialContent: content,
            isNewFile: false,
          }
        } else {
          this.activeEditorState = {
            kind,
            path: resolved,
            displayPath: this.formatDisplayPath(resolved),
            initialContent: '',
            isNewFile: true,
          }
        }
        return { ok: true }
      },
      onAttachSshNode: async (targetHost, cwd, callerEnv) => {
        const node = this.profile.nodes.find(n => n.name === targetHost)
        if (!node) {
          return {
            ok: false,
            exitCode: 255,
            message: `ssh: Could not resolve hostname ${targetHost}: Name or service not known`,
          }
        }
        const currentHost = callerEnv.get('HOSTNAME') || this.profile.loginHost
        if (targetHost === currentHost) {
          return { ok: true, message: `Already connected to ${targetHost}.` }
        }
        if (node.role === 'login') {
          const nextEnv: Record<string, string> = {
            HOME: this.profile.homeDir,
            USER: this.profile.user,
            LOGNAME: this.profile.user,
            SHELL: '/bin/bash',
            TERM: 'xterm-256color',
            HOSTNAME: node.name,
            SCRATCH: this.profile.scratchDir,
            PATH: BASE_SYSTEM_PATH,
            PWD: cwd,
          }
          pendingFramePush = {
            cwd,
            env: nextEnv,
            lastExitCode: 0,
            origin: 'ssh',
          }
          return { ok: true, message: `Connected to ${node.name}. Type "exit" to return.` }
        }

        const activeJob = this.slurm.jobs.find(
          j => j.state === 'R' && expandSlurmNodelist(j.nodelist).includes(targetHost),
        )
        if (!activeJob) {
          return {
            ok: false,
            exitCode: 255,
            message: [
              `Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${targetHost}.`,
              `Hint: Allocate resources first with "srun --partition=${node.partition ?? 'gpu-a30'} --gpus-per-node=${node.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`,
            ].join('\n'),
          }
        }

        const visibleGpus = this.slurm.getJobVisibleGpus(activeJob.id, targetHost)
        const nextEnv: Record<string, string> = {
          HOME: this.profile.homeDir,
          USER: this.profile.user,
          LOGNAME: this.profile.user,
          SHELL: '/bin/bash',
          TERM: 'xterm-256color',
          HOSTNAME: targetHost,
          SCRATCH: this.profile.scratchDir,
          PATH: BASE_SYSTEM_PATH,
          PWD: cwd,
          SLURM_JOB_ID: String(activeJob.id),
          SLURM_JOBID: String(activeJob.id),
          SLURM_JOB_PARTITION: activeJob.partition,
          SLURM_JOB_NODELIST: targetHost,
          SLURM_GPUS_ON_NODE: String(activeJob.gpusPerNode),
          CUDA_VISIBLE_DEVICES: visibleGpus,
        }
        pendingFramePush = {
          cwd,
          env: nextEnv,
          lastExitCode: 0,
          jobId: activeJob.id,
          origin: 'ssh',
          partition: activeJob.partition,
          gpusPerNode: activeJob.gpusPerNode,
        }
        return {
          ok: true,
          message: `Attached to ${targetHost} via Slurm job ${activeJob.id} (pam_slurm_adopt). Type "exit" to detach.`,
        }
      },
    })
    const slurmCmds = this.slurm.createCommands()
    const stage1Suite = createStage1Commands(this.profile, {
      fs: this.fs,
      benchmarkRuns: this.benchmarkRuns,
      getNodeUsedMemoryMiB: nodeName => {
        const procMiB =
          nodeName === this.profile.loginHost
            ? this.processes.reduce((sum, p) => sum + p.memoryMiB, 0)
            : 0
        return procMiB + this.slurm.getNodeAllocatedMemoryMiB(nodeName)
      },
      execSubcommand,
      onBenchmarkRecorded: () => {
        this.notify()
      },
    })
    this.gemmBridge = createGemmBridgeCommand(this.profile, {
      fs: this.fs,
      workerFactory: this.kernelWorkerFactory,
      gpu: this.gpuOverride,
      recordBenchmarkRun: stage1Suite.recordBenchmarkRun,
    })

    const startCwd = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir
    await this.fs.mkdir(startCwd, { recursive: true })

    const baseEnv: Record<string, string> = {
      HOME: this.profile.homeDir,
      USER: this.profile.user,
      LOGNAME: this.profile.user,
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      HOSTNAME: this.profile.loginHost,
      SCRATCH: this.profile.scratchDir,
      PATH: BASE_SYSTEM_PATH,
      PWD: startCwd,
    }

    this.frames = [
      {
        cwd: startCwd,
        env: baseEnv,
        lastExitCode: 0,
        origin: 'login',
      },
    ]

    let turnSurvived = false
    this.markTurnStart = () => {
      turnSurvived = false
    }
    this.didTurnSurvive = () => turnSurvived
    const turnDoneCmd = defineLocalCommand('__hpc_turn_done', async args => {
      turnSurvived = true
      const code = Number.parseInt(args[0] ?? '0', 10)
      return { stdout: '', stderr: '', exitCode: Number.isFinite(code) ? code : 0 }
    })

    this.consumeFrameTransitions = () => {
      const pushed = pendingFramePush
      pendingFramePush = null
      const cancelled = [...cancelledJobIds]
      cancelledJobIds.clear()
      return { pushed, cancelled }
    }

    const wrappedCustom = this.customCommands.map(c =>
      defineLocalCommand(c.name, (args, ctx) =>
        c.execute(args, { cwd: ctx.cwd, env: ctx.env, stdin: String(ctx.stdin) }),
      ),
    )

    this.bash = new Bash({
      fs: this.fs,
      cwd: startCwd,
      env: baseEnv,
      customCommands: [
        lmodCmd,
        spackCmd,
        ...sysCmds,
        ...slurmCmds,
        ...stage1Suite.commands,
        this.gemmBridge.command,
        turnDoneCmd,
        ...wrappedCustom,
      ],
    })
  }

  get cwd(): string {
    return this.topFrame.cwd
  }

  get host(): string {
    return this.topFrame.env.HOSTNAME || this.profile.loginHost
  }

  get env(): Readonly<Record<string, string>> {
    return this.topFrame.env
  }

  get jobs(): readonly SlurmJob[] {
    return this.slurm.jobs
  }

  get loadedModules(): readonly string[] {
    return parseLoadedModules(this.topFrame.env)
  }

  get editor(): EditorSessionState | null {
    return this.activeEditorState
  }

  get shellStack(): readonly ShellFrameSummary[] {
    return this.frames.map((f, depth) => ({
      depth,
      host: f.env.HOSTNAME || this.profile.loginHost,
      cwd: f.cwd,
      jobId: f.jobId,
      partition: f.partition,
      gpusPerNode: f.gpusPerNode,
    }))
  }

  get prompt(): string {
    const displayPath = this.formatDisplayPath(this.topFrame.cwd)
    const host = this.host
    const user = this.topFrame.env.USER || this.profile.user
    return `${user}@${host}:${displayPath}$ `
  }

  async exitInteractiveShell(exitCode = 0): Promise<CommandResult> {
    await this.ready()
    if (this.frames.length <= 1) {
      return {
        command: 'exit',
        stdout: '',
        stderr: `logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).\n`,
        exitCode: 0,
        cwd: this.cwd,
        host: this.host,
        env: { ...this.env },
      }
    }
    const popped = this.frames.pop()!
    let msg = 'exit\n'
    if (popped.origin === 'srun' && popped.jobId !== undefined) {
      const stillReferenced = this.frames.some(f => f.jobId === popped.jobId)
      if (!stillReferenced) {
        this.slurm.finishInteractiveJob(popped.jobId, exitCode)
        msg += `srun: Relinquishing job allocation ${popped.jobId}\n`
      }
    } else if (popped.origin === 'ssh') {
      msg += `Connection to ${popped.env.HOSTNAME || 'remote'} closed.\n`
    }
    this.topFrame.lastExitCode = exitCode
    this.notify()
    return {
      command: 'exit',
      stdout: msg,
      stderr: '',
      exitCode,
      cwd: this.cwd,
      host: this.host,
      env: { ...this.env },
    }
  }

  async openEditor(kind: 'nano' | 'vim', path: string): Promise<EditorSessionState> {
    await this.ready()
    const expanded = path.replace(/^~(?=\/|$)/, this.profile.homeDir)
    const resolved = this.fs.resolvePath(this.cwd, expanded)
    const exists = await this.fs.exists(resolved)
    const initialContent = exists ? await this.fs.readFile(resolved) : ''
    const state: EditorSessionState = {
      kind,
      path: resolved,
      displayPath: this.formatDisplayPath(resolved),
      initialContent,
      isNewFile: !exists,
    }
    this.activeEditorState = state
    this.notify()
    return state
  }

  async saveEditor(content: string): Promise<void> {
    await this.ready()
    if (!this.activeEditorState) return
    const targetPath = this.activeEditorState.path
    await this.writeFile(targetPath, content)
    this.activeEditorState = {
      ...this.activeEditorState,
      initialContent: content,
      isNewFile: false,
    }
    this.notify()
  }

  closeEditor(): void {
    if (!this.activeEditorState) return
    this.activeEditorState = null
    this.notify()
  }

  async run(commandLine: string): Promise<CommandResult> {
    await this.ready()
    const trimmed = commandLine.trim()
    if (!trimmed) {
      return {
        command: commandLine,
        stdout: '',
        stderr: '',
        exitCode: this.topFrame.lastExitCode,
        cwd: this.cwd,
        host: this.host,
        env: { ...this.env },
      }
    }

    this.history.push(trimmed)

    const callerFrame = this.topFrame
    const callerHost = callerFrame.env.HOSTNAME || this.profile.loginHost
    const callerCwd = callerFrame.cwd

    const exitMatch = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(trimmed)
    if (exitMatch) {
      const code = exitMatch[1] ? Number.parseInt(exitMatch[1], 10) : 0
      const exitRes = await this.exitInteractiveShell(code)
      this.commandLog.push({ command: trimmed, host: callerHost, cwd: callerCwd, exitCode: exitRes.exitCode })
      return exitRes
    }

    const editorBefore = this.activeEditorState
    this.markTurnStart()

    const envForTurn: Record<string, string> = {
      ...callerFrame.env,
      PWD: callerFrame.cwd,
      __HPC_PREV_EXIT: String(callerFrame.lastExitCode),
      BASH_HISTORY: JSON.stringify(this.history),
    }

    const wrapped = `${SHELL_PRELUDE}\n${commandLine}\n__hpc_turn_done "$?"`
    const result = await this.bash.exec(wrapped, {
      cwd: callerFrame.cwd,
      env: envForTurn,
      replaceEnv: true,
      rawScript: true,
    })

    const nextEnv: Record<string, string> = {}
    for (const [k, v] of Object.entries(result.env)) {
      if (k === '?' || k === '__HPC_PREV_EXIT' || k === 'BASH_HISTORY') continue
      nextEnv[k] = v
    }
    if (!nextEnv.HOSTNAME) nextEnv.HOSTNAME = callerHost
    if (!nextEnv.HOME) nextEnv.HOME = this.profile.homeDir
    if (!nextEnv.USER) nextEnv.USER = this.profile.user
    if (!nextEnv.PATH) nextEnv.PATH = BASE_SYSTEM_PATH

    callerFrame.cwd = nextEnv.PWD || callerFrame.cwd
    callerFrame.env = nextEnv
    callerFrame.lastExitCode = result.exitCode

    const { pushed, cancelled } = this.consumeFrameTransitions()
    if (pushed) {
      this.frames.push(pushed)
    }

    let finalStdout = result.stdout
    let extraNotice = ''
    if (callerFrame.jobId !== undefined && cancelled.includes(callerFrame.jobId)) {
      extraNotice = `srun: Job step aborted: allocation ${callerFrame.jobId} cancelled.\n`
    }

    // Handle compound `cmd && exit` or `cmd; logout` when top-level shell exited cleanly before __hpc_turn_done
    const isParseOrLimitFailure =
      /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(result.stderr) ||
      result.exitCode === 124 ||
      result.exitCode === 126
    if (!this.didTurnSurvive() && !isParseOrLimitFailure && !pushed) {
      if (this.frames.length > 1) {
        const exitRes = await this.exitInteractiveShell(result.exitCode)
        finalStdout = `${finalStdout}${exitRes.stdout}`
      } else {
        extraNotice = `${extraNotice}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).\n`
      }
    }

    this.commandLog.push({
      command: trimmed,
      host: callerHost,
      cwd: callerCwd,
      exitCode: result.exitCode,
    })

    if (this.mission) {
      const currentDraft = await this.readFile(this.mission.editableFile.path)
      if (currentDraft !== null) this.writeDraftStorage(currentDraft)
    } else {
      await this.persistPlaygroundStorage()
    }

    const openedEditor =
      this.activeEditorState && this.activeEditorState !== editorBefore ? this.activeEditorState : undefined

    this.notify()
    return {
      command: commandLine,
      stdout: finalStdout,
      stderr: `${result.stderr}${extraNotice}`,
      exitCode: result.exitCode,
      cwd: this.cwd,
      host: this.host,
      env: { ...this.env },
      openedEditor,
    }
  }

  async flushJobs(): Promise<void> {
    await this.ready()
    await this.slurm.flushJobs()
  }

  async resetMachine(): Promise<void> {
    await this.ready()
    const preservedScript = this.mission ? await this.readFile(this.mission.editableFile.path) : null
    this.history.length = 0
    this.commandLog.length = 0
    this.benchmarkRuns.length = 0
    this.readyPromise = this.initialize(!this.mission)
    await this.readyPromise
    if (this.mission && preservedScript !== null) {
      await this.writeFile(this.mission.editableFile.path, preservedScript)
    }
    this.notify()
  }

  async revertEditableFile(): Promise<void> {
    await this.ready()
    if (!this.mission) return
    if (this.activeEditorState?.path === this.mission.editableFile.path) {
      this.activeEditorState = null
    }
    await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent)
    this.writeDraftStorage(this.mission.editableFile.initialContent)
    this.notify()
  }

  async resetAll(): Promise<void> {
    await this.ready()
    if (this.mission) this.writeDraftStorage(this.mission.editableFile.initialContent)
    this.clearPlaygroundStorage()
    this.history.length = 0
    this.commandLog.length = 0
    this.benchmarkRuns.length = 0
    this.readyPromise = this.initialize(false)
    await this.readyPromise
    this.notify()
  }

  async fileExists(path: string): Promise<boolean> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.cwd, path)
    return this.fs.exists(resolved)
  }

  async isDirectory(path: string): Promise<boolean> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.cwd, path)
    try {
      const st = await this.fs.stat(resolved)
      return st.isDirectory
    } catch {
      return false
    }
  }

  async readFile(path: string): Promise<string | null> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.cwd, path)
    try {
      return await this.fs.readFile(resolved)
    } catch {
      return null
    }
  }

  async writeFile(path: string, content: string): Promise<void> {
    await this.ready()
    const resolved = this.fs.resolvePath(this.cwd, path)
    const slash = resolved.lastIndexOf('/')
    if (slash > 0) await this.fs.mkdir(resolved.slice(0, slash), { recursive: true })
    await this.fs.writeFile(resolved, content)
    if (this.mission && resolved === this.mission.editableFile.path) {
      this.writeDraftStorage(content)
    } else if (!this.mission) {
      await this.persistPlaygroundStorage()
    }
    this.notify()
  }

  async listTree(
    rootPath: string,
    maxEntries = 48,
  ): Promise<readonly { path: string; kind: 'file' | 'dir'; sizeBytes?: number }[]> {
    await this.ready()
    const resolvedRoot = this.fs.resolvePath(this.cwd, rootPath)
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

    const first = tokens[0]
    const second = tokens[1]
    const moduleSubs = ['avail', 'list', 'load', 'unload', 'swap', 'purge', 'show', 'spider']
    const moduleArgSubs = [
      'load',
      'add',
      'show',
      'display',
      'unload',
      'rm',
      'del',
      'swap',
      'switch',
      'avail',
      'av',
      'spider',
    ]
    const moduleUnloadSubs = ['unload', 'rm', 'del']
    const moduleNoArgSubs = ['list', 'purge', 'reset', 'help', '-h', '--help']
    if (first === 'module' && tokens.length === 2) {
      return moduleSubs.filter(s => s.startsWith(current))
    }
    if (first === 'module' && moduleUnloadSubs.includes(second ?? '')) {
      return this.loadedModules.filter(id => id.startsWith(current))
    }
    if (first === 'module' && (second === 'swap' || second === 'switch') && tokens.length === 3) {
      return this.loadedModules.filter(id => id.startsWith(current))
    }
    if (first === 'module' && moduleArgSubs.includes(second ?? '')) {
      return this.profile.modules.map(m => m.id).filter(id => id.startsWith(current))
    }
    if (first === 'ml' && tokens.length === 2) {
      if (current.startsWith('-')) {
        const pool = this.loadedModules.length ? this.loadedModules : this.profile.modules.map(m => m.id)
        return pool.map(id => `-${id}`).filter(id => id.startsWith(current))
      }
      return [...moduleSubs, ...this.profile.modules.map(m => m.id)].filter(c => c.startsWith(current))
    }
    if (first === 'ml' && tokens.length >= 3) {
      if (moduleNoArgSubs.includes(second ?? '')) return []
      if (moduleUnloadSubs.includes(second ?? '')) {
        return this.loadedModules.filter(id => id.startsWith(current))
      }
      if ((second === 'swap' || second === 'switch') && tokens.length === 3) {
        return this.loadedModules.filter(id => id.startsWith(current))
      }
      if (current.startsWith('-') && !moduleArgSubs.includes(second ?? '')) {
        const pool = this.loadedModules.length ? this.loadedModules : this.profile.modules.map(m => m.id)
        return pool.map(id => `-${id}`).filter(id => id.startsWith(current))
      }
      return this.profile.modules.map(m => m.id).filter(id => id.startsWith(current))
    }
    if (first === 'spack' && tokens.length === 2) {
      return ['find', 'info', 'spec', 'load', 'unload', 'help'].filter(s => s.startsWith(current))
    }
    if (first === 'spack' && tokens.length >= 3) {
      if (second === 'find' && current.startsWith('-')) {
        return ['-p', '-l', '-v', '-d', '-lp', '--paths', '--loaded'].filter(f => f.startsWith(current))
      }
      const spackNames = [
        ...new Set(this.profile.modules.flatMap(m => [m.id.split('/')[0]!, `${m.id.split('/')[0]}@${m.version}`])),
      ]
      return spackNames.filter(n => n.startsWith(current))
    }
    if (first === 'ssh' && tokens.length === 2) {
      return this.profile.nodes.map(n => n.name).filter(n => n.startsWith(current))
    }
    if (first === 'perf' && tokens.length === 2) {
      return ['stat', 'list'].filter(s => s.startsWith(current))
    }
    if (first === 'numactl' && current.startsWith('-')) {
      return [
        '--hardware',
        '--show',
        '--cpunodebind=0',
        '--cpunodebind=1',
        '--membind=0',
        '--membind=1',
        '--interleave=all',
      ].filter(f => f.startsWith(current))
    }
    if (first === 'gemm_bench') {
      if (tokens.at(-2) === '-k' || tokens.at(-2) === '--kernel') {
        return [
          'naive_ijk',
          'reordered_ikj',
          'tiled_b32',
          'simd128',
          'wgsl_naive',
          'wgsl_workgroup_tiled',
          'wgsl_coarsened_4x4',
        ].filter(k => k.startsWith(current))
      }
      if (current.startsWith('-')) {
        return [
          '--kernel',
          '--n',
          '--tile',
          '--precision',
          '--wgsl',
          '--csv',
          '--csv-header',
          '--help',
        ].filter(f => f.startsWith(current))
      }
    }
    if (tokens.at(-2) === '-p' || tokens.at(-2) === '--partition') {
      return this.profile.partitions.map(p => p.name).filter(n => n.startsWith(current))
    }

    const slashIdx = current.lastIndexOf('/')
    const dirPrefix = slashIdx >= 0 ? current.slice(0, slashIdx + 1) : ''
    const baseFragment = slashIdx >= 0 ? current.slice(slashIdx + 1) : current
    const targetDir = dirPrefix
      ? this.fs.resolvePath(this.cwd, dirPrefix.replace(/^~(?=\/|$)/, this.profile.homeDir))
      : this.cwd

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
      cwd: this.cwd,
      env: { ...this.env },
      loadedModules: this.loadedModules,
      jobs: this.jobs.map(j => ({ ...j })),
      commandHistory: [...this.history],
      commands: this.commandLog.map(c => ({ ...c })),
      processes: this.processes.map(p => ({ ...p })),
      benchmarkRuns: this.benchmarkRuns.map(r => ({ ...r })),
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

  dispose(): void {
    this.slurm?.reset()
    this.gemmBridge?.dispose()
    this.gemmBridge = null
    this.listeners.clear()
  }

  async panels(): Promise<readonly Panel[]> {
    await this.ready()
    const homeEntries = await this.listTree(this.profile.homeDir, 24)
    const scratchEntries = await this.listTree(this.profile.scratchDir, 24)
    const loaded = this.loadedModules
    const pathDirs = (this.env.PATH || BASE_SYSTEM_PATH).split(':').filter(Boolean)
    const stackDesc = this.frames
      .map(f => {
        const h = f.env.HOSTNAME || this.profile.loginHost
        return f.jobId ? `${h} (job ${f.jobId})` : h
      })
      .join(' -> ')

    const queuePanel: Panel = {
      kind: 'table',
      id: 'slurm-queue',
      title: 'Slurm Jobs',
      subtitle: 'Live sbatch & srun allocations (PD -> R -> CD / F)',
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
      emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".',
    }

    const envPanel: Panel = {
      kind: 'fields',
      id: 'shell-env',
      title: 'Shell & Lmod State',
      subtitle:
        this.frames.length > 1
          ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})`
          : `Active shell on ${this.host} (sbatch jobs start a separate shell)`,
      fields: [
        {
          key: 'SESSION STACK',
          value: stackDesc,
          tone: this.frames.length > 1 ? 'warn' : 'neutral',
        },
        {
          key: 'HOST · CWD',
          value: `${this.host}:${this.cwd}`,
          tone: 'neutral',
        },
        {
          key: 'LOADEDMODULES',
          value: loaded.length ? loaded.join(', ') : '(none loaded in active shell)',
          tone: loaded.length ? 'good' : 'neutral',
        },
        {
          key: 'CUDA_VISIBLE_DEVICES',
          value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : '(none on this shell)',
          tone: this.env.CUDA_VISIBLE_DEVICES ? 'good' : 'neutral',
        },
        ...(this.env.OMP_NUM_THREADS || this.env.OMP_PROC_BIND
          ? [
              {
                key: 'OPENMP AFFINITY',
                value: `OMP_NUM_THREADS=${this.env.OMP_NUM_THREADS ?? 'auto'} · OMP_PROC_BIND=${this.env.OMP_PROC_BIND ?? 'unset'}`,
                tone: (this.env.OMP_PROC_BIND ? 'good' : 'warn') as 'good' | 'warn',
              },
            ]
          : []),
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
      subtitle: 'Click any file to preview, or edit via nano / vim',
      entries: [
        { path: this.profile.homeDir, kind: 'dir' },
        ...homeEntries,
        { path: this.profile.scratchDir, kind: 'dir' },
        ...scratchEntries,
      ],
    }

    if (this.benchmarkRuns.length > 0) {
      const latestRun = this.benchmarkRuns.at(-1)!
      const benchNode =
        this.profile.nodes.find(n => n.name === latestRun.host) ??
        this.profile.nodes.find(n => n.role === 'compute') ??
        this.profile.nodes[0]!
      return [buildRooflinePanel(this.benchmarkRuns, benchNode), queuePanel, envPanel, storagePanel]
    }

    return [queuePanel, envPanel, storagePanel]
  }
}
