/** Business plugin labels resolve through the same metadata reader as plugin management. */
import assert from 'node:assert/strict'
import test from 'node:test'
import { readPluginMeta } from '../packages/boot/app-boot/lib/index.js'

for (const [directory, name, title] of [
  ['market-analysis', '@local/dsh-market-analysis', '市场分析'],
  ['listing-agent', '@local/dsh-listing-agent', 'Listing 创作'],
  ['erp', '@local/dsh-erp', '跨境 ERP'],
  ['selection-agent', '@local/dsh-selection-agent', '选品工作台'],
  ['platform-workbench', '@local/dsh-platform-workbench', '平台工作台'],
]) {
  test(`${name} displays a localized business name`, () => {
    const meta = readPluginMeta(name, new URL(`./${directory}/package.json`, import.meta.url).href)
    assert.equal(meta?.error, undefined)
    assert.equal(meta?.title?.zh, title)
    assert.ok(meta?.title?.en)
    assert.ok(meta?.description?.zh)
    assert.ok(meta?.description?.en)
  })
}
