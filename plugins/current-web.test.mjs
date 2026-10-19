/** Fresh-checkout installation and profile selection regressions. */
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { currentPluginSources, missingCurrentPlugins } from './current-web.mjs'

test('the current catalog includes all eighteen sources, including platform navigation', async () => {
  const sources = await currentPluginSources()
  assert.equal(sources.length, 18)
  assert.ok(sources.some(source => source.name === '@local/dsh-platform-workbench'))
  assert.ok(sources.some(source => source.path.endsWith('local-dsh-amazon-ads-workbench-0.2.0-olda.2.tgz')))
})

test('a checkout without an installed profile reports every missing plugin', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda-profile-'))
  try {
    assert.equal((await missingCurrentPlugins(home)).length, 18)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('a selected plugin without installed code still needs installation', async () => {
  const home = await mkdtemp(join(tmpdir(), 'olda-profile-'))
  try {
    await mkdir(join(home, 'profiles/web'), { recursive: true })
    await writeFile(join(home, 'profiles/web/package.json'), JSON.stringify({
      dsh: { profile: { bundles: ['@local/dsh-amazon-ads-workbench'] } },
    }))
    assert.ok((await missingCurrentPlugins(home)).includes('@local/dsh-amazon-ads-workbench'))
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})
