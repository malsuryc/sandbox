import type { Command } from 'just-bash/browser';
import type { ClusterProfile, ModuleSpec } from './types.js';
export declare function matchSpackModules(modules: readonly ModuleSpec[], rawQuery?: string): ModuleSpec[];
export declare function createSpackCommand(profile: ClusterProfile, onInspect?: (subcommand: string) => void): Command;
