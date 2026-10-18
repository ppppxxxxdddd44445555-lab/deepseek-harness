import test from 'node:test';
import assert from 'node:assert/strict';
import { AdsService } from '../lib/service.mjs';
test('agent query uses the requested report range rather than the full sample period', async () => {
  const service = new AdsService({ dataset: { campaigns: [{ id: 'c1', storeId: 'us', currency: 'USD', spend: 70, sales: 350 }],
    performance: [{ view: 'campaigns', entityId: 'c1', storeId: 'us', currency: 'USD', date: '2026-10-12', spend: 40, sales: 200 }],
    rates: { USD: 1 }, range: { start: '2026-10-06', end: '2026-10-12' } } });
  const result = await service.dispatch('query', { scope: { storeId: 'us' }, view: 'campaigns', range: { start: '2026-10-12', end: '2026-10-12' } }, 'agent');
  assert.equal(result.rows[0].spend, 40); assert.equal(result.metrics.spend, 40);
});
const dataset = () => ({ stores: [{ id: 'us', currency: 'USD' }], campaigns: [
  { id: 'c1', storeId: 'us', adType: 'SP', name: '精准词', budget: 80, version: 1 }], adGroups: [],
  keywords: [], negatives: [], ads: [], searchTerms: [], targets: [], placements: [], logs: [] });
const service = options => new AdsService({ dataset: dataset(), mode: 'demo', operator: '张三', ...options });
test('a draft never changes campaign budget and records the current value', async () => {
  const app = service();
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui');
  assert.equal(app.data.campaigns[0].budget, 80); assert.equal(draft.before, 80); assert.equal(draft.after, 100);
});
test('a confirmed simulation changes only sample data and yields one local operation plus platform evidence', async () => {
  const app = service();
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui');
  const result = await app.dispatch('simulate', { draftId: draft.id }, 'ui');
  assert.equal(result.mode, 'demo'); assert.equal(app.data.campaigns[0].budget, 100);
  assert.equal(app.data.logs.length, 2); assert.equal(app.data.logs[0].actor, '张三');
  assert.equal(app.data.logs[0].after, 100);
});
test('the agent caller cannot approve a change even when holding a valid draft ID', async () => {
  const app = service();
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'agent');
  await assert.rejects(app.dispatch('simulate', { draftId: draft.id }, 'agent'), /USER_ONLY/);
  assert.equal(app.data.campaigns[0].budget, 80);
});
test('repeating the same confirmed draft does not execute it twice', async () => {
  const app = service();
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui');
  await app.dispatch('simulate', { draftId: draft.id }, 'ui');
  await app.dispatch('simulate', { draftId: draft.id }, 'ui');
  assert.equal(app.data.logs.length, 2); assert.equal(app.data.campaigns[0].version, 2);
});
test('an intervening edit makes a stale draft fail without modifying campaign data', async () => {
  const app = service();
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui');
  app.data.campaigns[0].budget = 90; app.data.campaigns[0].version = 2;
  await assert.rejects(app.dispatch('simulate', { draftId: draft.id }, 'ui'), /STALE_DRAFT/);
  assert.equal(app.data.campaigns[0].budget, 90);
});
test('unconnected mode rejects simulations and never fabricates a successful Amazon operation', async () => {
  const app = service({ mode: 'empty' });
  await assert.rejects(app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui'), /NOT_CONNECTED/);
});
test('invalid budget and unexpected field values fail before creating a draft', async () => {
  const app = service();
  await assert.rejects(app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: -10 }, 'ui'), /INVALID/);
  await assert.rejects(app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'credential', value: 'x' }, 'ui'), /INVALID/);
});
test('persist failure does not expose the modified state or successful result', async () => {
  const app = service({ persist: async () => { throw Error('disk full'); } });
  const draft = await app.dispatch('draft', { storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, 'ui');
  await assert.rejects(app.dispatch('simulate', { draftId: draft.id }, 'ui'), /disk full/);
  assert.equal(app.data.campaigns[0].budget, 80); assert.equal(app.data.logs.length, 0);
});
