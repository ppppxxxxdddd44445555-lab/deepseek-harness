import { existsSync, readFileSync, realpathSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { prepareDevelopmentProject } from '../../../apps/desktop/scripts/development-project.ts'
import { DESKTOP_HOST_PROTOCOL_VERSION } from '../../../apps/desktop/src/host-protocol.ts'
import { preparePrimaryRuntime } from '../../../apps/desktop/scripts/prepare-primary-runtime.ts'
import { primaryRuntimePayloadDigest } from '../../../scripts/primary-runtime/prepare.ts'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const app = join(root, 'apps/desktop')
const require = createRequire(join(app, 'package.json'))
const version = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')).version
const pnpmVersion = JSON.parse(readFileSync(join(app, 'node_modules/pnpm/package.json'), 'utf8')).version
const runtime = join(app, '.desktop-build/targets/win-x64/runtime/primary-runtime')
const lock = JSON.parse(readFileSync(join(root, 'scripts/primary-runtime/lock.json'), 'utf8'))
const manifestPath = join(runtime, 'runtime.json')
if (!existsSync(manifestPath) || JSON.parse(readFileSync(manifestPath, 'utf8')).payloadDigest !== primaryRuntimePayloadDigest('win-x64', lock, pnpmVersion)) {
  await preparePrimaryRuntime()
}
const catalog = JSON.parse(readFileSync(join(root, 'plugins/builtin-web.json'), 'utf8'))
const cliRequire = createRequire(join(root, 'apps/cli/package.json'))
const sources = catalog.packages.filter(row => row.kind === 'workspace').map(row => {
  const directory = realpathSync(dirname(cliRequire.resolve(row.name + '/package.json')))
  if (directory !== realpathSync(join(root, row.path))) throw new Error(`Stale archive instead of source: ${row.name}`)
  return { name: row.name, path: row.path, resolved: directory }
})
for (const source of sources) await import(pathToFileURL(cliRequire.resolve(source.name)).href)
const data = join(root, '.artifacts/desktop-dev')
mkdirSync(data, { recursive: true })
const nodeVersion = execFileSync(require('electron'), ['-p', 'process.versions.node'], {
  encoding: 'utf8', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true,
}).trim()
prepareDevelopmentProject({
  projectDir: join(data, 'project'), cliDir: join(root, 'apps/cli'), hostDir: join(root, 'apps/desktop-host'),
  dependencyDir: join(root, 'node_modules/.pnpm/node_modules'),
  release: { schemaVersion: 1, version, nodeVersion, pnpmVersion, hostProtocolVersion: DESKTOP_HOST_PROTOCOL_VERSION },
  target: 'win-x64',
})
writeFileSync(join(data, 'sources.json'), JSON.stringify({ repository: root, version, sources }, null, 2) + '\n')
console.log(`Prepared isolated desktop development project with ${sources.length} source plugins.`)
