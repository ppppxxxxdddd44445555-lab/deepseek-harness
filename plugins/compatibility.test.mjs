/** Installation preflight and Host import checks against this checkout's runtime. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { Context } from '../vendor/cordis/lib/index.js'
import {
  evaluatePluginCompatibility, createRuntimeResolution, loadProfileDirectory, PluginPackages,
} from '../packages/boot/app-boot/lib/index.js'

const home = fileURLToPath(new URL('../.dsh-local/', import.meta.url))
const catalog = JSON.parse(await readFile(new URL('./installation.json', import.meta.url), 'utf8'))
const installAnchor = fileURLToPath(new URL('../apps/cli/package.json', import.meta.url))
const profileDirectory = fileURLToPath(new URL('../.dsh-local/profiles/web/', import.meta.url))
test('installed bundles use this checkout runtime', async (suite) => {
  const context = new Context()
  suite.after(async () => { await context.fiber.dispose() })
  await context.plugin(PluginPackages, {
    resolution: await createRuntimeResolution({
      home, installAnchor, profile: loadProfileDirectory('dsh', profileDirectory, installAnchor),
    }),
  })

  const profile = JSON.parse(await readFile(new URL('../.dsh-local/profiles/web/package.json', import.meta.url), 'utf8'))
  for (const plugin of catalog.plugins) {
    const installed = new URL(`../.dsh-local/profiles/web/node_modules/${plugin.name}/`, import.meta.url)
    const manifest = JSON.parse(await readFile(new URL('package.json', installed), 'utf8'))
    await suite.test(`${manifest.name} is selected and compatible without exemptions`, async () => {
      assert.equal(manifest.version, plugin.version)
      assert.equal(evaluatePluginCompatibility(manifest), undefined)
      assert.ok(profile.dsh.profile.bundles.includes(plugin.name))
      const bytes = await readFile(new URL(plugin.archive, import.meta.url))
      assert.equal(createHash('sha256').update(bytes).digest('hex'), plugin.sha256)
    })
    await suite.test(`${manifest.name} imports its Host entry with the current DSH APIs`, async () => {
      const exported = manifest.exports?.['.'] ?? manifest.main
      const entry = typeof exported === 'string' ? exported : exported.import ?? exported.default
      await import(new URL(entry, installed).href)
    })
  }
})
