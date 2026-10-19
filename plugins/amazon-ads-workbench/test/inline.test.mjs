import test from 'node:test';
import assert from 'node:assert/strict';
import { AdsService } from '../lib/service.mjs';

const request = (entityType, entityId, field, value) => ({ storeId: 'us', entityType, entityId, field, value });
async function save(app, args) {
  const draft = await app.dispatch('draft', args, 'ui');
  await app.dispatch('simulate', { draftId: draft.id }, 'ui');
  return draft;
}
test('keyword and product bids update their own entity and log the parent scope', async () => {
  const app = new AdsService();
  for (const [type, id] of [['keywords', 'k1'], ['targets', 'pt1']]) {
    const draft = await save(app, request(type, id, 'bid', 1.23));
    const row = app.data[type].find(row => row.id === id);
    assert.equal(row.bid, 1.23);
    assert.equal(app.data.logs.at(-2).entityId, id);
    assert.equal(app.data.logs.at(-2).adGroupId, row.adGroupId);
    assert.equal(draft.entityType, type);
  }
});
test('placement percentage accepts zero and logs a percentage without changing base bids', async () => {
  const app = new AdsService(), before = app.data.keywords[0].bid;
  await save(app, request('placements', 'p1', 'adjustment', 60));
  await save(app, request('placements', 'p1', 'adjustment', 0));
  assert.equal(app.data.placements[0].adjustment, 0);
  assert.equal(app.data.keywords[0].bid, before);
  assert.equal(app.data.logs.at(-2).field, 'adjustment');
});
test('default bid and bidding strategy are editable independently of keyword bids', async () => {
  const app = new AdsService(), before = app.data.keywords[0].bid;
  await save(app, request('adGroups', 'g1', 'defaultBid', 0.9));
  await save(app, request('campaigns', 'c1', 'biddingStrategy', 'fixed'));
  assert.equal(app.data.adGroups[0].defaultBid, 0.9);
  assert.equal(app.data.campaigns[0].biddingStrategy, 'fixed');
  assert.equal(app.data.keywords[0].bid, before);
});
test('unsupported fields and invalid values are rejected before changing sample data', async () => {
  const app = new AdsService();
  for (const args of [request('keywords', 'k1', 'bid', 0), request('keywords', 'k1', 'bid', NaN),
    request('placements', 'p1', 'adjustment', -1), request('placements', 'p1', 'adjustment', 901),
    request('campaigns', 'c1', 'biddingStrategy', 'invalid'), request('keywords', 'k1', 'budget', 30),
    { ...request('keywords', 'k1', 'bid', 1), storeId: 'uk' }]) {
    await assert.rejects(app.dispatch('draft', args, 'ui'), /INVALID/);
  }
});
test('stale inline edits are rejected and repeated execution remains idempotent', async () => {
  const app = new AdsService();
  const args = request('keywords', 'k1', 'bid', 0.95);
  const draft = await app.dispatch('draft', args, 'ui');
  await save(app, { ...args, value: 1.1 });
  await assert.rejects(app.dispatch('simulate', { draftId: draft.id }, 'ui'), /STALE/);
  const current = await save(app, { ...args, value: 1.2 });
  const count = app.data.logs.length;
  await app.dispatch('simulate', { draftId: current.id }, 'ui');
  assert.equal(app.data.logs.length, count);
});
test('a failed save preserves keyword bid and logs', async () => {
  const app = new AdsService({ persist: async () => { throw Error('disk full'); } });
  const before = app.data.keywords[0].bid, count = app.data.logs.length;
  await assert.rejects(save(app, request('keywords', 'k1', 'bid', 1.2)), /disk full/);
  assert.equal(app.data.keywords[0].bid, before);
  assert.equal(app.data.logs.length, count);
});
