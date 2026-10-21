'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { gunzipSync } = require('node:zlib');
const Core = require('../src/core.cjs');
const { createAmazonCategories } = require('../src/amazon-category-data.cjs');
const { createCategorySelection } = require('../src/category-selection.cjs');
const Reports = require('../src/report-projection.cjs');

function snapshot(site) {
  return { site, source: `https://example.test/${site}`, roots: ['pl_root', 'pl_other'], nodes: [
    { id: 'pl_root', categoryId: 'test-department', name: 'Test department', parentId: null, hasChildren: true },
    { id: 'pl_child', categoryId: '123', name: 'Test child', parentId: 'pl_root', hasChildren: false },
    { id: 'pl_other', categoryId: 'test-other', name: 'Other department', parentId: null, hasChildren: true },
    { id: 'pl_other_child', categoryId: '123', name: 'Test child', parentId: 'pl_other', hasChildren: false },
  ] };
}

test('all configured Amazon marketplaces retain their domain and currency in drafts and result requests', () => {
  assert.equal(Core.REGIONS.length, 23);
  assert.deepEqual(Core.REGIONS, JSON.parse(fs.readFileSync(require.resolve('./fixtures/marketplaces.expected.json'), 'utf8')));
  for (const region of Core.REGIONS) {
    const brief = Core.createBrief({ type: 'market', query: 'TEST', region: region.id });
    const prompt = Core.buildPrompt(brief);
    assert.ok(prompt.includes(`"marketplace": "${region.domain}"`));
    assert.ok(prompt.includes(`"currency": "${region.currency}"`));
    assert.doesNotThrow(() => Reports.buildNativeReportPrompt({ prompt, brief, analysisId: 'test-request' }));
  }
});

for (const owner of ['market', 'selection']) test(`${owner} category browser preserves paths and isolates marketplace IDs`, () => {
  const snapshots = { US: snapshot('US'), DE: snapshot('DE') };
  let catalog;
  if (owner === 'market') catalog = createAmazonCategories(snapshots);
  else {
    const context = { AmazonCategorySnapshots: snapshots };
    vm.runInNewContext(fs.readFileSync(require.resolve('../../selection-agent/vendor/amazon-categories.cjs'), 'utf8'), context);
    catalog = context.AmazonCategories;
  }
  const selection = createCategorySelection(catalog);
  const child = catalog.selection('DE', 'pl_child');
  assert.equal(child?.site, 'DE');
  assert.equal(child.categoryId, '123');
  assert.deepEqual(Array.from(child.path, part => part.id), ['pl_root', 'pl_child']);
  assert.equal(catalog.searchPage('DE', 'Test child').total, 2);
  assert.equal(selection.validate([child], 'DE').length, 0);
  assert.equal(selection.validate([child], 'US').length, 1);
  assert.equal(selection.toggle([child], 'pl_root', true, 'DE').length, 1);
  assert.equal(selection.isCovered([catalog.selection('DE', 'pl_root')], 'pl_child', 'DE'), true);
  assert.equal(selection.normalize([child, catalog.selection('DE', 'pl_other_child')], 'DE').length, 2,
    'two placements of the same category retain their separate paths');
  assert.equal(catalog.metadata('DE').sourceSite, 'DE');
  assert.equal(catalog.roots('JP').length, 0, 'a missing marketplace must never reuse US data');
  assert.equal(catalog.metadata('JP').availability, 'unavailable');
  if (owner === 'selection') {
    const methods = require('../../selection-agent/vendor/methods-core.cjs');
    assert.equal(methods.normalizeCategories([child], { platform: 'Amazon', site: '德国' }).length, 1);
    assert.equal(methods.normalizeCategories([child], { platform: 'Amazon', site: '美国' }).length, 0);
  }
});

test('the market form enables only the selected marketplace snapshot and lists every configured marketplace', () => {
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity) });
  const catalog = createAmazonCategories({ US: snapshot('US'), DE: snapshot('DE') });
  const Panel = require('../src/market-panel.cjs')({ createElement: h }, require('../src/market-fields.cjs'), Core.REGIONS, catalog);
  const locale = require('../locale/zh.json');
  const nodes = root => [root, ...root.children.filter(node => node && typeof node === 'object').flatMap(nodes)];
  for (const region of ['DE', 'JP']) {
    const tree = nodes(Panel({ t: key => locale[key] || key, form: { region }, onChange() {}, onSelectCategory() {} }));
    const selector = tree.find(node => node.props['data-testid'] === 'analysis-region');
    assert.equal(selector.children.length, 23);
    assert.ok(selector.children.every(option => !option.children[0].startsWith('region.')));
    assert.equal(Boolean(tree.find(node => node.props['data-testid'] === 'choose-category')), region === 'DE');
    assert.equal(Boolean(tree.find(node => node.props['data-testid'] === 'manual-category')), region === 'JP');
  }
});

test('bundled marketplace snapshots retain the original US bytes and category result fields', () => {
  const usBytes = fs.readFileSync(require.resolve('../data/category-snapshot.json'));
  assert.equal(createHash('sha256').update(usBytes).digest('hex'),
    '1a9690e1208914e3347a24f536ffaf62b94f6a9a9a3a65f18490b21681414759');
  const regional = JSON.parse(gunzipSync(fs.readFileSync(require.resolve('../../amazon-category-snapshots-20261021.json.gz'))));
  const browser = createAmazonCategories({ US: JSON.parse(usBytes), ...regional });
  const originalFields = Object.keys(browser.selection('US', browser.roots('US')[0].id)).sort();
  const selection = createCategorySelection(browser);
  for (const [site, data] of Object.entries(regional)) {
    const metadata = browser.metadata(site);
    assert.equal(metadata.status, 'ready', site);
    assert.equal(metadata.sourceSite, site);
    assert.ok(metadata.nodesCount > 10000);
    assert.equal(metadata.stats.fetchComplete, true);
    assert.equal(metadata.stats.metadataStable, true);
    const leaf = data.nodes.find(node => !node.hasChildren && node.parentId !== null);
    const selected = browser.selection(site, leaf.id);
    assert.deepEqual(Object.keys(selected).sort(), originalFields);
    assert.ok(selected.path.length > 1);
    assert.equal(selection.validate([selected], site).length, 0);
    assert.equal(selection.validate([selected], 'US').length, 1);
    assert.ok(browser.searchPage(site, leaf.name).items.some(node => node.id === leaf.id));
  }
});
