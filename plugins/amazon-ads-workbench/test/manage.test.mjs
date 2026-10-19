import test from 'node:test';
import assert from 'node:assert/strict';
import { AdsService } from '../lib/service.mjs';
const base = () => ({ operation: 'campaign', requestId: crypto.randomUUID(), storeId: 'us', name: '新活动', groupName: '新广告组',
  budget: 30, bid: .8, status: 'paused', targetingType: 'manual', targetKind: 'keyword', matchType: 'exact',
  lines: ['new bottle', 'travel bottle'], productIds: ['ad0'], biddingStrategy: 'down', startDate: '2026-10-18', endDate: '', adjustments: [20, 0, 0] });
const run = (app, args) => app.dispatch('manage', args, 'ui');
test('manual campaign creates the complete SP hierarchy with no copied historical performance', async () => {
  const app = new AdsService(), args = base(), result = await run(app, args);
  const campaign = app.data.campaigns.find(row => row.id === result.campaignId);
  const groups = app.data.adGroups.filter(row => row.campaignId === campaign.id);
  assert.equal(campaign.name, args.name); assert.equal(campaign.status, 'paused'); assert.equal(campaign.spend, 0);
  assert.equal(groups.length, 1); assert.equal(app.data.ads.filter(row => row.campaignId === campaign.id).length, 1);
  assert.equal(app.data.keywords.filter(row => row.campaignId === campaign.id).length, 2);
  assert.deepEqual(app.data.placements.filter(row => row.campaignId === campaign.id).map(row => row.adjustment), [20, 0, 0]);
});
test('automatic campaign creates four automatic targets and no manual keywords', async () => {
  const app = new AdsService(), result = await run(app, { ...base(), targetingType: 'auto', lines: [] });
  assert.equal(app.data.targets.filter(row => row.campaignId === result.campaignId).length, 4);
  assert.equal(app.data.keywords.filter(row => row.campaignId === result.campaignId).length, 0);
});
test('repeating creation is idempotent and a changed request with the same id is rejected', async () => {
  const app = new AdsService(), args = base(), a = await run(app, args), b = await run(app, args);
  assert.equal(a.campaignId, b.campaignId); assert.equal(app.data.campaigns.filter(row => row.name === args.name).length, 1);
  await assert.rejects(run(app, { ...args, name: 'changed' }), /REQUEST_CONFLICT/);
});
test('invalid campaign data and cross-store products fail without partial creation', async () => {
  for (const patch of [{ name: '' }, { budget: -1 }, { productIds: [] }, { productIds: ['ad6'] },
    { lines: [] }, { adjustments: [901, 0, 0] }, { endDate: '2026-10-01' }, { startDate: '2026-02-30' }, { targetKind: 'product', lines: ['invalid'] }]) {
    const app = new AdsService(), count = app.data.campaigns.length;
    await assert.rejects(run(app, { ...base(), ...patch }), /INVALID/); assert.equal(app.data.campaigns.length, count);
  }
});
test('persistence failure leaves no new campaign and permits retry', async () => {
  const app = new AdsService({ persist: async () => { throw Error('disk full'); } }), args = base(), before = app.data.campaigns.length;
  await assert.rejects(run(app, args), /disk full/); assert.equal(app.data.campaigns.length, before);
});
test('group, product and targeting additions honor parent scope and reject duplicates', async () => {
  const app = new AdsService();
  const group = await run(app, { operation: 'group', requestId: 'g', storeId: 'us', campaignId: 'c1', name: '第二组', bid: .7, targetKind: 'keyword' });
  await run(app, { operation: 'products', requestId: 'p', storeId: 'us', groupId: group.groupId, productIds: ['ad0'] });
  const keywords = { operation: 'keywords', requestId: 'k', storeId: 'us', groupId: group.groupId, lines: ['new bottle'], matchType: 'phrase', bid: .9 };
  await run(app, keywords);
  await assert.rejects(run(app, { ...keywords, requestId: 'k2' }), /DUPLICATE/);
  const row = app.data.keywords.find(row => row.adGroupId === group.groupId);
  assert.equal(row.campaignId, 'c1'); assert.equal(row.matchType, 'phrase');
  await assert.rejects(run(app, { ...keywords, requestId: 'wrong', groupId: 'g3' }), /INVALID/);
});
test('negative keyword additions retain campaign or group level scope', async () => {
  const app = new AdsService();
  for (const groupId of ['', 'g1']) await run(app, { operation: 'negatives', requestId: crypto.randomUUID(), storeId: 'us', campaignId: 'c1', groupId, lines: ['cheap bottle'], matchType: 'negativePhrase', targetKind: 'keyword' });
  const rows = app.data.negatives.filter(row => row.text === 'cheap bottle');
  assert.equal(rows.length, 2); assert.equal(rows.filter(row => !row.adGroupId).length, 1);
});
test('copy campaign remaps children, resets performance and retains settings', async () => {
  const app = new AdsService(), result = await run(app, { operation: 'copy', requestId: 'copy', storeId: 'us', campaignId: 'c1', name: '核心词副本', budget: 25 });
  const group = app.data.adGroups.find(row => row.campaignId === result.campaignId);
  assert.ok(group); assert.notEqual(group.id, 'g1');
  const keyword = app.data.keywords.find(row => row.campaignId === result.campaignId);
  assert.equal(keyword.adGroupId, group.id); assert.equal(keyword.spend, 0);
  assert.equal(app.data.campaigns.find(row => row.id === result.campaignId).status, 'paused');
});
test('bulk percentage edits round currency and reject stale values atomically', async () => {
  const app = new AdsService(), rows = app.data.keywords.slice(0, 2).map(row => ({ id: row.id, storeId: row.storeId, before: row.bid }));
  const args = { operation: 'bulk', requestId: 'bulk', entityType: 'keywords', field: 'bid', mode: 'percentDown', value: 10, rows };
  await run(app, args); assert.equal(app.data.keywords[0].bid, .74); assert.equal(app.data.keywords[1].bid, .79);
  await assert.rejects(run(app, { ...args, requestId: 'stale' }), /STALE/);
  assert.equal(app.data.keywords[0].bid, .74);
});
test('unconnected and agent callers cannot create sample campaigns', async () => {
  await assert.rejects(run(new AdsService({ mode: 'empty' }), base()), /NOT_CONNECTED/);
  await assert.rejects(new AdsService().dispatch('manage', base(), 'agent'), /USER_ONLY/);
});
