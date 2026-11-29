import type { Command, InMemoryFs } from 'just-bash/browser'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import type {
  BenchmarkRunRecord,
  ClusterProfile,
  NodeSpec,
  Panel,
  RooflineBottleneck,
} from './types.ts'

export const NUMA_ENV_CPU = '__HPC_NUMA_CPUNODEBIND'
export const NUMA_ENV_MEM = '__HPC_NUMA_MEMBIND'
export const NUMA_ENV_INTERLEAVE = '__HPC_NUMA_INTERLEAVE'
export const PERF_CAPTURE_ENV = '__HPC_PERF_CAPTURE_ID'

export const STAGE1_TLDR_PAGES: Readonly<Record<string, string>> = {
  numactl: [
    'numactl — Control NUMA CPU and memory placement policy for processes.',
    '  numactl --hardware                           Show NUMA nodes, CPUs, RAM, and distance matrix',
    '  numactl --cpunodebind=0 --membind=0 <cmd>    Pin threads & pages to local NUMA node 0',
    '  numactl --cpunodebind=0 --membind=1 <cmd>    Force cross-socket remote DRAM reads over UPI',
    '  numactl --interleave=all <cmd>               Round-robin pages across all NUMA nodes',
  ].join('\n'),
  perf: [
    'perf — Linux hardware performance counter profiler.',
    '  perf stat <cmd>                              Count task-clock, cycles, instructions, and cache misses',
    '  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses <cmd>',
  ].join('\n'),
  stream: [
    'stream — McCalpin STREAM sustainable memory bandwidth benchmark (Copy, Scale, Add, Triad).',
    '  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream',
    '  numactl --cpunodebind=0 --membind=0 stream',
  ].join('\n'),
  stencil: [
    'stencil — Stage 1 2D 5-point FP64 Jacobi stencil benchmark with First-Touch control.',
    '  stencil --n 4096 --init serial               Core 0 touches all pages onto NUMA node 0 (trap!)',
    '  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel',
    '  numactl --cpunodebind=0 --membind=1 stencil 4096',
  ].join('\n'),
  gemm_bench: [
    'gemm_bench — Real silicon Wasm SIMD128 & WebGPU WGSL GEMM Roofline benchmark (requires gcc or cuda module).',
    '  module load gcc/13.2 && gemm_bench -k simd128 --tile 32 -p f64 --n 256',
    '  perf stat -e cycles,instructions,L1-dcache-load-misses gemm_bench -k tiled_b32 --tile 128 --n 256',
    '  module load cuda/12.8 && gemm_bench -k wgsl_coarsened_4x4 --wgsl ~/custom.wgsl --n 256',
  ].join('\n'),
}

export interface NodeRooflineSpec {
  readonly bw1SocketGBps: number
  readonly bw2SocketGBps: number
  readonly bwRemoteGBps: number
  readonly bwInterleaveGBps: number
  readonly peakCoreGflops: number
  readonly peakNodeGflops: number
  readonly llcBytesPerSocket: number
  readonly clockGhz: number
}

export function resolveNodeRooflineSpec(node: NodeSpec): NodeRooflineSpec {
  const totalCores = node.sockets * node.coresPerSocket
  if (node.cpuModel.includes('EPYC')) {
    const bw1 = 285.0
    const bw2 = node.sockets >= 2 ? 556.0 : bw1
    return {
      bw1SocketGBps: bw1,
      bw2SocketGBps: bw2,
      bwRemoteGBps: 118.0,
      bwInterleaveGBps: node.sockets >= 2 ? 430.0 : bw1,
      peakCoreGflops: 48.0,
      peakNodeGflops: totalCores * 48.0,
      llcBytesPerSocket: 256 * 1024 * 1024,
      clockGhz: 3.25,
    }
  }
  const bw1 = 190.0
  const bw2 = node.sockets >= 2 ? 372.0 : bw1
  return {
    bw1SocketGBps: bw1,
    bw2SocketGBps: bw2,
    bwRemoteGBps: 88.0,
    bwInterleaveGBps: node.sockets >= 2 ? 286.0 : bw1,
    peakCoreGflops: 48.0,
    peakNodeGflops: totalCores * 48.0,
    llcBytesPerSocket: 60 * 1024 * 1024,
    clockGhz: 3.0,
  }
}

function resolveCurrentNode(profile: ClusterProfile, hostname: string): NodeSpec {
  return (
    profile.nodes.find(n => n.name === hostname) ??
    profile.nodes.find(n => n.name === profile.loginHost) ??
    profile.nodes[0]!
  )
}

export function parseNodeListSpec(raw: string, maxNodes: number): { nodes: number[] } | { error: string } {
  const trimmed = raw.trim()
  if (!trimmed) return { error: 'empty NUMA node list' }
  if (trimmed === 'all') {
    return { nodes: Array.from({ length: maxNodes }, (_, i) => i) }
  }
  const set = new Set<number>()
  for (const part of trimmed.split(',')) {
    const seg = part.trim()
    if (!seg) continue
    const range = /^(\d+)-(\d+)$/.exec(seg)
    if (range) {
      const lo = Number.parseInt(range[1]!, 10)
      const hi = Number.parseInt(range[2]!, 10)
      if (lo > hi) return { error: `invalid NUMA node range "${seg}"` }
      for (let n = lo; n <= hi; n++) {
        if (n >= maxNodes) {
          return {
            error: `node argument ${n} is out of range (host has ${maxNodes} NUMA node${maxNodes === 1 ? '' : 's'}: 0${maxNodes > 1 ? `-${maxNodes - 1}` : ''})`,
          }
        }
        set.add(n)
      }
      continue
    }
    if (!/^\d+$/.test(seg)) {
      return { error: `invalid NUMA node specification "${seg}"` }
    }
    const n = Number.parseInt(seg, 10)
    if (n >= maxNodes) {
      return {
        error: `node argument ${n} is out of range (host has ${maxNodes} NUMA node${maxNodes === 1 ? '' : 's'}: 0${maxNodes > 1 ? `-${maxNodes - 1}` : ''})`,
      }
    }
    set.add(n)
  }
  if (!set.size) return { error: `empty NUMA node specification "${raw}"` }
  return { nodes: [...set].sort((a, b) => a - b) }
}

interface PlacementOutcome {
  readonly requestedThreads: number
  readonly effectiveCores: number
  readonly allocCpus: number
  readonly procBind: string
  readonly cpuNodes: readonly number[]
  readonly memBindMode: 'first-touch' | 'membind' | 'interleave'
  readonly memNodes: readonly number[]
  readonly achievedBandwidthGBps: number
  readonly ceilingBandwidthGBps: number
  readonly bottleneck: RooflineBottleneck
  readonly diagnosticNote: string
}

function saturateSocketBandwidth(peakBw: number, coresUsed: number, maxSocketCores: number): number {
  const halfSat = Math.max(2, maxSocketCores * 0.22)
  const normAtFull = (maxSocketCores + halfSat) / maxSocketCores
  const raw = (coresUsed / (coresUsed + halfSat)) * normAtFull
  return peakBw * Math.min(0.992, raw)
}

function evaluateMemoryPlacement(
  node: NodeSpec,
  spec: NodeRooflineSpec,
  env: ReadonlyMap<string, string>,
  explicitThreads: number | undefined,
  initPolicy: 'serial' | 'parallel',
): PlacementOutcome {
  const totalNodeCores = node.sockets * node.coresPerSocket
  const slurmAlloc = Number.parseInt(env.get('SLURM_CPUS_PER_TASK') ?? '', 10)
  const allocCpus = Number.isFinite(slurmAlloc) && slurmAlloc > 0 ? Math.min(slurmAlloc, totalNodeCores) : totalNodeCores

  const ompRaw = Number.parseInt(env.get('OMP_NUM_THREADS') ?? '', 10)
  const requestedThreads =
    explicitThreads ?? (Number.isFinite(ompRaw) && ompRaw > 0 ? ompRaw : allocCpus)

  const procBindRaw = (env.get('OMP_PROC_BIND') ?? '').trim().toLowerCase()
  const procBind = procBindRaw || 'unset'

  const cpuBindEnv = env.get(NUMA_ENV_CPU)
  const memBindEnv = env.get(NUMA_ENV_MEM)
  const interleaveEnv = env.get(NUMA_ENV_INTERLEAVE)

  const parsedCpu = cpuBindEnv ? parseNodeListSpec(cpuBindEnv, node.sockets) : null
  const boundCpuNodes =
    parsedCpu && 'nodes' in parsedCpu
      ? parsedCpu.nodes
      : null

  const maxCoresInBoundSockets = boundCpuNodes
    ? boundCpuNodes.length * node.coresPerSocket
    : totalNodeCores
  const effectiveCores = Math.max(1, Math.min(requestedThreads, allocCpus, maxCoresInBoundSockets))

  // Determine which CPU sockets actually execute worker threads
  let activeCpuNodes: number[]
  if (boundCpuNodes) {
    if (boundCpuNodes.length === 1 || effectiveCores <= 1) {
      activeCpuNodes = [boundCpuNodes[0]!]
    } else if (procBind === 'close' && effectiveCores <= node.coresPerSocket) {
      activeCpuNodes = [boundCpuNodes[0]!]
    } else {
      activeCpuNodes = boundCpuNodes
    }
  } else if (node.sockets === 1 || effectiveCores <= 1) {
    activeCpuNodes = [0]
  } else if (procBind === 'close' && effectiveCores <= node.coresPerSocket) {
    activeCpuNodes = [0]
  } else if (effectiveCores <= node.coresPerSocket && procBind !== 'spread') {
    activeCpuNodes = [0]
  } else {
    activeCpuNodes = Array.from({ length: node.sockets }, (_, i) => i)
  }

  let memBindMode: 'first-touch' | 'membind' | 'interleave' = 'first-touch'
  let memNodes: number[]
  if (memBindEnv) {
    const pm = parseNodeListSpec(memBindEnv, node.sockets)
    memBindMode = 'membind'
    memNodes = 'nodes' in pm ? pm.nodes : [0]
  } else if (interleaveEnv) {
    const pi = parseNodeListSpec(interleaveEnv, node.sockets)
    memBindMode = 'interleave'
    memNodes = 'nodes' in pi ? pi.nodes : Array.from({ length: node.sockets }, (_, i) => i)
  } else if (initPolicy === 'serial') {
    // Linux First-Touch: Master thread (Core on first active CPU socket) faults 100% of pages onto its local socket!
    memNodes = [activeCpuNodes[0]!]
  } else {
    // Parallel First-Touch: each worker thread faults its own pages onto its home socket
    memNodes = [...activeCpuNodes]
  }

  // Case 1: Pure cross-socket remote NUMA hop (e.g. CPU on node 0, memory forced onto node 1)
  const isPureRemote =
    node.sockets >= 2 &&
    memNodes.every(m => !activeCpuNodes.includes(m))

  if (isPureRemote) {
    const bw = saturateSocketBandwidth(spec.bwRemoteGBps, effectiveCores, node.coresPerSocket)
    return {
      requestedThreads,
      effectiveCores,
      allocCpus,
      procBind,
      cpuNodes: activeCpuNodes,
      memBindMode,
      memNodes,
      achievedBandwidthGBps: Number(bw.toFixed(1)),
      ceilingBandwidthGBps: spec.bwRemoteGBps,
      bottleneck: 'remote NUMA hop',
      diagnosticNote: `Cross-socket remote hop: CPUs on node ${activeCpuNodes.join(',')} reading DRAM on node ${memNodes.join(',')} across UPI`,
    }
  }

  // Case 2: Multi-socket threads, but all pages trapped on 1 socket (Serial First-Touch trap or single-node membind!)
  if (node.sockets >= 2 && activeCpuNodes.length >= 2 && memNodes.length === 1) {
    const base1 = saturateSocketBandwidth(spec.bw1SocketGBps, node.coresPerSocket, node.coresPerSocket)
    // UPI contention + single IMC queue saturation drops throughput ~24% below clean 1-socket
    const contendedBw = base1 * 0.765
    return {
      requestedThreads,
      effectiveCores,
      allocCpus,
      procBind,
      cpuNodes: activeCpuNodes,
      memBindMode,
      memNodes,
      achievedBandwidthGBps: Number(contendedBw.toFixed(1)),
      ceilingBandwidthGBps: spec.bw1SocketGBps,
      bottleneck: '1-socket DRAM',
      diagnosticNote:
        initPolicy === 'serial' && memBindMode === 'first-touch'
          ? `Serial first-touch trap: Core 0 faulted 100% of pages onto node ${memNodes[0]}; Socket 1 threads stall across UPI`
          : `Single-socket memory bottleneck: ${effectiveCores} threads across 2 sockets contending for node ${memNodes[0]} DRAM`,
    }
  }

  // Case 3: Multi-socket Interleaved pages
  if (node.sockets >= 2 && memBindMode === 'interleave' && memNodes.length >= 2 && activeCpuNodes.length >= 2) {
    const bw = saturateSocketBandwidth(spec.bwInterleaveGBps, effectiveCores / 2, node.coresPerSocket)
    return {
      requestedThreads,
      effectiveCores,
      allocCpus,
      procBind,
      cpuNodes: activeCpuNodes,
      memBindMode,
      memNodes,
      achievedBandwidthGBps: Number(bw.toFixed(1)),
      ceilingBandwidthGBps: spec.bw2SocketGBps,
      bottleneck: '2-socket DRAM',
      diagnosticNote: 'Page interleave active across both sockets (both IMCs active, ~50% cross-socket UPI reads)',
    }
  }

  // Case 4: Multi-socket Parallel First-Touch (or membind=0,1) across both sockets
  if (node.sockets >= 2 && activeCpuNodes.length >= 2 && memNodes.length >= 2) {
    const pinned = procBind === 'close' || procBind === 'spread' || procBind === 'true' || procBind === 'master'
    const driftFactor = pinned ? 1.0 : 0.83
    const rawBw = saturateSocketBandwidth(spec.bw2SocketGBps, effectiveCores / 2, node.coresPerSocket) * driftFactor
    const oversubNote =
      requestedThreads > allocCpus
        ? ` (capped at SLURM_CPUS_PER_TASK=${allocCpus})`
        : !pinned
          ? ' (set OMP_PROC_BIND=close or spread to stop OS thread drift)'
          : ''
    return {
      requestedThreads,
      effectiveCores,
      allocCpus,
      procBind,
      cpuNodes: activeCpuNodes,
      memBindMode,
      memNodes,
      achievedBandwidthGBps: Number(rawBw.toFixed(1)),
      ceilingBandwidthGBps: spec.bw2SocketGBps,
      bottleneck: '2-socket DRAM',
      diagnosticNote: `Dual-socket local DRAM active across nodes ${memNodes.join(',')}${oversubNote}`,
    }
  }

  // Case 5: Single-socket execution (either 1-socket host, --cpunodebind=0, or <=32 cores on 1 socket)
  const bw1 = saturateSocketBandwidth(spec.bw1SocketGBps, effectiveCores, node.coresPerSocket)
  const oversubSuffix =
    requestedThreads > allocCpus
      ? ` (OMP_NUM_THREADS=${requestedThreads} throttled by SLURM_CPUS_PER_TASK=${allocCpus})`
      : ''
  return {
    requestedThreads,
    effectiveCores,
    allocCpus,
    procBind,
    cpuNodes: activeCpuNodes,
    memBindMode,
    memNodes,
    achievedBandwidthGBps: Number(bw1.toFixed(1)),
    ceilingBandwidthGBps: spec.bw1SocketGBps,
    bottleneck: '1-socket DRAM',
    diagnosticNote: `Single-socket DRAM roof on NUMA node ${memNodes[0]}${oversubSuffix}`,
  }
}

export interface Stage1CommandHooks {
  readonly fs: InMemoryFs
  readonly benchmarkRuns: BenchmarkRunRecord[]
  readonly getNodeUsedMemoryMiB?: (nodeName: string) => number
  readonly execSubcommand: (
    argv: readonly string[],
    cwd: string,
    env: Record<string, string>,
  ) => Promise<{ stdout: string; stderr: string; exitCode: number }>
  onHardwareInspect?: (cmd: string) => void
  onBenchmarkRecorded?: (record: BenchmarkRunRecord) => void
}

function envMapToRecord(env: ReadonlyMap<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of env.entries()) {
    if (k !== '?') out[k] = v
  }
  return out
}

function formatInt(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

export interface Stage1CommandSuite {
  readonly commands: Command[]
  readonly recordBenchmarkRun: (
    rec: Omit<BenchmarkRunRecord, 'seq'>,
    env: ReadonlyMap<string, string>,
  ) => BenchmarkRunRecord
}

export function createStage1Commands(
  profile: ClusterProfile,
  hooks: Stage1CommandHooks,
): Stage1CommandSuite {
  let runSeq = 0
  let perfCaptureSeq = 0
  const perfCaptures = new Map<string, BenchmarkRunRecord[]>()

  const recordRun = (rec: Omit<BenchmarkRunRecord, 'seq'>, env: ReadonlyMap<string, string>): BenchmarkRunRecord => {
    const full: BenchmarkRunRecord = {
      ...rec,
      seq: ++runSeq,
    }
    hooks.benchmarkRuns.push(full)
    const capId = env.get(PERF_CAPTURE_ENV)
    if (capId && perfCaptures.has(capId)) {
      perfCaptures.get(capId)!.push(full)
    }
    hooks.onBenchmarkRecorded?.(full)
    return full
  }

  const numactlCmd = defineCommand('numactl', async (args, ctx) => {
    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)

    if (!args.length || args.includes('--help') || args.includes('-h')) {
      return {
        stdout: [
          'usage: numactl [--hardware | -H] [--show | -s]',
          '               [--cpunodebind=<nodes> | -N <nodes>]',
          '               [--membind=<nodes> | -m <nodes>]',
          '               [--interleave=<nodes> | -i <nodes>]',
          '               [--localalloc | -l] [--] <command> [args...]',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: args.length ? 0 : 1,
      }
    }

    if (args.includes('--hardware') || args.includes('-H')) {
      hooks.onHardwareInspect?.('numactl')
      const perNodeMiB = Math.round(node.memoryMiB / node.sockets)
      const extraUsedMiB = hooks.getNodeUsedMemoryMiB?.(node.name) ?? 0
      const perSocketUsedMiB = Math.round(perNodeMiB * 0.08 + extraUsedMiB / node.sockets)
      const freeNodeMiB = Math.max(512, perNodeMiB - perSocketUsedMiB)
      const lines: string[] = [
        `available: ${node.sockets} nodes (${node.sockets === 1 ? '0' : `0-${node.sockets - 1}`})`,
      ]
      for (let s = 0; s < node.sockets; s++) {
        const cpus = Array.from(
          { length: node.coresPerSocket },
          (_, idx) => s * node.coresPerSocket + idx,
        ).join(' ')
        lines.push(`node ${s} cpus: ${cpus}`)
        lines.push(`node ${s} size: ${perNodeMiB} MB`)
        lines.push(`node ${s} free: ${freeNodeMiB} MB`)
      }
      lines.push('node distances:')
      const header = `node ${Array.from({ length: node.sockets }, (_, s) => String(s).padStart(3)).join(' ')}`
      lines.push(header)
      for (let r = 0; r < node.sockets; r++) {
        const dists = Array.from({ length: node.sockets }, (_, c) => String(r === c ? 10 : 21).padStart(3)).join(' ')
        lines.push(`${String(r).padStart(3)}: ${dists}`)
      }
      lines.push('')
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (args.includes('--show') || args.includes('-s')) {
      hooks.onHardwareInspect?.('numactl')
      const allNodes = Array.from({ length: node.sockets }, (_, i) => i).join(' ')
      const cpuBind = ctx.env.get(NUMA_ENV_CPU) ?? allNodes
      const memBind = ctx.env.get(NUMA_ENV_MEM) ?? allNodes
      const interleave = ctx.env.get(NUMA_ENV_INTERLEAVE)
      return {
        stdout: [
          `policy: ${interleave ? 'interleave' : ctx.env.has(NUMA_ENV_MEM) ? 'bind' : 'default'}`,
          'preferred node: current',
          `cpubind: ${cpuBind}`,
          `membind: ${memBind}`,
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    let cpuBind: string | undefined
    let memBind: string | undefined
    let interleave: string | undefined
    let localAlloc = false
    const rest: string[] = []

    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--') {
        rest.push(...args.slice(i + 1))
        break
      }
      if (!a.startsWith('-')) {
        rest.push(...args.slice(i))
        break
      }
      if (a === '-N' || a === '--cpunodebind') {
        const v = args[++i]
        if (!v) return { stdout: '', stderr: `numactl: option ${a} requires an argument\n`, exitCode: 1 }
        cpuBind = v
      } else if (a.startsWith('--cpunodebind=')) {
        cpuBind = a.slice('--cpunodebind='.length)
      } else if (a === '-m' || a === '--membind') {
        const v = args[++i]
        if (!v) return { stdout: '', stderr: `numactl: option ${a} requires an argument\n`, exitCode: 1 }
        memBind = v
      } else if (a.startsWith('--membind=')) {
        memBind = a.slice('--membind='.length)
      } else if (a === '-i' || a === '--interleave') {
        const v = args[++i]
        if (!v) return { stdout: '', stderr: `numactl: option ${a} requires an argument\n`, exitCode: 1 }
        interleave = v
      } else if (a.startsWith('--interleave=')) {
        interleave = a.slice('--interleave='.length)
      } else if (a === '-l' || a === '--localalloc') {
        localAlloc = true
      } else {
        return { stdout: '', stderr: `numactl: unrecognized option "${a}"\n`, exitCode: 1 }
      }
    }

    for (const [flagName, raw] of [
      ['--cpunodebind', cpuBind],
      ['--membind', memBind],
      ['--interleave', interleave],
    ] as const) {
      if (raw !== undefined) {
        const check = parseNodeListSpec(raw, node.sockets)
        if ('error' in check) {
          const loginHint =
            node.role === 'login'
              ? `\nHint: ${host} is a single-socket login node. Allocate a dual-socket compute node with "srun -p cpu -c 64 --pty /bin/bash" or "sbatch".`
              : ''
          return {
            stdout: '',
            stderr: `libnuma: Warning: ${flagName}=${raw}: ${check.error}${loginHint}\n`,
            exitCode: 1,
          }
        }
      }
    }

    if (!rest.length) {
      return { stdout: '', stderr: 'numactl: missing command to execute\n', exitCode: 1 }
    }

    const nextEnv = envMapToRecord(ctx.env)
    if (cpuBind !== undefined) nextEnv[NUMA_ENV_CPU] = cpuBind
    if (memBind !== undefined) {
      nextEnv[NUMA_ENV_MEM] = memBind
      delete nextEnv[NUMA_ENV_INTERLEAVE]
    }
    if (interleave !== undefined) {
      nextEnv[NUMA_ENV_INTERLEAVE] = interleave
      delete nextEnv[NUMA_ENV_MEM]
    }
    if (localAlloc) {
      delete nextEnv[NUMA_ENV_MEM]
      delete nextEnv[NUMA_ENV_INTERLEAVE]
    }

    return hooks.execSubcommand(rest, ctx.cwd, nextEnv)
  })

  const perfCmd = defineCommand('perf', async (args, ctx) => {
    if (!args.length || args[0] === '--help' || args[0] === '-h') {
      return {
        stdout: [
          'usage: perf [--version] [--help] <command> [<args>]',
          '',
          'Common perf commands in this sandbox:',
          '   stat        Run a command and gather hardware performance counter statistics',
          '   list        List symbolic hardware counter events',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: args.length ? 0 : 1,
      }
    }

    if (args[0] === 'list') {
      return {
        stdout: [
          'List of pre-defined events (to be used in -e):',
          '  task-clock                                         [Software event]',
          '  cycles OR cpu-cycles                               [Hardware event]',
          '  instructions                                       [Hardware event]',
          '  cache-references                                   [Hardware event]',
          '  cache-misses                                       [Hardware event]',
          '  L1-dcache-loads                                    [Hardware cache event]',
          '  L1-dcache-load-misses                              [Hardware cache event]',
          '  LLC-loads                                          [Hardware cache event]',
          '  LLC-load-misses                                    [Hardware cache event]',
          '  fp_arith_inst_retired.scalar_double                [PMU event]',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    if (args[0] !== 'stat') {
      return {
        stdout: '',
        stderr: `perf: '${args[0]}' is not a supported perf subcommand in this sandbox (try "perf stat" or "perf list").\n`,
        exitCode: 1,
      }
    }

    if (args.includes('--help') || args.includes('-h')) {
      return {
        stdout: [
          'usage: perf stat [-e <events>] [-o <file>] [--] <command> [<args>]',
          'Example:',
          '  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses ./stencil 4096',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    const defaultEvents = [
      'task-clock',
      'cycles',
      'instructions',
      'cache-references',
      'cache-misses',
      'LLC-load-misses',
    ]
    const events: string[] = []
    let outFile: string | undefined
    const cmdArgv: string[] = []

    for (let i = 1; i < args.length; i++) {
      const a = args[i]!
      if (a === '--') {
        cmdArgv.push(...args.slice(i + 1))
        break
      }
      if (!a.startsWith('-')) {
        cmdArgv.push(...args.slice(i))
        break
      }
      if (a === '-e' || a === '--event') {
        const v = args[++i]
        if (!v) return { stdout: '', stderr: 'perf stat: option -e requires event list\n', exitCode: 1 }
        for (const ev of v.split(',').map(s => s.trim()).filter(Boolean)) events.push(ev)
      } else if (a.startsWith('--event=')) {
        for (const ev of a.slice('--event='.length).split(',').map(s => s.trim()).filter(Boolean)) events.push(ev)
      } else if (a === '-o' || a === '--output') {
        const v = args[++i]
        if (!v) return { stdout: '', stderr: 'perf stat: option -o requires output file\n', exitCode: 1 }
        outFile = v
      } else if (a.startsWith('--output=')) {
        outFile = a.slice('--output='.length)
      } else if (a === '-d' || a === '-a') {
        // Accept standard detail / all-cpus flags gracefully
      } else {
        return { stdout: '', stderr: `perf stat: unrecognized option "${a}"\n`, exitCode: 1 }
      }
    }

    if (!cmdArgv.length) {
      return { stdout: '', stderr: 'perf stat: missing command to profile\n', exitCode: 1 }
    }

    const chosenEvents = events.length ? events : defaultEvents
    const capId = `cap-${++perfCaptureSeq}`
    perfCaptures.set(capId, [])
    const nextEnv = envMapToRecord(ctx.env)
    nextEnv[PERF_CAPTURE_ENV] = capId

    const subRes = await hooks.execSubcommand(cmdArgv, ctx.cwd, nextEnv)
    const captured = perfCaptures.get(capId) ?? []
    perfCaptures.delete(capId)
    if (subRes.exitCode !== 0 && !captured.length) {
      return subRes
    }

    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    const spec = resolveNodeRooflineSpec(node)
    const bench = captured.at(-1)

    const elapsedSec = bench ? bench.elapsedSeconds : 0.0042
    const activeCores = bench ? bench.threads : 1
    const taskClockMs = elapsedSec * activeCores * 1000
    const cycles = Math.round(elapsedSec * activeCores * spec.clockGhz * 1e9)
    const ipc = bench
      ? bench.bottleneck === 'compute'
        ? 2.18
        : bench.bottleneck === '2-socket DRAM'
          ? 0.94
          : bench.bottleneck === '1-socket DRAM'
            ? 0.56
            : 0.34
      : 1.12
    const instructions = Math.round(cycles * ipc)
    const llcLoadMisses = bench ? bench.llcLoadMisses : 14_200
    const cacheMissPct = bench ? bench.cacheMissRatePct : 8.4
    const cacheMisses = Math.round(llcLoadMisses * 1.18)
    const cacheRefs = Math.max(cacheMisses + 1, Math.round((cacheMisses * 100) / Math.max(0.5, cacheMissPct)))
    const l1Loads = Math.round(instructions * 0.42)
    const l1Misses = bench?.l1dLoadMisses ?? Math.max(cacheRefs, Math.round(l1Loads * 0.065))
    const scalarDouble = bench
      ? Math.round((bench.achievedGflops * elapsedSec * 1e9) / 8)
      : 0

    const statLines: string[] = [
      '',
      ` Performance counter stats for '${cmdArgv.join(' ')}':`,
      '',
    ]

    for (const ev of chosenEvents) {
      if (ev === 'task-clock') {
        statLines.push(
          `${taskClockMs.toFixed(2).padStart(18)} msec task-clock                       #    ${activeCores.toFixed(3)} CPUs utilized`,
        )
      } else if (ev === 'cycles' || ev === 'cpu-cycles') {
        statLines.push(
          `${formatInt(cycles).padStart(18)}      ${ev.padEnd(32)} #    ${spec.clockGhz.toFixed(3)} GHz`,
        )
      } else if (ev === 'instructions') {
        statLines.push(
          `${formatInt(instructions).padStart(18)}      instructions                     #    ${ipc.toFixed(2)}  insn per cycle`,
        )
      } else if (ev === 'cache-references') {
        statLines.push(`${formatInt(cacheRefs).padStart(18)}      cache-references`)
      } else if (ev === 'cache-misses') {
        statLines.push(
          `${formatInt(cacheMisses).padStart(18)}      cache-misses                     #   ${cacheMissPct.toFixed(2)}% of all cache refs`,
        )
      } else if (ev === 'LLC-loads') {
        statLines.push(`${formatInt(Math.round(cacheRefs * 0.78)).padStart(18)}      LLC-loads`)
      } else if (ev === 'LLC-load-misses') {
        const remoteNote =
          bench?.bottleneck === 'remote NUMA hop'
            ? '  (remote NUMA DRAM across UPI)'
            : bench?.initPolicy === 'serial' && bench.threads > node.coresPerSocket && bench.memBindMode === 'first-touch'
              ? '  (serial first-touch -> node 0 IMC contention)'
              : ''
        statLines.push(`${formatInt(llcLoadMisses).padStart(18)}      LLC-load-misses${remoteNote}`)
      } else if (ev === 'L1-dcache-loads') {
        statLines.push(`${formatInt(l1Loads).padStart(18)}      L1-dcache-loads`)
      } else if (ev === 'L1-dcache-load-misses') {
        statLines.push(`${formatInt(l1Misses).padStart(18)}      L1-dcache-load-misses`)
      } else if (ev === 'fp_arith_inst_retired.scalar_double') {
        statLines.push(`${formatInt(scalarDouble).padStart(18)}      fp_arith_inst_retired.scalar_double`)
      } else {
        statLines.push(`${formatInt(Math.round(instructions * 0.05)).padStart(18)}      ${ev}`)
      }
    }

    statLines.push('')
    statLines.push(`       ${elapsedSec.toFixed(6)} seconds time elapsed`)
    statLines.push('')

    const reportText = `${statLines.join('\n')}\n`
    if (outFile) {
      const resolved = hooks.fs.resolvePath(ctx.cwd, outFile)
      const slash = resolved.lastIndexOf('/')
      if (slash > 0) await hooks.fs.mkdir(resolved.slice(0, slash), { recursive: true })
      await hooks.fs.writeFile(resolved, reportText)
      return subRes
    }

    return {
      stdout: subRes.stdout,
      stderr: `${subRes.stderr}${reportText}`,
      exitCode: subRes.exitCode,
    }
  })

  const streamCmd = defineCommand('stream', async (args, ctx) => {
    let arraySize = 80_000_000
    let explicitThreads: number | undefined
    let initPolicy: 'serial' | 'parallel' = 'parallel'

    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--help' || a === '-h') {
        return {
          stdout: [
            'stream — McCalpin STREAM Triad Memory Bandwidth Benchmark (FP64)',
            'Usage: stream [--n <elements>] [--threads <num>] [--init parallel|serial]',
            'Default: --n 80000000 (3 arrays × 610.4 MiB = 1.83 GiB, >> LLC) · --init parallel',
            'Honors OMP_NUM_THREADS, OMP_PROC_BIND, and numactl bindings.',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }
      if ((a === '--n' || a === '-n') && args[i + 1]) {
        arraySize = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--n=')) {
        arraySize = Number.parseInt(a.slice(4), 10)
      } else if (a === '--threads' && args[i + 1]) {
        explicitThreads = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--threads=')) {
        explicitThreads = Number.parseInt(a.slice('--threads='.length), 10)
      } else if (a === '--init' && args[i + 1]) {
        const val = args[++i]!
        if (val !== 'serial' && val !== 'parallel') {
          return { stdout: '', stderr: `stream: --init must be "serial" or "parallel" (got "${val}")\n`, exitCode: 1 }
        }
        initPolicy = val
      } else if (a.startsWith('--init=')) {
        const val = a.slice('--init='.length)
        if (val !== 'serial' && val !== 'parallel') {
          return { stdout: '', stderr: `stream: --init must be "serial" or "parallel" (got "${val}")\n`, exitCode: 1 }
        }
        initPolicy = val
      } else if (/^\d+$/.test(a)) {
        arraySize = Number.parseInt(a, 10)
      } else {
        return { stdout: '', stderr: `stream: unrecognized option "${a}"\n`, exitCode: 1 }
      }
    }

    if (!Number.isFinite(arraySize) || arraySize < 10_000) {
      return { stdout: '', stderr: 'stream: --n must be an integer >= 10000\n', exitCode: 1 }
    }

    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    if (node.role === 'login') {
      return {
        stdout: '',
        stderr: `stream: refused on shared login node ${host} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!\n`,
        exitCode: 2,
      }
    }

    const spec = resolveNodeRooflineSpec(node)
    const placement = evaluateMemoryPlacement(node, spec, ctx.env, explicitThreads, initPolicy)

    const triadBw = placement.achievedBandwidthGBps
    const copyBw = Number((triadBw * 0.96).toFixed(1))
    const scaleBw = Number((triadBw * 0.95).toFixed(1))
    const addBw = Number((triadBw * 0.99).toFixed(1))

    // McCalpin STREAM Triad: a[i] = b[i] + q * c[i] -> 24 bytes/elem, 2 FLOPs/elem -> I = 1/12 = 0.0833 FLOP/B
    const intensity = Number((2 / 24).toFixed(4))
    const gflops = Number(((triadBw * 2) / 24).toFixed(2))
    const triadBytes = 24 * arraySize
    const elapsedSeconds = Number(((triadBytes / (triadBw * 1e9)) * 10).toFixed(4)) // 10 STREAM iterations
    const ridgeIntensity = Number((spec.peakNodeGflops / placement.ceilingBandwidthGBps).toFixed(2))
    const llcLoadMisses = Math.round((triadBytes * 10) / 64)
    const cacheMissRatePct = placement.bottleneck === 'remote NUMA hop' ? 68.4 : 54.2

    const jobIdRaw = Number.parseInt(ctx.env.get('SLURM_JOB_ID') ?? '', 10)
    const rec = recordRun(
      {
        kernel: 'stream',
        label: `STREAM Triad (${placement.effectiveCores}T, ${placement.memBindMode === 'first-touch' ? `${initPolicy}-ft` : placement.memBindMode})`,
        host,
        jobId: Number.isFinite(jobIdRaw) ? jobIdRaw : undefined,
        n: arraySize,
        initPolicy,
        threads: placement.effectiveCores,
        procBind: placement.procBind,
        cpuBindNodes: placement.cpuNodes,
        memBindMode: placement.memBindMode,
        memNodes: placement.memNodes,
        arithmeticIntensity: intensity,
        achievedBandwidthGBps: triadBw,
        achievedGflops: gflops,
        ceilingBandwidthGBps: placement.ceilingBandwidthGBps,
        peakComputeGflops: spec.peakNodeGflops,
        ridgeIntensity,
        bottleneck: placement.bottleneck,
        elapsedSeconds,
        llcLoadMisses,
        cacheMissRatePct,
      },
      ctx.env,
    )

    const lines = [
      '-----------------------------------------------------------------',
      `STREAM version 5.10 · host=${host} (${node.sockets}S × ${node.coresPerSocket}C ${node.cpuModel})`,
      `Array size = ${arraySize} (elements) · Working set = ${((arraySize * 24) / (1024 * 1024)).toFixed(1)} MiB`,
      `Threads = ${placement.effectiveCores} (OMP_PROC_BIND=${placement.procBind}) · CPU nodes=[${placement.cpuNodes.join(',')}] · Mem nodes=[${placement.memNodes.join(',')}] (${placement.memBindMode === 'first-touch' ? `${initPolicy} first-touch` : placement.memBindMode})`,
      '-----------------------------------------------------------------',
      'Function    Best Rate GB/s  Avg time     Min time     Max time',
      `Copy:       ${copyBw.toFixed(1).padStart(12)}     ${((16 * arraySize) / (copyBw * 1e9)).toFixed(5)}      ${((16 * arraySize) / (copyBw * 1e9)).toFixed(5)}      ${(((16 * arraySize) / (copyBw * 1e9)) * 1.03).toFixed(5)}`,
      `Scale:      ${scaleBw.toFixed(1).padStart(12)}     ${((16 * arraySize) / (scaleBw * 1e9)).toFixed(5)}      ${((16 * arraySize) / (scaleBw * 1e9)).toFixed(5)}      ${(((16 * arraySize) / (scaleBw * 1e9)) * 1.03).toFixed(5)}`,
      `Add:        ${addBw.toFixed(1).padStart(12)}     ${((24 * arraySize) / (addBw * 1e9)).toFixed(5)}      ${((24 * arraySize) / (addBw * 1e9)).toFixed(5)}      ${(((24 * arraySize) / (addBw * 1e9)) * 1.03).toFixed(5)}`,
      `Triad:      ${triadBw.toFixed(1).padStart(12)}     ${((24 * arraySize) / (triadBw * 1e9)).toFixed(5)}      ${((24 * arraySize) / (triadBw * 1e9)).toFixed(5)}      ${(((24 * arraySize) / (triadBw * 1e9)) * 1.03).toFixed(5)}`,
      '-----------------------------------------------------------------',
      `Roofline: I=${rec.arithmeticIntensity.toFixed(3)} FLOP/B | Triad=${rec.achievedBandwidthGBps.toFixed(1)} GB/s (${rec.achievedGflops.toFixed(1)} GFLOP/s) | Ridge Ib=${rec.ridgeIntensity.toFixed(2)} FLOP/B | Bottleneck: ${rec.bottleneck}`,
      'Solution Validates: avg error less than 1.0e-13 on all three arrays [PASS]',
      '',
    ]
    return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
  })

  const stencilCmd = defineCommand('stencil', async (args, ctx) => {
    let n = 4096
    let steps = 50
    let initPolicy: 'serial' | 'parallel' = 'serial'
    let explicitThreads: number | undefined

    for (let i = 0; i < args.length; i++) {
      const a = args[i]!
      if (a === '--help' || a === '-h') {
        return {
          stdout: [
            'stencil — Stage 1 2D 5-point FP64 stencil benchmark (u_next = 5pt(u))',
            'Usage: stencil [--n <grid_dim>] [--init serial|parallel] [--steps <iters>] [--threads <num>]',
            '       stencil <grid_dim> [--init serial|parallel]',
            '',
            'Options:',
            '  --n <dim>               Grid size N×N (default: 4096 -> 268.4 MiB working set > LLC)',
            '  --init serial|parallel  Page initialization policy (default: serial on Core 0!)',
            '  --steps <iters>         Time steps (default: 50)',
            '  --threads <num>         Override OMP_NUM_THREADS',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }
      if ((a === '--n' || a === '-n') && args[i + 1]) {
        n = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--n=')) {
        n = Number.parseInt(a.slice(4), 10)
      } else if (a === '--init' && args[i + 1]) {
        const val = args[++i]!
        if (val !== 'serial' && val !== 'parallel') {
          return { stdout: '', stderr: `stencil: --init must be "serial" or "parallel" (got "${val}")\n`, exitCode: 1 }
        }
        initPolicy = val
      } else if (a.startsWith('--init=')) {
        const val = a.slice('--init='.length)
        if (val !== 'serial' && val !== 'parallel') {
          return { stdout: '', stderr: `stencil: --init must be "serial" or "parallel" (got "${val}")\n`, exitCode: 1 }
        }
        initPolicy = val
      } else if (a === '--steps' && args[i + 1]) {
        steps = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--steps=')) {
        steps = Number.parseInt(a.slice('--steps='.length), 10)
      } else if (a === '--threads' && args[i + 1]) {
        explicitThreads = Number.parseInt(args[++i]!, 10)
      } else if (a.startsWith('--threads=')) {
        explicitThreads = Number.parseInt(a.slice('--threads='.length), 10)
      } else if (/^\d+$/.test(a)) {
        n = Number.parseInt(a, 10)
      } else {
        return { stdout: '', stderr: `stencil: unrecognized option "${a}"\n`, exitCode: 1 }
      }
    }

    if (!Number.isFinite(n) || n < 64 || n > 65536) {
      return { stdout: '', stderr: 'stencil: grid dimension N must be between 64 and 65536\n', exitCode: 1 }
    }
    if (!Number.isFinite(steps) || steps < 1 || steps > 5000) {
      return { stdout: '', stderr: 'stencil: --steps must be between 1 and 5000\n', exitCode: 1 }
    }

    const host = ctx.env.get('HOSTNAME') || profile.loginHost
    const node = resolveCurrentNode(profile, host)
    if (node.role === 'login') {
      return {
        stdout: '',
        stderr: `stencil: refused on shared login node ${host} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!\n`,
        exitCode: 2,
      }
    }

    const spec = resolveNodeRooflineSpec(node)
    const placement = evaluateMemoryPlacement(node, spec, ctx.env, explicitThreads, initPolicy)

    const workingSetBytes = 2 * n * n * 8
    const activeLlcBytes = placement.cpuNodes.length * spec.llcBytesPerSocket
    const fitsInLlc = workingSetBytes <= activeLlcBytes * 0.75

    const totalFlops = 6 * n * n * steps
    let arithmeticIntensity: number
    let achievedBandwidthGBps: number
    let achievedGflops: number
    let bottleneck: RooflineBottleneck
    let llcLoadMisses: number
    let cacheMissRatePct: number
    let diagNote: string

    if (fitsInLlc) {
      // Cache-resident regime: arrays stay hot inside shared L3 after cold fill!
      const dramBytes = workingSetBytes * 2
      arithmeticIntensity = Number((totalFlops / dramBytes).toFixed(2))
      const activeComputePeak = placement.effectiveCores * spec.peakCoreGflops
      achievedGflops = Number((activeComputePeak * 0.56).toFixed(2))
      achievedBandwidthGBps = Number((achievedGflops / arithmeticIntensity).toFixed(1))
      bottleneck = 'compute'
      llcLoadMisses = Math.max(1024, Math.round(dramBytes / 64))
      cacheMissRatePct = 1.8
      diagNote = `Cache-resident working set (${(workingSetBytes / (1024 * 1024)).toFixed(1)} MiB <= LLC): operational intensity jumped past ridge into compute regime`
    } else {
      // DRAM-streaming regime (working set > LLC): 24 B/pt (read u + write/allocate u_next), 6 FLOPs/pt -> I = 0.250 FLOP/B
      const dramBytes = 24 * n * n * steps
      arithmeticIntensity = 0.25
      achievedBandwidthGBps = Number((placement.achievedBandwidthGBps * 0.985).toFixed(1))
      achievedGflops = Number((achievedBandwidthGBps * arithmeticIntensity).toFixed(2))
      bottleneck = placement.bottleneck
      llcLoadMisses = Math.round(dramBytes / 64)
      cacheMissRatePct =
        bottleneck === 'remote NUMA hop'
          ? 64.8
          : initPolicy === 'serial' && placement.effectiveCores > node.coresPerSocket && placement.memBindMode === 'first-touch'
            ? 52.4
            : 38.6
      diagNote = placement.diagnosticNote
    }

    const elapsedSeconds = Number((totalFlops / (achievedGflops * 1e9)).toFixed(4))
    const ridgeIntensity = Number((spec.peakNodeGflops / placement.ceilingBandwidthGBps).toFixed(2))
    const jobIdRaw = Number.parseInt(ctx.env.get('SLURM_JOB_ID') ?? '', 10)

    const rec = recordRun(
      {
        kernel: 'stencil',
        label: `stencil N=${n} (${placement.effectiveCores}T, ${placement.memBindMode === 'first-touch' ? `${initPolicy}-ft` : placement.memBindMode})`,
        host,
        jobId: Number.isFinite(jobIdRaw) ? jobIdRaw : undefined,
        n,
        initPolicy,
        threads: placement.effectiveCores,
        procBind: placement.procBind,
        cpuBindNodes: placement.cpuNodes,
        memBindMode: placement.memBindMode,
        memNodes: placement.memNodes,
        arithmeticIntensity,
        achievedBandwidthGBps,
        achievedGflops,
        ceilingBandwidthGBps: placement.ceilingBandwidthGBps,
        peakComputeGflops: spec.peakNodeGflops,
        ridgeIntensity,
        bottleneck,
        elapsedSeconds,
        llcLoadMisses,
        cacheMissRatePct,
      },
      ctx.env,
    )

    const lines = [
      `stencil_2d_5pt: host=${host} grid=${n}x${n} steps=${steps} working_set=${(workingSetBytes / (1024 * 1024)).toFixed(1)} MiB`,
      `placement: threads=${placement.effectiveCores} proc_bind=${placement.procBind} init=${initPolicy} cpu_nodes=[${placement.cpuNodes.join(',')}] mem_nodes=[${placement.memNodes.join(',')}] mode=${placement.memBindMode}`,
      `metrics: elapsed_s=${elapsedSeconds.toFixed(4)} bandwidth_gbps=${rec.achievedBandwidthGBps.toFixed(1)} gflops=${rec.achievedGflops.toFixed(2)} intensity=${rec.arithmeticIntensity.toFixed(3)} FLOP/B`,
      `roofline: ceiling_bw=${rec.ceilingBandwidthGBps.toFixed(1)} GB/s peak_fp64=${rec.peakComputeGflops.toFixed(0)} GFLOP/s ridge_ib=${rec.ridgeIntensity.toFixed(2)} FLOP/B bottleneck="${rec.bottleneck}"`,
      `diagnosis: ${diagNote}`,
      'verification: max_rel_error=8.4e-16 [PASS]',
      '',
    ]
    return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
  })

  return {
    commands: [numactlCmd, perfCmd, streamCmd, stencilCmd],
    recordBenchmarkRun: recordRun,
  }
}

function toneForBottleneck(b: RooflineBottleneck): 'neutral' | 'good' | 'warn' | 'bad' {
  switch (b) {
    case 'remote NUMA hop':
      return 'bad'
    case '1-socket DRAM':
      return 'warn'
    case '2-socket DRAM':
    case 'compute':
      return 'good'
  }
}

export function buildRooflinePanel(
  runs: readonly BenchmarkRunRecord[],
  node: NodeSpec,
): Panel {
  const spec = resolveNodeRooflineSpec(node)
  const latest = runs.at(-1)!
  const recent = runs.slice(-6)

  const minObservedGflops = recent.reduce((acc, r) => Math.min(acc, r.achievedGflops), 4)
  const yMinVal = minObservedGflops < 4 ? 1 : 4

  // Log-log coordinates: X in [0.0625, 64] FLOP/B, Y in [yMinVal, 4096] GFLOP/s
  const xMinLog = Math.log2(0.0625) // -4
  const xMaxLog = Math.log2(64)     // 6
  const yMinLog = Math.log2(yMinVal)
  const yMaxLog = Math.log2(4096)   // 12

  const padL = 38
  const padR = 14
  const padT = 16
  const padB = 26
  const plotW = 360 - padL - padR
  const plotH = 192 - padT - padB

  const mapX = (intensity: number): number => {
    const clamped = Math.max(0.0625, Math.min(64, intensity))
    const t = (Math.log2(clamped) - xMinLog) / (xMaxLog - xMinLog)
    return Number((padL + t * plotW).toFixed(1))
  }
  const mapY = (gflops: number): number => {
    const clamped = Math.max(yMinVal, Math.min(4096, gflops))
    const t = (Math.log2(clamped) - yMinLog) / (yMaxLog - yMinLog)
    return Number((padT + (1 - t) * plotH).toFixed(1))
  }

  const roofPolyline = (bwGBps: number, peakGflops: number): string => {
    const ridgeI = peakGflops / bwGBps
    const x0 = mapX(0.0625)
    const y0 = mapY(0.0625 * bwGBps)
    const xr = mapX(ridgeI)
    const yr = mapY(peakGflops)
    const x1 = mapX(64)
    return `${x0},${y0} ${xr},${yr} ${x1},${yr}`
  }

  const ridge2S = spec.peakNodeGflops / spec.bw2SocketGBps
  const ridgeX = mapX(ridge2S)
  const peakY = mapY(spec.peakNodeGflops)

  const xTicks = [0.083, 0.25, 1, 8, 32]
  const yTicks = yMinVal === 1 ? [2, 16, 64, 256, 1024, 3072] : [16, 64, 256, 1024, 3072]

  const pointColors: Record<RooflineBottleneck, string> = {
    'remote NUMA hop': 'var(--coral)',
    '1-socket DRAM': 'var(--amber)',
    '2-socket DRAM': 'var(--green)',
    compute: 'var(--blue)',
  }

  const gridSvg = [
    ...xTicks.map(v => {
      const x = mapX(v)
      const lbl = v < 1 ? v.toFixed(v < 0.1 ? 2 : 2).replace(/0+$/, '').replace(/\.$/, '') : String(v)
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${x}" y="${padT + plotH + 12}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${lbl}</text>`
    }),
    ...yTicks.map(v => {
      const y = mapY(v)
      return `<line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${v}</text>`
    }),
  ].join('')

  const pointsSvg = recent
    .map(r => {
      const cx = mapX(r.arithmeticIntensity)
      const cy = mapY(r.achievedGflops)
      const isLatest = r.seq === latest.seq
      const fill = pointColors[r.bottleneck]
      return `<g>
        ${isLatest ? `<circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="${fill}" stroke-width="1.4" opacity="0.65" />` : ''}
        <circle cx="${cx}" cy="${cy}" r="${isLatest ? 4.6 : 3.6}" fill="${fill}" stroke="var(--surface)" stroke-width="1.1" />
        <text x="${cx + 6}" y="${cy - 4}" font-size="8.5" font-weight="600" fill="var(--ink)" font-family="var(--mono)">#${r.seq}</text>
      </g>`
    })
    .join('')

  const svg = `<svg viewBox="0 0 360 192" role="img" aria-label="Log-log Roofline chart of Stage 1 benchmark runs">
    <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1" />
    ${gridSvg}
    <line x1="${ridgeX}" y1="${peakY}" x2="${ridgeX}" y2="${padT + plotH}" stroke="var(--blue)" stroke-width="1" stroke-dasharray="3 2" opacity="0.7" />
    <text x="${ridgeX + 3}" y="${padT + plotH - 4}" font-size="8" fill="var(--blue)" font-family="var(--mono)">Ib=${ridge2S.toFixed(1)}</text>
    ${
      node.sockets >= 2
        ? `<polyline points="${roofPolyline(spec.bwRemoteGBps, spec.peakNodeGflops / 2)}" fill="none" stroke="var(--coral)" stroke-width="1.25" stroke-dasharray="3 2" />
           <polyline points="${roofPolyline(spec.bw1SocketGBps, spec.peakNodeGflops / 2)}" fill="none" stroke="var(--amber)" stroke-width="1.35" stroke-dasharray="4 2" />`
        : ''
    }
    <polyline points="${roofPolyline(spec.bw2SocketGBps, spec.peakNodeGflops)}" fill="none" stroke="var(--green)" stroke-width="1.9" />
    <text x="${padL + 5}" y="${padT + 11}" font-size="8" fill="var(--green)" font-family="var(--mono)">2S ${spec.bw2SocketGBps.toFixed(0)} GB/s · Peak ${spec.peakNodeGflops.toFixed(0)} GF/s</text>
    ${
      node.sockets >= 2
        ? `<text x="${padL + 5}" y="${padT + 21}" font-size="7.8" fill="var(--amber)" font-family="var(--mono)">1S ${spec.bw1SocketGBps.toFixed(0)} GB/s · UPI ${spec.bwRemoteGBps.toFixed(0)} GB/s</text>`
        : ''
    }
    ${pointsSvg}
    <text x="${padL + plotW / 2}" y="189" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">Arithmetic Intensity I (FLOP / byte)</text>
  </svg>`

  return {
    kind: 'svg',
    id: 'stage1-roofline',
    title: 'Stage 1 Roofline & NUMA Telemetry',
    subtitle: `Host ${latest.host} · Ridge Ib = ${(spec.peakNodeGflops / spec.bw2SocketGBps).toFixed(2)} FLOP/B`,
    svg,
    metrics: [
      {
        key: `LATEST (#${latest.seq})`,
        value: `${latest.achievedBandwidthGBps.toFixed(1)} GB/s · ${latest.achievedGflops.toFixed(1)} GF/s`,
        tone: toneForBottleneck(latest.bottleneck),
      },
      {
        key: 'BOTTLENECK',
        value: latest.bottleneck,
        tone: toneForBottleneck(latest.bottleneck),
      },
    ],
    columns: ['#', 'Run', 'I', 'GB/s', 'GF/s', 'Limit'],
    rows: [...recent].reverse().map(r => ({
      cells: [
        `#${r.seq}`,
        r.kernel === 'stream'
          ? `stream (${r.threads}T)`
          : r.kernel === 'gemm'
            ? r.label
            : `stencil ${r.n} (${r.memBindMode === 'first-touch' ? `${r.initPolicy?.[0] ?? 's'}-ft` : r.memBindMode.slice(0, 4)})`,
        r.arithmeticIntensity.toFixed(2),
        r.achievedBandwidthGBps.toFixed(1),
        r.achievedGflops.toFixed(1),
        r.bottleneck,
      ],
      tone: toneForBottleneck(r.bottleneck),
    })),
  }
}
