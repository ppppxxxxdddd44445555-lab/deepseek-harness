/** Review and explicitly remove verified profile duplicates through the native DSH CLI. */
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFile, realpath } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readBuiltinCatalog, sourcePath } from './builtin-web.mjs'
import { readMetadataArchive } from './scripts/repack-product-metadata.mjs'

const repository = fileURLToPath(new URL('../', import.meta.url))
const execute = promisify(execFile)

/** Inspect duplicate packages; only verified code can be removed automatically.
 * @param {string} home Harness home to inspect.
 * @returns {Promise<object>} Original bundle selection and per-package verification results.
 */
export async function inspectBuiltinDuplicates(home) {
  const catalog = await readBuiltinCatalog()
  const directory = join(home, 'profiles/web')
  const manifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'))
  const rows = []
  for (const row of catalog.packages) {
    if (!Object.hasOwn(manifest.dependencies ?? {}, row.name)) continue
    const installed = join(directory, 'node_modules', row.name)
    let reason
    try {
      const existing = JSON.parse(await readFile(join(installed, 'package.json'), 'utf8'))
      if (existing.version !== row.version) throw new Error(`version ${existing.version} differs from ${row.version}`)
      const linked = row.kind === 'workspace' && await realpath(installed) === await realpath(sourcePath(repository, row.path))
      if (!linked) {
        const source = row.kind === 'archive' ? row : row.legacyArchive
        if (!source) throw new Error('no verified archive for this workspace copy')
        const archive = sourcePath(repository, source.path)
        if (createHash('sha256').update(await readFile(archive)).digest('hex') !== source.sha256) throw new Error('legacy archive checksum differs')
        const files = await readMetadataArchive(archive)
        for (const [path, bytes] of files) {
          if (!(await readFile(join(installed, path.slice('package/'.length)))).equals(bytes)) throw new Error(`locally changed file: ${path}`)
        }
      }
    } catch (error) { reason = error.message }
    rows.push({ name: row.name, verified: reason === undefined, ...reason ? { reason } : {} })
  }
  return { directory, bundles: manifest.dsh?.profile?.bundles ?? [], rows }
}

/** Apply an explicitly requested migration through native package operations.
 * @param {string} home Harness home; stop its Web instance first.
 * @returns {Promise<object[]>} Removed duplicate package records.
 */
export async function migrateBuiltinDuplicates(home) {
  const inspection = await inspectBuiltinDuplicates(home)
  const unsafe = inspection.rows.filter(row => !row.verified)
  if (unsafe.length) throw new Error(`Review different or modified copies before migration: ${unsafe.map(row => `${row.name}: ${row.reason}`).join('; ')}`)
  if (!inspection.rows.length) return []
  const patch = await readFile(join(inspection.directory, 'cordis.patch.yml'))
  const dsh = args => execute(process.execPath, [join(repository, 'apps/cli/lib/bin.js'), 'plugin', '--profile', 'web', ...args], {
    cwd: repository, env: { ...process.env, DSH_HOME: home }, windowsHide: true, maxBuffer: 4 * 1024 * 1024,
  })
  try {
    await dsh(['remove', ...inspection.rows.map(row => row.name)])
  } finally {
    // Package reconciliation removes dependency-owned selections; restore the user's exact order and disabled choices.
    await dsh(['pkg', 'set', `dsh.profile.bundles=${JSON.stringify(inspection.bundles)}`, '--json'])
  }
  if (!(await readFile(join(inspection.directory, 'cordis.patch.yml'))).equals(patch)) throw new Error('User patch changed during migration; inspect the native operation logs')
  return inspection.rows
}

async function main() {
  const args = process.argv.slice(2)
  const homeIndex = args.indexOf('--home')
  const home = args[homeIndex + 1]
  if (homeIndex < 0 || !home || home.startsWith('--')) throw new Error('Usage: pnpm run migrate:builtins --home <directory> [--apply]; stop that Web instance before --apply')
  const directory = resolve(home)
  const inspection = await inspectBuiltinDuplicates(directory)
  console.log(JSON.stringify(inspection.rows, null, 2))
  if (args.includes('--apply')) console.log(`Removed ${ (await migrateBuiltinDuplicates(directory)).length } verified profile duplicates; bundle selection and patches retained`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
