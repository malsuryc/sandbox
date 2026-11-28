export { CompatShell, type CompatRunResult } from './engine/compat-shell.ts'
export { BASE_SYSTEM_PATH, parseLoadedModules } from './engine/env-utils.ts'
export { hpc4Profile } from './engine/hpc4-profile.ts'
export { SandboxSession, type SandboxSessionOptions } from './engine/session.ts'
export type {
  CacheSpec,
  ClusterProfile,
  CommandResult,
  EditorSessionState,
  ExecutedCommandRecord,
  GpuSpec,
  MissionCheckStatus,
  MissionCheckpoint,
  MissionEvaluation,
  MissionSpec,
  ModuleSpec,
  MountSpec,
  NodeSpec,
  Panel,
  PartitionSpec,
  ProcessSpec,
  SandboxCommand,
  SandboxCommandContext,
  SandboxInspection,
  ShellFrameSummary,
  SlurmJob,
  SlurmJobState,
} from './engine/types.ts'
