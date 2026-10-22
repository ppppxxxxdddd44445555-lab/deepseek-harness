import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { createStudioService } from '../src/service.mjs';

test('ERP catalog linking preserves local groups and assets and reads current owner fields', async () => {
  const parent = resolve(tmpdir()), directory = await mkdtemp(join(parent, 'studio-catalog-'));
  assert.equal(dirname(directory), parent);
  let rows = [{ id: 'p1', name: 'ERP cup', sku: 'ERP-1', description: 'Confirmed detail', images: [] }];
  const source = async () => structuredClone(rows);
  let service;
  try {
    service = await createStudioService({ dataDir: directory, catalogSource: source, providers: { listModels: () => [], listActors: () => [] } });
    let view = await service.call('bootstrap');
    const next = structuredClone(view.state);
    next.assetProducts = [{ id: 'local', name: 'Local group' }];
    next.assets = [{ id: 'a1', name: 'Image', productId: 'local' }];
    await service.call('save', { base: view.state, next });
    assert.deepEqual((await service.call('productCatalog')).products, rows);
    view = await service.call('linkProduct', { id: 'p1' });
    const linked = view.state.assetProducts.find(p => p.erpProductId === 'p1');
    assert.equal(linked.name, 'ERP cup');
    assert.equal(view.state.assetProducts.find(p => p.id === 'local').name, 'Local group');
    assert.equal(view.state.assets[0].productId, 'local');
    rows[0].name = 'Renamed in ERP';
    view = await service.call('linkProduct', { id: 'p1' });
    assert.equal(view.state.assetProducts.filter(p => p.erpProductId === 'p1').length, 1);
    assert.equal(view.state.assetProducts.find(p => p.id === linked.id).name, 'Renamed in ERP');
    const changed = structuredClone(view.state);
    changed.assetProducts.find(p => p.id === linked.id).sku = 'Unauthorized edit';
    await assert.rejects(service.call('save', { base: view.state, next: changed }), { code: 'erp-product-readonly' });
    rows = [];
    await assert.rejects(service.call('linkProduct', { id: 'p1' }), { code: 'product-not-found' });
    await service.close();
    service = await createStudioService({ dataDir: directory, providers: { listModels: () => [], listActors: () => [] } });
    view = await service.call('bootstrap');
    assert.equal(view.state.assetProducts.find(p => p.id === linked.id).erpProductId, 'p1');
    assert.equal(view.state.assets.length, 1);
    await assert.rejects(service.call('productCatalog'), { code: 'product-catalog-unavailable' });
  } finally { await service?.close(); await rm(directory, { recursive: true, force: true }); }
});
