import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoData } from '../core/demo.mjs';
test('sample child target and placement reports reconcile to their campaign totals', () => {
  const data = createDemoData();
  for (const campaign of data.campaigns) {
    const targets = [...data.keywords, ...data.targets].filter(row => row.campaignId === campaign.id);
    const placements = data.placements.filter(row => row.campaignId === campaign.id);
    for (const rows of [targets, placements].filter(rows => rows.length)) {
      for (const field of ['spend', 'sales', 'clicks', 'orders', 'impressions'])
        assert.ok(Math.abs(rows.reduce((sum, row) => sum + row[field], 0) - campaign[field]) < .02, campaign.id + ': ' + field);
    }
  }
});
