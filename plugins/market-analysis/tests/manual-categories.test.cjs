'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../src/core.cjs');
const Fields = require('../src/market-fields.cjs');
const State = require('../src/ui-state.cjs');
const { createAmazonCategories } = require('../src/amazon-category-data.cjs');
const { createCategorySelection } = require('../src/category-selection.cjs');
const Methods = require('../../selection-agent/vendor/methods-core.cjs');

test('manual market categories provide a subject and survive history restoration without snapshot records', () => {
  const categories = createAmazonCategories(null), selection = createCategorySelection(categories);
  const manualCategoryText = 'ペット用品 > 携帯用ボウル\nhttps://www.amazon.co.jp/gp/bestsellers/pet-supplies';
  const brief = State.normalizeMarketBrief(Core, Fields, categories,
    { type: 'market', region: 'JP', query: '', manualCategoryText, listingSample: 200, headListings: 20 }, selection);
  assert.equal(brief.query, 'ペット用品 > 携帯用ボウル');
  assert.equal(brief.manualCategoryText, manualCategoryText);
  assert.deepEqual(brief.categories, []);
  const restore = State.createUiStateNormalizer(Core, Fields, categories, selection);
  const restored = restore({ history: [{ id: 'manual-task', brief, prompt: 'TEST', status: 'submitted',
    submittedAt: '2026-10-21T00:00:00Z', sessionId: 'manual-session' }] });
  assert.equal(restored.history[0].brief.manualCategoryText, manualCategoryText);
  assert.equal(restored.history[0].brief.listingSample, 200);
  assert.equal(restored.history[0].brief.headListings, 20);
});

test('manual categories reject oversized or non-text research material', () => {
  for (const manualCategoryText of [123, 'x'.repeat(501), Array(21).fill('category').join('\n')]) {
    assert.throws(() => Fields.normalizeMarketOptions({ manualCategoryText }), RangeError);
  }
});

test('manual selection categories remain unverified material in generated drafts and saved preferences', () => {
  const draft = Methods.createDraftSession();
  draft.update(Methods.changeMarket(draft.getConfig(), 'Amazon', '日本'));
  draft.update({ manualCategoryText: 'ペット用品 > 携帯用ボウル\n123456' });
  const prompt = Methods.generatePrompt(draft.getConfig());
  assert.match(prompt, /手动.*未核验/);
  assert.match(prompt, /ペット用品/);
  assert.deepEqual(draft.getConfig().categories, []);
  const saved = draft.accept();
  assert.equal(Methods.createDraftSession(saved).getConfig().manualCategoryText, draft.getConfig().manualCategoryText);
  assert.equal(Methods.changeMarket(draft.getConfig(), 'Amazon', '美国').manualCategoryText, '');
});


test('manual category form labels and request data match the recorded output', () => {
  const fs = require('node:fs');
  const Panel = require('../src/market-panel.cjs');
  const Reports = require('../src/report-projection.cjs');
  const Audit = require('../src/report-audit.cjs');
  const h = (type, props, ...children) => ({type, props: props || {}, children: children.flat(Infinity)});
  const nodes = root => [root, ...root.children.filter(node => node && typeof node === 'object').flatMap(nodes)];
  const categories = createAmazonCategories(null);
  const form = {type:'market', region:'JP', query:'旅行碗', manualCategoryText:'ペット用品 > 携帯用ボウル'};
  const output = {};
  for (const lang of ['zh', 'en']) {
    const locale = require('../locale/' + lang + '.json');
    let changed;
    const tree = nodes(Panel({createElement:h}, Fields, Core.REGIONS, categories)({
      form, t:key=>locale[key] || key, onChange:(key,value)=>{changed={key,value};}
    }));
    const manual = tree.find(node=>node.props['data-testid']==='manual-category');
    manual.props.onChange({target:{value:'123456'}});
    assert.deepEqual(changed,{key:'manualCategoryText',value:'123456'});
    output[lang] = {label:manual.props['aria-label'], hint:manual.props.placeholder,
      note:tree.find(node=>node.props.className==='ma-category-source-label').children[0]};
  }
  const brief = State.normalizeMarketBrief(Core,Fields,categories,form,createCategorySelection(categories));
  const prompt = Reports.buildNativeReportPrompt({prompt:'TEST',brief,analysisId:'manual-snapshot'});
  const request = JSON.parse(prompt.split('<dsh-market-analysis-request>')[1].split('</dsh-market-analysis-request>')[0]);
  assert.deepEqual(request.brief, brief);
  output.request = {manualCategoryText:brief.manualCategoryText, categories:brief.categories,
    requested:Audit.normalizeAudit({verification:'unverified',coverage:[]},brief).requested.manualCategoryText};
  assert.deepEqual(output, JSON.parse(fs.readFileSync(require.resolve('./fixtures/manual-categories.expected.json'),'utf8')));
});
