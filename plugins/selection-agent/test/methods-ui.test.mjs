import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const modulePath = path.resolve(__dirname, '../src/methods-ui.js');
async function api() {
  assert.ok(fs.existsSync(modulePath), 'the plugin must provide an importable methods UI');
  return import('data:text/javascript;base64,' + fs.readFileSync(modulePath).toString('base64'));
}
const interpolate = (s, p = {}) => s.replace(/\{(\w+)\}/g, (_, key) => String(p[key] ?? ''));
const translations = {
  '已选 {count} 个类目，点击继续选择': '{count} selected categories; choose more',
  '选择类目 {path}': 'Select category {path}',
  '{field}必须填写有效数字。': '{field} requires a valid number.',
  '月销量': 'Monthly sales', '价格': 'Price', '卖家数量': 'Sellers',
  '且': 'and', '不主动增加数值限制': 'No numeric limits',
  '币种待核对': 'Currency unverified',
};
function translate(key, params) { return interpolate(translations[key] ?? key, params); }

test('localizes dynamic copy without translating category identity or path content', async () => {
  const { createTextTranslator } = await api();
  const t = createTextTranslator(translate);
  assert.equal(t('已选 3 个类目，点击继续选择'), '3 selected categories; choose more');
  assert.equal(t('选择类目 Software > Antivirus & Security'), 'Select category Software > Antivirus & Security');
  assert.equal(t('Software > Antivirus & Security'), 'Software > Antivirus & Security');
});

test('localizes field validation from the shared core', async () => {
  const { createTextTranslator } = await api();
  assert.equal(createTextTranslator(translate)('月销量必须填写有效数字。'), 'Monthly sales requires a valid number.');
});

test('condition summaries keep strict boundaries, original currencies, and localized labels', async () => {
  const { formatConditionSummary } = await api();
  const methods = require('../vendor/methods-core.cjs');
  assert.equal(formatConditionSummary(methods, {
    sales: { min: 30, max: 100, minInclusive: false, maxInclusive: true },
    price: { eq: 12 }, sellers: { eq: 1 },
  }, 'GBP', translate), 'Monthly sales > 30 and ≤ 100; Price = 12 GBP; Sellers = 1');
  assert.equal(formatConditionSummary(methods, {}, null, translate), 'No numeric limits');
});

test('closing while preferences load prevents a late modal mounting', async () => {
  const { createMethodsUI } = await api();
  let resolvePreferences;
  let modalCount = 0;
  const ui = createMethodsUI({
    root: { ownerDocument: {} }, methods: {}, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    loadPreferences: () => new Promise(resolve => { resolvePreferences = resolve; }),
    openModal: () => { modalCount += 1; }, closeModal: () => {},
    stagePrompt: async () => {}, toast: () => {},
  });
  const pending = ui.open();
  ui.close();
  resolvePreferences(null);
  await pending;
  assert.equal(modalCount, 0);
  ui.destroy();
});

test('destroy is idempotent and blocks subsequent openings', async () => {
  const { createMethodsUI } = await api();
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods: {}, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    openModal() { assert.fail('disposed UI mounted'); }, closeModal() {}, stagePrompt: async () => {}, toast() {} });
  ui.destroy(); ui.destroy();
  await ui.open(); await ui.openTools(); await ui.openBenchmark();
});

test('the methods form restores accepted preferences and offers all thirteen product approaches', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  const session = methods.createDraftSession(null);
  session.switchMethod('product'); session.switchMode('beginner');
  session.update({ count: 20 });
  let mounted;
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    loadPreferences: async () => session.accept(),
    openModal: spec => { mounted = spec; }, closeModal() {}, stagePrompt: async () => {}, toast() {} });
  await ui.open();
  assert.equal((mounted.body.match(/data-mode=/g) || []).length, 13);
  assert.match(mounted.body, /data-mode="beginner" aria-pressed="true"/);
  assert.match(mounted.body, /option value="20" selected/);
  assert.match(mounted.body, /option value="月销量降序" selected/);
  ui.destroy();
});

test('tools and benchmark remain separate draft entry points without preference writes', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  const specs = [];
  let writes = 0;
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    openModal: spec => { specs.push(spec); }, closeModal() {}, stagePrompt: async () => {},
    savePreferences: async () => { writes += 1; }, toast() {} });
  await ui.openTools(); await ui.openBenchmark();
  assert.match(specs[0].body, /data-scene="合规"/);
  assert.doesNotMatch(specs[0].body, /id="tools-platform"/);
  assert.match(specs[1].body, /id="benchmark-link"/);
  assert.match(specs[1].body, /id="benchmark-note"/);
  assert.equal(writes, 0);
  ui.destroy();
});

test('all research forms follow the sidebar platform instead of saved or default platforms', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  const specs = [];
  let platform = 'TikTok';
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    getPlatform: () => platform, openModal: spec => { specs.push(spec); }, closeModal() {},
    loadPreferences: async () => methods.createDraftSession(null).accept(), stagePrompt: async () => {}, toast() {} });
  await ui.openTools(); await ui.openBenchmark(); await ui.open();
  for (const spec of specs) {
    assert.match(spec.body, /TikTok/);
    assert.doesNotMatch(spec.body, /(?:id="(?:tools|benchmark|methods)-platform"|data-config="platform")/);
  }
  platform = 'Amazon';
  await ui.openTools();
  assert.match(specs.at(-1).body, /Amazon/);
  ui.destroy();
});

test('a rejected insertion keeps the form; accepted insertion saves once and reports persistence failure', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  const listeners = new Map();
  const errorBox = { hidden: true, textContent: '' };
  const pane = { querySelectorAll: () => [], querySelector: () => errorBox };
  const element = {
    querySelector: () => pane, contains: () => true,
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener: name => listeners.delete(name),
  };
  const button = { dataset: { methodsAction: 'generate' }, hasAttribute: name => name === 'data-methods-action' };
  const click = () => listeners.get('click')({ target: { closest: () => button } });
  let resolveStage, stages = 0, saves = 0, closes = 0;
  const notifications = [];
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    openModal(spec) { spec.onMount(element); }, closeModal() { closes += 1; },
    stagePrompt() { stages += 1; return new Promise(resolve => { resolveStage = resolve; }); },
    savePreferences() { saves += 1; throw new Error('disk unavailable'); }, toast: value => notifications.push(value),
  });
  await ui.open();
  const first = click(); const duplicate = click();
  assert.equal(stages, 1);
  resolveStage(false); await first; await duplicate;
  assert.equal(closes, 0); assert.equal(saves, 0);
  assert.ok(listeners.has('click'), 'the rejected insertion must keep the editable form mounted');
  const retry = click(); resolveStage({ ok: true });
  const result = await retry;
  assert.equal(stages, 2); assert.equal(saves, 1); assert.equal(closes, 1);
  assert.equal(result.ok, true); assert.equal(result.preferences.ok, false);
  assert.match(result.preferences.error.message, /disk unavailable/);
  assert.ok(notifications.includes('草稿已填入；最近配置保存失败。'));
  ui.destroy();
});

test('a late preference save cannot close a newly opened form', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  let click;
  const pane = { querySelectorAll: () => [], querySelector: () => ({}) };
  const element = { querySelector: () => pane, contains: () => true,
    addEventListener(name, listener) { if (name === 'click') click = listener; }, removeEventListener() {} };
  const button = { dataset: { methodsAction: 'generate' }, hasAttribute: key => key === 'data-methods-action' };
  let finishSave, closes = 0, mounts = 0;
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods, categories: { metadata: () => ({ availability: 'snapshot' }) }, translate,
    openModal(spec) { mounts += 1; spec.onMount(element); }, closeModal() { closes += 1; },
    stagePrompt: async () => true,
    savePreferences: () => new Promise(resolve => { finishSave = resolve; }), toast() {},
  });
  await ui.open();
  const pending = click({ target: { closest: () => button } });
  await new Promise(resolve => setImmediate(resolve));
  ui.close();
  await ui.open();
  assert.equal(mounts, 2); assert.equal(closes, 1);
  finishSave({ ok: true }); await pending;
  assert.equal(closes, 1, 'completion from the old form must not close the new form');
  ui.destroy();
});

test('the locale catalog has complete English and Chinese key sets', async () => {
  await api();
  const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/methods-locales.json'), 'utf8'));
  assert.deepEqual(Object.keys(catalog.en).sort(), Object.keys(catalog.zh).sort());
  assert.ok(Object.keys(catalog.zh).length > 180, 'all authored forms and validation copy must be registered');
  for (const [key, value] of Object.entries(catalog.en)) {
    assert.equal(typeof value, 'string', key);
    assert.ok(value.trim(), key);
    assert.deepEqual([...new Set(value.match(/\{\w+\}/g) || [])].sort(), [...new Set(catalog.zh[key].match(/\{\w+\}/g) || [])].sort(), key);
  }
});

test('marketplaces without a catalog offer a manual field and retain the entered value', async () => {
  const { createMethodsUI } = await api();
  const methods = require('../vendor/methods-core.cjs');
  const session = methods.createDraftSession();
  session.update(methods.changeMarket(session.getConfig(), 'Amazon', '日本'));
  session.update({ manualCategoryText: 'ペット用品 > 携帯用ボウル' });
  let mounted;
  const ui = createMethodsUI({ root: { ownerDocument: {} }, methods,
    categories: { metadata: () => ({ availability: 'unavailable' }) }, translate,
    loadPreferences: async () => session.accept(),
    openModal: spec => { mounted = spec; }, closeModal() {}, stagePrompt: async () => {}, toast() {} });
  await ui.open();
  assert.match(mounted.body, /id="methods-manual-category"/);
  assert.match(mounted.body, /ペット用品 &gt; 携帯用ボウル/);
  assert.match(mounted.body, /尚未核验/);
  assert.doesNotMatch(mounted.body, /data-methods-action="choose-category"/);
  ui.destroy();
});
