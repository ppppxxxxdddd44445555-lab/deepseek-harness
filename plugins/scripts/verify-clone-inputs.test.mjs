/** Clone checks use private Git repositories and never change the caller's index. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { verifyCloneInputs } from './verify-clone-inputs.mjs'

async function fixture(context) {
  const root = await mkdtemp(join(tmpdir(), 'dsh clone inputs '))
  context.after(() => rm(root, { recursive: true, force: true }))
  execFileSync('git', ['init', '--quiet', root])
  async function put(path, value) {
    await mkdir(join(root, path, '..'), { recursive: true })
    await writeFile(join(root, path), typeof value === 'string' ? value : JSON.stringify(value))
  }
  await put('package.json', { private: true })
  await put('pnpm-lock.yaml', 'importers:\n  .: {}\n')
  await put('plugins/builtin-web.json', { packages: [] })
  return { root, put }
}

test('uncommitted inputs are reported and strict clone readiness rejects them', async context => {
  const { root } = await fixture(context)
  const result = await verifyCloneInputs(root)
  assert.ok(result.pending > 0)
  await assert.rejects(verifyCloneInputs(root, { committed: true }), /uncommitted/)
  execFileSync('git', ['add', '.'], { cwd: root })
  await assert.rejects(verifyCloneInputs(root, { committed: true }), /uncommitted/)
  execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', 'commit', '--quiet', '-m', 'fixture'], { cwd: root })
  assert.equal((await verifyCloneInputs(root, { committed: true })).pending, 0)
})

test('ignored builtin archives cannot be reproduced by a clone', async context => {
  const { root, put } = await fixture(context)
  await put('.gitignore', '*.tgz\n')
  await put('plugins/plugin.tgz', 'fixture')
  await put('plugins/builtin-web.json', { packages: [{ kind: 'archive', path: 'plugins/plugin.tgz' }] })
  await assert.rejects(verifyCloneInputs(root), /not included by Git.*plugin.tgz/)
})

test('missing local dependencies and absolute paths fail with their owning manifest', async context => {
  const { root, put } = await fixture(context)
  await put('package.json', { dependencies: { plugin: 'file:plugins/missing.tgz' } })
  await assert.rejects(verifyCloneInputs(root), /package.json.*missing.tgz/)
  await put('package.json', { dependencies: { plugin: 'file:C:/machine/plugin.tgz' } })
  await assert.rejects(verifyCloneInputs(root), /repository-relative/)
})

test('workspace build entries and legacy archives must be included', async context => {
  const { root, put } = await fixture(context)
  await put('plugins/builtin-web.json', { packages: [{ kind: 'workspace', path: 'plugins/business', build: 'build.mjs', legacyArchive: { path: 'plugins/old.tgz' } }] })
  await put('plugins/business/package.json', {})
  await assert.rejects(verifyCloneInputs(root), /build.mjs/)
  await put('plugins/business/build.mjs', '// fixture\n')
  await assert.rejects(verifyCloneInputs(root), /old.tgz/)
  await put('plugins/old.tgz', 'fixture')
  assert.ok((await verifyCloneInputs(root)).inputs.includes('plugins/old.tgz'))
})

test('local dependencies resolve relative to their importer inside the repository', async context => {
  const { root, put } = await fixture(context)
  await put('pnpm-lock.yaml', 'importers:\n  .: {}\n  apps/cli: {}\n')
  await put('apps/cli/package.json', { dependencies: { plugin: 'file:../../plugins/plugin.tgz' } })
  await put('plugins/plugin.tgz', 'fixture')
  assert.ok((await verifyCloneInputs(root)).inputs.includes('plugins/plugin.tgz'))
})
