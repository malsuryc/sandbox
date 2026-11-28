import type { Command, InMemoryFs } from 'just-bash/browser';
import type { ClusterProfile } from './types.ts';
export declare const BASE_SYSTEM_PATH = "/usr/local/bin:/usr/bin:/bin";
export declare const LMOD_PROFILE_SCRIPT = "# Lmod shell initialization (/etc/profile.d/lmod.sh)\nmodule() {\n  case \"${1:-avail}\" in\n    load|add|unload|rm|del|swap|switch|purge|reset)\n      local __lmod_eval_script\n      __lmod_eval_script=\"$(__lmod_eval \"$@\")\" || return $?\n      eval \"$__lmod_eval_script\"\n      ;;\n    *)\n      __lmod_eval \"$@\"\n      ;;\n  esac\n}\n\nml() {\n  if [ \"$#\" -eq 0 ]; then\n    __lmod_eval list\n  else\n    module load \"$@\"\n  fi\n}\n";
export declare function seedModuleFilesystem(fs: InMemoryFs, profile: ClusterProfile): Promise<void>;
export declare function parseLoadedModules(env: ReadonlyMap<string, string> | Readonly<Record<string, string>>): string[];
export declare function createLmodCommand(profile: ClusterProfile, onInspect?: (subcommand: string) => void): Command;
