import test from 'node:test';
import assert from 'node:assert/strict';
import { createProductLibrary } from '../src/host/product-library.mjs';

test('the GUI product catalog returns basic fields without costs or candidate research', async () => {
  const rows = [{ id: 'p1', name: 'Cup', sku: 'C-1', status: '开发中', material: 'Steel', images: ['/cup'], cost: 99, selectionOrigins: [{ research: 'private' }] },
    { id: 'p2', name: 'Archived', archivedAt: '2026-10-01' }, { id: 'p3', name: 'Disabled', status: '停用' }];
  const calls = [];
  const library = createProductLibrary({ dispatch: async (...args) => { calls.push(args); return { business: { products: rows } }; } });
  const list = await library.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].material, 'Steel');
  assert.equal(list[0].cost, undefined);
  assert.equal(list[0].selectionOrigins, undefined);
  list[0].images.push('/changed');
  assert.deepEqual(rows[0].images, ['/cup']);
  assert.equal((await library.get('p2')).archived, true);
  assert.equal(await library.get('missing'), null);
  assert.ok(calls.every(([operation]) => operation === 'read'));
});
