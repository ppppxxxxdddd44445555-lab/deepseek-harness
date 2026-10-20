/** Application-owned Web bundles load without profile package installation. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, realpath, rm, symlink, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { sourcePath, synchronizeBuiltins, packBuiltinPackages } from './builtin-web.mjs'
import { readMetadataArchive } from './scripts/repack-product-metadata.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

test('the default business composition includes the passive query service', async () => {
  const catalog = JSON.parse(await readFile(join(root, 'plugins/builtin-web.json'), 'utf8'))
  assert.ok(catalog.bundles.includes('@local/dsh-data-access'))
  assert.ok(catalog.packages.some(row => row.name === '@local/dsh-data-access' && row.kind === 'workspace'))
})

test('the maintained mail plugin resolves to checkout source instead of a release archive', async () => {
  const installed = await realpath(join(root, 'apps/cli/node_modules/@olda/dsh-mail'))
  assert.equal(installed, join(root, 'plugins/mail'))
})

test('every source builtin resolves to its declared checkout directory', async () => {
  const catalog = JSON.parse(await readFile(join(root, 'plugins/builtin-web.json'), 'utf8'))
  for (const row of catalog.packages.filter(row => row.kind === 'workspace')) {
    assert.equal(await realpath(join(root, 'apps/cli/node_modules', row.name)), await realpath(join(root, row.path)), row.name)
  }
})

test('collecting built source packages does not rerun workspace prepack scripts', async () => {
  const stage = await mkdtemp(join(tmpdir(), 'olda-source-pack-'))
  try {
    const source = join(stage, 'plugins/fixture')
    await mkdir(source, { recursive: true })
    await mkdir(join(stage, 'apps/cli/src'), { recursive: true })
    await mkdir(join(stage, 'apps/desktop/node_modules'), { recursive: true })
    await symlink(join(root, 'apps/desktop/node_modules/pnpm'), join(stage, 'apps/desktop/node_modules/pnpm'),
      process.platform === 'win32' ? 'junction' : 'dir')
    await writeFile(join(stage, 'apps/desktop/package.json'), '{"private":true}')
    await writeFile(join(stage, 'apps/cli/package.json'), '{"private":true,"dependencies":{}}')
    await writeFile(join(stage, 'pnpm-workspace.yaml'), 'packages:\n  - plugins/fixture\n')
    await writeFile(join(source, 'package.json'), JSON.stringify({
      name: 'fixture', version: '1.0.0', private: true, files: ['client.js'],
      scripts: { build: 'node build.mjs', prepack: 'node -e "process.exit(23)"' },
    }))
    await writeFile(join(source, 'client.js'), 'export {}\n')
    await writeFile(join(source, 'build.mjs'), '')
    await writeFile(join(stage, 'plugins/builtin-web.json'), JSON.stringify({
      schemaVersion: 1, packages: [{ name: 'fixture', kind: 'workspace', path: 'plugins/fixture', version: '1.0.0', build: 'build.mjs' }],
      bundles: ['fixture'], profileDefaults: [],
    }))
    await synchronizeBuiltins(stage, true)
    const packed = await packBuiltinPackages(stage, join(stage, 'packed'))
    assert.equal(packed.length, 1)
    assert.equal((await readMetadataArchive(packed[0].path)).get('package/client.js').toString(), 'export {}\n')
  } finally {
    assert.equal(dirname(stage), tmpdir())
    await rm(stage, { recursive: true, force: true })
  }
})

function boot(home) {
  return JSON.parse(execFileSync(process.execPath, ['--import', 'tsx/esm', '--input-type=module', '-e', `
    import { prepareProfile } from './apps/cli/src/profile-boot.ts';
    const profile = prepareProfile('web');
    console.log(JSON.stringify({ layers: profile.layers.map(row => ({ name: row.packageName, path: row.packageDir })), skipped: profile.skippedBundles }));
  `], { cwd: root, env: { ...process.env, DSH_HOME: home }, encoding: 'utf8' }))
}

test('Desktop packing includes every pinned builtin archive and workspace package', async () => {
  const output = await mkdtemp(join(tmpdir(), 'olda builtin packed '))
  try {
    const packed = await packBuiltinPackages(root, output)
    const catalog = JSON.parse(await readFile(join(root, 'plugins/builtin-web.json'), 'utf8'))
    assert.equal(packed.length, catalog.packages.length)
    for (const row of catalog.packages) {
      const files = await readMetadataArchive(packed.find(item => item.name === row.name).path)
      const manifest = JSON.parse(files.get('package/package.json'))
      assert.equal(manifest.name, row.name)
      assert.equal(manifest.version, row.version)
      assert.ok(files.has('package/' + (row.kind === 'workspace' && row.name === '@olda/dsh-creator-workbench' ? 'lib/index.js' : 'package.json')))
    }
  } finally { await rm(output, { recursive: true, force: true }) }
})

test('a fresh Web profile contains the business pages without installing profile dependencies', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda builtin fresh '))
  try {
    const result = boot(home)
    assert.ok(result.layers.some(row => row.name === '@local/dsh-amazon-ads-workbench'))
    assert.ok(result.layers.some(row => row.name === '@olda/dsh-creator-workbench'))
    assert.deepEqual(result.skipped, [])
    const manifest = JSON.parse(await readFile(join(home, 'profiles/web/package.json'), 'utf8'))
    assert.deepEqual(manifest.dependencies, {})
    assert.ok(result.layers.every(row => !row.path.startsWith(home)))
    const patches = JSON.parse(await readFile(join(home, 'profiles/web/cordis.patch.yml'), 'utf8'))
    assert.equal(patches.find(row => row.id === 'local-project-center').config.projectsRoot, home + '/oldaai-data/projects')
    const studio = patches.find(row => row.id === '@oldaai/dsh-content-studio').config
    assert.equal(studio.dataDir, home + '/oldaai-data')
    assert.equal(studio.providers.ark.imageModel.__jsExpr, "process.env.OLDAAI_SEEDREAM_MODEL ?? ''")
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('a fresh Desktop profile selects the same application-owned business bundles', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda builtin desktop '))
  try {
    const result = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx/esm', '--input-type=module', '-e', `
      import { prepareDesktopProfile } from './apps/cli/src/profile-boot.ts';
      import { join } from 'node:path';
      const profile = prepareDesktopProfile(join(process.env.DSH_HOME, 'profiles/desktop'), join(process.cwd(), 'apps/cli/package.json'));
      console.log(JSON.stringify({ bundles: profile.layers.map(row => row.packageName), skipped: profile.skippedBundles }));
    `], { cwd: root, env: { ...process.env, DSH_HOME: home }, encoding: 'utf8' }))
    const catalog = JSON.parse(await readFile(join(root, 'plugins/builtin-web.json'), 'utf8'))
    assert.deepEqual(result.bundles, catalog.bundles)
    assert.deepEqual(result.skipped, [])
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('custom selections, patches and dependencies stay unchanged', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda builtin custom '))
  try {
    const dir = join(home, 'profiles/web')
    await mkdir(dir, { recursive: true })
    const manifest = { name: 'custom-web', private: true, dependencies: { 'user-extra': '1.0.0' }, dsh: { profile: { bundles: ['@deepseek-ai/dsh-base'] } } }
    await writeFile(join(dir, 'package.json'), JSON.stringify(manifest))
    await writeFile(join(dir, 'cordis.patch.yml'), '[]\n')
    boot(home)
    assert.deepEqual(JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')), manifest)
    assert.equal(await readFile(join(dir, 'cordis.patch.yml'), 'utf8'), '[]\n')
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('a retained user patch survives recreation of a missing profile manifest', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda builtin retained patch '))
  try {
    const dir = join(home, 'profiles/web')
    await mkdir(dir, { recursive: true })
    const patch = '[]\n# Retained user configuration\n'
    await writeFile(join(dir, 'cordis.patch.yml'), patch)
    boot(home)
    assert.equal(await readFile(join(dir, 'cordis.patch.yml'), 'utf8'), patch)
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('legacy defaults migrate once and later disabled selections survive restarts', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda builtin legacy '))
  try {
    const dir = join(home, 'profiles/web')
    await mkdir(dir, { recursive: true })
    const bundles = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']
    const path = join(dir, 'package.json')
    await writeFile(path, JSON.stringify({ private: true, dependencies: {}, dsh: { profile: { bundles } } }))
    const retained = { id: 'local-project-center', config: { projectsRoot: home + '/custom-projects', maxFileMb: 17 } }
    await writeFile(join(dir, 'cordis.patch.yml'), JSON.stringify([retained]))
    assert.ok(boot(home).layers.length > 2)
    const migratedPatch = await readFile(join(dir, 'cordis.patch.yml'), 'utf8')
    assert.ok(JSON.parse(migratedPatch).some(row => row.id === '@oldaai/dsh-content-studio'))
    assert.deepEqual(JSON.parse(migratedPatch).at(-1), retained)
    const manifest = JSON.parse(await readFile(path, 'utf8'))
    manifest.dsh.profile.bundles = bundles
    await writeFile(path, JSON.stringify(manifest))
    assert.deepEqual(boot(home).layers.map(row => row.name), bundles)
    assert.equal(await readFile(join(dir, 'cordis.patch.yml'), 'utf8'), migratedPatch)
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('the executed catalog check rejects stale dependencies and modified archives', async () => {
  const stage = await mkdtemp(join(tmpdir(), 'olda builtin invalid '))
  try {
    assert.throws(() => sourcePath(stage, '../outside'), /escapes/)
    assert.throws(() => sourcePath(stage, 'E:/machine/plugin.tgz'), /relative/)
    await mkdir(join(stage, 'plugins'), { recursive: true })
    const catalog = { schemaVersion: 1, packages: [{ name: 'fixture', kind: 'archive', path: 'plugins/fixture.tgz', version: '1', sha256: 'invalid' }], bundles: ['fixture'], profileDefaults: [] }
    await writeFile(join(stage, 'plugins/builtin-web.json'), JSON.stringify(catalog))
    await writeFile(join(stage, 'plugins/fixture.tgz'), 'modified')
    await assert.rejects(synchronizeBuiltins(stage), /checksum mismatch/)
    catalog.packages = []
    await writeFile(join(stage, 'plugins/builtin-web.json'), JSON.stringify(catalog))
    await mkdir(join(stage, 'apps/cli'), { recursive: true })
    await writeFile(join(stage, 'apps/cli/package.json'), JSON.stringify({ dependencies: {} }))
    await assert.rejects(synchronizeBuiltins(stage), /missing from application dependencies/)
  } finally { await rm(stage, { recursive: true, force: true }) }
})

test('selected builtins with missing application code or mismatched versions fail visibly', async () => {
  const stage = await mkdtemp(join(tmpdir(), 'olda builtin missing '))
  try {
    const anchor = join(stage, 'package.json')
    await writeFile(anchor, '{}')
    const probe = () => execFileSync(process.execPath, ['--import', 'tsx/esm', '--input-type=module', '-e', `
      import { assertBuiltinWebInstallation } from './apps/cli/src/builtin-web.ts';
      assertBuiltinWebInstallation({ layers: [{ packageName: '@local/dsh-amazon-ads-workbench' }], skippedBundles: [] }, process.argv[1]);
    `, anchor], { cwd: root, encoding: 'utf8', stdio: 'pipe' })
    assert.throws(probe, /application builtin.*could not load/)
    const packagePath = join(stage, 'node_modules/@local/dsh-amazon-ads-workbench')
    await mkdir(packagePath, { recursive: true })
    await writeFile(join(packagePath, 'package.json'), JSON.stringify({ name: '@local/dsh-amazon-ads-workbench', version: '0.0.0' }))
    assert.throws(probe, /expected.*found 0.0.0/)
  } finally { await rm(stage, { recursive: true, force: true }) }
})
