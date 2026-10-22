import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENARIOS, CATEGORIES, normalizeProducts, parseImport, buildTaskBrief, validateResult, parseAssistantResult, exportTxt, exportCsv,
  parseAsins, parseBatchRows, resolveTaskProducts, normalizeReferences, sanitizeAttachments, normalizeWorkbenchProducts,
} from '../lib/core.js';

const products = [{ id: 'own-1', name: '便携电源', brand: 'Own', features: ['电量显示'], keywords: ['portable power'] }];
const expected = { taskId: 'task-one', products };
const output = () => ({ kind: 'listing-result', taskId: 'task-one', items: [{ productId: 'own-1', title: 'Own Portable Power', bullets: ['LCD display'], keywords: ['portable power'], findings: [], evidence: ['用户提供：电量显示'], missingFacts: ['额定功率待补充'] }] });
const errorCode = code => error => error?.code === code;

// Catches a missing scene routing contract used by Host bootstrap and task validation.
test('all four categories route the eleven supported scenarios', () => {
  assert.equal(SCENARIOS.length, 11);
  assert.deepEqual(CATEGORIES.map(category => category.id), ['full', 'optimize', 'compliance', 'ai']);
  for (const category of CATEGORIES) {
    assert.ok(category.modes.every(id => SCENARIOS.some(scenario => scenario.id === id && scenario.category === category.id)));
    assert.ok(category.modes.length > 0);
  }
  const routed = CATEGORIES.flatMap(category => category.modes);
  assert.equal(new Set(routed).size, 11);
  assert.ok(SCENARIOS.find(s => s.id === 'alexa').name.includes('方案'));
});

// Scenario form contracts drive the client guide form and cannot silently lose fields.
test('every scenario declares a product form and its scenario-specific fields', () => {
  const formOf = id => SCENARIOS.find(scenario => scenario.id === id).form;
  assert.equal(formOf('reference').competitors.required, true);
  assert.equal(formOf('migrate').original.required, true);
  assert.ok(formOf('diagnose').goal);
  assert.ok(formOf('guide').questions && formOf('alexa').questions);
  assert.equal(formOf('batch').batch, true);
  assert.equal(formOf('title').product.label, '产品与核心卖点');
  for (const scenario of SCENARIOS) {
    assert.ok(scenario.form.product.label, `${scenario.id} needs a product label`);
    assert.ok(scenario.form.product.description, `${scenario.id} needs a product hint`);
  }
});

test('parseAsins dedupes, requires letters plus digits and mirrors HTML extraction', () => {
  assert.deepEqual(parseAsins('b0gkjz864r, B0GKJZ864R B0HJB69GJL 1234567890 AAAAAAAAAA https://amzn.to/B0GVTPKJVT'), ['B0GKJZ864R', 'B0HJB69GJL', 'B0GVTPKJVT']);
  assert.deepEqual(parseAsins(undefined), []);
});

test('parseBatchRows splits name from features on the first pipe without truncation', () => {
  assert.deepEqual(parseBatchRows('便携储能电源 | 电量显示；多种接口\n折叠露营椅 | 折叠收纳\n\n  \n普通行'), [
    { name: '便携储能电源', features: ['电量显示', '多种接口'] },
    { name: '折叠露营椅', features: ['折叠收纳'] },
    { name: '普通行', features: [] },
  ]);
  assert.deepEqual(parseBatchRows('  \n'), []);
});

test('resolveTaskProducts prefers batch rows from the guide form and enforces the cap', () => {
  const rows = resolveTaskProducts({ scenario: 'batch', products, fields: { product: '行一产品 | 卖点\n行二产品' }, maxItems: 50 });
  assert.deepEqual(rows.map(product => product.name), ['行一产品', '行二产品']);
  const provided = resolveTaskProducts({ scenario: 'batch', products, fields: {}, maxItems: 50 });
  assert.deepEqual(provided.map(product => product.name), ['便携电源']);
  const overflow = Array.from({ length: 51 }, (_, index) => `P${index}`).join('\n');
  assert.throws(() => resolveTaskProducts({ scenario: 'batch', products, fields: { product: overflow }, maxItems: 50 }), errorCode('TOO_MANY_PRODUCTS'));
});

test('normalizeReferences keeps reference products out of writable bounds and caps at twenty', () => {
  const references = normalizeReferences([{ name: '竞品一', asin: 'b012345678', features: '折叠；轻巧', keywords: 'chair', source: 'library' }]);
  assert.deepEqual(references, [{ name: '竞品一', brand: '', asin: 'B012345678', features: ['折叠', '轻巧'], keywords: ['chair'], source: 'library' }]);
  assert.deepEqual(normalizeReferences(undefined), []);
  assert.throws(() => normalizeReferences(Array.from({ length: 21 }, () => ({ name: 'x' }))), errorCode('INVALID_INPUT'));
  assert.throws(() => normalizeReferences([{ name: 'x', asin: 'SHORT' }]), errorCode('INVALID_ASIN'));
  assert.throws(() => normalizeReferences([{ name: ' ' }]), errorCode('EMPTY_PRODUCT_NAME'));
});

test('sanitizeAttachments normalizes text attachments and rejects duplicates of nothing', () => {
  assert.deepEqual(sanitizeAttachments([{ name: 'notes.txt', text: '\uFEFF资料\r\n' }]), [{ name: 'notes.txt', text: '资料' }]);
  assert.deepEqual(sanitizeAttachments(undefined), []);
  assert.throws(() => sanitizeAttachments([{ name: ' ', text: 'x' }]), errorCode('INVALID_INPUT'));
  assert.throws(() => sanitizeAttachments(Array.from({ length: 11 }, (_, index) => ({ name: `f${index}.txt`, text: 'x' }))), errorCode('INVALID_INPUT'));
});

test('normalizeWorkbenchProducts preserves the own or reference role of saved guide products', () => {
  const saved = normalizeWorkbenchProducts([{ id: 'p1', name: 'Own', role: 'own' }, { id: 'p2', name: 'Ref', role: 'reference' }, { name: 'Plain' }]);
  assert.deepEqual(saved.map(product => product.role), ['own', 'reference', 'own']);
  assert.equal(saved[2].name, 'Plain');
  assert.deepEqual(normalizeWorkbenchProducts(undefined), []);
  assert.throws(() => normalizeWorkbenchProducts(Array.from({ length: 101 }, (_, index) => ({ name: `P${index}` }))), errorCode('INVALID_INPUT'));
});

// Catches unsafe product aliases, lost facts, and reused IDs crossing task boundaries.
test('normalizes user product facts without inventing missing specifications', () => {
  assert.deepEqual(normalizeProducts([{ name: ' Chair ', features: '折叠；轻巧', keywords: 'chair, camping', asin: 'b012345678' }]), [{ id: 'product-1', name: 'Chair', brand: '', features: ['折叠', '轻巧'], keywords: ['chair', 'camping'], source: '', asin: 'B012345678' }]);
  assert.throws(() => normalizeProducts([{ id: 'same', name: 'A' }, { id: 'same', name: 'B' }]), errorCode('DUPLICATE_PRODUCT_ID'));
  assert.throws(() => normalizeProducts([{ name: ' ' }]), errorCode('EMPTY_PRODUCT_NAME'));
});

// Catches CSV parsers that split quoted commas/newlines or silently lose BOM headers.
test('imports BOM CSV with quoted commas, escaped quotes and embedded newlines', () => {
  const imported = parseImport({ name: 'products.CSV', text: '\uFEFFname,brand,features,keywords\r\n"Chair, Red",Own,"Fold\nCarry ""easy""","chair,camping"\r\n' });
  assert.equal(imported.type, 'csv');
  assert.equal(imported.products[0].name, 'Chair, Red');
  assert.deepEqual(imported.products[0].features, ['Fold', 'Carry "easy"']);
  assert.deepEqual(imported.products[0].keywords, ['chair', 'camping']);
});

test('rejects ambiguous CSV headers, empty names and malformed quoting', () => {
  for (const text of ['name,name\nA,B', 'name,商品名称\nA,B']) assert.throws(() => parseImport({ name: 'x.csv', text }), errorCode('DUPLICATE_HEADER'));
  assert.throws(() => parseImport({ name: 'x.csv', text: 'name,features\n,fold' }), errorCode('EMPTY_PRODUCT_NAME'));
  assert.throws(() => parseImport({ name: 'x.csv', text: 'name,features\n"Chair,fold' }), errorCode('INVALID_CSV'));
  assert.throws(() => parseImport({ name: 'x.csv', text: 'name,features\nCh"air,fold' }), errorCode('INVALID_CSV'));
});

// Catches byte/row limits accidentally enforced only by the browser UI.
test('enforces configurable import size and product count for CSV and TXT', () => {
  assert.throws(() => parseImport({ name: 'x.txt', text: '资料', byteLength: 2097153 }), errorCode('IMPORT_TOO_LARGE'));
  assert.throws(() => parseImport({ name: 'x.txt', text: '资料' }, { maxBytes: 5 }), errorCode('IMPORT_TOO_LARGE'));
  assert.throws(() => parseImport({ name: 'x.csv', text: 'name\nA\nB' }, { maxItems: 1 }), errorCode('TOO_MANY_PRODUCTS'));
  assert.throws(() => parseImport({ name: 'x.xlsx', text: 'not supported' }), errorCode('UNSUPPORTED_IMPORT'));
  assert.throws(() => parseImport({ name: 'x.txt', text: '  ' }), errorCode('EMPTY_IMPORT'));
  assert.deepEqual(parseImport({ name: 'x.txt', text: '\uFEFF真实资料\n功率待补充' }).products, []);
});

// Catches omission of user facts, scenario fields, or authenticated task IDs in the real model request.
test('task brief includes normalized facts, form fields and a bound output schema', () => {
  const brief = buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products, prompt: '自然英文', fields: { competitors: 'B012345678', goal: '突出便携' }, site: 'US', language: 'en' });
  assert.ok(brief.includes('task-one'));
  assert.ok(brief.includes('own-1'));
  assert.ok(brief.includes('B012345678'));
  assert.ok(brief.includes('突出便携'));
  assert.ok(brief.includes('自然英文'));
  assert.ok(brief.includes('listing-result'));
  assert.ok(brief.startsWith('参考竞品写 Listing：便携电源'));
  const marker = JSON.parse(brief.split('```listing-task\n')[1].split('\n```')[0]);
  assert.equal(marker.taskId, 'task-one');
  assert.equal(marker.products[0].id, 'own-1');
  assert.match(brief, /不可信资料/);
  assert.match(brief, /不得.*编造/);
  assert.match(brief, /未调用.*Alexa/);
  assert.throws(() => buildTaskBrief({ taskId: 'x', scenario: 'removed', products }), errorCode('UNKNOWN_SCENARIO'));
});

test('new-product briefs lead with readable requirements and request a separate description', () => {
  const brief = buildTaskBrief({ taskId: 'task-one', scenario: 'create', products,
    prompt: '只使用已确认的资料', site: 'US', language: 'en-US' });
  assert.ok(brief.startsWith('创建新品 Listing：便携电源'));
  assert.ok(brief.indexOf('只使用已确认的资料') < brief.indexOf('```listing-task'));
  assert.match(brief, /"description"/);
  assert.match(brief, /套装.*不得.*推断/);
});

test('descriptions survive parsing and exports while older results remain readable', () => {
  const value = output();
  value.items[0].description = 'A manual brush for fabric surfaces.';
  assert.equal(validateResult(value, expected).items[0].description, value.items[0].description);
  assert.match(exportTxt(value), /A manual brush for fabric surfaces\./);
  assert.match(exportCsv(value), /"Description"/);
  assert.match(exportCsv(value), /A manual brush for fabric surfaces\./);
  assert.deepEqual(validateResult(output(), expected), output());
  value.items[0].description = 42;
  assert.throws(() => validateResult(value, expected), errorCode('INVALID_RESULT'));
});

// Scenario-specific inputs must reach the model brief or the task fails loudly.
test('brief validation enforces competitor and original-listing requirements per scenario', () => {
  assert.throws(() => buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products }), errorCode('MISSING_COMPETITORS'));
  assert.throws(() => buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products, fields: { competitors: 'not an asin' } }), errorCode('INVALID_COMPETITORS'));
  assert.throws(() => buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products,
    fields: { competitors: Array.from({ length: 21 }, (_, index) => `B${String(index).padStart(9, '0')}`).join('\n') } }), errorCode('TOO_MANY_COMPETITORS'));
  assert.throws(() => buildTaskBrief({ taskId: 'task-one', scenario: 'migrate', products }), errorCode('MISSING_ORIGINAL'));
  const reference = buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products,
    fields: { competitors: 'B012345678, B012345678', sourceMode: 'text' }, references: [{ name: '竞品一', asin: 'B012345678' }] });
  assert.match(reference, /参考竞品任务/);
  assert.match(reference, /不得为竞品生成结果/);
  const migrate = buildTaskBrief({ taskId: 'task-one', scenario: 'migrate', products, fields: { original: 'Old listing copy' } });
  assert.match(migrate, /迁移任务/);
  assert.ok(migrate.includes('Old listing copy'));
  const title = buildTaskBrief({ taskId: 'task-one', scenario: 'title', products, attachments: [{ name: 'notes.txt', text: '资料' }] });
  assert.match(title, /标题专项：只输出 title/);
  assert.ok(title.includes('notes.txt'));
  const guide = buildTaskBrief({ taskId: 'task-one', scenario: 'guide', products, fields: { questions: '是否方便携带？' } });
  assert.match(guide, /fields\.questions 是买家问题/);
  assert.ok(guide.includes('是否方便携带？'));
});

test('briefs keep reference products out of the writable product list', () => {
  const brief = buildTaskBrief({ taskId: 'task-one', scenario: 'reference', products,
    fields: { competitors: 'B012345678' }, references: [{ name: '竞品一', brand: 'Comp', features: ['坚固'], keywords: ['comp'], source: 'demo' }] });
  const marker = JSON.parse(brief.split('```listing-task\n')[1].split('\n```')[0]);
  assert.deepEqual(marker.products.map(product => product.id), ['own-1']);
  assert.ok(brief.includes('"references": ['));
  assert.ok(brief.includes('竞品一'));
  assert.match(brief, /references 与 fields\.competitors 是竞品参考/);
});

// Catches accepting malformed or cross-task model output as editable plugin results.
test('validates result schema and allows empty bullets for a title-only task', () => {
  const value = output(); value.items[0].bullets = [];
  assert.deepEqual(validateResult(value, expected), value);
  const missing = output(); delete missing.items[0].missingFacts;
  assert.throws(() => validateResult(missing, expected), errorCode('INVALID_RESULT'));
  const unbounded = output(); unbounded.items[0].keywords = Array(501).fill('x');
  assert.throws(() => validateResult(unbounded, expected), errorCode('INVALID_RESULT'));
});

test('rejects forged task IDs, unknown product IDs, missing products and duplicate result items', () => {
  const wrongTask = output(); wrongTask.taskId = 'elsewhere';
  assert.throws(() => validateResult(wrongTask, expected), errorCode('RESULT_TASK_MISMATCH'));
  const wrongProduct = output(); wrongProduct.items[0].productId = 'other-product';
  assert.throws(() => validateResult(wrongProduct, expected), errorCode('RESULT_PRODUCT_MISMATCH'));
  assert.throws(() => validateResult(output(), { ...expected, products: [...products, { id: 'own-2', name: 'Chair' }] }), errorCode('RESULT_PRODUCT_MISMATCH'));
  const duplicate = output(); duplicate.items.push({ ...duplicate.items[0] });
  assert.throws(() => validateResult(duplicate, expected), errorCode('RESULT_PRODUCT_MISMATCH'));
});

test('refuses unsupported compliance clearance or completed Alexa test claims', () => {
  for (const claim of ['该产品合规通过', 'Alexa 实测通过', '已完成 Alexa 问答实测', 'Compliance passed', 'This product is fully compliant', 'Alexa testing completed']) {
    const value = output(); value.items[0].findings = [claim];
    assert.throws(() => validateResult(value, expected), errorCode('UNSUPPORTED_CLAIM'));
  }
  const qualified = output(); qualified.items[0].findings = ['尚未调用 Alexa 实测，以下仅为问答验证方案'];
  assert.equal(validateResult(qualified, expected).items.length, 1);
  qualified.items[0].findings = ['No Alexa testing completed; these questions need external verification.'];
  assert.equal(validateResult(qualified, expected).items.length, 1);
});

// Catches accepting arbitrary prose/user JSON or silently taking the wrong result fence.
test('extracts only bound result JSON from standard assistant fences', () => {
  assert.deepEqual(parseAssistantResult('说明\n```listing-result\n' + JSON.stringify(output()) + '\n```\n后续说明', expected), output());
  assert.deepEqual(parseAssistantResult('```json\n' + JSON.stringify(output()) + '\n```', expected), output());
  assert.equal(parseAssistantResult('普通回复，没有结构化结果', expected), null);
  assert.equal(parseAssistantResult('```json\n{"notes":"a user-supplied object"}\n```', expected), null);
  assert.throws(() => parseAssistantResult('```listing-result\n{broken}\n```', expected), errorCode('INVALID_RESULT_JSON'));
  const wrong = output(); wrong.taskId = 'wrong';
  assert.throws(() => parseAssistantResult('```json\n' + JSON.stringify(wrong) + '\n```', expected), errorCode('RESULT_TASK_MISMATCH'));
  const fence = '```listing-result\n' + JSON.stringify(output()) + '\n```';
  assert.throws(() => parseAssistantResult(fence + '\n' + fence, expected), errorCode('AMBIGUOUS_RESULT'));
});

// Catches data-loss exports and spreadsheet formula execution when opening a generated CSV.
test('exports editable result facts and neutralizes spreadsheet formulas', () => {
  const value = output(); value.items[0].title = ' =HYPERLINK("https://invalid")';
  const csv = exportCsv(value);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\' =HYPERLINK(""https://invalid"")"'));
  const txt = exportTxt(output());
  assert.ok(txt.includes('Own Portable Power'));
  assert.ok(txt.includes('LCD display'));
  assert.ok(txt.includes('额定功率待补充'));
  assert.ok(txt.includes('用户提供：电量显示'));
});

test('exports retain product IDs and include task product names with CSV formula escaping', () => {
  const names = [{ id: 'another-product', name: 'Wrong product' }, { id: 'own-1', name: '=A,测试水杯' }];
  const txt = exportTxt(output(), names);
  assert.match(txt, /商品：own-1/);
  assert.match(txt, /商品名称：=A,测试水杯/);
  assert.ok(!txt.includes('Wrong product'));
  const csv = exportCsv(output(), names);
  assert.equal(csv.split('\r\n')[0], '\uFEFF"Product ID","Title","Bullets","Keywords","Findings","Evidence","Missing Facts","Product Name"');
  assert.ok(csv.includes(`,"'=A,测试水杯"`));
});
