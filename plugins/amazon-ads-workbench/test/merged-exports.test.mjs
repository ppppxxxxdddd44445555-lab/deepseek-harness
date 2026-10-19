import test from 'node:test';
import assert from 'node:assert/strict';
import { configuredReports } from '../core/export-config.mjs';
import { liveData } from '../lib/live-model.mjs';

test('real SP exports omit unsupported ad types and retain unknown metrics', () => {
  const data = { ...liveData(), range: { start: '2026-10-10', end: '2026-10-12' },
    stores: [{ id: '123', currency: 'USD', name: 'Fixture store' }],
    campaigns: [{ id: 'c', storeId: '123', adType: 'SP', currency: 'USD', live: true, name: 'SP campaign', budget: 10 }] };
  const reports = configuredReports(data, { scope: { storeId: '123' }, range: data.range, currency: 'USD', sample: false });
  assert.deepEqual(reports.find(report => report.id === 'types').rows.map(row => row.adType), ['SP']);
  const row = reports.find(report => report.id === 'campaigns').rows[0];
  assert.equal(row.spend, null); assert.equal(row.sales, null); assert.equal(row.budget, 10);
  assert.equal(reports.find(report => report.id === 'budget').rows.length, 0);
});
