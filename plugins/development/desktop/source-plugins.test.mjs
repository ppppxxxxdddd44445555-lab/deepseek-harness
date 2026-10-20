import assert from 'node:assert/strict'
import { readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { test } from 'node:test'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const sources = {
  '@local/dsh-amazon-ads-workbench': 'plugins/amazon-ads-workbench',
  '@local/dsh-listing-agent': 'plugins/listing-agent',
  '@local/dsh-market-analysis': 'plugins/market-analysis',
  '@local/dsh-selection-agent': 'plugins/selection-agent',
  '@olda/dsh-mail': 'plugins/mail-import-0.2.3-olda.5/package',
  '@local/dsh-platform-workbench': 'plugins/platform-workbench',
  '@olda/dsh-creator-workbench': 'plugins/creator-workbench',
  '@local/dsh-olda-business-skills': 'plugins/business-skills',
}

test('maintained business plugins resolve to editable checkout directories instead of archives', () => {
  const catalog = JSON.parse(readFileSync(resolve(root, 'plugins/builtin-web.json'), 'utf8'))
  const require = createRequire(resolve(root, 'apps/cli/package.json'))
  for (const [name, path] of Object.entries(sources)) {
    const entry = catalog.packages.find(row => row.name === name)
    assert.equal(entry?.kind, 'workspace', name)
    assert.equal(entry.path, path)
    assert.equal(realpathSync(dirname(require.resolve(name + '/package.json'))), realpathSync(resolve(root, path)), name)
  }
})

test('unconfirmed ERP and partial content-studio sources retain their qualified archives', () => {
  const catalog = JSON.parse(readFileSync(resolve(root, 'plugins/builtin-web.json'), 'utf8'))
  for (const name of ['@local/dsh-erp', '@oldaai/dsh-content-studio']) {
    assert.equal(catalog.packages.find(row => row.name === name)?.kind, 'archive')
  }
})

test('source Host entrypoints resolve their declared runtime imports without archive hoisting', async () => {
  const require = createRequire(resolve(root, 'apps/cli/package.json'))
  for (const name of Object.keys(sources)) await import(pathToFileURL(require.resolve(name)).href)
})
