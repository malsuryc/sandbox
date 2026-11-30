import type { Command, InMemoryFs } from 'just-bash/browser'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import { BASE_SYSTEM_PATH, parseLoadedModules } from './env-utils.ts'
import type { ClusterProfile, ModuleSpec } from './types.ts'

export { BASE_SYSTEM_PATH, parseLoadedModules } from './env-utils.ts'

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

export const LMOD_PROFILE_SCRIPT = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
module() {
  case "\${1:-avail}" in
    load|add|unload|rm|del|swap|switch|purge|reset)
      local __lmod_eval_script
      __lmod_eval_script="$(__lmod_eval "$@")" || return $?
      eval "$__lmod_eval_script"
      ;;
    *)
      __lmod_eval "$@"
      ;;
  esac
}

ml() {
  if [ "$#" -eq 0 ]; then
    __lmod_eval list
    return $?
  fi
  case "$1" in
    avail|av|spider|list|show|display|help|-h|--help|load|add|unload|rm|del|swap|switch|purge|reset)
      module "$@"
      ;;
    *)
      local __lmod_eval_script
      __lmod_eval_script="$(__lmod_eval ml "$@")" || return $?
      eval "$__lmod_eval_script"
      ;;
  esac
}

logout() {
  exit "\${1:-0}"
}

spack() {
  case "\${1:-help}" in
    load|unload)
      local __spack_arg
      for __spack_arg in "$@"; do
        if [ "$__spack_arg" = "--sh" ] || [ "$__spack_arg" = "-h" ] || [ "$__spack_arg" = "--help" ]; then
          __spack_eval "$@"
          return $?
        fi
      done
      local __spack_eval_script
      __spack_eval_script="$(__spack_eval "$@")" || return $?
      eval "$__spack_eval_script"
      ;;
    *)
      __spack_eval "$@"
      ;;
  esac
}
`

function renderLuaModulefile(spec: ModuleSpec): string {
  const pkgName = spec.id.split('/')[0] ?? spec.family
  const lines = [
    `-- -*- lua -*-`,
    `-- Modulefile for ${spec.id} (generated from Spack upstream /opt/spack)`,
    `-- Spack prefix: ${spec.prefix}`,
    `help([[${spec.summary}]])`,
    `whatis("Name: ${pkgName}")`,
    `whatis("Version: ${spec.version}")`,
    `whatis("Install Prefix: ${spec.prefix}")`,
  ]
  if (spec.spackSpec) {
    const hashTag = spec.spackHash ? ` /${spec.spackHash}` : ''
    lines.push(`whatis("Spack Spec: ${spec.spackSpec}${hashTag}")`)
  }
  lines.push(`family("${spec.family}")`)
  for (const p of spec.prependPath ?? []) lines.push(`prepend_path("PATH", "${p}")`)
  for (const p of spec.prependLdLibraryPath ?? []) lines.push(`prepend_path("LD_LIBRARY_PATH", "${p}")`)
  lines.push(`prepend_path("CMAKE_PREFIX_PATH", "${spec.prefix}")`)
  for (const [k, v] of Object.entries(spec.setenv ?? {})) lines.push(`setenv("${k}", "${v}")`)
  return `${lines.join('\n')}\n`
}

export async function seedModuleFilesystem(fs: InMemoryFs, profile: ClusterProfile): Promise<void> {
  await fs.mkdir('/etc/profile.d', { recursive: true })
  await fs.writeFile('/etc/profile.d/lmod.sh', LMOD_PROFILE_SCRIPT)

  for (const mod of profile.modules) {
    const luaPath = `/etc/modulefiles/${mod.id}.lua`
    const lastSlash = luaPath.lastIndexOf('/')
    await fs.mkdir(luaPath.slice(0, lastSlash), { recursive: true })
    await fs.writeFile(luaPath, renderLuaModulefile(mod))

    await fs.mkdir(`${mod.prefix}/bin`, { recursive: true })
    for (const exe of mod.executables ?? []) {
      const exePath = `${mod.prefix}/bin/${exe.name}`
      await fs.writeFile(exePath, exe.script)
      await fs.chmod(exePath, 0o755)
    }
  }
}

export function resolveModuleSpec(profile: ClusterProfile, query: string): ModuleSpec | undefined {
  const exact = profile.modules.find(m => m.id === query)
  if (exact) return exact
  const matchingPrefix = profile.modules.filter(m => m.id.split('/')[0] === query || m.family === query)
  if (!matchingPrefix.length) return undefined
  return matchingPrefix.find(m => m.default) ?? matchingPrefix.at(-1)
}

function applyLoadQuery(
  profile: ClusterProfile,
  next: string[],
  notices: string[],
  query: string,
): { ok: true } | { ok: false; stderr: string } {
  const spec = resolveModuleSpec(profile, query)
  if (!spec) {
    return {
      ok: false,
      stderr: `Lmod has detected the following error: The following module(s) are unknown: "${query}"\nTry "module avail" to view available modules.\n`,
    }
  }
  // Auto-replace conflicting module in the same family (authentic Lmod behavior)
  const conflictIdx = next.findIndex(existingId => {
    const existingSpec = profile.modules.find(m => m.id === existingId)
    return existingSpec && existingSpec.family === spec.family && existingSpec.id !== spec.id
  })
  if (conflictIdx >= 0) {
    const replaced = next[conflictIdx]
    next[conflictIdx] = spec.id
    notices.push(`Lmod is automatically replacing "${replaced}" with "${spec.id}".`)
  } else if (!next.includes(spec.id)) {
    next.push(spec.id)
  }
  return { ok: true }
}

export function computeEnvironmentTransition(
  profile: ClusterProfile,
  currentEnv: ReadonlyMap<string, string>,
  nextModuleIds: readonly string[],
): string {
  const prevModuleIds = parseLoadedModules(currentEnv)
  const prevSpecs = prevModuleIds
    .map(id => profile.modules.find(m => m.id === id))
    .filter((m): m is ModuleSpec => Boolean(m))
  const nextSpecs = nextModuleIds
    .map(id => profile.modules.find(m => m.id === id))
    .filter((m): m is ModuleSpec => Boolean(m))

  // Strip PATH & LD_LIBRARY_PATH entries managed by previously loaded modules, keeping user custom entries
  const managedPaths = new Set(profile.modules.flatMap(m => m.prependPath ?? []))
  const managedLdPaths = new Set(profile.modules.flatMap(m => m.prependLdLibraryPath ?? []))

  const existingPathParts = (currentEnv.get('PATH') || BASE_SYSTEM_PATH)
    .split(':')
    .filter(p => p && !managedPaths.has(p))
  // Later-loaded modules prepend in front of earlier-loaded modules (authentic Lmod behavior)
  const nextPrependedPaths = [...nextSpecs].reverse().flatMap(m => m.prependPath ?? [])
  const finalPath = [...nextPrependedPaths, ...existingPathParts].join(':') || BASE_SYSTEM_PATH

  const existingLdParts = (currentEnv.get('LD_LIBRARY_PATH') || '')
    .split(':')
    .filter(p => p && !managedLdPaths.has(p))
  const nextPrependedLd = [...nextSpecs].reverse().flatMap(m => m.prependLdLibraryPath ?? [])
  const finalLd = [...nextPrependedLd, ...existingLdParts].filter(Boolean).join(':')

  const statements: string[] = [
    `export PATH=${shellQuote(finalPath)}`,
  ]

  if (finalLd) statements.push(`export LD_LIBRARY_PATH=${shellQuote(finalLd)}`)
  else statements.push('unset LD_LIBRARY_PATH')

  const prevPrefixSet = new Set(prevSpecs.map(s => s.prefix))
  const existingCmakeParts = (currentEnv.get('CMAKE_PREFIX_PATH') || '')
    .split(':')
    .filter(p => p && !prevPrefixSet.has(p))
  const nextPrependedCmake = [...nextSpecs].reverse().map(s => s.prefix)
  const finalCmake = [...new Set([...nextPrependedCmake, ...existingCmakeParts])].filter(Boolean).join(':')
  if (finalCmake) statements.push(`export CMAKE_PREFIX_PATH=${shellQuote(finalCmake)}`)
  else statements.push('unset CMAKE_PREFIX_PATH')

  // Unset setenv keys from unloaded modules first, then apply active modules in order
  const keysToClear = new Set<string>()
  for (const spec of prevSpecs) {
    for (const k of Object.keys(spec.setenv ?? {})) keysToClear.add(k)
  }
  const activeVars = new Map<string, string>()
  for (const spec of nextSpecs) {
    for (const [k, v] of Object.entries(spec.setenv ?? {})) {
      keysToClear.delete(k)
      activeVars.set(k, v)
    }
  }

  for (const k of keysToClear) statements.push(`unset ${k}`)
  for (const [k, v] of activeVars) statements.push(`export ${k}=${shellQuote(v)}`)

  if (nextSpecs.length) {
    statements.push(`export LOADEDMODULES=${shellQuote(nextSpecs.map(s => s.id).join(':'))}`)
    statements.push(`export _LMFILES_=${shellQuote(nextSpecs.map(s => `/etc/modulefiles/${s.id}.lua`).join(':'))}`)
  } else {
    statements.push('unset LOADEDMODULES')
    statements.push('unset _LMFILES_')
  }

  return `${statements.join('\n')}\n`
}

export function createLmodCommand(
  profile: ClusterProfile,
  onInspect?: (subcommand: string) => void,
): Command {
  return defineCommand('__lmod_eval', async (args, ctx) => {
    const sub = args[0] ?? 'avail'
    const rest = args.slice(1)
    const loaded = parseLoadedModules(ctx.env)

    if (sub === '--help' || sub === '-h' || sub === 'help') {
      onInspect?.('help')
      return {
        stdout: [
          'Modules based on Lua: Lmod (HPC4 Sandbox)',
          'Usage:',
          '  module avail [pattern]       List available software modules',
          '  module list                  List currently loaded modules',
          '  module load <name> [...]     Activate module(s) in current shell',
          '  module unload <name> [...]   Remove module(s) from current shell',
          '  module swap <old> <new>      Replace one module version with another',
          '  module purge                 Unload all modules',
          '  module show <name>           Display environment changes for a module',
          '  module spider [pattern]      Search module descriptions',
          '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    if (sub === 'avail' || sub === 'av') {
      onInspect?.('avail')
      const filter = rest[0]?.toLowerCase()
      const matches = profile.modules.filter(m =>
        !filter || m.id.toLowerCase().includes(filter) || m.summary.toLowerCase().includes(filter),
      )
      if (!matches.length) {
        return {
          stdout: '',
          stderr: `No modules matching "${rest[0]}" found in /etc/modulefiles.\n`,
          exitCode: 1,
        }
      }
      const lines = [
        '------------------------- /etc/modulefiles -------------------------',
        ...matches.map(m => {
          const flags = [
            m.default ? 'D' : '',
            loaded.includes(m.id) ? 'L' : '',
          ].filter(Boolean).join(',')
          const tag = flags ? ` (${flags})` : ''
          return `   ${(m.id + tag).padEnd(22)} ${m.summary}`
        }),
        '',
        '  Where: D = Default module, L = Currently loaded',
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'spider') {
      onInspect?.('spider')
      const filter = rest[0]?.toLowerCase()
      const matches = profile.modules.filter(m =>
        !filter || m.id.toLowerCase().includes(filter) || m.summary.toLowerCase().includes(filter),
      )
      const lines = [
        '----------------------------------------------------------------------------',
        '  Spack / Lmod Software Stack:',
        '----------------------------------------------------------------------------',
        ...matches.map(m => `  ${m.id.padEnd(16)} : ${m.summary} (${m.prefix})`),
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'list') {
      onInspect?.('list')
      if (!loaded.length) {
        return { stdout: 'No modules loaded\n', stderr: '', exitCode: 0 }
      }
      const lines = [
        'Currently Loaded Modules:',
        ...loaded.map((id, i) => `  ${i + 1}) ${id}`),
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'show' || sub === 'display') {
      onInspect?.('show')
      const query = rest[0]
      if (!query) {
        return { stdout: '', stderr: 'Lmod error: module show requires a module name.\n', exitCode: 1 }
      }
      const spec = resolveModuleSpec(profile, query)
      if (!spec) {
        return {
          stdout: '',
          stderr: `Lmod has detected the following error: Unable to find module "${query}".\n`,
          exitCode: 1,
        }
      }
      return {
        stdout: [
          '-------------------------------------------------------------------',
          `   /etc/modulefiles/${spec.id}.lua:`,
          '-------------------------------------------------------------------',
          renderLuaModulefile(spec).trimEnd(),
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    if (sub === 'purge' || sub === 'reset') {
      return {
        stdout: computeEnvironmentTransition(profile, ctx.env, []),
        stderr: '',
        exitCode: 0,
      }
    }

    if (sub === 'unload' || sub === 'rm' || sub === 'del') {
      if (!rest.length) {
        return { stdout: '', stderr: 'Lmod error: specify at least one module to unload.\n', exitCode: 1 }
      }
      const next = loaded.filter(id => !rest.some(q => id === q || id.startsWith(`${q}/`)))
      return {
        stdout: computeEnvironmentTransition(profile, ctx.env, next),
        stderr: '',
        exitCode: 0,
      }
    }

    if (sub === 'swap' || sub === 'switch') {
      if (rest.length < 2) {
        return { stdout: '', stderr: 'Usage: module swap <old-module> <new-module>\n', exitCode: 1 }
      }
      const [oldQuery, newQuery] = rest
      const matchesOld = (id: string) => {
        if (id === oldQuery || id.startsWith(`${oldQuery}/`)) return true
        const loadedSpec = profile.modules.find(m => m.id === id)
        return Boolean(loadedSpec && loadedSpec.family === oldQuery)
      }
      if (!loaded.some(matchesOld)) {
        return {
          stdout: '',
          stderr: `Lmod has detected the following error: Unable to swap "${oldQuery}": module is not currently loaded.\n`,
          exitCode: 1,
        }
      }
      const next = loaded.filter(id => !matchesOld(id))
      const notices: string[] = []
      const res = applyLoadQuery(profile, next, notices, newQuery!)
      if (!res.ok) {
        return { stdout: '', stderr: res.stderr, exitCode: 1 }
      }
      return {
        stdout: computeEnvironmentTransition(profile, ctx.env, next),
        stderr: notices.length ? `${notices.join('\n')}\n` : '',
        exitCode: 0,
      }
    }

    if (sub === 'load' || sub === 'add') {
      if (!rest.length) {
        return { stdout: '', stderr: 'Lmod error: module load requires at least one module name.\n', exitCode: 1 }
      }
      const next = [...loaded]
      const notices: string[] = []

      for (const query of rest) {
        const res = applyLoadQuery(profile, next, notices, query)
        if (!res.ok) {
          return { stdout: '', stderr: res.stderr, exitCode: 1 }
        }
      }

      return {
        stdout: computeEnvironmentTransition(profile, ctx.env, next),
        stderr: notices.length ? `${notices.join('\n')}\n` : '',
        exitCode: 0,
      }
    }

    if (sub === 'ml') {
      let next = [...loaded]
      const notices: string[] = []

      for (const token of rest) {
        if (token === '-' || token.startsWith('--')) {
          return {
            stdout: '',
            stderr: `Lmod error: unknown option "${token}". Try "ml --help".\n`,
            exitCode: 1,
          }
        }
        if (token.startsWith('-')) {
          const unloadQuery = token.slice(1)
          next = next.filter(id => id !== unloadQuery && !id.startsWith(`${unloadQuery}/`))
          continue
        }
        const res = applyLoadQuery(profile, next, notices, token)
        if (!res.ok) {
          return { stdout: '', stderr: res.stderr, exitCode: 1 }
        }
      }

      return {
        stdout: computeEnvironmentTransition(profile, ctx.env, next),
        stderr: notices.length ? `${notices.join('\n')}\n` : '',
        exitCode: 0,
      }
    }

    return {
      stdout: '',
      stderr: `Lmod error: unknown subcommand "${sub}". Try "module --help".\n`,
      exitCode: 1,
    }
  })
}
