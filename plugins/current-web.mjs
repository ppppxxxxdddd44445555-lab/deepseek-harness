/** Install the recorded OLDA plugins through dsh and launch their repository-local profile. */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { delimiter, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'

const repository = fileURLToPath(new URL('../', import.meta.url))
const snapshot = JSON.parse(await readFile(new URL('./development/current-web/profile.json', import.meta.url), 'utf8'))

/** Validate recorded archives before any installation writes.
 * @returns Current plugin sources anchored to this checkout.
 */
export async function currentPluginSources() {
  return Promise.all(snapshot.packages.map(async source => {
    const path = resolve(repository, source.path)
    if (source.kind === 'archive') {
      const digest = createHash('sha256').update(await readFile(path)).digest('hex')
      if (digest !== source.sha256) throw new Error(`Plugin archive checksum mismatch: ${source.name}`)
    } else {
      const manifest = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'))
      if (manifest.name !== source.name) throw new Error(`Plugin directory name mismatch: ${source.name}`)
      if (!existsSync(join(path, 'client.js'))) throw new Error(`Build the platform plugin first: node plugins/platform-workbench/build.mjs`)
    }
    return { ...source, path }
  }))
}

/** Identify plugin code or bundle selections absent from a profile.
 * @param home DSH home to inspect without modifying it.
 * @returns Missing plugin names.
 */
export async function missingCurrentPlugins(home) {
  const directory = join(home, 'profiles/web')
  const manifestPath = join(directory, 'package.json')
  if (!existsSync(manifestPath)) return snapshot.packages.map(source => source.name)
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  return snapshot.packages.filter(source =>
    !manifest.dsh?.profile?.bundles?.includes(source.name)
    || !existsSync(join(directory, 'node_modules', source.name, 'package.json')),
  ).map(source => source.name)
}

async function main() {
  const [command, ...arguments_] = process.argv.slice(2)
  if (command !== 'install' && command !== 'start') throw new Error('Usage: node plugins/current-web.mjs <install|start> [--home <directory>] [web arguments]')
  const homeIndex = arguments_.indexOf('--home')
  let home = join(repository, '.dsh-local')
  if (homeIndex !== -1) {
    const supplied = arguments_[homeIndex + 1]
    if (!supplied || supplied.startsWith('--')) throw new Error('--home requires a directory')
    home = resolve(supplied)
    arguments_.splice(homeIndex, 2)
  }
  const environment = {
    ...process.env, DSH_HOME: home, OLDAAI_DATA_DIR: join(home, 'oldaai-data'),
    PATH: join(repository, 'node_modules/.bin') + delimiter + process.env.PATH,
  }
  async function dsh(args) {
    await new Promise((accept, reject) => {
      const child = spawn(process.execPath, ['--import', 'tsx/esm', 'apps/cli/src/bin.ts', ...args], {
        cwd: repository, env: environment, stdio: 'inherit', windowsHide: true,
      })
      child.once('error', reject)
      child.once('exit', (code, signal) => code === 0 ? accept() : reject(new Error(`dsh failed (${signal ?? code}); see diagnostics above`)))
    })
  }
  const fresh = !existsSync(join(home, 'profiles/web/package.json'))
  if (command === 'install' || fresh) {
    const sources = await currentPluginSources()
    await mkdir(home, { recursive: true })
    if (!existsSync(join(home, '.gitignore'))) await writeFile(join(home, '.gitignore'), '*\n')
    console.log(`Installing ${sources.length} OLDA plugins into ${home}`)
    await dsh(['plugin', '--profile', 'web', 'add', ...sources.map(source => source.kind === 'directory' ? `link:${source.path}` : source.path)])
    const manifest = JSON.parse(await readFile(join(home, 'profiles/web/package.json'), 'utf8'))
    const bundles = [...new Set([...snapshot.bundles, ...manifest.dsh.profile.bundles])]
    await dsh(['plugin', '--profile', 'web', 'pkg', 'set', `dsh.profile.bundles=${JSON.stringify(bundles)}`, '--json'])
  }
  const missing = await missingCurrentPlugins(home)
  if (missing.length) throw new Error(`Plugins missing or disabled: ${missing.join(', ')}. Run pnpm run setup:olda --home "${home}" to restore them.`)
  console.log(`OLDA profile ready: ${home} (18 plugins)`)
  if (command === 'start') await dsh(['web', ...arguments_])
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
