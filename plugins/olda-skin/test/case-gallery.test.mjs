import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import * as tar from 'tar';
import { repackAdapter } from '../scripts/repack-business-ui.mjs';
import { patchCaseGallery } from '../src/case-gallery.mjs';
import { caseGalleryLocales } from '../src/case-gallery-locales.mjs';

test('gallery locales have matching keys and incompatible client sources are rejected', async () => {
  assert.deepEqual(Object.keys(caseGalleryLocales.zh).sort(), Object.keys(caseGalleryLocales.en).sort());
  await assert.rejects(patchCaseGallery('unrecognized client'), /markers differ/);
});

test('case gallery previews reports, filters cases and copies an editable preset without changing its source', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'olda-case-gallery-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const specification = JSON.parse(await readFile(new URL('../src/brand-replacements.json', import.meta.url), 'utf8')).plugins.find(item => item.name === '@local/dsh-case-center');
  const result = await repackAdapter(specification, { outputDirectory: directory });
  await tar.x({ file: join(directory, result.archive), cwd: directory });
  const { CaseCenter } = await import(pathToFileURL(join(directory, 'package/core.js')));
  const configs = ['市场调研', '竞品拆解', '内容创作', '广告运营'].map((category, index) => ({
    title: ['市场容量与机会分析', '竞品拆解与差异化定位', '商品内容一站式创作', '广告诊断与优化方案'][index],
    category, summary: '可编辑的方法与交付成果。', prompt: '分析 {{product}}', fields: [{ key: 'product', label: '商品', required: true, default: '' }],
    roles: [{ name: '分析', instruction: '列出依据' }], preview: '一、决策摘要\n二、对比与行动表', guide: '填写商品资料后测试。',
  }));
  let launches = 0;
  const app = new CaseCenter({ load: async () => undefined, commit: async () => {}, seeds: configs, runner: async () => { launches++; return { status: 'blocked', issues: ['Test runner'] }; } });
  await app.init();
  const original = app.read().cases[0];
  await app.dispatch('seal', { caseId: original.id, label: 'Stable' });
  await app.dispatch('save', { caseId: original.id, draft: { ...original.draft, title: '未发布的新草稿' } });
  const sourceBefore = app.read().cases[0];
  t.after(() => app.close());
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const { build } = createRequire(require.resolve('vite/package.json'))('esbuild');
  const fixture = await build({ stdin: { contents: `import * as React from 'react'; import { createRoot } from 'react-dom/client'; window.React = React; window.createRoot = createRoot;`, resolveDir: join(import.meta.dirname, '../../../apps/web') }, bundle: true, write: false, format: 'iife' });
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.setDefaultTimeout(1800);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let rejectCopy = false;
  await page.exposeFunction('caseRpc', async (endpoint, payload) => {
    if (endpoint === 'case-center/catalog') return { ok: true, value: { presets: [], skills: [], mcps: [], warnings: [] } };
    try {
      if (rejectCopy && payload.action === 'save') throw Error('保存失败，请刷新后重试');
      return { ok: true, value: await app.dispatch(payload.action, payload.args) };
    } catch (error) { return { ok: false, error: { message: error.message } }; }
  });
  const palette = await readFile(new URL('../../../packages/client/ui-theme/src/styles/design-platform.css', import.meta.url), 'utf8');
  await page.setContent('<body data-olda-appearance="active"><style>html,body,#root{height:100%;margin:0}*{box-sizing:border-box}</style><div id="root"></div></body>');
  await page.addStyleTag({ content: palette });
  await page.addScriptTag({ content: fixture.outputFiles[0].text });
  await page.evaluate(() => { window.__ModuleLoader__ = { load(entry) { window.plugin = entry.factory(() => window.React); } }; });
  await page.addScriptTag({ content: await readFile(join(directory, 'package/client.js'), 'utf8') });
  await page.evaluate(() => {
    let dictionaries;
    const ctx = {
      effect: callback => callback(), slots: { inject() {} },
      locale: { register(_namespace, value) { dictionaries = value; }, bind: () => (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), dictionaries.zh[key] ?? key) },
      connection: { rpc: { call: (_channel, endpoint, payload) => window.caseRpc(endpoint, payload) } },
    };
    window.plugin.apply(ctx);
    window.model = new window.plugin.Controller(ctx);
    const root = window.createRoot(document.querySelector('#root'));
    window.renderLocale = locale => root.render(window.React.createElement(window.plugin.Panel, { model: window.model, t: (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), dictionaries[locale][key] ?? key) }));
    window.renderLocale('zh');
  });
  await page.getByRole('heading', { name: '最佳实践，一键复刻', exact: true }).waitFor();
  assert.equal(await page.locator('.cc-card').count(), 4);
  assert.equal(await page.locator('.cc-report').count(), 4);
  const snapshot = {
    heading: await page.locator('.cc-gallery-heading h2').innerText(),
    categories: await page.getByRole('group', { name: '分类', exact: true }).getByRole('button').allTextContents(),
    titles: await page.locator('.cc-card-title').allTextContents(),
    reportKinds: await page.locator('.cc-cover-button .cc-report').evaluateAll(elements => elements.map(element => element.dataset.reportKind)),
    copyActions: await page.getByRole('button', { name: '一键复刻', exact: true }).allTextContents(),
  };
  assert.deepEqual(snapshot, JSON.parse(await readFile(new URL('./expected/case-gallery-zh.json', import.meta.url), 'utf8')));
  const coverHeights = await page.locator('.cc-cover-button').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height));
  assert.ok(Math.max(...coverHeights) - Math.min(...coverHeights) <= 1);
  await page.getByRole('searchbox', { name: '搜索案例名称或用途', exact: true }).fill('不存在的案例');
  await page.getByRole('heading', { name: '没有找到匹配的案例', exact: true }).waitFor();
  await page.getByRole('searchbox', { name: '搜索案例名称或用途', exact: true }).fill('');
  await page.getByRole('button', { name: '广告运营', exact: true }).click();
  assert.equal(await page.locator('.cc-card').count(), 1);
  await page.getByRole('group', { name: '分类', exact: true }).getByRole('button', { name: '全部', exact: true }).click();
  const market = page.locator('.cc-card').filter({ has: page.locator('.cc-card-title', { hasText: '市场容量与机会分析' }) });
  await market.getByRole('button', { name: '查看案例', exact: true }).click();
  const tabs = page.getByRole('tablist', { name: '成果导览', exact: true });
  await tabs.getByRole('tab').nth(1).click();
  assert.equal(await tabs.getByRole('tab').nth(1).getAttribute('aria-selected'), 'true');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: '新窗口打开', exact: true }).click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  assert.match(await popup.locator('body').innerText(), /非真实业务数据/);
  await popup.close();
  await page.evaluate(() => { window.actualOpen = window.open; window.open = () => null; });
  await page.getByRole('button', { name: '新窗口打开', exact: true }).click();
  await page.getByRole('alert').getByText('报告窗口未能打开，请允许本站弹出窗口后重试。', { exact: true }).waitFor();
  await page.evaluate(() => { window.open = window.actualOpen; });
  rejectCopy = true;
  await page.getByRole('button', { name: '一键复刻', exact: true }).click();
  await page.getByRole('alert').getByText('保存失败，请刷新后重试', { exact: true }).waitFor();
  assert.equal(app.read().cases.length, 4);
  rejectCopy = false;
  await page.getByRole('button', { name: '一键复刻', exact: true }).click();
  await page.getByRole('textbox', { name: '提示词', exact: true }).waitFor();
  assert.equal(app.read().cases.length, 5);
  assert.equal(app.read().cases[0].draft.title, '市场容量与机会分析（副本）');
  assert.deepEqual(app.read().cases.find(item => item.id === original.id), sourceBefore);
  assert.equal(launches, 0);
  await page.getByRole('button', { name: '案例库', exact: true }).click();
  await page.evaluate(() => window.renderLocale('en'));
  await page.getByRole('heading', { name: 'Best practices, ready to reuse', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Copy to workbench', exact: true }).count(), 5);
  await page.evaluate(() => window.renderLocale('zh'));
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.locator('.cc').evaluate(element => element.scrollWidth <= element.clientWidth + 1));
  await page.locator('.cc-card').first().getByRole('button', { name: '查看案例', exact: true }).click();
  assert.ok(await page.locator('.cc').evaluate(element => element.scrollWidth <= element.clientWidth + 1));
  await page.evaluate(() => document.body.setAttribute('data-ds-dark-theme', ''));
  assert.notEqual(await page.locator('.cc-report').first().evaluate(element => getComputedStyle(element).backgroundColor), 'rgba(0, 0, 0, 0)');
  assert.deepEqual(errors, []);
});
