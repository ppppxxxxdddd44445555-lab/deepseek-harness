/** Check whether local dependency inputs can travel with this Git checkout. */
import { execFileSync } from 'node:child_process'
import { readFile, realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import yaml from 'js-yaml'

/**
 * Check lockfile importers, local dependencies and builtin archive/build inputs against Git inclusion.
 * This does not install, build, commit, or verify external services and user data.
 * @param {string} root Repository directory.
 * @param {{committed?: boolean}} options Require a clean checkout when committed is true.
 * @returns {Promise<{pending: number, inputs: string[]}>} Pending Git entries and checked input paths.
 */
export async function verifyCloneInputs(root, { committed = false } = {}) {
  root = await realpath(root)
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  const included = new Set(git(['ls-files', '--cached', '--others', '--exclude-standard', '-z']).split('\0'))
  const inputs = new Set()
  function localPath(owner, path) {
    if (isAbsolute(path) || /^[A-Za-z]:/.test(path) || path.startsWith('\\')) {
      throw new Error(`${owner}: input must be repository-relative: ${path}`)
    }
    const target = resolve(root, path)
    const suffix = relative(root, target)
    if (isAbsolute(suffix) || suffix.split(/[\\/]/).includes('..')) throw new Error(`${owner}: input escapes repository: ${path}`)
    return target
  }
  async function input(owner, path) {
    let target = localPath(owner, path)
    let info
    try { info = await stat(target) } catch (error) {
      throw new Error(`${owner}: missing input ${path}`, { cause: error })
    }
    if (info.isDirectory()) target = resolve(target, 'package.json')
    const name = relative(root, target).replaceAll('\\', '/')
    if (!included.has(name)) throw new Error(`${owner}: input not included by Git: ${name}`)
    const resolved = await realpath(target)
    const suffix = relative(root, resolved)
    if (isAbsolute(suffix) || suffix.split(/[\\/]/).includes('..')) throw new Error(`${owner}: input resolves outside repository: ${name}`)
    inputs.add(name)
    return target
  }
  const lockPath = await input('clone', 'pnpm-lock.yaml')
  const lock = yaml.load(await readFile(lockPath, 'utf8'))
  for (const importer of Object.keys(lock.importers)) {
    const manifestPath = await input('lockfile importer', `${importer}/package.json`)
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    for (const section of ['dependencies', 'devDependencies', 'optionalDependencies']) {
      for (const spec of Object.values(manifest[section] ?? {})) {
        if (!/^(?:file:|link:)/.test(spec)) continue
        const local = spec.replace(/^(?:file:|link:)/, '')
        if (isAbsolute(local) || /^[A-Za-z]:/.test(local) || local.startsWith('\\')) {
          throw new Error(`${relative(root, manifestPath)}: input must be repository-relative: ${local}`)
        }
        await input(relative(root, manifestPath), relative(root, resolve(dirname(manifestPath), local)))
      }
    }
  }
  const catalogPath = await input('clone', 'plugins/builtin-web.json')
  const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
  for (const row of catalog.packages) {
    await input('builtin catalog', row.path)
    if (row.kind === 'workspace') {
      localPath('builtin build', row.build)
      await input('builtin build', `${row.path}/${row.build}`)
    }
    if (row.legacyArchive) await input('builtin legacy archive', row.legacyArchive.path)
  }
  const pending = git(['status', '--porcelain=v1', '--untracked-files=all', '--no-renames', '-z']).split('\0').filter(Boolean).length
  if (committed && pending) throw new Error(`Clone inputs: ${pending} uncommitted Git entries; commit the reviewed changes before cloning elsewhere`)
  return { pending, inputs: [...inputs].sort() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = fileURLToPath(new URL('../../', import.meta.url))
  try {
    const result = await verifyCloneInputs(root, { committed: process.argv.includes('--committed') })
    console.log(`Clone inputs: ${result.inputs.length} files present and Git-includable; ${result.pending} uncommitted Git entries`)
    if (result.pending) console.log('Remote clones will not receive these changes until they are committed and pushed.')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
