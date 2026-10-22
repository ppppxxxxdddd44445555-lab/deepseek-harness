/** Built Web process and native manager verification in an empty, isolated home. */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inspectBuiltinDuplicates, migrateBuiltinDuplicates } from './migrate-builtin-web.mjs'
import { readMetadataArchive } from './scripts/repack-product-metadata.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const tsxLoader = pathToFileURL(createRequire(import.meta.url).resolve('tsx/esm')).href
const catalog = JSON.parse(await readFile(new URL('./builtin-web.json', import.meta.url), 'utf8'))

test('source and built Web load application plugins and preserve native manager choices', { timeout: 60000 }, async context => {
  const stage = await mkdtemp(join(tmpdir(), 'olda builtin runtime '))
  let child
  let closed
  context.signal.addEventListener('abort', () => { child?.kill('SIGKILL') }, { once: true })
  try {
    const observer = join(stage, 'observer.mjs')
    await writeFile(observer, `
      export const inject = ['pluginManager', 'loader', 'clientModules'];
      export function apply(ctx) {
        const receive = message => {
          if (message === 'stop') { process.emit('SIGTERM'); return; }
          void (async () => {
            await ctx.loader.await();
            if (message === 'runtime') {
              process.send({ rows: { entries: [...ctx.loader.entries()].map(entry => ({ name: entry.options.name, active: entry.fiber?.state })), clients: ctx.clientModules.graph().entries.map(entry => entry.id) } });
              return;
            }
            if (message === 'disable') await ctx.pluginManager.setBundleEnabled('@local/dsh-case-center', false);
            const rows = await ctx.pluginManager.listBundles();
            process.send({ rows: rows.map(({name, enabled, availability, removable}) => ({name, enabled, availability, removable})) });
          })().catch(error => process.send({error: String(error.stack ?? error)}));
        };
        ctx.effect(() => { process.on('message', receive); return () => process.off('message', receive); });
      }
    `)
    const patch = join(stage, 'observer.patch.yml')
    await writeFile(patch, JSON.stringify([{ insert: [{ id: 'builtin-observer', name: pathToFileURL(observer).href }] }]))
    async function launch(source = false) {
      let stderr = ''
      let stdout = ''
      const launcher = source ? ['--import', tsxLoader, join(root, 'apps/cli/src/bin.ts')] : [join(root, 'apps/cli/lib/bin.js')]
      const environment = { ...process.env, DSH_HOME: join(stage, 'home'), DSH_TELEMETRY_DISABLED: '1' }
      delete environment.OLDAAI_DATA_DIR
      child = spawn(process.execPath, [...launcher, '--profile', 'web', '--patch', join(root, 'apps/web/tests/pin-browse-picker.overlay.yml'), '--patch', patch, '--host', '127.0.0.1', '--port', '0', '--no-open'], {
        cwd: source ? root : stage, env: environment,
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'], windowsHide: true,
      })
      const process_ = child
      closed = new Promise((accept, reject) => { process_.once('error', reject); process_.once('close', code => accept(code)) })
      process_.stderr.on('data', chunk => { stderr += chunk })
      const url = await new Promise((accept, reject) => {
        process_.stdout.on('data', chunk => {
          stdout += chunk
          const found = /dsh web: (http:\/\/[^\s]+)/u.exec(stdout)?.[1]
          if (found) accept(found)
        })
        process_.once('error', reject)
        process_.once('close', code => reject(new Error(`Web exited before readiness (${code}): ${stderr}`)))
      })
      const exchange = await fetch(url, { redirect: 'manual' })
      const cookie = exchange.headers.get('set-cookie')?.split(';', 1)[0]
      assert.ok(cookie, 'Web token exchange returns a session cookie')
      const response = await fetch(new URL('/', url), { headers: { cookie } })
      assert.equal(response.status, 200)
      assert.match(await response.text(), /<html/)
      return async command => {
        const reply = new Promise((accept, reject) => {
          process_.once('message', value => value.error ? reject(new Error(value.error)) : accept(value.rows))
          process_.once('close', () => reject(new Error('Web closed before manager reply')))
        })
        process_.send(command)
        const rows = await reply
        return command === 'runtime' ? { ...rows, diagnostics: stderr.slice(-8000) } : rows
      }
    }
    async function stop() {
      if (!child || child.exitCode !== null) return
      const deadline = setTimeout(() => child.kill('SIGKILL'), 10000)
      try { child.send('stop'); assert.equal(await closed, 0) } finally { clearTimeout(deadline) }
    }
    const inspect = await launch()
    const rows = await inspect('list')
    const runtime = await inspect('runtime')
    for (const name of ['@local/dsh-amazon-ads-workbench', '@local/dsh-selection-agent', '@olda/dsh-mail', '@local/dsh-listing-agent', '@local/dsh-market-analysis', '@local/dsh-erp', '@oldaai/dsh-content-studio', '@olda/dsh-creator-workbench', '@local/dsh-platform-workbench']) {
      assert.ok(runtime.entries.some(entry => entry.name === name && entry.active === 2),
        `Business Host active: ${name}; ${JSON.stringify({ entry: runtime.entries.find(entry => entry.name === name), diagnostics: runtime.diagnostics })}`)
      assert.ok(runtime.clients.includes(name), `Business Client delivered: ${name}`)
    }
    const actual = rows.filter(row => catalog.packages.some(pkg => pkg.name === row.name)).sort((a, b) => a.name < b.name ? -1 : 1)
    const expected = JSON.parse(await readFile(new URL('./expected/builtin-web.json', import.meta.url), 'utf8'))
    assert.deepEqual(actual, expected)
    const disabled = await inspect('disable')
    assert.equal(disabled.find(row => row.name === '@local/dsh-case-center').enabled, false)
    await stop()
    const profilePath = join(stage, 'home/profiles/web/package.json')
    const beforeMigration = JSON.parse(await readFile(profilePath, 'utf8'))
    const duplicate = catalog.packages.find(row => row.name === '@local/dsh-case-center')
    const files = await readMetadataArchive(join(root, duplicate.path))
    for (const [path, bytes] of files) {
      const destination = join(stage, 'home/profiles/web/node_modules', duplicate.name, path.slice('package/'.length))
      await mkdir(dirname(destination), { recursive: true })
      await writeFile(destination, bytes)
    }
    beforeMigration.dependencies[duplicate.name] = `file:${join(root, duplicate.path).replaceAll('\\', '/')}`
    await writeFile(profilePath, JSON.stringify(beforeMigration))
    assert.equal((await inspectBuiltinDuplicates(join(stage, 'home'))).rows[0].verified, true)
    const duplicateManifest = join(stage, 'home/profiles/web/node_modules', duplicate.name, 'package.json')
    const originalManifest = await readFile(duplicateManifest)
    await writeFile(duplicateManifest, JSON.stringify({ name: duplicate.name, version: '99.0.0' }))
    await assert.rejects(migrateBuiltinDuplicates(join(stage, 'home')), /Review different or modified copies/)
    assert.ok(Object.hasOwn(JSON.parse(await readFile(profilePath, 'utf8')).dependencies, duplicate.name))
    await writeFile(duplicateManifest, originalManifest)
    await migrateBuiltinDuplicates(join(stage, 'home'))
    assert.deepEqual(JSON.parse(await readFile(profilePath, 'utf8')).dsh.profile.bundles, beforeMigration.dsh.profile.bundles)
    const afterRestart = await launch(true)
    assert.equal((await afterRestart('list')).find(row => row.name === '@local/dsh-case-center').enabled, false)
    const profile = JSON.parse(await readFile(join(stage, 'home/profiles/web/package.json'), 'utf8'))
    assert.deepEqual(Object.keys(profile.dependencies ?? {}), [])
    await stop()
  } finally {
    if (child?.exitCode === null) { child.kill('SIGKILL'); await closed }
    await rm(stage, { recursive: true, force: true })
  }
})
