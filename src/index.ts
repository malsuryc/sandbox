export { CompatShell, type CompatRunResult } from './engine/compat-shell.ts'
export { hpc4Profile } from './engine/hpc4-profile.ts'
export { BASE_SYSTEM_PATH, parseLoadedModules } from './engine/lmod.ts'
export { SandboxSession, type SandboxSessionOptions } from './engine/session.ts'
export type {
  ClusterProfile,
  CommandResult,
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
  SandboxInspection,
  SlurmJob,
  SlurmJobState,
} from './engine/types.ts'
export { firstGpuSweepMission, STARTER_JOB_SCRIPT } from './missions/first-gpu-sweep.ts'
