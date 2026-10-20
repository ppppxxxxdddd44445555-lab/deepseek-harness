/** Validate, synchronize and build the application-owned Web plugin catalog. */
import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { isAbsolute, relative, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { readMetadataArchive } from './scripts/repack-product-metadata.mjs'
import ts from 'typescript'
import yaml from 'js-yaml'

const repository = fileURLToPath(new URL('../', import.meta.url))

/** Print catalog values as TypeScript literals with the repository's formatting. */
function typescriptLiteral(value) {
  const literal = item => {
    if (typeof item === 'string') return ts.factory.createStringLiteral(item, true)
    if (typeof item === 'boolean') return item ? ts.factory.createTrue() : ts.factory.createFalse()
    if (typeof item === 'number') return ts.factory.createNumericLiteral(item)
    if (Array.isArray(item)) return ts.factory.createArrayLiteralExpression(ts.factory.createNodeArray(item.map(literal), true), true)
    return ts.factory.createObjectLiteralExpression(ts.factory.createNodeArray(Object.entries(item).map(([key, field]) =>
      ts.factory.createPropertyAssignment(key, literal(field))), true), true)
  }
  return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printNode(ts.EmitHint.Expression, literal(value),
    ts.createSourceFile('catalog.ts', '', ts.ScriptTarget.Latest)).replace(/^ +/gm, spaces => spaces.slice(spaces.length / 2))
}

/** Validate repository-relative paths before reading catalog sources.
 * @param {string} root Repository root.
 * @param {string} path Catalog path.
 * @returns {string} Absolute source path inside the repository.
 */
export function sourcePath(root, path) {
  if (typeof path !== 'string' || isAbsolute(path) || /^[A-Za-z]:/.test(path)) throw new Error(`Builtin source must be repository-relative: ${path}`)
  const absolute = resolve(root, path)
  if (relative(root, absolute).startsWith('..')) throw new Error(`Builtin source escapes the repository: ${path}`)
  return absolute
}

/** Validate archive integrity and workspace package identity.
 * @param {string} root Repository root.
 * @returns {Promise<object>} Validated catalog.
 */
export async function readBuiltinCatalog(root = repository) {
  const catalog = JSON.parse(await readFile(resolve(root, 'plugins/builtin-web.json'), 'utf8'))
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.packages) || !Array.isArray(catalog.bundles)) throw new Error('Invalid builtin Web catalog')
  if (!Array.isArray(catalog.profileDefaults) || catalog.profileDefaults.some(row => typeof row.id !== 'string' || row.config === null || typeof row.config !== 'object' || Object.values(row.config).some(value => !['string', 'number', 'boolean'].includes(typeof value)))) throw new Error('Invalid builtin Web profile defaults')
  const workspaceSources = catalog.packages.filter(row => row.kind === 'workspace')
  if (workspaceSources.length) {
    const workspace = yaml.load(await readFile(resolve(root, 'pnpm-workspace.yaml'), 'utf8'))
    for (const row of workspaceSources) {
      if (!workspace.packages?.includes(row.path)) throw new Error(`Builtin workspace not declared: ${row.path}`)
    }
  }
  const names = new Set()
  for (const row of catalog.packages) {
    if (typeof row.name !== 'string' || !row.name || typeof row.version !== 'string' || names.has(row.name)) throw new Error(`Invalid or duplicate builtin package: ${row.name}`)
    names.add(row.name)
    const path = sourcePath(root, row.path)
    if (row.kind === 'archive') {
      const hash = createHash('sha256').update(await readFile(path)).digest('hex')
      if (hash !== row.sha256) throw new Error(`Builtin checksum mismatch: ${row.name}`)
      const files = await readMetadataArchive(path)
      const manifest = JSON.parse(files.get('package/package.json'))
      if (manifest.name !== row.name || manifest.version !== row.version) throw new Error(`Builtin archive identity mismatch: ${row.name}`)
    } else if (row.kind === 'workspace') {
      const manifest = JSON.parse(await readFile(resolve(path, 'package.json'), 'utf8'))
      if (manifest.name !== row.name || manifest.version !== row.version) throw new Error(`Builtin workspace identity mismatch: ${row.name}`)
      sourcePath(path, row.build)
      if (manifest.scripts?.build !== `node ${row.build}`) throw new Error(`Builtin workspace build mismatch: ${row.name}`)
    } else throw new Error(`Invalid builtin source kind: ${row.kind}`)
    if (row.legacyArchive) {
      const hash = createHash('sha256').update(await readFile(sourcePath(root, row.legacyArchive.path))).digest('hex')
      if (hash !== row.legacyArchive.sha256) throw new Error(`Builtin legacy checksum mismatch: ${row.name}`)
    }
    if (!catalog.bundles.includes(row.name)) throw new Error(`Builtin package missing from default combination: ${row.name}`)
  }
  if (new Set(catalog.bundles).size !== catalog.bundles.length || catalog.bundles.some(name => typeof name !== 'string')) throw new Error('Invalid or duplicate default builtin bundle')
  return catalog
}

/** Synchronize or check dependency declarations and the compiled launcher catalog.
 * @param {string} root Repository root.
 * @param {boolean} write Whether to update generated files; false only checks.
 * @returns {Promise<object>} Validated catalog.
 */
export async function synchronizeBuiltins(root = repository, write = false) {
  const catalog = await readBuiltinCatalog(root)
  const manifestPath = resolve(root, 'apps/cli/package.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  for (const row of catalog.packages) {
    const spec = row.kind === 'workspace' ? 'workspace:*' : `file:${relative(dirname(manifestPath), sourcePath(root, row.path)).replaceAll('\\', '/')}`
    if (write) manifest.dependencies[row.name] = spec
    else if (manifest.dependencies[row.name] !== spec) throw new Error(`Builtin dependency mismatch: ${row.name}; run pnpm run sync:builtins`)
  }
  for (const name of catalog.bundles) {
    if (!Object.hasOwn(manifest.dependencies, name)) throw new Error(`Default bundle missing from application dependencies: ${name}`)
  }
  const source = '/** Generated from plugins/builtin-web.json by pnpm run sync:builtins. */\n'
    + `export const BUILTIN_WEB_BUNDLES = ${typescriptLiteral(catalog.bundles)} as const\n\n`
    + '/** Business package versions supplied by this application installation. */\n'
    + `export const BUILTIN_WEB_PACKAGES = ${typescriptLiteral(catalog.packages.map(({ name, version }) => ({ name, version })))} as const\n\n`
    + '/** Initial data folders for a newly created Web profile; existing patches are retained. */\n'
    + `export const BUILTIN_WEB_PROFILE_DEFAULTS = ${typescriptLiteral(catalog.profileDefaults)} as const\n`
  const generated = resolve(root, 'apps/cli/src/builtin-web.generated.ts')
  if (write) {
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
    await writeFile(generated, source)
  } else if (await readFile(generated, 'utf8') !== source) throw new Error('Builtin launcher catalog is stale; run pnpm run sync:builtins')
  return catalog
}

/**
 * Pack already-built business dependencies without running source-mutating lifecycle scripts.
 * @param {string} root Repository root containing the validated builtin catalog.
 * @param {string} output Directory receiving local package archives.
 * @returns {Promise<Array<{name: string, path: string}>>} Archives whose identities match the catalog.
 */
export async function packBuiltinPackages(root, output) {
  const catalog = await synchronizeBuiltins(root)
  const destination = resolve(output)
  await mkdir(destination, { recursive: true })
  const pnpm = resolve(dirname(createRequire(resolve(root, 'apps/desktop/package.json')).resolve('pnpm')), 'bin/pnpm.mjs')
  const packed = []
  for (const row of catalog.packages) {
    const filename = row.kind === 'archive'
      ? row.path.split('/').at(-1)
      : `${row.name.replace(/^@/, '').replaceAll('/', '-')}-${row.version.split('+')[0]}.tgz`
    const path = resolve(destination, filename)
    if (row.kind === 'archive') await copyFile(sourcePath(root, row.path), path)
    else {
      await new Promise((accept, reject) => {
        const child = spawn(process.execPath, [pnpm, '--dir', sourcePath(root, row.path), 'pack', '--config.ignore-scripts=true', '--pack-destination', destination],
          { cwd: root, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })
        let diagnostic = ''
        child.stderr.on('data', chunk => { diagnostic += chunk })
        child.once('error', reject)
        child.once('exit', (code, signal) => code === 0 ? accept() : reject(new Error(`Builtin pack failed: ${row.name} (${signal ?? code}): ${diagnostic}`)))
      })
    }
    const manifest = JSON.parse((await readMetadataArchive(path)).get('package/package.json'))
    if (manifest.name !== row.name || manifest.version !== row.version) throw new Error(`Packed builtin identity mismatch: ${row.name}`)
    packed.push({ name: row.name, path })
  }
  return packed
}

async function main() {
  const [mode = '--check'] = process.argv.slice(2)
  if (mode === '--pack') {
    const [, output] = process.argv.slice(3)
    if (process.argv[3] !== '--out' || !output) throw new Error('Usage: node plugins/builtin-web.mjs --pack --out <directory>')
    const packed = await packBuiltinPackages(repository, output)
    console.log(`Builtin Desktop packages: ${packed.length}`)
    return
  }
  if (!['--check', '--write', '--build'].includes(mode)) throw new Error('Usage: node plugins/builtin-web.mjs [--check|--write|--build]')
  const catalog = await synchronizeBuiltins(repository, mode === '--write')
  if (mode === '--build') {
    for (const row of catalog.packages.filter(row => row.kind === 'workspace')) {
      await new Promise((accept, reject) => {
        const child = spawn(process.execPath, [sourcePath(sourcePath(repository, row.path), row.build)], { cwd: repository, stdio: 'inherit', windowsHide: true })
        child.once('error', reject)
        child.once('exit', (code, signal) => code === 0 ? accept() : reject(new Error(`Builtin build failed: ${row.name} (${signal ?? code})`)))
      })
    }
  }
  console.log(`Builtin Web catalog: ${catalog.packages.length} packages (${mode})`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1 })
}
