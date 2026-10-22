import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateMetrics, buildTree, selectRows, mergeLogs, buildAiContext, rowsForRange } from '../core/index.mjs';

// Each fixture uses hand-derived values. These checks catch scope leakage,
// averaged percentages, false log merges, and ambiguous source attribution.
const scope = { storeId: 'us', adType: 'SP', campaignId: 'c1', adGroupId: 'g1' };
const data = {
  stores: [{ id: 'us', name: '美国店', currency: 'USD' }, { id: 'uk', name: '英国店', currency: 'GBP' }],
  campaigns: [{ id: 'c1', storeId: 'us', adType: 'SP', name: '精准活动', status: 'enabled', targetingType: 'manual' },
    { id: 'c2', storeId: 'uk', adType: 'SP', name: '英国活动', status: 'enabled' }],
  adGroups: [{ id: 'g1', campaignId: 'c1', storeId: 'us', name: '关键词投放组', status: 'enabled', targetingType: 'keyword' }],
  ads: [{ id: 'a1', ...scope }],
  keywords: [{ id: 'k1', ...scope, text: 'bottle' }, { id: 'k2', ...scope, text: 'steel bottle' }, { id: 'k3', ...scope, text: 'insulated bottle' },
    { id: 'k9', storeId: 'uk', campaignId: 'c2', adGroupId: 'g9', adType: 'SP', text: 'tea' }],
  targets: [], negatives: [{ id: 'n1', ...scope }], searchTerms: [], logs: [],
};
const flatten = nodes => nodes.flatMap(node => [node, ...flatten(node.children || [])]);
test('a date change recalculates the displayed entity metrics from daily facts', () => {
  const sample = { campaigns: [{ id: 'c1', storeId: 'us', currency: 'USD' }], performance: [
    { view: 'campaigns', entityId: 'c1', storeId: 'us', date: '2026-10-06', currency: 'USD', spend: 10, sales: 50, clicks: 5, impressions: 100, orders: 1 },
    { view: 'campaigns', entityId: 'c1', storeId: 'us', date: '2026-10-07', currency: 'USD', spend: 20, sales: 100, clicks: 10, impressions: 200, orders: 2 },
  ] };
  const rows = rowsForRange(sample, {}, 'campaigns', { start: '2026-10-07', end: '2026-10-07' });
  assert.equal(rows[0].spend, 20); assert.equal(rows[0].sales, 100); assert.equal(rows[0].clicks, 10);
});

test('aggregates ratios from total amounts rather than averaging campaign ACOS', () => {
  const result = aggregateMetrics([{ spend: 10, sales: 100, clicks: 20, impressions: 1000, orders: 2, totalSales: 200, currency: 'USD' },
    { spend: 90, sales: 100, clicks: 30, impressions: 1000, orders: 3, totalSales: 300, currency: 'USD' }]);
  assert.equal(result.acos, 50); assert.equal(result.roas, 2); assert.equal(result.cpc, 2);
  assert.equal(result.ctr, 2.5); assert.equal(result.cvr, 10); assert.equal(result.tacos, 20);
});
test('leaves ratios unknown when the denominator is zero', () => {
  const result = aggregateMetrics([{ spend: 20, sales: 0, clicks: 0, impressions: 0, orders: 0, currency: 'USD' }]);
  assert.equal(result.acos, null); assert.equal(result.cpc, null); assert.equal(result.cvr, null); assert.equal(result.tacos, null);
});
test('requires exchange rates rather than summing incompatible currencies', () => {
  assert.throws(() => aggregateMetrics([{ spend: 10, sales: 50, currency: 'GBP' }], { currency: 'USD' }), /exchange rate/i);
  assert.equal(aggregateMetrics([{ spend: 10, sales: 50, currency: 'GBP' }], { currency: 'USD', rates: { GBP: 1.25, USD: 1 } }).spend, 12.5);
});
test('tree reaches concrete ad group and contains scoped ads, keywords, negatives, search terms and logs', () => {
  const tree = flatten(buildTree(data, { storeId: 'us' }));
  const group = tree.find(node => node.kind === 'adGroup' && node.scope.adGroupId === 'g1');
  assert.ok(group); assert.equal(group.name, '关键词投放组');
  assert.deepEqual(group.children.map(node => node.view), ['ads', 'keywords', 'negatives', 'searchTerms', 'logs']);
  assert.equal(group.children.find(node => node.view === 'keywords').count, 3);
  assert.equal(group.children.find(node => node.view === 'negatives').count, 1);
  assert.ok(tree.some(node => node.kind === 'groupStatus' && node.status === 'paused' && node.count === 0));
  const campaign = tree.find(node => node.kind === 'campaign');
  assert.ok(campaign.children.some(node => node.view === 'placements'));
});
test('leaf selection filters by both store and concrete group', () => {
  assert.deepEqual(selectRows(data, scope, 'keywords').map(row => row.id), ['k1', 'k2', 'k3']);
  assert.equal(flatten(buildTree(data, { storeId: 'us' })).some(node => node.scope.campaignId === 'c2'), false);
});

const local = (id, extra = {}) => ({ id, source: 'dsh', storeId: 'us', adType: 'SP', entityId: 'c1', campaignId: 'c1', field: 'budget',
  before: 80, after: 100, occurredAt: '2026-10-12T01:00:00Z', status: 'success', actor: '张三', origin: 'DSH', method: 'manual', ...extra });
const remote = (id, extra = {}) => ({ ...local(id), source: 'amazon', sourceEventId: id, actor: null, origin: null, occurredAt: '2026-10-12T01:00:03Z', ...extra });
test('deduplicates identical source events on repeated import and preserves both source evidence after correlation', () => {
  const a = local('l1', { correlationId: 'op1' }), b = remote('r1', { correlationId: 'op1' });
  const rows = mergeLogs([a, b, b]);
  assert.equal(rows.length, 1); assert.equal(rows[0].evidence.length, 2); assert.equal(rows[0].linkStatus, 'confirmed');
  assert.equal(rows[0].actor, '张三'); assert.equal(rows[0].origin, 'DSH');
});
test('preserves repeated 80 to 100 changes separated by a reversal', () => {
  const records = [local('l1', { correlationId: 'o1' }), remote('r1', { correlationId: 'o1' }),
    local('l2', { before: 100, after: 80, correlationId: 'o2' }), remote('r2', { before: 100, after: 80, correlationId: 'o2' }),
    local('l3', { correlationId: 'o3' }), remote('r3', { correlationId: 'o3' })];
  assert.equal(mergeLogs(records).length, 3);
});
test('does not collapse two competing local candidates into one platform change', () => {
  const rows = mergeLogs([local('l1'), local('l2'), remote('r1')]);
  assert.equal(rows.length, 3); assert.ok(rows.every(row => row.linkStatus === 'review'));
});
test('marks a unique heuristic match as inferred rather than confirmed', () => {
  const rows = mergeLogs([local('l1'), remote('r1')]);
  assert.equal(rows.length, 1); assert.equal(rows[0].linkStatus, 'inferred');
});
test('an upstream-only event does not invent the operator or classify it as console activity', () => {
  const row = mergeLogs([remote('r1')])[0];
  assert.equal(row.actor, null); assert.equal(row.origin, 'external_unknown');
});
test('missing before values and failed operations cannot become inferred matches', () => {
  assert.equal(mergeLogs([local('l1', { status: 'failed' }), remote('r1')]).length, 2);
  assert.equal(mergeLogs([local('l1'), remote('r1', { before: undefined })]).length, 2);
});
test('a matching correlation identity cannot hide conflicting changes', () => {
  const rows = mergeLogs([local('l1', { correlationId: 'op1' }), remote('r1', { correlationId: 'op1', after: 110 })]);
  assert.equal(rows.length, 2); assert.ok(rows.every(row => row.linkStatus === 'conflict'));
});
test('AI context records actual entity, date and sample-data source', () => {
  const result = buildAiContext({ data, scope, view: 'keywords', range: { start: '2026-10-06', end: '2026-10-12' }, mode: 'demo' });
  assert.equal(result.scope.adGroupId, 'g1'); assert.equal(result.rows.length, 3); assert.equal(result.dataSource.mode, 'demo');
  assert.equal(result.range.end, '2026-10-12');
});
test('campaign negatives exclude group negatives while a group leaf returns its own negatives', () => {
  const fixture = { ...data, negatives: [{ id: 'campaign-negative', storeId: 'us', adType: 'SP', campaignId: 'c1' },
    { id: 'group-negative', ...scope }] };
  assert.deepEqual(selectRows(fixture, { storeId: 'us', campaignId: 'c1' }, 'negatives').map(row => row.id), ['campaign-negative']);
  assert.deepEqual(selectRows(fixture, scope, 'negatives').map(row => row.id), ['group-negative']);
});
test('AI sees the same dated metrics and merged history as the selected page', () => {
  const fixture = { ...data, performance: [{ view: 'keywords', entityId: 'k1', storeId: 'us', date: '2026-10-12',
    currency: 'USD', spend: 4, sales: 20 }], logs: [local('l1', { correlationId: 'op1' }), remote('r1', { correlationId: 'op1' })] };
  const context = buildAiContext({ data: fixture, scope, view: 'keywords', range: { start: '2026-10-12', end: '2026-10-12' } });
  assert.equal(context.rows[0].spend, 4);
  assert.equal(buildAiContext({ data: fixture, view: 'logs' }).rows.length, 1);
});
test('AI respects an explicitly empty filtered row set', () => {
  const context = buildAiContext({ data, scope, view: 'keywords', selectedIds: [] });
  assert.equal(context.rowCount, 0); assert.deepEqual(context.rows, []);
});

test('AI receives the page currency totals before row truncation and only scoped exchange rates', () => {
  const fixture = { rates: { USD: 1, GBP: 1.25, EUR: 1.1 }, keywords: Array.from({ length: 21 }, (_, i) => ({
    id: String(i), storeId: i === 20 ? 'uk' : 'us', currency: i === 20 ? 'GBP' : 'USD', spend: 10, sales: 50,
  })) };
  const context = buildAiContext({ data: fixture, view: 'keywords', currency: 'USD' });
  assert.equal(context.rowCount, 21); assert.equal(context.rows.length, 20);
  assert.equal(context.rowsTruncated, true);
  assert.equal(context.metrics.spend, 212.5); assert.equal(context.metrics.sales, 1062.5);
  assert.equal(context.metrics.acos, 20);
  assert.deepEqual(context.exchangeRates, { USD: 1, GBP: 1.25 });
  const filtered = buildAiContext({ data: fixture, view: 'keywords', selectedIds: ['20'] });
  assert.equal(filtered.metrics.spend, 12.5); assert.equal(filtered.rowsTruncated, false);
  const empty = buildAiContext({ data: fixture, view: 'keywords', selectedIds: [] });
  assert.equal(empty.metrics.spend, null);
  assert.deepEqual(empty.exchangeRates, { USD: 1 });
});
test('product diagnosis combines advertising amounts while counting inventory only once per store and SKU', () => {
  const fixture = { ads: [{ id: 'a', storeId: 'us', sku: 'SKU-1', asin: 'ASIN-1', currency: 'USD', spend: 10, sales: 50, available: 145, dailyUnits: 16 },
    { id: 'b', storeId: 'us', sku: 'SKU-1', asin: 'ASIN-1', currency: 'USD', spend: 20, sales: 150, available: 145, dailyUnits: 16 }] };
  const products = rowsForRange(fixture, { storeId: 'us' }, 'products');
  assert.equal(products.length, 1); assert.equal(products[0].spend, 30); assert.equal(products[0].acos, 15);
  assert.equal(products[0].available, 145); assert.deepEqual(products[0].sourceAds, ['a', 'b']);
});
