import type { BashExecResult, Command, InMemoryFs } from 'just-bash/browser'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import { BASE_SYSTEM_PATH, parseLoadedModules } from './lmod.ts'
import type { ClusterProfile, NodeSpec, PartitionSpec, SlurmJob } from './types.ts'

export interface BatchExecInput {
  readonly scriptBody: string
  readonly scriptArgs: readonly string[]
  readonly cwd: string
  readonly env: Record<string, string>
}

export interface InteractiveShellAllocation {
  readonly job: SlurmJob
  readonly cwd: string
  readonly env: Record<string, string>
}

export interface SlurmSchedulerOptions {
  readonly profile: ClusterProfile
  readonly fs: InMemoryFs
  readonly pendingDelayMs?: number
  readonly runDelayMs?: number
  readonly firstJobId?: number
  readonly executeOnCompute: (input: BatchExecInput) => Promise<BashExecResult>
  readonly onEnterInteractiveShell?: (alloc: InteractiveShellAllocation) => void
  readonly onCancelInteractiveJob?: (jobId: number) => void
  readonly onStateChange?: () => void
  readonly onCommandInspect?: (command: string) => void
}

interface ParsedBatchRequest {
  partition?: string
  explicitPartition?: boolean
  nodes: number
  explicitNodes?: boolean
  ntasks?: number
  ntasksPerNode?: number
  cpusPerTask: number
  explicitCpusPerTask?: boolean
  gpusPerNode: number
  explicitGpus?: boolean
  gpusPerTask?: number
  gpuBind?: string
  memoryMiB?: number
  timeLimit: string
  jobName?: string
  outputPattern?: string
  errorPattern?: string
  chdir?: string
  cpuBind?: string
  exportAll: boolean
}

interface ResolvedTaskGpuCounts {
  readonly nodes: number
  readonly ntasks: number
  readonly ntasksPerNode: number
  readonly cpusPerNode: number
  readonly gpusPerNode: number
  readonly gpusPerTask?: number
}

function parseGpusPerTaskValue(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const parts = trimmed.split(':')
  const tail = parts.at(-1)!
  const n = Number.parseInt(tail, 10)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function resolveTaskAndGpuCounts(
  req: ParsedBatchRequest,
): ResolvedTaskGpuCounts | { readonly error: string } {
  let nodes = req.nodes
  if (req.ntasks !== undefined && req.ntasksPerNode !== undefined) {
    if (!req.explicitNodes) {
      nodes = Math.max(1, Math.ceil(req.ntasks / req.ntasksPerNode))
    } else if (req.ntasks > req.ntasksPerNode * nodes) {
      return {
        error: `Requested --ntasks=${req.ntasks} exceeds --nodes=${nodes} * --ntasks-per-node=${req.ntasksPerNode}`,
      }
    }
  }
  const ntasks =
    req.ntasks ?? (req.ntasksPerNode !== undefined ? req.ntasksPerNode * nodes : nodes)
  const ntasksPerNode = req.ntasksPerNode ?? Math.max(1, Math.ceil(ntasks / nodes))
  const cpusPerNode = ntasksPerNode * req.cpusPerTask

  let gpusPerNode = req.gpusPerNode
  if (req.gpusPerTask !== undefined && req.gpusPerTask > 0) {
    const neededPerNode = ntasksPerNode * req.gpusPerTask
    if (req.explicitGpus && req.gpusPerNode < neededPerNode) {
      return {
        error: `Conflicting GPU specification: --ntasks-per-node=${ntasksPerNode} with --gpus-per-task=${req.gpusPerTask} requires ${neededPerNode} GPUs/node, but ${req.gpusPerNode} GPU(s)/node was requested`,
      }
    }
    gpusPerNode = req.explicitGpus ? Math.max(req.gpusPerNode, neededPerNode) : neededPerNode
  }

  return {
    nodes,
    ntasks,
    ntasksPerNode,
    cpusPerNode,
    gpusPerNode,
    gpusPerTask: req.gpusPerTask,
  }
}

function parseMemoryMiB(raw: string): number | null {
  const match = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(raw.trim())
  if (!match) return null
  const amount = Number.parseInt(match[1]!, 10)
  const unit = (match[2] || 'M').toUpperCase()
  if (unit === 'K') return Math.max(1, Math.round(amount / 1024))
  if (unit === 'G') return amount * 1024
  return amount
}

function parseGresGpus(raw: string): number | null {
  // Matches gpu:1, gpu:a30:2, gpu
  const parts = raw.split(':')
  if (parts[0] !== 'gpu') return null
  const last = parts.at(-1)!
  if (last === 'gpu') return 1
  const n = Number.parseInt(last, 10)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function applyFlags(tokens: readonly string[], target: ParsedBatchRequest): { rest: string[]; error?: string } {
  const rest: string[] = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!
    const next = () => tokens[++i]

    if (t === '--') {
      rest.push(...tokens.slice(i + 1))
      break
    }
    if (t === '-p' || t === '--partition') {
      const v = next()
      if (!v) return { rest, error: `${t} requires a partition name` }
      target.partition = v
      target.explicitPartition = true
    } else if (t.startsWith('--partition=')) {
      target.partition = t.slice('--partition='.length)
      target.explicitPartition = true
    } else if (t === '-N' || t === '--nodes') {
      const v = Number.parseInt(next() ?? '', 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --nodes count' }
      target.nodes = v
      target.explicitNodes = true
    } else if (t.startsWith('--nodes=')) {
      const v = Number.parseInt(t.slice('--nodes='.length), 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --nodes count' }
      target.nodes = v
      target.explicitNodes = true
    } else if (t === '-n' || t === '--ntasks') {
      const v = Number.parseInt(next() ?? '', 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --ntasks count' }
      target.ntasks = v
    } else if (t.startsWith('--ntasks=')) {
      const v = Number.parseInt(t.slice('--ntasks='.length), 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --ntasks count' }
      target.ntasks = v
    } else if (t === '--ntasks-per-node') {
      const v = Number.parseInt(next() ?? '', 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --ntasks-per-node count' }
      target.ntasksPerNode = v
    } else if (t.startsWith('--ntasks-per-node=')) {
      const v = Number.parseInt(t.slice('--ntasks-per-node='.length), 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --ntasks-per-node count' }
      target.ntasksPerNode = v
    } else if (t === '-c' || t === '--cpus-per-task') {
      const v = Number.parseInt(next() ?? '', 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --cpus-per-task count' }
      target.cpusPerTask = v
      target.explicitCpusPerTask = true
    } else if (t.startsWith('--cpus-per-task=')) {
      const v = Number.parseInt(t.slice('--cpus-per-task='.length), 10)
      if (!Number.isFinite(v) || v < 1) return { rest, error: 'invalid --cpus-per-task count' }
      target.cpusPerTask = v
      target.explicitCpusPerTask = true
    } else if (t === '-G' || t === '--gpus' || t === '--gpus-per-node') {
      const v = Number.parseInt(next() ?? '', 10)
      if (!Number.isFinite(v) || v < 0) return { rest, error: `invalid ${t} count` }
      target.gpusPerNode = v
      target.explicitGpus = true
    } else if (t.startsWith('--gpus-per-node=')) {
      const v = Number.parseInt(t.slice('--gpus-per-node='.length), 10)
      if (!Number.isFinite(v) || v < 0) return { rest, error: 'invalid --gpus-per-node count' }
      target.gpusPerNode = v
      target.explicitGpus = true
    } else if (t.startsWith('--gpus=')) {
      const v = Number.parseInt(t.slice('--gpus='.length), 10)
      if (!Number.isFinite(v) || v < 0) return { rest, error: 'invalid --gpus count' }
      target.gpusPerNode = v
      target.explicitGpus = true
    } else if (t.startsWith('--gres=')) {
      const g = parseGresGpus(t.slice('--gres='.length))
      if (g === null) return { rest, error: `unsupported --gres specification "${t}"` }
      target.gpusPerNode = g
      target.explicitGpus = true
    } else if (t === '--gres') {
      const g = parseGresGpus(next() ?? '')
      if (g === null) return { rest, error: 'unsupported --gres specification' }
      target.gpusPerNode = g
      target.explicitGpus = true
    } else if (t === '--gpus-per-task') {
      const g = parseGpusPerTaskValue(next() ?? '')
      if (g === null) return { rest, error: 'invalid --gpus-per-task count' }
      target.gpusPerTask = g
    } else if (t.startsWith('--gpus-per-task=')) {
      const g = parseGpusPerTaskValue(t.slice('--gpus-per-task='.length))
      if (g === null) return { rest, error: 'invalid --gpus-per-task count' }
      target.gpusPerTask = g
    } else if (t === '--gpu-bind') {
      const v = next()
      if (!v) return { rest, error: '--gpu-bind requires a policy' }
      target.gpuBind = v
    } else if (t.startsWith('--gpu-bind=')) {
      target.gpuBind = t.slice('--gpu-bind='.length)
    } else if (t === '--mem') {
      const m = parseMemoryMiB(next() ?? '')
      if (m === null) return { rest, error: 'invalid --mem specification' }
      target.memoryMiB = m
    } else if (t.startsWith('--mem=')) {
      const m = parseMemoryMiB(t.slice('--mem='.length))
      if (m === null) return { rest, error: 'invalid --mem specification' }
      target.memoryMiB = m
    } else if (t === '-t' || t === '--time') {
      const v = next()
      if (!v) return { rest, error: '--time requires a value' }
      target.timeLimit = v
    } else if (t.startsWith('--time=')) {
      target.timeLimit = t.slice('--time='.length)
    } else if (t === '-J' || t === '--job-name') {
      const v = next()
      if (!v) return { rest, error: '--job-name requires a value' }
      target.jobName = v
    } else if (t.startsWith('--job-name=')) {
      target.jobName = t.slice('--job-name='.length)
    } else if (t === '-o' || t === '--output') {
      const v = next()
      if (!v) return { rest, error: '--output requires a path' }
      target.outputPattern = v
    } else if (t.startsWith('--output=')) {
      target.outputPattern = t.slice('--output='.length)
    } else if (t === '-e' || t === '--error') {
      const v = next()
      if (!v) return { rest, error: '--error requires a path' }
      target.errorPattern = v
    } else if (t.startsWith('--error=')) {
      target.errorPattern = t.slice('--error='.length)
    } else if (t === '-D' || t === '--chdir') {
      const v = next()
      if (!v) return { rest, error: '--chdir requires a directory' }
      target.chdir = v
    } else if (t.startsWith('--chdir=')) {
      target.chdir = t.slice('--chdir='.length)
    } else if (t === '--cpu-bind') {
      const v = next()
      if (!v) return { rest, error: '--cpu-bind requires a policy' }
      target.cpuBind = v
    } else if (t.startsWith('--cpu-bind=')) {
      target.cpuBind = t.slice('--cpu-bind='.length)
    } else if (t.startsWith('--export=')) {
      target.exportAll = t.slice('--export='.length).toUpperCase() === 'ALL'
    } else if (t.startsWith('-') && rest.length === 0) {
      return { rest, error: `unrecognized option "${t}"` }
    } else {
      rest.push(...tokens.slice(i))
      break
    }
  }
  return { rest }
}

function tokenizeDirectiveLine(line: string): string[] {
  const matches = line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []
  return matches.map(token => token.replace(/^['"]|['"]$/g, ''))
}

function extractSbatchDirectives(script: string): { directives: string[][]; hasShebang: boolean } {
  const lines = script.split(/\r?\n/)
  const hasShebang = Boolean(lines[0]?.startsWith('#!'))
  const directives: string[][] = []
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i]!.trim()
    if (i === 0 && trimmed.startsWith('#!')) continue
    if (!trimmed) continue
    if (trimmed.startsWith('#SBATCH')) {
      const body = trimmed.slice('#SBATCH'.length).trim()
      if (body) directives.push(tokenizeDirectiveLine(body))
      continue
    }
    if (trimmed.startsWith('#')) continue
    break
  }
  return { directives, hasShebang }
}

function expandSlurmPathPattern(
  pattern: string,
  workDir: string,
  fs: InMemoryFs,
  vars: { jobId: number; jobName: string; node: string; user: string },
): string {
  const expanded = pattern
    .replace(/%j/g, String(vars.jobId))
    .replace(/%x/g, vars.jobName)
    .replace(/%N/g, vars.node)
    .replace(/%u/g, vars.user)
  return fs.resolvePath(workDir, expanded)
}

function basename(path: string): string {
  const idx = path.lastIndexOf('/')
  return idx >= 0 ? path.slice(idx + 1) : path
}

function dirname(path: string): string {
  const idx = path.lastIndexOf('/')
  return idx <= 0 ? '/' : path.slice(0, idx)
}

type NodeState = NonNullable<NodeSpec['state']>

interface NodeLiveUsage {
  readonly runningJobs: number
  readonly cpus: number
  readonly gpus: number
  readonly memoryMiB: number
}

const SINFO_STATE_ORDER: readonly NodeState[] = ['down', 'alloc', 'mix', 'idle']

const SCONTROL_STATE_LABEL: Readonly<Record<NodeState, string>> = {
  idle: 'IDLE',
  mix: 'MIXED',
  alloc: 'ALLOCATED',
  down: 'DOWN',
}

export function formatSlurmNodelist(names: readonly string[]): string {
  if (names.length === 0) return ''
  if (names.length === 1) return names[0]!

  const parsed = names.map(name => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(name))
  const firstPrefix = parsed[0]?.[1]
  if (firstPrefix !== undefined && parsed.every(m => m && m[1] === firstPrefix)) {
    return `${firstPrefix}[${parsed.map(m => m![2]!).join(',')}]`
  }
  return names.join(',')
}

export function expandSlurmNodelist(raw: string): string[] {
  const text = raw.trim()
  if (!text) return []

  const segments: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '[') depth++
    else if (ch === ']') depth = Math.max(0, depth - 1)
    else if (ch === ',' && depth === 0) {
      segments.push(text.slice(start, i).trim())
      start = i + 1
    }
  }
  segments.push(text.slice(start).trim())

  const out: string[] = []
  for (const seg of segments) {
    if (!seg) continue
    const bracket = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(seg)
    if (!bracket) {
      out.push(seg)
      continue
    }
    const prefix = bracket[1]!
    const body = bracket[2]!
    for (const part of body.split(',')) {
      const item = part.trim()
      if (!item) continue
      const range = /^(\d+)-(\d+)$/.exec(item)
      if (range) {
        const lo = Number.parseInt(range[1]!, 10)
        const hi = Number.parseInt(range[2]!, 10)
        const width = range[1]!.length
        if (lo <= hi && hi - lo <= 1024) {
          for (let n = lo; n <= hi; n++) {
            out.push(`${prefix}${String(n).padStart(width, '0')}`)
          }
          continue
        }
      }
      out.push(`${prefix}${item}`)
    }
  }
  return out
}

export class SlurmScheduler {
  readonly jobs: SlurmJob[] = []
  private nextJobId: number
  private nextStepSeq = 0
  private readonly inFlight = new Set<Promise<void>>()
  private readonly timers = new Set<ReturnType<typeof setTimeout>>()
  private readonly cancelledIds = new Set<number>()
  private readonly jobGpuIndices = new Map<string, readonly number[]>()
  private readonly opts: SlurmSchedulerOptions

  constructor(opts: SlurmSchedulerOptions) {
    this.opts = opts
    this.nextJobId = opts.firstJobId ?? 1405015
  }

  private defaultPartition(): PartitionSpec {
    return this.opts.profile.partitions.find(p => p.default) ?? this.opts.profile.partitions[0]!
  }

  private clearJobResources(jobId: number): void {
    const prefix = `${jobId}:`
    for (const key of this.jobGpuIndices.keys()) {
      if (key.startsWith(prefix)) this.jobGpuIndices.delete(key)
    }
  }

  private assignJobResources(jobId: number, nodes: readonly NodeSpec[], gpusPerNode: number): void {
    this.clearJobResources(jobId)
    if (gpusPerNode <= 0) return

    for (const node of nodes) {
      const busy = new Set<number>()
      for (const job of this.jobs) {
        if (job.id === jobId || job.state !== 'R') continue
        if (!expandSlurmNodelist(job.nodelist).includes(node.name)) continue
        const tracked = this.jobGpuIndices.get(`${job.id}:${node.name}`)
        if (tracked) {
          for (const idx of tracked) busy.add(idx)
        } else {
          for (let idx = 0; idx < job.gpusPerNode; idx++) busy.add(idx)
        }
      }

      const totalGpus = node.gpu?.count ?? gpusPerNode
      const chosen: number[] = []
      for (let idx = 0; idx < totalGpus && chosen.length < gpusPerNode; idx++) {
        if (!busy.has(idx)) chosen.push(idx)
      }
      for (let idx = 0; chosen.length < gpusPerNode; idx++) {
        if (!chosen.includes(idx)) chosen.push(idx)
      }
      this.jobGpuIndices.set(`${jobId}:${node.name}`, chosen)
    }
  }

  getJobVisibleGpus(jobId: number, nodeName: string): string {
    const tracked = this.jobGpuIndices.get(`${jobId}:${nodeName}`)
    if (tracked) return tracked.join(',')
    const job = this.jobs.find(j => j.id === jobId)
    if (!job || job.gpusPerNode <= 0) return ''
    return Array.from({ length: job.gpusPerNode }, (_, idx) => String(idx)).join(',')
  }

  private getTaskVisibleGpus(
    jobId: number,
    nodeName: string,
    localId: number,
    gpusPerTask: number | undefined,
  ): string {
    const allRaw = this.getJobVisibleGpus(jobId, nodeName)
    if (!allRaw) return ''
    if (gpusPerTask === undefined || gpusPerTask <= 0) return allRaw
    const indices = allRaw.split(',').filter(Boolean)
    const slice = indices.slice(localId * gpusPerTask, (localId + 1) * gpusPerTask)
    return slice.length ? slice.join(',') : (indices[0] ?? '')
  }

  private getNodeUsage(nodeName: string, excludeJobId?: number): NodeLiveUsage {
    let runningJobs = 0
    let cpus = 0
    let gpus = 0
    let memoryMiB = 0
    for (const job of this.jobs) {
      if (job.state !== 'R') continue
      if (excludeJobId !== undefined && job.id === excludeJobId) continue
      if (!expandSlurmNodelist(job.nodelist).includes(nodeName)) continue
      runningJobs += 1
      cpus += (job.ntasksPerNode ?? 1) * job.cpusPerTask
      gpus += job.gpusPerNode
      memoryMiB += job.memoryMiB
    }
    return { runningJobs, cpus, gpus, memoryMiB }
  }

  getNodeAllocatedMemoryMiB(nodeName: string): number {
    return this.getNodeUsage(nodeName).memoryMiB
  }

  effectiveNodeState(node: NodeSpec): NodeState {
    const baseline: NodeState = node.state ?? 'idle'
    if (baseline === 'down') return 'down'
    if (baseline === 'alloc') return 'alloc'

    const usage = this.getNodeUsage(node.name)
    const totalCpus = node.sockets * node.coresPerSocket
    const totalGpus = node.gpu?.count ?? 0
    if (
      usage.cpus >= totalCpus ||
      (totalGpus > 0 && usage.gpus >= totalGpus) ||
      usage.memoryMiB >= node.memoryMiB
    ) {
      return 'alloc'
    }
    if (usage.runningJobs > 0 || baseline === 'mix') {
      return 'mix'
    }
    return 'idle'
  }

  private resolveAllocation(
    partitionName: string,
    nodesCount: number,
    cpusPerNode: number,
    gpusPerNode: number,
    memoryMiB?: number,
    requireImmediateCapacity = false,
    excludeJobId?: number,
    cpusPerTaskLabel?: number,
    ntasksPerNodeLabel?: number,
  ): { partition: PartitionSpec; nodes: NodeSpec[]; memMiB: number } | { error: string } {
    const partition = this.opts.profile.partitions.find(p => p.name === partitionName)
    if (!partition) {
      return {
        error: `invalid partition specified: ${partitionName} (available: ${this.opts.profile.partitions.map(p => p.name).join(', ')})`,
      }
    }
    if (nodesCount > partition.nodes.length) {
      return {
        error: `Requested node count (${nodesCount}) exceeds partition "${partition.name}" capacity (${partition.nodes.length})`,
      }
    }
    const candidateNodes = partition.nodes
      .map(n => this.opts.profile.nodes.find(spec => spec.name === n))
      .filter((n): n is NodeSpec => n !== undefined && n.state !== 'down')
    const refNode = candidateNodes[0]
    if (!refNode) {
      return { error: `No nodes available in partition "${partition.name}"` }
    }
    if (nodesCount > candidateNodes.length) {
      return {
        error: `Requested node count (${nodesCount}) exceeds available up nodes in partition "${partition.name}" (${candidateNodes.length})`,
      }
    }

    const cpuCapable = candidateNodes.filter(n => cpusPerNode <= n.sockets * n.coresPerSocket)
    if (cpuCapable.length < nodesCount) {
      const maxCpus = refNode.sockets * refNode.coresPerSocket
      const detail =
        ntasksPerNodeLabel && ntasksPerNodeLabel > 1 && cpusPerTaskLabel
          ? `Requested ${ntasksPerNodeLabel} tasks/node * ${cpusPerTaskLabel} CPUs/task (${cpusPerNode} CPUs)`
          : `Requested --cpus-per-task=${cpusPerNode}`
      return {
        error: `${detail} exceeds ${refNode.name} capacity (${maxCpus} CPUs)`,
      }
    }

    const gpuCapable = cpuCapable.filter(n => gpusPerNode <= (n.gpu?.count ?? 0))
    if (gpuCapable.length < nodesCount) {
      const maxGpus = refNode.gpu?.count ?? 0
      return {
        error: `Requested --gpus-per-node=${gpusPerNode} unavailable in partition "${partition.name}" (${refNode.name} has ${maxGpus} GPUs)`,
      }
    }

    const hwCapable = gpuCapable.filter(n => {
      const reqMem = memoryMiB ?? Math.min(16384, n.memoryMiB)
      return reqMem <= n.memoryMiB
    })
    if (hwCapable.length < nodesCount) {
      const badMem = memoryMiB ?? Math.min(16384, refNode.memoryMiB)
      return {
        error: `Requested --mem=${badMem}M exceeds ${refNode.name} memory (${refNode.memoryMiB}M)`,
      }
    }

    const availableNow = hwCapable.filter(n => {
      const usage = this.getNodeUsage(n.name, excludeJobId)
      if (excludeJobId === undefined && this.effectiveNodeState(n) === 'alloc') return false
      const freeCpus = n.sockets * n.coresPerSocket - usage.cpus
      const freeGpus = (n.gpu?.count ?? 0) - usage.gpus
      const reqMem = memoryMiB ?? Math.min(16384, n.memoryMiB)
      const freeMem = n.memoryMiB - usage.memoryMiB
      return freeCpus >= cpusPerNode && freeGpus >= gpusPerNode && freeMem >= reqMem
    })

    availableNow.sort((a, b) => {
      const rankA = this.effectiveNodeState(a) === 'idle' ? 0 : 1
      const rankB = this.effectiveNodeState(b) === 'idle' ? 0 : 1
      return rankA - rankB
    })

    if (availableNow.length < nodesCount) {
      if (requireImmediateCapacity) {
        return {
          error: `Requested resources are currently busy in partition "${partition.name}" (${availableNow.length}/${nodesCount} eligible node${nodesCount === 1 ? '' : 's'} free)`,
        }
      }
      const chosen = hwCapable.slice(0, nodesCount)
      const resolvedMem = memoryMiB ?? Math.min(16384, chosen[0]!.memoryMiB)
      return { partition, nodes: chosen, memMiB: resolvedMem }
    }

    const chosen = availableNow.slice(0, nodesCount)
    const resolvedMem = memoryMiB ?? Math.min(16384, chosen[0]!.memoryMiB)
    return { partition, nodes: chosen, memMiB: resolvedMem }
  }

  private waitDelay(ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve()
    return new Promise(resolve => {
      const timer = setTimeout(() => {
        this.timers.delete(timer)
        resolve()
      }, ms)
      this.timers.add(timer)
    })
  }

  async flushJobs(): Promise<void> {
    while (this.inFlight.size > 0) {
      await Promise.all([...this.inFlight])
    }
  }

  reset(): void {
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
    this.cancelledIds.clear()
    this.jobGpuIndices.clear()
    this.jobs.length = 0
  }

  finishInteractiveJob(jobId: number, exitCode = 0): void {
    const job = this.jobs.find(j => j.id === jobId)
    if (!job || (job.state !== 'R' && job.state !== 'PD')) return
    this.clearJobResources(jobId)
    job.exitCode = exitCode
    job.elapsedSeconds = Math.max(1, Math.round((Date.now() - job.submittedAtMs) / 1000))
    job.state = exitCode === 0 ? 'CD' : 'F'
    job.reason = exitCode === 0 ? 'None' : 'NonZeroExitCode'
    this.opts.onStateChange?.()
  }

  private scheduleJobExecution(
    job: SlurmJob,
    scriptContent: string,
    scriptArgs: readonly string[],
    callerEnv: ReadonlyMap<string, string>,
    exportAll: boolean,
    rawOutputPattern: string,
    rawErrorPattern: string | undefined,
  ): void {
    const task = (async () => {
      const pendingMs = this.opts.pendingDelayMs ?? 350
      const runMs = this.opts.runDelayMs ?? 550

      await this.waitDelay(pendingMs)
      if (this.cancelledIds.has(job.id)) return

      const liveAlloc = this.resolveAllocation(
        job.partition,
        job.nodes,
        (job.ntasksPerNode ?? 1) * job.cpusPerTask,
        job.gpusPerNode,
        job.memoryMiB,
        false,
        undefined,
        job.cpusPerTask,
        job.ntasksPerNode,
      )
      const allocNodes =
        'error' in liveAlloc
          ? expandSlurmNodelist(job.nodelist)
              .map(name => this.opts.profile.nodes.find(n => n.name === name))
              .filter((n): n is NodeSpec => Boolean(n))
          : liveAlloc.nodes

      const primaryNode = allocNodes[0]?.name ?? expandSlurmNodelist(job.nodelist)[0] ?? job.nodelist
      job.nodelist = allocNodes.length ? formatSlurmNodelist(allocNodes.map(n => n.name)) : job.nodelist
      const patternVars = {
        jobId: job.id,
        jobName: job.name,
        node: primaryNode,
        user: this.opts.profile.user,
      }
      const stdoutPath = expandSlurmPathPattern(rawOutputPattern, job.workDir, this.opts.fs, patternVars)
      const stderrPath = rawErrorPattern
        ? expandSlurmPathPattern(rawErrorPattern, job.workDir, this.opts.fs, patternVars)
        : stdoutPath
      ;(job as { stdoutPath: string; stderrPath: string }).stdoutPath = stdoutPath
      ;(job as { stdoutPath: string; stderrPath: string }).stderrPath = stderrPath

      this.assignJobResources(job.id, allocNodes, job.gpusPerNode)
      job.state = 'R'
      job.reason = 'None'
      this.opts.onStateChange?.()

      const visibleGpus = this.getJobVisibleGpus(job.id, primaryNode)
      const ntasks = job.ntasks ?? 1
      const ntasksPerNode = job.ntasksPerNode ?? 1
      const baseEnv: Record<string, string> = {
        HOME: this.opts.profile.homeDir,
        USER: this.opts.profile.user,
        LOGNAME: this.opts.profile.user,
        SHELL: '/bin/bash',
        PATH: BASE_SYSTEM_PATH,
        HOSTNAME: primaryNode,
        PWD: job.workDir,
        SCRATCH: this.opts.profile.scratchDir,
        SLURM_CLUSTER_NAME: this.opts.profile.id,
        SLURM_JOB_ID: String(job.id),
        SLURM_JOBID: String(job.id),
        SLURM_JOB_NAME: job.name,
        SLURM_JOB_PARTITION: job.partition,
        SLURM_JOB_NODELIST: job.nodelist,
        SLURM_NODELIST: job.nodelist,
        SLURM_NNODES: String(job.nodes),
        SLURM_NTASKS: String(ntasks),
        SLURM_NPROCS: String(ntasks),
        SLURM_NTASKS_PER_NODE: String(ntasksPerNode),
        SLURM_PROCID: '0',
        SLURM_LOCALID: '0',
        SLURM_NODEID: '0',
        SLURM_CPUS_PER_TASK: String(job.cpusPerTask),
        SLURM_MEM_PER_NODE: String(job.memoryMiB),
        SLURM_SUBMIT_DIR: job.workDir,
        SLURM_GPUS_ON_NODE: String(job.gpusPerNode),
        CUDA_VISIBLE_DEVICES: visibleGpus,
      }
      if (job.gpusPerTask !== undefined) {
        baseEnv.SLURM_GPUS_PER_TASK = String(job.gpusPerTask)
      }

      if (exportAll) {
        for (const [k, v] of callerEnv.entries()) {
          if (k !== '?' && !(k in baseEnv)) baseEnv[k] = v
        }
        if (callerEnv.has('PATH')) baseEnv.PATH = callerEnv.get('PATH')!
      }

      // Check that output parent directory exists before running, mirroring slurmstepd
      const outDir = dirname(job.stdoutPath)
      const errDir = dirname(job.stderrPath)
      const outDirExists = await this.opts.fs.exists(outDir)
      const errDirExists = await this.opts.fs.exists(errDir)
      if (!outDirExists || !errDirExists) {
        const missingDir = !outDirExists ? outDir : errDir
        this.clearJobResources(job.id)
        job.state = 'F'
        job.exitCode = 1
        job.elapsedSeconds = 1
        job.reason = `MissingOutputDir(${missingDir})`
        this.opts.onStateChange?.()
        return
      }

      await this.waitDelay(runMs)
      if (this.cancelledIds.has(job.id)) {
        this.clearJobResources(job.id)
        return
      }

      const result = await this.opts.executeOnCompute({
        scriptBody: scriptContent,
        scriptArgs,
        cwd: job.workDir,
        env: baseEnv,
      })

      this.clearJobResources(job.id)
      if (this.cancelledIds.has(job.id)) return

      if (job.stdoutPath === job.stderrPath) {
        await this.opts.fs.writeFile(job.stdoutPath, `${result.stdout}${result.stderr}`)
      } else {
        await this.opts.fs.writeFile(job.stdoutPath, result.stdout)
        await this.opts.fs.writeFile(job.stderrPath, result.stderr)
      }

      job.exitCode = result.exitCode
      job.elapsedSeconds = Math.max(1, Math.round((pendingMs + runMs) / 1000) || 2)
      const batchLoaded = parseLoadedModules(result.env)
      if (batchLoaded.length || !job.loadedModulesAtFinish?.length) {
        job.loadedModulesAtFinish = batchLoaded
      }
      job.state = result.exitCode === 0 ? 'CD' : 'F'
      job.reason = result.exitCode === 0 ? 'None' : 'NonZeroExitCode'
      this.opts.onStateChange?.()
    })()

    this.inFlight.add(task)
    void task.finally(() => {
      this.inFlight.delete(task)
    })
  }

  createCommands(): Command[] {
    const sinfoCmd = defineCommand('sinfo', async (args) => {
      this.opts.onCommandInspect?.('sinfo')
      if (args.includes('-h') || args.includes('--help')) {
        return {
          stdout: [
            'Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]',
            '  -N, --Node               Node-centric format (one line per compute node)',
            '  -l, --long               Include CPU, memory, and GPU GRES columns',
            '  -p, --partition=<list>   Filter by partition name(s)',
            '  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }

      let longNode = false
      let partitionFilter: Set<string> | null = null
      let nodeFilter: Set<string> | null = null

      for (let i = 0; i < args.length; i++) {
        const a = args[i]!
        if (a === '--Node' || a === '--long' || /^-[Nl]+$/.test(a)) {
          longNode = true
        } else if (a === '-p' || a === '--partition') {
          const val = args[++i]
          if (!val) {
            return { stdout: '', stderr: `sinfo: error: ${a} requires a partition name\n`, exitCode: 1 }
          }
          partitionFilter = new Set(val.split(',').map(s => s.replace(/\*$/, '').trim()).filter(Boolean))
        } else if (a.startsWith('--partition=')) {
          const val = a.slice('--partition='.length)
          partitionFilter = new Set(val.split(',').map(s => s.replace(/\*$/, '').trim()).filter(Boolean))
        } else if (a === '-n' || a === '--nodes') {
          const val = args[++i]
          if (!val) {
            return { stdout: '', stderr: `sinfo: error: ${a} requires a nodelist\n`, exitCode: 1 }
          }
          nodeFilter = new Set(expandSlurmNodelist(val))
        } else if (a.startsWith('--nodes=')) {
          nodeFilter = new Set(expandSlurmNodelist(a.slice('--nodes='.length)))
        }
      }

      if (longNode) {
        const computeNodes = this.opts.profile.nodes.filter(n => {
          if (n.role !== 'compute') return false
          if (partitionFilter && (!n.partition || !partitionFilter.has(n.partition))) return false
          if (nodeFilter && !nodeFilter.has(n.name)) return false
          return true
        })
        const lines = [
          'NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES',
          ...computeNodes.map(n => {
            const cpus = n.sockets * n.coresPerSocket
            const state = this.effectiveNodeState(n)
            const gres = n.gpu ? `gpu:${n.gpu.model.includes('4090') ? '4090d' : 'a30'}:${n.gpu.count}` : '(null)'
            return `${n.name.padEnd(10)} ${'1'.padStart(5)} ${(n.partition ?? '-').padEnd(15)} ${state.padEnd(5)} ${String(cpus).padStart(4)} ${String(n.memoryMiB).padStart(9)} ${gres}`
          }),
          '',
        ]
        return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
      }

      const rows: string[] = ['PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST']
      for (const p of this.opts.profile.partitions) {
        if (partitionFilter && !partitionFilter.has(p.name)) continue
        const partNodes = p.nodes
          .filter(name => !nodeFilter || nodeFilter.has(name))
          .map(name => this.opts.profile.nodes.find(spec => spec.name === name))
          .filter((n): n is NodeSpec => Boolean(n))
        if (!partNodes.length) continue

        const mark = p.default ? `${p.name}*` : p.name
        const hrs = Math.floor(p.maxTimeMinutes / 60)
        const limit =
          hrs >= 24
            ? `${Math.floor(hrs / 24)}-${String(hrs % 24).padStart(2, '0')}:00:00`
            : `${String(hrs).padStart(2, '0')}:00:00`

        const byState = new Map<NodeState, string[]>()
        for (const node of partNodes) {
          const st = this.effectiveNodeState(node)
          const bucket = byState.get(st) ?? []
          bucket.push(node.name)
          byState.set(st, bucket)
        }

        for (const st of SINFO_STATE_ORDER) {
          const groupNames = byState.get(st)
          if (!groupNames?.length) continue
          const nodelist = formatSlurmNodelist(groupNames)
          rows.push(
            `${mark.padEnd(10)} ${'up'.padEnd(6)} ${limit.padStart(10)}  ${String(groupNames.length).padStart(5)}  ${st.padStart(5)} ${nodelist}`,
          )
        }
      }
      rows.push('')
      return { stdout: rows.join('\n'), stderr: '', exitCode: 0 }
    })

    const squeueCmd = defineCommand('squeue', async (args) => {
      this.opts.onCommandInspect?.('squeue')
      if (args.includes('--help') || args.includes('-h')) {
        return {
          stdout: 'Usage: squeue [-u user] [-j jobid]\nShows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.\n',
          stderr: '',
          exitCode: 0,
        }
      }
      const active = this.jobs.filter(j => j.state === 'PD' || j.state === 'R')
      const lines = [
        '             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)',
        ...active.map(j => {
          const timeStr = j.state === 'PD' ? '0:00' : `0:${String(Math.max(1, j.elapsedSeconds)).padStart(2, '0')}`
          const tail = j.state === 'PD' ? `(${j.reason})` : j.nodelist
          return `${String(j.id).padStart(18)} ${j.partition.padStart(9)} ${j.name.slice(0, 8).padStart(8)} ${j.user.padStart(8)} ${j.state.padStart(2)} ${timeStr.padStart(10)} ${String(j.nodes).padStart(6)} ${tail}`
        }),
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    })

    const sacctCmd = defineCommand('sacct', async () => {
      this.opts.onCommandInspect?.('sacct')
      const stateName: Record<SlurmJob['state'], string> = {
        PD: 'PENDING',
        R: 'RUNNING',
        CD: 'COMPLETED',
        F: 'FAILED',
        CA: 'CANCELLED',
      }
      const lines = [
        'JobID           JobName  Partition  NTasks  AllocGPUS      State ExitCode',
        '------------ ---------- ---------- ------- ---------- ---------- --------',
        ...this.jobs.map(j =>
          `${String(j.id).padEnd(12)} ${j.name.slice(0, 10).padEnd(10)} ${j.partition.padEnd(10)} ${String(j.ntasks ?? 1).padStart(7)} ${String(j.gpusPerNode * j.nodes).padStart(10)} ${stateName[j.state].padEnd(10)} ${`${j.exitCode}:0`.padStart(8)}`,
        ),
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    })

    const scancelCmd = defineCommand('scancel', async (args) => {
      if (!args.length) {
        return { stdout: '', stderr: 'scancel: error: Specify a job ID or -u <user>\n', exitCode: 1 }
      }
      if (args.includes('-u') || args.includes('--me')) {
        for (const job of this.jobs) {
          if (job.state === 'PD' || job.state === 'R') {
            this.cancelledIds.add(job.id)
            this.clearJobResources(job.id)
            job.state = 'CA'
            job.reason = 'CancelledByUser'
            this.opts.onCancelInteractiveJob?.(job.id)
          }
        }
        this.opts.onStateChange?.()
        return { stdout: '', stderr: '', exitCode: 0 }
      }
      for (const raw of args) {
        const id = Number.parseInt(raw, 10)
        const job = this.jobs.find(j => j.id === id)
        if (!job) {
          return { stdout: '', stderr: `scancel: error: Kill job error on job id ${raw}: Invalid job id specified\n`, exitCode: 1 }
        }
        if (job.state === 'PD' || job.state === 'R') {
          this.cancelledIds.add(job.id)
          this.clearJobResources(job.id)
          job.state = 'CA'
          job.reason = 'CancelledByUser'
          this.opts.onCancelInteractiveJob?.(job.id)
        }
      }
      this.opts.onStateChange?.()
      return { stdout: '', stderr: '', exitCode: 0 }
    })

    const scontrolCmd = defineCommand('scontrol', async (args) => {
      this.opts.onCommandInspect?.('scontrol')
      const verb = args[0]
      const entity = args[1]
      const target = args[2]

      if (verb === 'show' && (entity === 'job' || entity === 'jobs')) {
        const targetId = target ? Number.parseInt(target, 10) : undefined
        const matching = targetId !== undefined ? this.jobs.filter(j => j.id === targetId) : this.jobs
        if (!matching.length) {
          return { stdout: '', stderr: 'slurm_load_jobs error: Invalid job id specified\n', exitCode: 1 }
        }
        const blocks = matching.map(j => [
          `JobId=${j.id} JobName=${j.name}`,
          `   UserId=${j.user}(1000) JobState=${j.state} Reason=${j.reason}`,
          `   Partition=${j.partition} NodeList=${j.nodelist}`,
          `   NumNodes=${j.nodes} NumTasks=${j.ntasks ?? 1} NumCPUs=${(j.ntasksPerNode ?? 1) * j.cpusPerTask * j.nodes} CPUs/Task=${j.cpusPerTask}`,
          `   TresPerNode=${j.gpusPerNode > 0 ? `gres:gpu:${j.gpusPerNode}` : 'cpu'}${j.gpusPerTask ? ` TresPerTask=gres:gpu:${j.gpusPerTask}` : ''}`,
          `   WorkDir=${j.workDir}`,
          `   Command=${j.scriptPath}`,
          `   StdOut=${j.stdoutPath}`,
          `   StdErr=${j.stderrPath}`,
          `   ExitCode=${j.exitCode}:0`,
        ].join('\n'))
        return { stdout: `${blocks.join('\n\n')}\n`, stderr: '', exitCode: 0 }
      }

      if (verb === 'show' && (entity === 'node' || entity === 'nodes')) {
        const targetNames = target ? new Set(expandSlurmNodelist(target)) : null
        const nodes = targetNames
          ? this.opts.profile.nodes.filter(n => targetNames.has(n.name))
          : this.opts.profile.nodes
        if (!nodes.length) {
          return { stdout: '', stderr: `Node ${target} not found\n`, exitCode: 1 }
        }
        const blocks = nodes.map(n => {
          const totalCpus = n.sockets * n.coresPerSocket
          const usage = this.getNodeUsage(n.name)
          const stateLabel = SCONTROL_STATE_LABEL[this.effectiveNodeState(n)]
          const allocTresParts: string[] = []
          if (usage.cpus > 0) allocTresParts.push(`cpu=${usage.cpus}`)
          if (usage.memoryMiB > 0) allocTresParts.push(`mem=${usage.memoryMiB}M`)
          if (usage.gpus > 0) allocTresParts.push(`gres/gpu=${usage.gpus}`)
          return [
            `NodeName=${n.name} Arch=x86_64 CoresPerSocket=${n.coresPerSocket} Sockets=${n.sockets}`,
            `   CPUAlloc=${usage.cpus} CPUTot=${totalCpus} RealMemory=${n.memoryMiB} AllocMem=${usage.memoryMiB} State=${stateLabel}`,
            `   Partitions=${n.partition ?? '(login-only)'} Gres=${n.gpu ? `gpu:${n.gpu.count}(${n.gpu.model})` : '(null)'}${allocTresParts.length ? ` AllocTRES=${allocTresParts.join(',')}` : ''}`,
          ].join('\n')
        })
        return { stdout: `${blocks.join('\n\n')}\n`, stderr: '', exitCode: 0 }
      }

      if (verb === 'show' && (entity === 'partition' || entity === 'partitions')) {
        const parts = target
          ? this.opts.profile.partitions.filter(p => p.name === target.replace(/\*$/, ''))
          : this.opts.profile.partitions
        if (!parts.length) {
          return { stdout: '', stderr: `Partition ${target} not found\n`, exitCode: 1 }
        }
        const blocks = parts.map(p => {
          const partNodes = p.nodes
            .map(name => this.opts.profile.nodes.find(n => n.name === name))
            .filter((n): n is NodeSpec => n !== undefined)
          const totalCpus = partNodes.reduce((sum, n) => sum + n.sockets * n.coresPerSocket, 0)
          const totalMemGiB = Math.round(partNodes.reduce((sum, n) => sum + n.memoryMiB, 0) / 1024)
          const totalGpus = partNodes.reduce((sum, n) => sum + (n.gpu?.count ?? 0), 0)
          const hrs = Math.floor(p.maxTimeMinutes / 60)
          const maxTime =
            hrs >= 24
              ? `${Math.floor(hrs / 24)}-${String(hrs % 24).padStart(2, '0')}:00:00`
              : `${String(hrs).padStart(2, '0')}:00:00`
          const tres = [
            `cpu=${totalCpus}`,
            `mem=${totalMemGiB}G`,
            `node=${partNodes.length}`,
            ...(totalGpus > 0 ? [`gres/gpu=${totalGpus}`] : []),
          ].join(',')
          return [
            `PartitionName=${p.name}`,
            `   AllowGroups=ALL Default=${p.default ? 'YES' : 'NO'} State=UP`,
            `   MaxNodes=${partNodes.length} MaxTime=${maxTime} TotalCPUs=${totalCpus} TotalNodes=${partNodes.length}`,
            `   Nodes=${formatSlurmNodelist(p.nodes)}`,
            `   TRES=${tres}`,
          ].join('\n')
        })
        return { stdout: `${blocks.join('\n\n')}\n`, stderr: '', exitCode: 0 }
      }

      return {
        stdout: 'Usage: scontrol show job [jobid] | scontrol show node [nodename] | scontrol show partition [name]\n',
        stderr: '',
        exitCode: 0,
      }
    })

    const sbatchCmd = defineCommand('sbatch', async (args, ctx) => {
      if (!args.length || args.includes('--help') || args.includes('-h')) {
        return {
          stdout: [
            'Usage: sbatch [options] <script.sh> [script-args...]',
            'Common options:',
            '  -p, --partition=<name>         Target partition (default: gpu-a30)',
            '  -N, --nodes=<count>            Compute nodes requested (default: 1)',
            '  -n, --ntasks=<count>           Total Slurm tasks / ranks (default: 1)',
            '  --ntasks-per-node=<count>      Tasks launched per node',
            '  -c, --cpus-per-task=<count>    CPUs per task (default: 1)',
            '  --gpus-per-node=<count>        GPUs requested per node',
            '  --gpus-per-task=<count>        GPUs isolated per task (sets per-rank CUDA_VISIBLE_DEVICES)',
            '  --mem=<MB|GB>                  Memory limit (e.g. 16G)',
            '  -t, --time=<HH:MM:SS>          Walltime limit',
            '  -J, --job-name=<name>          Job label in queue',
            '  -o, --output=<path>            Stdout file (%j = jobid, %x = name)',
            '  -e, --error=<path>             Stderr file (defaults to --output)',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: args.length ? 0 : 1,
        }
      }

      const cliReq: ParsedBatchRequest = {
        nodes: 1,
        cpusPerTask: 1,
        gpusPerNode: 0,
        timeLimit: '00:15:00',
        exportAll: false,
      }

      // First scan CLI options to locate the script path
      const cliProbe = applyFlags(args, { ...cliReq })
      if (cliProbe.error) {
        return { stdout: '', stderr: `sbatch: error: ${cliProbe.error}\n`, exitCode: 1 }
      }
      const scriptArg = cliProbe.rest[0]
      const scriptArgs = cliProbe.rest.slice(1)
      if (!scriptArg) {
        return { stdout: '', stderr: 'sbatch: error: No batch script specified\n', exitCode: 1 }
      }

      const scriptPath = this.opts.fs.resolvePath(ctx.cwd, scriptArg)
      const exists = await this.opts.fs.exists(scriptPath)
      if (!exists) {
        return {
          stdout: '',
          stderr: `sbatch: error: Unable to open file ${scriptArg}: No such file or directory\n`,
          exitCode: 1,
        }
      }

      const scriptContent = await this.opts.fs.readFile(scriptPath)
      const { directives, hasShebang } = extractSbatchDirectives(scriptContent)
      if (!hasShebang) {
        return {
          stdout: '',
          stderr: 'sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).\n',
          exitCode: 1,
        }
      }

      // Apply #SBATCH directives first, then CLI flags so CLI overrides script headers
      const merged: ParsedBatchRequest = {
        nodes: 1,
        cpusPerTask: 1,
        gpusPerNode: 0,
        timeLimit: '00:15:00',
        exportAll: false,
      }
      for (const directiveTokens of directives) {
        const res = applyFlags(directiveTokens, merged)
        if (res.error) {
          return { stdout: '', stderr: `sbatch: error: in #SBATCH directive: ${res.error}\n`, exitCode: 1 }
        }
      }
      applyFlags(args, merged)

      const resolvedCounts = resolveTaskAndGpuCounts(merged)
      if ('error' in resolvedCounts) {
        return {
          stdout: '',
          stderr: `sbatch: error: Batch job submission failed: ${resolvedCounts.error}\n`,
          exitCode: 1,
        }
      }

      const partitionName = merged.partition ?? this.defaultPartition().name
      const alloc = this.resolveAllocation(
        partitionName,
        resolvedCounts.nodes,
        resolvedCounts.cpusPerNode,
        resolvedCounts.gpusPerNode,
        merged.memoryMiB,
        false,
        undefined,
        merged.cpusPerTask,
        resolvedCounts.ntasksPerNode,
      )
      if ('error' in alloc) {
        return {
          stdout: '',
          stderr: `sbatch: error: Batch job submission failed: ${alloc.error}\n`,
          exitCode: 1,
        }
      }

      const primaryNode = alloc.nodes[0]!.name
      const nodelist = formatSlurmNodelist(alloc.nodes.map(n => n.name))
      const rawOutputPattern = merged.outputPattern ?? 'slurm-%j.out'
      const workDir = merged.chdir ? this.opts.fs.resolvePath(ctx.cwd, merged.chdir) : ctx.cwd
      const outDirHint = merged.outputPattern ? dirname(expandSlurmPathPattern(merged.outputPattern, workDir, this.opts.fs, {
        jobId: this.nextJobId,
        jobName: merged.jobName ?? basename(scriptPath),
        node: primaryNode,
        user: this.opts.profile.user,
      })) : workDir

      const jobId = this.nextJobId++
      const jobName = merged.jobName ?? basename(scriptPath)
      const patternVars = {
        jobId,
        jobName,
        node: primaryNode,
        user: this.opts.profile.user,
      }
      const stdoutPath = expandSlurmPathPattern(rawOutputPattern, workDir, this.opts.fs, patternVars)
      const stderrPath = merged.errorPattern
        ? expandSlurmPathPattern(merged.errorPattern, workDir, this.opts.fs, patternVars)
        : stdoutPath

      const job: SlurmJob = {
        id: jobId,
        name: jobName,
        user: this.opts.profile.user,
        partition: alloc.partition.name,
        nodes: resolvedCounts.nodes,
        ntasks: resolvedCounts.ntasks,
        ntasksPerNode: resolvedCounts.ntasksPerNode,
        cpusPerTask: merged.cpusPerTask,
        gpusPerNode: resolvedCounts.gpusPerNode,
        gpusPerTask: resolvedCounts.gpusPerTask,
        memoryMiB: alloc.memMiB,
        timeLimit: merged.timeLimit,
        scriptPath,
        workDir,
        stdoutPath,
        stderrPath,
        submittedAtMs: Date.now(),
        state: 'PD',
        reason: 'Priority',
        nodelist,
        exitCode: 0,
        elapsedSeconds: 0,
      }

      this.jobs.push(job)
      this.opts.onStateChange?.()
      this.scheduleJobExecution(
        job,
        scriptContent,
        scriptArgs,
        ctx.env,
        merged.exportAll,
        rawOutputPattern,
        merged.errorPattern,
      )

      const outDirExists = await this.opts.fs.exists(outDirHint)
      const warn = !outDirExists
        ? `sbatch: warning: Output directory "${outDirHint}" does not exist yet — create it with "mkdir -p ${outDirHint}" or the job will fail to write logs.\n`
        : ''

      return {
        stdout: `Submitted batch job ${jobId}\n`,
        stderr: warn,
        exitCode: 0,
      }
    })

    const srunCmd = defineCommand('srun', async (args, ctx) => {
      this.opts.onCommandInspect?.('srun')
      if (!args.length || args.includes('--help') || args.includes('-h')) {
        return {
          stdout: [
            'Usage: srun [options] <command> [args...]',
            'Common options:',
            '  -p, --partition=<name>         Target partition (default: gpu-a30)',
            '  -N, --nodes=<count>            Compute nodes requested',
            '  -n, --ntasks=<count>           Total tasks / ranks to launch',
            '  --ntasks-per-node=<count>      Tasks launched per node',
            '  -c, --cpus-per-task=<count>    CPUs per task',
            '  -G, --gpus-per-node=<count>    GPUs per node',
            '  --gpus-per-task=<count>        GPUs isolated per task (per-rank CUDA_VISIBLE_DEVICES)',
            'Examples:',
            '  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi',
            '  srun --partition=gpu-a30 --ntasks=4 --gpus-per-task=1 gpu_train --ckpt-dir /scratch/cadet/ckpt',
            '  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: args.length ? 0 : 1,
        }
      }
      const req: ParsedBatchRequest = {
        nodes: 1,
        cpusPerTask: 1,
        gpusPerNode: 0,
        timeLimit: '00:30:00',
        exportAll: true,
      }
      const wantsPty = args.includes('--pty')
      const filteredArgs = args.filter(a => a !== '--pty')
      const parsed = applyFlags(filteredArgs, req)
      if (parsed.error) {
        return { stdout: '', stderr: `srun: error: ${parsed.error}\n`, exitCode: 1 }
      }
      if (!parsed.rest.length) {
        return { stdout: '', stderr: 'srun: error: Missing command to execute on compute node\n', exitCode: 1 }
      }

      const isInlineShell =
        (parsed.rest[0] === 'bash' ||
          parsed.rest[0] === '/bin/bash' ||
          parsed.rest[0] === 'sh' ||
          parsed.rest[0] === '/bin/sh') &&
        parsed.rest[1] === '-c' &&
        typeof parsed.rest[2] === 'string'
      const quotedCmd = parsed.rest.map(t => `'${t.replace(/'/g, `'\\''`)}'`).join(' ')
      const scriptBody = isInlineShell ? parsed.rest[2]! : quotedCmd
      const scriptArgs = isInlineShell ? parsed.rest.slice(4) : []

      const executeStepTasks = async (params: {
        readonly jobId: number
        readonly partitionName: string
        readonly allocNodes: readonly NodeSpec[]
        readonly counts: ResolvedTaskGpuCounts
        readonly cpusPerTask: number
        readonly workDir: string
      }): Promise<{ stdout: string; stderr: string; exitCode: number; loadedModules: string[] }> => {
        const stepId = String(this.nextStepSeq++)
        const nodelist = formatSlurmNodelist(params.allocNodes.map(n => n.name))
        const baseStepEnv: Record<string, string> = {}
        if (req.exportAll) {
          for (const [k, v] of ctx.env.entries()) {
            if (k !== '?') baseStepEnv[k] = v
          }
        } else {
          baseStepEnv.HOME = this.opts.profile.homeDir
          baseStepEnv.USER = this.opts.profile.user
          baseStepEnv.LOGNAME = this.opts.profile.user
          baseStepEnv.SHELL = '/bin/bash'
          baseStepEnv.PATH = BASE_SYSTEM_PATH
          baseStepEnv.SCRATCH = this.opts.profile.scratchDir
        }

        let combinedStdout = ''
        let combinedStderr = ''
        let finalExitCode = 0
        let loadedMods: string[] = []

        for (let r = 0; r < params.counts.ntasks; r++) {
          const nodeIdx = Math.min(
            params.allocNodes.length - 1,
            Math.floor(r / params.counts.ntasksPerNode),
          )
          const localId = r % params.counts.ntasksPerNode
          const taskNode = params.allocNodes[nodeIdx]!.name
          const taskGpus = this.getTaskVisibleGpus(
            params.jobId,
            taskNode,
            localId,
            params.counts.gpusPerTask,
          )
          const taskEnv: Record<string, string> = {
            ...baseStepEnv,
            HOSTNAME: taskNode,
            PWD: params.workDir,
            SLURM_CLUSTER_NAME: this.opts.profile.id,
            SLURM_JOB_ID: String(params.jobId),
            SLURM_JOBID: String(params.jobId),
            SLURM_STEP_ID: stepId,
            SLURM_JOB_PARTITION: params.partitionName,
            SLURM_JOB_NODELIST: nodelist,
            SLURM_NODELIST: nodelist,
            SLURM_NNODES: String(params.counts.nodes),
            SLURM_NTASKS: String(params.counts.ntasks),
            SLURM_NPROCS: String(params.counts.ntasks),
            SLURM_NTASKS_PER_NODE: String(params.counts.ntasksPerNode),
            SLURM_PROCID: String(r),
            SLURM_LOCALID: String(localId),
            SLURM_NODEID: String(nodeIdx),
            SLURM_CPUS_PER_TASK: String(params.cpusPerTask),
            SLURM_GPUS_ON_NODE: String(params.counts.gpusPerNode),
            CUDA_VISIBLE_DEVICES: taskGpus,
          }
          if (params.counts.gpusPerTask !== undefined) {
            taskEnv.SLURM_GPUS_PER_TASK = String(params.counts.gpusPerTask)
          } else {
            delete taskEnv.SLURM_GPUS_PER_TASK
          }
          if (req.cpuBind) taskEnv.SLURM_CPU_BIND = req.cpuBind
          if (req.gpuBind) taskEnv.SLURM_GPU_BIND = req.gpuBind

          const res = await this.opts.executeOnCompute({
            scriptBody,
            scriptArgs,
            cwd: params.workDir,
            env: taskEnv,
          })
          combinedStdout += res.stdout
          combinedStderr += res.stderr
          loadedMods = parseLoadedModules(res.env)

          if (res.exitCode !== 0) {
            finalExitCode = res.exitCode
            if (params.counts.ntasks > 1) {
              combinedStderr += `srun: error: ${taskNode}: task ${r}: Exited with exit code ${res.exitCode}\n`
            }
            break
          }
        }

        return {
          stdout: combinedStdout,
          stderr: combinedStderr,
          exitCode: finalExitCode,
          loadedModules: loadedMods,
        }
      }

      const parentJobIdRaw = Number.parseInt(ctx.env.get('SLURM_JOB_ID') ?? '', 10)
      const parentBatchJob =
        !wantsPty && Number.isFinite(parentJobIdRaw)
          ? this.jobs.find(
              j =>
                j.id === parentJobIdRaw &&
                j.state === 'R' &&
                j.stdoutPath !== '(interactive pty)' &&
                j.stdoutPath !== '(srun)',
            )
          : undefined

      if (parentBatchJob) {
        if (req.explicitPartition && req.partition !== parentBatchJob.partition) {
          return {
            stdout: '',
            stderr: `srun: error: Unable to create step for job ${parentBatchJob.id}: Requested partition "${req.partition}" does not match allocation "${parentBatchJob.partition}"\n`,
            exitCode: 1,
          }
        }
        if (!req.explicitNodes) req.nodes = parentBatchJob.nodes
        if (req.ntasks === undefined && req.ntasksPerNode === undefined) {
          req.ntasks = parentBatchJob.ntasks ?? 1
          req.ntasksPerNode = parentBatchJob.ntasksPerNode ?? 1
        }
        if (!req.explicitCpusPerTask) req.cpusPerTask = parentBatchJob.cpusPerTask
        if (req.gpusPerTask === undefined) req.gpusPerTask = parentBatchJob.gpusPerTask
        if (!req.explicitGpus && req.gpusPerTask === undefined) {
          req.gpusPerNode = parentBatchJob.gpusPerNode
        }

        const stepCounts = resolveTaskAndGpuCounts(req)
        if ('error' in stepCounts) {
          return { stdout: '', stderr: `srun: error: ${stepCounts.error}\n`, exitCode: 1 }
        }
        if (stepCounts.nodes > parentBatchJob.nodes) {
          return {
            stdout: '',
            stderr: `srun: error: Unable to create step for job ${parentBatchJob.id}: Step requested ${stepCounts.nodes} nodes, but job allocation has ${parentBatchJob.nodes}\n`,
            exitCode: 1,
          }
        }
        if (stepCounts.gpusPerNode > parentBatchJob.gpusPerNode) {
          return {
            stdout: '',
            stderr: `srun: error: Unable to create step for job ${parentBatchJob.id}: Step requires ${stepCounts.gpusPerNode} GPUs/node, but job allocation only reserved ${parentBatchJob.gpusPerNode} GPU(s)/node\n`,
            exitCode: 1,
          }
        }
        const batchNodes = expandSlurmNodelist(parentBatchJob.nodelist)
          .slice(0, stepCounts.nodes)
          .map(name => this.opts.profile.nodes.find(n => n.name === name))
          .filter((n): n is NodeSpec => Boolean(n))
        const refNode = batchNodes[0]
        if (refNode && stepCounts.cpusPerNode > refNode.sockets * refNode.coresPerSocket) {
          return {
            stdout: '',
            stderr: `srun: error: Requested ${stepCounts.cpusPerNode} CPUs/node exceeds ${refNode.name} capacity (${refNode.sockets * refNode.coresPerSocket} CPUs)\n`,
            exitCode: 1,
          }
        }
        const workDir = req.chdir ? this.opts.fs.resolvePath(ctx.cwd, req.chdir) : ctx.cwd
        const stepRes = await executeStepTasks({
          jobId: parentBatchJob.id,
          partitionName: parentBatchJob.partition,
          allocNodes: batchNodes,
          counts: stepCounts,
          cpusPerTask: req.cpusPerTask,
          workDir,
        })
        if (stepRes.loadedModules.length) {
          parentBatchJob.loadedModulesAtFinish = stepRes.loadedModules
        }
        return {
          stdout: stepRes.stdout,
          stderr: stepRes.stderr,
          exitCode: stepRes.exitCode,
        }
      }

      const interactiveParentJob =
        !wantsPty && !req.explicitPartition && !req.explicitGpus && Number.isFinite(parentJobIdRaw)
          ? this.jobs.find(j => j.id === parentJobIdRaw && j.state === 'R')
          : undefined
      if (!req.explicitCpusPerTask && interactiveParentJob) {
        req.cpusPerTask = interactiveParentJob.cpusPerTask
      }

      const counts = resolveTaskAndGpuCounts(req)
      if ('error' in counts) {
        return { stdout: '', stderr: `srun: error: ${counts.error}\n`, exitCode: 1 }
      }

      const partitionName = req.partition ?? interactiveParentJob?.partition ?? this.defaultPartition().name
      const alloc = this.resolveAllocation(
        partitionName,
        counts.nodes,
        counts.cpusPerNode,
        counts.gpusPerNode,
        req.memoryMiB,
        true,
        interactiveParentJob?.id,
        req.cpusPerTask,
        counts.ntasksPerNode,
      )
      if ('error' in alloc) {
        return { stdout: '', stderr: `srun: error: Unable to allocate resources: ${alloc.error}\n`, exitCode: 1 }
      }

      const primaryNode = alloc.nodes[0]!.name
      const nodelist = formatSlurmNodelist(alloc.nodes.map(n => n.name))
      const jobId = this.nextJobId++
      this.assignJobResources(jobId, alloc.nodes, counts.gpusPerNode)
      const visibleGpus = this.getTaskVisibleGpus(jobId, primaryNode, 0, counts.gpusPerTask)
      const workDir = req.chdir ? this.opts.fs.resolvePath(ctx.cwd, req.chdir) : ctx.cwd

      const targetProg = basename(parsed.rest[0]!)
      const shellTargets = new Set(['bash', 'sh', 'zsh'])
      const onlyShellFlags = parsed.rest.slice(1).every(a => a === '-i' || a === '-l' || a === '--login')
      if (wantsPty && shellTargets.has(targetProg) && onlyShellFlags && this.opts.onEnterInteractiveShell) {
        const env: Record<string, string> = {}
        if (req.exportAll) {
          for (const [k, v] of ctx.env.entries()) {
            if (k !== '?') env[k] = v
          }
        } else {
          env.HOME = this.opts.profile.homeDir
          env.USER = this.opts.profile.user
          env.LOGNAME = this.opts.profile.user
          env.SHELL = '/bin/bash'
          env.PATH = BASE_SYSTEM_PATH
          env.SCRATCH = this.opts.profile.scratchDir
        }
        env.HOSTNAME = primaryNode
        env.PWD = workDir
        env.SLURM_CLUSTER_NAME = this.opts.profile.id
        env.SLURM_JOB_ID = String(jobId)
        env.SLURM_JOBID = String(jobId)
        env.SLURM_JOB_PARTITION = alloc.partition.name
        env.SLURM_JOB_NODELIST = nodelist
        env.SLURM_NODELIST = nodelist
        env.SLURM_NNODES = String(counts.nodes)
        env.SLURM_NTASKS = String(counts.ntasks)
        env.SLURM_NPROCS = String(counts.ntasks)
        env.SLURM_NTASKS_PER_NODE = String(counts.ntasksPerNode)
        env.SLURM_PROCID = '0'
        env.SLURM_LOCALID = '0'
        env.SLURM_NODEID = '0'
        env.SLURM_CPUS_PER_TASK = String(req.cpusPerTask)
        env.SLURM_GPUS_ON_NODE = String(counts.gpusPerNode)
        env.CUDA_VISIBLE_DEVICES = visibleGpus
        if (counts.gpusPerTask !== undefined) {
          env.SLURM_GPUS_PER_TASK = String(counts.gpusPerTask)
        }
        if (req.cpuBind) {
          env.SLURM_CPU_BIND = req.cpuBind
        }

        const job: SlurmJob = {
          id: jobId,
          name: req.jobName ?? 'interactive',
          user: this.opts.profile.user,
          partition: alloc.partition.name,
          nodes: counts.nodes,
          ntasks: counts.ntasks,
          ntasksPerNode: counts.ntasksPerNode,
          cpusPerTask: req.cpusPerTask,
          gpusPerNode: counts.gpusPerNode,
          gpusPerTask: counts.gpusPerTask,
          memoryMiB: alloc.memMiB,
          timeLimit: req.timeLimit,
          scriptPath: parsed.rest.join(' '),
          workDir,
          stdoutPath: '(interactive pty)',
          stderrPath: '(interactive pty)',
          submittedAtMs: Date.now(),
          state: 'R',
          reason: 'None',
          nodelist,
          exitCode: 0,
          elapsedSeconds: 1,
        }
        this.jobs.push(job)
        this.opts.onEnterInteractiveShell({ job, cwd: workDir, env })
        this.opts.onStateChange?.()
        return {
          stdout: [
            `srun: job ${jobId} queued and waiting for resources`,
            `srun: job ${jobId} has been allocated resources (${nodelist}, ${counts.gpusPerNode} GPU${counts.gpusPerNode === 1 ? '' : 's'})`,
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }

      const stepJob: SlurmJob = {
        id: jobId,
        name: req.jobName ?? targetProg,
        user: this.opts.profile.user,
        partition: alloc.partition.name,
        nodes: counts.nodes,
        ntasks: counts.ntasks,
        ntasksPerNode: counts.ntasksPerNode,
        cpusPerTask: req.cpusPerTask,
        gpusPerNode: counts.gpusPerNode,
        gpusPerTask: counts.gpusPerTask,
        memoryMiB: alloc.memMiB,
        timeLimit: req.timeLimit,
        scriptPath: parsed.rest.join(' '),
        workDir,
        stdoutPath: '(srun)',
        stderrPath: '(srun)',
        submittedAtMs: Date.now(),
        state: 'R',
        reason: 'None',
        nodelist,
        exitCode: 0,
        elapsedSeconds: 1,
      }
      this.jobs.push(stepJob)
      this.opts.onStateChange?.()

      const res = await executeStepTasks({
        jobId,
        partitionName: alloc.partition.name,
        allocNodes: alloc.nodes,
        counts,
        cpusPerTask: req.cpusPerTask,
        workDir,
      })

      this.clearJobResources(jobId)
      stepJob.exitCode = res.exitCode
      stepJob.loadedModulesAtFinish = res.loadedModules
      stepJob.state = res.exitCode === 0 ? 'CD' : 'F'
      stepJob.reason = res.exitCode === 0 ? 'None' : 'NonZeroExitCode'
      this.opts.onStateChange?.()

      return {
        stdout: res.stdout,
        stderr: res.stderr,
        exitCode: res.exitCode,
      }
    })

    return [sinfoCmd, squeueCmd, sacctCmd, scancelCmd, scontrolCmd, sbatchCmd, srunCmd]
  }
}
