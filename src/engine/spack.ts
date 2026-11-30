import type { Command } from 'just-bash/browser'
import { defineLocalCommand as defineCommand } from './define-cmd.ts'
import { parseLoadedModules } from './env-utils.ts'
import { computeEnvironmentTransition } from './lmod.ts'
import type { ClusterProfile, ModuleSpec } from './types.ts'

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

function spackPkgName(mod: ModuleSpec): string {
  return mod.id.split('/')[0] ?? mod.family
}

function spackHashFor(mod: ModuleSpec): string {
  return mod.spackHash ?? mod.id.replace(/[^a-z0-9]/gi, '').slice(0, 7).padEnd(7, '0')
}

function spackFullSpecFor(mod: ModuleSpec): string {
  return mod.spackSpec ?? `${spackPkgName(mod)}@${mod.version}%gcc@13.2.0 arch=linux-rocky9-x86_64_v4`
}

export function matchSpackModules(
  modules: readonly ModuleSpec[],
  rawQuery?: string,
): ModuleSpec[] {
  if (!rawQuery || !rawQuery.trim()) return [...modules]
  const q = rawQuery.trim().toLowerCase()
  if (q.startsWith('/')) {
    const hashPrefix = q.slice(1)
    return modules.filter(m => spackHashFor(m).toLowerCase().startsWith(hashPrefix))
  }

  // Normalize cuda@12.8, cuda/12.8, cuda@12.8.61%gcc, etc.
  const withoutCompiler = q.split('%')[0]!.split('+')[0]!.split('~')[0]!.trim()
  let namePart = withoutCompiler
  let verPart: string | undefined
  if (withoutCompiler.includes('@')) {
    const idx = withoutCompiler.indexOf('@')
    namePart = withoutCompiler.slice(0, idx)
    verPart = withoutCompiler.slice(idx + 1)
  } else if (withoutCompiler.includes('/')) {
    const idx = withoutCompiler.indexOf('/')
    namePart = withoutCompiler.slice(0, idx)
    verPart = withoutCompiler.slice(idx + 1)
  }

  return modules.filter(m => {
    const pkg = spackPkgName(m).toLowerCase()
    const fam = m.family.toLowerCase()
    const depHit =
      !verPart &&
      (m.spackDeps ?? []).some(dep => dep.toLowerCase().split('@')[0] === namePart)
    const nameMatches = !namePart || pkg === namePart || fam === namePart || pkg.includes(namePart) || depHit
    if (!nameMatches) return false
    if (!verPart) return true
    const modShortVer = m.id.split('/')[1]?.toLowerCase() ?? ''
    return (
      m.version.toLowerCase().startsWith(verPart) ||
      modShortVer === verPart ||
      modShortVer.startsWith(verPart)
    )
  })
}

function resolvePreferredSpackModule(
  modules: readonly ModuleSpec[],
  rawQuery: string,
): { spec?: ModuleSpec; ambiguousNote?: string } {
  const matches = matchSpackModules(modules, rawQuery)
  if (matches.length === 0) return {}
  if (matches.length === 1) return { spec: matches[0] }
  const preferred = matches.find(m => m.default) ?? matches.at(-1)!
  const others = matches.filter(m => m.id !== preferred.id).map(m => `${spackPkgName(m)}@${m.version}`)
  return {
    spec: preferred,
    ambiguousNote: `Multiple versions matched "${rawQuery}" (${others.join(', ')}); selected default ${spackPkgName(preferred)}@${preferred.version}.`,
  }
}

export function createSpackCommand(
  profile: ClusterProfile,
  onInspect?: (subcommand: string) => void,
): Command {
  return defineCommand('__spack_eval', async (args, ctx) => {
    const sub = args[0] ?? 'help'
    const rest = args.slice(1)
    const loaded = parseLoadedModules(ctx.env)

    if (sub === 'help' || sub === '--help' || sub === '-h') {
      onInspect?.('help')
      return {
        stdout: [
          'spack — HPC4 read-only package & binary-cache inspector (/opt/spack)',
          'Usage:',
          '  spack find [-p] [-l] [-v] [-d] [spec]   List installed Spack packages (-p shows /opt/spack prefixes)',
          '  spack info <package>                    Inspect versions, variants, dependencies, and Lmod module',
          '  spack spec [-I] <spec>                  Display concretized dependency DAG in /opt/spack',
          '  spack load [--sh] <spec>                Activate package in current shell (prefer "module load" in sbatch!)',
          '  spack unload [--all | <spec>]           Remove package from current shell',
          '',
          'Note: /opt/spack is an admin-curated read-only upstream cache. Inspect builds with',
          '"spack find -p" / "module show <mod>" and activate them reproducibly via "module load <mod>".',
          '',
        ].join('\n'),
        stderr: '',
        exitCode: 0,
      }
    }

    if (sub === '--version' || sub === '-V') {
      return { stdout: '0.23.1 (hpc4-readonly-upstream)\n', stderr: '', exitCode: 0 }
    }

    if (
      sub === 'install' ||
      sub === 'uninstall' ||
      sub === 'gc' ||
      sub === 'reindex' ||
      sub === 'concretize' ||
      sub === 'env'
    ) {
      return {
        stdout: '',
        stderr: [
          `==> Error: Permission denied: /opt/spack is mounted read-only on ${ctx.env.get('HOSTNAME') || profile.loginHost}.`,
          'HPC4 pre-builds validated toolchains in the shared /opt/spack binary cache.',
          'Inspect installed trees with "spack find -p" or "spack info <pkg>", then activate',
          'them in your shell or #SBATCH script with "module load <name>".',
          '',
        ].join('\n'),
        exitCode: 1,
      }
    }

    if (sub === 'find') {
      onInspect?.('find')
      if (rest.includes('-h') || rest.includes('--help')) {
        return {
          stdout: [
            'Usage: spack find [-p|--paths] [-l|--long] [-v|--variants] [-d|--deps] [--loaded] [spec]',
            '  -p, --paths      Show installation prefix under /opt/spack for each package',
            '  -l, --long       Include 7-character Spack DAG hash prefix',
            '  -v, --variants   Show build variants (+cuda, cuda_arch, schedulers)',
            '  -d, --deps       Show concretized dependency tree',
            '  --loaded         Filter to packages active in current shell',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }

      let showPaths = false
      let showHashes = false
      let showVariants = false
      let showDeps = false
      let onlyLoaded = false
      const queries: string[] = []

      for (const tok of rest) {
        if (tok === '--paths') showPaths = true
        else if (tok === '--long') showHashes = true
        else if (tok === '--variants') showVariants = true
        else if (tok === '--deps') showDeps = true
        else if (tok === '--loaded') onlyLoaded = true
        else if (/^-[plvdL]+$/.test(tok)) {
          if (tok.includes('p')) showPaths = true
          if (tok.includes('l') || tok.includes('L')) showHashes = true
          if (tok.includes('v')) showVariants = true
          if (tok.includes('d')) showDeps = true
        } else if (tok.startsWith('-')) {
          return { stdout: '', stderr: `spack find: unrecognized option "${tok}"\n`, exitCode: 1 }
        } else {
          queries.push(tok)
        }
      }

      let pool = [...profile.modules]
      if (onlyLoaded) {
        pool = pool.filter(m => loaded.includes(m.id))
      }
      const matched =
        queries.length === 0
          ? pool
          : pool.filter(m => queries.some(q => matchSpackModules([m], q).length > 0))

      if (matched.length === 0) {
        const label = onlyLoaded ? 'loaded packages' : `installed packages matching "${queries.join(' ')}"`
        return {
          stdout: `==> No ${label} found in /opt/spack.\n`,
          stderr: '',
          exitCode: 0,
        }
      }

      const lines: string[] = [
        '-- linux-rocky9-x86_64_v4 / gcc@13.2.0 --------------------------',
      ]

      if (!showPaths && !showHashes && !showVariants && !showDeps) {
        lines.push(matched.map(m => `${spackPkgName(m)}@${m.version}`).join('  '))
      } else {
        for (const m of matched) {
          const hashCol = showHashes ? `${spackHashFor(m)} ` : ''
          const variantCol = showVariants && m.spackVariants ? ` ${m.spackVariants}` : ''
          const label = `${hashCol}${spackPkgName(m)}@${m.version}${variantCol}`
          const pathCol = showPaths ? `  ${m.prefix}` : ''
          lines.push(showPaths ? `${label.padEnd(showVariants ? 56 : 26)}${pathCol}` : label)
          if (showDeps) {
            for (const dep of m.spackDeps ?? []) {
              const [depSpec, depHash] = dep.split('/')
              const depHashPrefix = showHashes && depHash ? `${depHash} ` : ''
              lines.push(`    ${depHashPrefix}^${depSpec}`)
            }
          }
        }
      }

      lines.push(`==> ${matched.length} installed package${matched.length === 1 ? '' : 's'}`)
      lines.push('')
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'info') {
      onInspect?.('info')
      const query = rest.find(a => !a.startsWith('-'))
      if (!query || rest.includes('-h') || rest.includes('--help')) {
        return {
          stdout: 'Usage: spack info <package>\nExample: spack info cuda\n',
          stderr: query ? '' : 'spack info: error: package name required\n',
          exitCode: query ? 0 : 1,
        }
      }
      const matches = matchSpackModules(profile.modules, query)
      if (!matches.length) {
        return {
          stdout: '',
          stderr: `==> Error: Package "${query}" not found in /opt/spack.\nTry "spack find" to list installed packages.\n`,
          exitCode: 1,
        }
      }
      const preferred = matches.find(m => m.default) ?? matches[0]!
      const pkg = spackPkgName(preferred)
      const lines = [
        `Package:    ${pkg}`,
        `Summary:    ${preferred.summary}`,
        `Upstream:   /opt/spack (read-only binary cache)`,
        '',
        'Installed Builds & Lmod Mappings:',
        ...matches.map(
          m =>
            `  ${(spackPkgName(m) + '@' + m.version).padEnd(16)} /${spackHashFor(m)}  prefix=${m.prefix}  ->  module load ${m.id}${m.default ? ' (default)' : ''}`,
        ),
        '',
        `Variants:   ${preferred.spackVariants ?? '(standard)'}`,
        `Depends on: ${(preferred.spackDeps ?? []).map(d => d.split('/')[0]).join(', ') || '(none)'}`,
        `Executables:${(preferred.executables ?? []).map(e => ` ${e.name}`).join(',') || ' (libraries only)'}`,
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'spec') {
      onInspect?.('spec')
      const query = rest.find(a => !a.startsWith('-'))
      if (!query || rest.includes('-h') || rest.includes('--help')) {
        return {
          stdout: 'Usage: spack spec [-I] <spec>\nExample: spack spec -I cuda@12.8\n',
          stderr: query ? '' : 'spack spec: error: spec required\n',
          exitCode: query ? 0 : 1,
        }
      }
      const { spec } = resolvePreferredSpackModule(profile.modules, query)
      if (!spec) {
        return {
          stdout: '',
          stderr: `==> Error: No binary-cache spec matching "${query}" in /opt/spack.\n`,
          exitCode: 1,
        }
      }
      const fullSpec = spackFullSpecFor(spec)
      const variants = spec.spackVariants ? ` ${spec.spackVariants}` : ''
      const lines = [
        'Input spec',
        '--------------------------------',
        ` -   ${query}`,
        '',
        'Concretized (/opt/spack binary cache)',
        '--------------------------------',
        `[+]  ${fullSpec}${variants} /${spackHashFor(spec)}`,
        `         prefix: ${spec.prefix}  (Lmod: module load ${spec.id})`,
        ...(spec.spackDeps ?? []).map(dep => {
          const [depSpec, depHash] = dep.split('/')
          return `[+]      ^${depSpec}%gcc@13.2.0 arch=linux-rocky9-x86_64_v4${depHash ? ` /${depHash}` : ''}`
        }),
        '',
      ]
      return { stdout: lines.join('\n'), stderr: '', exitCode: 0 }
    }

    if (sub === 'load') {
      onInspect?.('load')
      if (rest.includes('-h') || rest.includes('--help')) {
        return {
          stdout: [
            'Usage: spack load [--sh] <spec>',
            'Activates an installed /opt/spack prefix in the current shell.',
            'Note: In #SBATCH batch scripts, prefer "module load <mod>" for fast, pinned Lmod activation.',
            '',
          ].join('\n'),
          stderr: '',
          exitCode: 0,
        }
      }
      const printSh = rest.includes('--sh')
      const specs = rest.filter(a => !a.startsWith('-'))
      if (!specs.length) {
        return {
          stdout: '',
          stderr: 'spack load: error: specify at least one package spec (e.g. spack load cuda@12.8)\n',
          exitCode: 1,
        }
      }

      const next = [...loaded]
      const notes: string[] = []
      const loadedHashes = new Set(
        (ctx.env.get('SPACK_LOADED_HASHES') ?? '').split(':').filter(Boolean),
      )

      for (const q of specs) {
        const resolved = resolvePreferredSpackModule(profile.modules, q)
        if (!resolved.spec) {
          return {
            stdout: '',
            stderr: `==> Error: "${q}" does not match any installed package in /opt/spack. Try "spack find -p".\n`,
            exitCode: 1,
          }
        }
        const mod = resolved.spec
        if (resolved.ambiguousNote) notes.push(`==> Note: ${resolved.ambiguousNote}`)
        const conflictIdx = next.findIndex(existingId => {
          const existingSpec = profile.modules.find(m => m.id === existingId)
          return existingSpec && existingSpec.family === mod.family && existingSpec.id !== mod.id
        })
        if (conflictIdx >= 0) {
          const prevMod = profile.modules.find(m => m.id === next[conflictIdx])
          if (prevMod) loadedHashes.delete(spackHashFor(prevMod))
          next[conflictIdx] = mod.id
        } else if (!next.includes(mod.id)) {
          next.push(mod.id)
        }
        loadedHashes.add(spackHashFor(mod))
        notes.push(
          `==> Warning: "spack load ${spackPkgName(mod)}@${mod.version}" activated ${mod.prefix} dynamically.`,
          `    For reproducible batch jobs (#SBATCH), prefer "module load ${mod.id}" instead of "spack load".`,
        )
      }

      const envScript =
        computeEnvironmentTransition(profile, ctx.env, next) +
        (loadedHashes.size
          ? `export SPACK_LOADED_HASHES=${shellQuote([...loadedHashes].join(':'))}\n`
          : 'unset SPACK_LOADED_HASHES\n')

      if (printSh) {
        const shComments = notes.map(n => `# ${n}`).join('\n')
        return {
          stdout: `${shComments}\n${envScript}`,
          stderr: '',
          exitCode: 0,
        }
      }

      return {
        stdout: envScript,
        stderr: `${notes.join('\n')}\n`,
        exitCode: 0,
      }
    }

    if (sub === 'unload') {
      onInspect?.('unload')
      const unloadAll = rest.includes('--all') || rest.includes('-a')
      const queries = rest.filter(a => !a.startsWith('-'))
      if (!unloadAll && !queries.length) {
        return {
          stdout: '',
          stderr: 'spack unload: error: specify a package spec or --all\n',
          exitCode: 1,
        }
      }
      const next = unloadAll
        ? []
        : loaded.filter(id => {
            const mod = profile.modules.find(m => m.id === id)
            if (!mod) return true
            return !queries.some(q => matchSpackModules([mod], q).length > 0)
          })
      const remainingHashes = next
        .map(id => profile.modules.find(m => m.id === id))
        .filter((m): m is ModuleSpec => Boolean(m))
        .map(spackHashFor)
      const envScript =
        computeEnvironmentTransition(profile, ctx.env, next) +
        (remainingHashes.length
          ? `export SPACK_LOADED_HASHES=${shellQuote(remainingHashes.join(':'))}\n`
          : 'unset SPACK_LOADED_HASHES\n')
      return { stdout: envScript, stderr: '', exitCode: 0 }
    }

    return {
      stdout: '',
      stderr: `spack: unknown subcommand "${sub}". Try "spack --help".\n`,
      exitCode: 1,
    }
  })
}
