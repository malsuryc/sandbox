import type { Command, InMemoryFs } from 'just-bash/browser'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import { STAGE1_TLDR_PAGES } from './stage1-tools.ts'
import type { ClusterProfile, NodeSpec, ProcessSpec } from './types.ts'

function resolveCurrentNode(profile: ClusterProfile, hostname: string): NodeSpec {
  return (
    profile.nodes.find(n => n.name === hostname) ??
    profile.nodes.find(n => n.name === profile.loginHost) ??
    profile.nodes[0]!
  )
}

const TLDR_PAGES: Readonly<Record<string, string>> = {
  sinfo: [
    'sinfo — View Slurm partitions and compute-node availability.',
    '  sinfo                  Show partitions, state, time limits, and nodelist',
    '  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES',
  ].join('\n'),
  sbatch: [
    'sbatch — Submit a batch script to Slurm for compute-node execution.',
    '  sbatch job.sh                              Submit script using its #SBATCH headers',
    '  sbatch --partition=gpu-a30 --gpus-per-node=1 job.sh   Override resources on CLI',
  ].join('\n'),
  squeue: [
    'squeue — Inspect queued (PD) and running (R) Slurm jobs.',
    '  squeue                 List active jobs in queue',
    '  squeue -u $USER        Show only your submitted jobs',
  ].join('\n'),
  scancel: [
    'scancel — Cancel a queued or running Slurm job.',
    '  scancel 1405015        Cancel job by JobID',
    '  scancel -u $USER       Cancel all of your active jobs',
  ].join('\n'),
  sacct: [
    'sacct — View accounting history and exit codes of submitted jobs.',
    '  sacct                  Show JobID, JobName, Partition, State, and ExitCode',
  ].join('\n'),
  srun: [
    'srun — Launch a command or interactive shell inside a Slurm compute allocation.',
    '  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi',
    '  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash   (interactive node shell; type "exit" to leave)',
  ].join('\n'),
  module: [
    'module (Lmod) — Modify current shell environment to activate Spack software.',
    '  module avail           List available toolkits in /etc/modulefiles',
    '  module load cuda/12.8  Prepend CUDA 12.8 bin/lib paths to current shell',
    '  module list            Show currently loaded modules',
    '  module purge           Unload all active modules',
  ].join('\n'),
  ml: [
    'ml (Lmod shorthand) — Fast front-end for module list, subcommands, and load/unload.',
    '  ml                     List currently loaded modules',
    '  ml av                  List available toolkits (same as "module avail")',
    '  ml cuda/12.8           Load cuda/12.8 into current shell',
    '  ml -cuda/12.8          Unload cuda/12.8 ("ml -cuda/12.8 cuda/11.8" swaps in one command)',
  ].join('\n'),
  'nvidia-smi': [
    'nvidia-smi — Display NVIDIA GPU device status and memory usage.',
    '  Note: login01 has no GPUs attached. Run via sbatch or srun on gpu-a30 / gpu-4090d.',
  ].join('\n'),
  nano: [
    'nano — Beginner-friendly terminal file editor.',
    '  nano job.sh            Open job.sh in the terminal buffer (Ctrl+O / Ctrl+S save, Ctrl+X exit)',
  ].join('\n'),
  vim: [
    'vim — Modal terminal file editor (Normal, Insert, and :command modes).',
    '  vim job.sh             Press "i" to insert, "Esc" for Normal mode, ":wq" to save & quit, ":q!" to discard',
  ].join('\n'),
  ssh: [
    'ssh — Connect to a node (compute nodes require an active Slurm job via pam_slurm_adopt).',
    '  ssh gpu01              Attach to gpu01 if you hold a running (R) Slurm allocation there',
  ].join('\n'),
  ...STAGE1_TLDR_PAGES,
}

export interface SystemCommandHooks {
  readonly fs: InMemoryFs
  readonly processes: ProcessSpec[]
  readonly getNodeAllocatedMemMiB?: (nodeName: string) => number
  readonly execSubcommand?: (
    argv: readonly string[],
    cwd: string,
    env: Record<string, string>,
  ) => Promise<{ stdout: string; stderr: string; exitCode: number }>
  onHardwareInspect?: (cmd: string) => void
  onProcessSeen?: (pids: readonly number[]) => void
  onProcessKilled?: (pid: number) => void
  onOpenEditor?: (
    kind: 'nano' | 'vim',
    rawPath: string,
    cwd: string,
  ) => Promise<{ ok: true } | { ok: false; message: string }>
  onAttachSshNode?: (
    targetHost: string,
    cwd: string,
    env: ReadonlyMap<string, string>,
  ) => Promise<{ ok: true; message?: string } | { ok: false; message: string; exitCode?: number }>
}

export function createSystemCommands(
  profile: ClusterProfile,
  hooks: SystemCommandHooks,
): Command[] {
  const hostnameCmd = defineCommand('hostname', async (_args, ctx) => {
    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    return { stdout: `${host}\n`, stderr: '', exitCode: 0 }
  })

  const lscpuCmd = defineCommand('lscpu', async (_args, ctx) => {
    hooks.onHardwareInspect?.('lscpu')
    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    const totalCpus = node.sockets * node.coresPerSocket
    const numaLines: string[] = []
    for (let s = 0; s < node.sockets; s++) {
      const start = s * node.coresPerSocket
      const end = start + node.coresPerSocket - 1
      numaLines.push(`NUMA node${s} CPU(s):       ${start}-${end}`)
    }
    const cacheLines = node.caches
      ? [
          `L1d cache:               ${node.caches.l1d}`,
          `L1i cache:               ${node.caches.l1i}`,
          `L2 cache:                ${node.caches.l2}`,
          `L3 cache:                ${node.caches.l3}`,
        ]
      : []
    const lines = [
      'Architecture:            x86_64',
      'CPU op-mode(s):          32-bit, 64-bit',
      `CPU(s):                  ${totalCpus}`,
      `Thread(s) per core:      1`,
      `Core(s) per socket:      ${node.coresPerSocket}`,
      `Socket(s):               ${node.sockets}`,
      `NUMA node(s):            ${node.sockets}`,
      `Model name:              ${node.cpuModel}`,
      ...cacheLines,
      ...numaLines,
      `Host role:               ${node.role === 'login' ? 'shared login node (no heavy compute)' : `compute node (${node.partition})`}`,
      '',
    ]
    return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
  })

  const freeCmd = defineCommand('free', async (args, ctx) => {
    hooks.onHardwareInspect?.('free')
    const human = args.includes('-h') || args.includes('--human')
    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    const totalMiB = node.memoryMiB
    const baseUsedMiB = Math.round(totalMiB * 0.08)
    const processMemMiB =
      host === profile.loginHost
        ? hooks.processes.reduce((sum, p) => sum + p.memoryMiB, 0)
        : 0
    const slurmAllocMiB = hooks.getNodeAllocatedMemMiB?.(node.name) ?? 0
    const usedMiB = Math.min(totalMiB - 1024, baseUsedMiB + processMemMiB + slurmAllocMiB)
    const freeMiB = Math.max(0, totalMiB - usedMiB)
    const fmt = (mib: number) => (human ? `${Math.round(mib / 1024)}Gi` : String(mib))
    const lines = [
      '               total        used        free      shared  buff/cache   available',
      `Mem:       ${fmt(totalMiB).padStart(9)}   ${fmt(usedMiB).padStart(9)}   ${fmt(freeMiB).padStart(9)}   ${fmt(64).padStart(9)}   ${fmt(1024).padStart(9)}   ${fmt(freeMiB).padStart(9)}`,
      '',
    ]
    return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
  })

  const nvidiaSmiCmd = defineCommand('nvidia-smi', async (args, ctx) => {
    hooks.onHardwareInspect?.('nvidia-smi')
    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    if (!node.gpu) {
      return {
        stdout: '',
        stderr: [
          "NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.",
          `Hint: ${host} is a ${node.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`,
          '',
        ].join('\n'),
        exitCode: 9,
      }
    }

    const visibleRaw = ctx.env.get('CUDA_VISIBLE_DEVICES')
    const visibleIndices = visibleRaw !== undefined && visibleRaw !== ''
      ? visibleRaw.split(',').map(s => Number.parseInt(s.trim(), 10)).filter(Number.isFinite)
      : []

    if (!visibleIndices.length) {
      return {
        stdout: '',
        stderr: `No GPU devices allocated to this job on ${host} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.\n`,
        exitCode: 6,
      }
    }

    if (args.includes('-L') || args.includes('--list-gpus')) {
      return {
        stdout: `${visibleIndices.map((idx, localIdx) => `GPU ${localIdx}: ${node.gpu!.model} (UUID: GPU-${host}-0${idx})`).join('\n')}\n`,
        stderr: '',
        exitCode: 0,
      }
    }

    const rows = visibleIndices.map((_physIdx, localIdx) => [
      `|   ${String(localIdx).padStart(1)}  ${node.gpu!.model.padEnd(26)} On  |   00000000:${String(17 + localIdx).padStart(2, '0')}:00.0 Off |                    0 |`,
      `| N/A   38C    P0              34W / 165W |       0MiB / ${String(node.gpu!.memoryMiB).padStart(5)}MiB |      0%      Default |`,
      '+-----------------------------------------+------------------------+----------------------+',
    ].join('\n'))

    return {
      stdout: [
        '+-----------------------------------------------------------------------------------------+',
        `| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |`,
        '|-----------------------------------------+------------------------+----------------------+',
        '| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |',
        '| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |',
        '|=========================================+========================+======================|',
        ...rows,
        '',
      ].join('\n'),
      stderr: '',
      exitCode: 0,
    }
  })

  const psCmd = defineCommand('ps', async () => {
    hooks.onProcessSeen?.(hooks.processes.map(p => p.pid))
    const lines = [
      'USER         PID  %CPU   MEM COMMAND',
      ...hooks.processes.map(
        p => `${p.user.padEnd(10)} ${String(p.pid).padStart(5)} ${p.cpu.toFixed(1).padStart(5)} ${String(p.memoryMiB).padStart(5)}M ${p.command}`,
      ),
      '',
    ]
    return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
  })

  const killCmd = defineCommand('kill', async (args) => {
    const cleaned = args.filter(a => !a.startsWith('-'))
    if (!cleaned.length) {
      return { stdout: '', stderr: 'kill: usage: kill [-9] <pid>\n', exitCode: 1 }
    }
    for (const raw of cleaned) {
      const pid = Number.parseInt(raw, 10)
      const idx = hooks.processes.findIndex(p => p.pid === pid)
      if (idx < 0) {
        return { stdout: '', stderr: `bash: kill: (${raw}) - No such process\n`, exitCode: 1 }
      }
      if (hooks.processes[idx]!.user === 'root') {
        return { stdout: '', stderr: `bash: kill: (${pid}) - Operation not permitted\n`, exitCode: 1 }
      }
      hooks.processes.splice(idx, 1)
      hooks.onProcessKilled?.(pid)
    }
    return { stdout: '', stderr: '', exitCode: 0 }
  })

  const tldrCmd = defineCommand('tldr', async (args) => {
    const topic = args[0]
    if (!topic) {
      return {
        stdout: `Available quick references: ${Object.keys(TLDR_PAGES).join(', ')}\nUsage: tldr <command>\n`,
        stderr: '',
        exitCode: 0,
      }
    }
    const body = TLDR_PAGES[topic]
    if (!body) {
      return {
        stdout: '',
        stderr: `No tldr entry for "${topic}". Try "${topic} --help" or one of: ${Object.keys(TLDR_PAGES).join(', ')}\n`,
        exitCode: 1,
      }
    }
    return { stdout: `${body}\n`, stderr: '', exitCode: 0 }
  })

  const vecBenchCmd = defineCommand('__hpc_vec_bench', async (args, ctx) => {
    let cudaRelease = '12.8'
    let n = 1024
    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--cuda-release' && args[i + 1]) {
        cudaRelease = args[++i]!
      } else if ((a === '--n' || a === '-n') && args[i + 1]) {
        n = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--n=')) {
        n = Number.parseInt(a.slice(4), 10)
      } else if (a === '--help' || a === '-h') {
        return {
          stdout: [
            'vec_bench — Simulated CUDA triad vector-bandwidth benchmark',
            'Usage: vec_bench --n <elements>',
            'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"',
            'Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }
    }

    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    if (node.role === 'login' || !node.gpu) {
      return {
        stdout: '',
        stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${host} (${node.role} node has no GPUs). Submit via sbatch to gpu-a30!\n`,
        exitCode: 2,
      }
    }

    const visible = (ctx.env.get('CUDA_VISIBLE_DEVICES') ?? '').trim()
    if (!visible) {
      return {
        stdout: '',
        stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${host}. Did you request --gpus-per-node=1 in #SBATCH?\n`,
        exitCode: 3,
      }
    }

    if (!Number.isFinite(n) || n <= 0) {
      return {
        stdout: '',
        stderr: 'vec_bench: invalid --n value (expected positive integer).\n',
        exitCode: 1,
      }
    }

    // Realistic saturating HBM2 bandwidth curve on NVIDIA A30 (~933 GB/s peak) vs 4090D (~1008 GB/s)
    const peakGbps = node.gpu.model.includes('4090') ? 915 : 842
    const saturation = n / (n + 2048)
    const bw = (peakGbps * (0.22 + 0.78 * saturation)).toFixed(1)
    const gpuTag = node.gpu.model.replace(/\s+/g, '_')

    return {
      stdout: `${n},${host},${gpuTag},cuda-${cudaRelease},${bw}\n`,
      stderr: '',
      exitCode: 0,
    }
  })

  const makeEditorCommand = (cmdName: string, kind: 'nano' | 'vim'): Command =>
    defineCommand(cmdName, async (args, ctx) => {
      if (args.includes('--help') || args.includes('-h')) {
        return {
          stdout: `${TLDR_PAGES[kind]}\n`,
          stderr: '',
          exitCode: 0,
        }
      }
      const fileArg = args.find(a => !a.startsWith('-') && !a.startsWith('+'))
      if (!fileArg) {
        return {
          stdout: '',
          stderr: `${cmdName}: missing file operand (example: ${cmdName} job.sh)\n`,
          exitCode: 1,
        }
      }
      if (!hooks.onOpenEditor) {
        return {
          stdout: '',
          stderr: `${cmdName}: interactive terminal editor requires an attached UI session.\n`,
          exitCode: 1,
        }
      }
      const res = await hooks.onOpenEditor(kind, fileArg, ctx.cwd)
      if (!res.ok) {
        return { stdout: '', stderr: `${cmdName}: ${res.message}\n`, exitCode: 1 }
      }
      return { stdout: '', stderr: '', exitCode: 0 }
    })

  const nanoCmd = makeEditorCommand('nano', 'nano')
  const vimCmd = makeEditorCommand('vim', 'vim')
  const viCmd = makeEditorCommand('vi', 'vim')

  const sshCmd = defineCommand('ssh', async (args, ctx) => {
    const positional = args.filter(a => !a.startsWith('-'))
    const rawTarget = positional[0]
    if (!rawTarget || args.includes('--help')) {
      return {
        stdout: 'Usage: ssh [user@]<hostname>\nCompute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).\n',
        stderr: '',
        exitCode: rawTarget ? 0 : 255,
      }
    }
    const targetHost = rawTarget.includes('@') ? rawTarget.split('@').at(-1)! : rawTarget
    if (!hooks.onAttachSshNode) {
      return { stdout: '', stderr: `ssh: Could not resolve hostname ${targetHost}\n`, exitCode: 255 }
    }
    const res = await hooks.onAttachSshNode(targetHost, ctx.cwd, ctx.env)
    if (!res.ok) {
      return { stdout: '', stderr: `${res.message}\n`, exitCode: res.exitCode ?? 255 }
    }
    return { stdout: res.message ? `${res.message}\n` : '', stderr: '', exitCode: 0 }
  })

  const compilerStubCmd = defineCommand('__hpc_compiler_stub', async (args, ctx) => {
    const tool = args[0] ?? 'gcc'
    const release = args[1] ?? '13.2.0'
    const cli = args.slice(2)

    if (cli.includes('--help') || cli.includes('-h')) {
      return {
        stdout: `Usage: ${tool} [options] <source-file...> [-o <output>]\n`,
        stderr: '',
        exitCode: 0,
      }
    }

    let outFile: string | undefined
    let compileOnly = false
    const sources: string[] = []
    const flagsWithValue = new Set(['-I', '-L', '-l', '-D', '-U', '-arch', '-gencode', '-Xcompiler', '-std'])

    for (let i = 0; i < cli.length; i++) {
      const a = cli[i]!
      if (a === '-o') {
        const next = cli[++i]
        if (!next) {
          return { stdout: '', stderr: `${tool}: error: missing filename after '-o'\n`, exitCode: 1 }
        }
        outFile = next
      } else if (a.startsWith('-o') && a.length > 2) {
        outFile = a.slice(2)
      } else if (a === '-c') {
        compileOnly = true
      } else if (flagsWithValue.has(a)) {
        i++
      } else if (a.startsWith('-')) {
        continue
      } else {
        sources.push(a)
      }
    }

    if (!sources.length) {
      return {
        stdout: '',
        stderr: `${tool}: fatal error: no input files\ncompilation terminated.\n`,
        exitCode: 1,
      }
    }

    for (const src of sources) {
      const resolvedSrc = hooks.fs.resolvePath(ctx.cwd, src)
      if (!(await hooks.fs.exists(resolvedSrc))) {
        return {
          stdout: '',
          stderr: `${tool}: error: ${src}: No such file or directory\n${tool}: fatal error: no input files\ncompilation terminated.\n`,
          exitCode: 1,
        }
      }
    }

    const firstSrc = sources[0]!
    const defaultOut = compileOnly
      ? `${firstSrc.replace(/\.[^./]+$/, '').split('/').at(-1) ?? 'out'}.o`
      : 'a.out'
    const targetPath = hooks.fs.resolvePath(ctx.cwd, outFile ?? defaultOut)
    const slash = targetPath.lastIndexOf('/')
    if (slash > 0) await hooks.fs.mkdir(targetPath.slice(0, slash), { recursive: true })

    if (compileOnly) {
      await hooks.fs.writeFile(targetPath, `# simulated object (${tool} ${release}): ${sources.join(' ')}\n`)
      return { stdout: '', stderr: '', exitCode: 0 }
    }

    const srcContents = await Promise.all(
      sources.map(async s => hooks.fs.readFile(hooks.fs.resolvePath(ctx.cwd, s))),
    )
    const combinedSrc = srcContents.join('\n')
    const printfMatches = [...combinedSrc.matchAll(/printf\s*\(\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)]
    const coutMatches = [...combinedSrc.matchAll(/<<\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)]
    const literalLines = [
      ...printfMatches.map(m => m[1]!.replace(/\\n/g, '\n').replace(/\\t/g, '\t')),
      ...coutMatches.map(m => m[1]!.replace(/\\n/g, '\n').replace(/\\t/g, '\t')),
    ]

    const isCuda = tool === 'nvcc' || sources.some(s => s.endsWith('.cu'))
    const isMpi = tool === 'mpicc' || tool === 'mpicxx' || /\bMPI_Init\b/.test(combinedSrc)

    const bodyLines = ['#!/bin/bash']
    if (isCuda) {
      bodyLines.push(
        'if [ "${HOSTNAME:-login01}" = "login01" ] || [ -z "${CUDA_VISIBLE_DEVICES:-}" ]; then',
        '  echo "CUDA runtime error: no CUDA-capable device is detected (allocate a GPU node via srun or sbatch)" >&2',
        '  exit 1',
        'fi',
      )
    }
    if (literalLines.length) {
      const text = literalLines.join('')
      const normalized = text.endsWith('\n') ? text.slice(0, -1) : text
      for (const ln of normalized.split('\n')) {
        bodyLines.push(`echo ${ JSON.stringify(ln) }`)
      }
    } else if (isMpi) {
      bodyLines.push(
        'echo "[rank ${OMPI_COMM_WORLD_RANK:-0}/${OMPI_COMM_WORLD_SIZE:-1} on $(hostname)] MPI binary built with ' +
          `${tool} (${sources.join(', ')})"`,
      )
    } else {
      bodyLines.push(
        `echo "[$(hostname)] Executed ${outFile ?? defaultOut} (built from ${sources.join(', ')} with ${tool} ${release})"`,
      )
    }
    bodyLines.push('')

    await hooks.fs.writeFile(targetPath, bodyLines.join('\n'))
    await hooks.fs.chmod(targetPath, 0o755)
    return { stdout: '', stderr: '', exitCode: 0 }
  })

  const mpirunCmd = defineCommand('__hpc_mpirun', async (args, ctx) => {
    if (!args.length || args.includes('--help') || args.includes('-h')) {
      return {
        stdout: [
          'mpirun (Open MPI 5.0.5) — Launch distributed MPI ranks',
          'Usage: mpirun [-np <ranks> | -n <ranks>] <program> [args...]',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: args.length ? 0 : 1,
      }
    }

    let np: number | undefined
    const cmdArgv: string[] = []
    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--') {
        cmdArgv.push(...args.slice(i + 1))
        break
      }
      if (!a.startsWith('-')) {
        cmdArgv.push(...args.slice(i))
        break
      }
      if ((a === '-np' || a === '-n' || a === '-c') && args[i + 1]) {
        np = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--np=')) {
        np = Number.parseInt(a.slice('--np='.length), 10)
      } else if (a === '--oversubscribe' || a === '--bind-to' || a === '--map-by') {
        if ((a === '--bind-to' || a === '--map-by') && args[i + 1]) i++
      } else {
        return { stdout: '', stderr: `mpirun: Error: unknown option "${a}"\n`, exitCode: 1 }
      }
    }

    if (!cmdArgv.length) {
      return { stdout: '', stderr: 'mpirun: Error: no executable was specified on the command line.\n', exitCode: 1 }
    }
    if (np !== undefined && (!Number.isFinite(np) || np < 1 || np > 64)) {
      return { stdout: '', stderr: 'mpirun: Error: -np must be between 1 and 64.\n', exitCode: 1 }
    }
    if (!hooks.execSubcommand) {
      return { stdout: '', stderr: 'mpirun: subcommand execution unavailable\n', exitCode: 1 }
    }

    const slurmCpus = Number.parseInt(ctx.env.get('SLURM_CPUS_PER_TASK') ?? '', 10)
    const ranks = np ?? (Number.isFinite(slurmCpus) && slurmCpus > 0 ? Math.min(slurmCpus, 8) : 2)
    const baseEnv: Record<string, string> = {}
    for (const [k, v] of ctx.env.entries()) {
      if (k !== '?') baseEnv[k] = v
    }

    let combinedOut = ''
    let combinedErr = ''
    for (let r = 0; r < ranks; r++) {
      const rankEnv: Record<string, string> = {
        ...baseEnv,
        OMPI_COMM_WORLD_SIZE: String(ranks),
        OMPI_COMM_WORLD_RANK: String(r),
        OMPI_COMM_WORLD_LOCAL_RANK: String(r),
        PMI_SIZE: String(ranks),
        PMI_RANK: String(r),
      }
      const res = await hooks.execSubcommand(cmdArgv, ctx.cwd, rankEnv)
      combinedOut += res.stdout
      combinedErr += res.stderr
      if (res.exitCode !== 0) {
        return {
          stdout: combinedOut,
          stderr: `${combinedErr}mpirun noticed that process rank ${r} exited on signal/code ${res.exitCode}.\n`,
          exitCode: res.exitCode,
        }
      }
    }
    return { stdout: combinedOut, stderr: combinedErr, exitCode: 0 }
  })

  return [
    hostnameCmd,
    lscpuCmd,
    freeCmd,
    nvidiaSmiCmd,
    psCmd,
    killCmd,
    tldrCmd,
    vecBenchCmd,
    compilerStubCmd,
    mpirunCmd,
    nanoCmd,
    vimCmd,
    viCmd,
    sshCmd,
  ]
}
