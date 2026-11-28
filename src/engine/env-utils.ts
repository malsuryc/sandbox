export const BASE_SYSTEM_PATH = '/usr/local/bin:/usr/bin:/bin'

function isStringMap(
  env: ReadonlyMap<string, string> | Readonly<Record<string, string>>,
): env is ReadonlyMap<string, string> {
  return typeof (env as ReadonlyMap<string, string>).get === 'function'
}

export function parseLoadedModules(env: ReadonlyMap<string, string> | Readonly<Record<string, string>>): string[] {
  const raw = isStringMap(env) ? env.get('LOADEDMODULES') : env.LOADEDMODULES
  if (!raw) return []
  return raw.split(':').map((s: string) => s.trim()).filter(Boolean)
}
