import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

async function fixture(t) {
  const module = await import('../src/storage.mjs').catch(error => {
    if (error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  });
  assert.equal(typeof module?.StudioStore, 'function', 'durable studio storage must be implemented');
  const scratch = resolve('tests/.tmp');
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(join(scratch, 'oldaai-storage-'));
  const store = new module.StudioStore(root);
  t.after(() => { store.close(); rmSync(root, { recursive: true, force: true }); });
  return { store, root, StudioStore: module.StudioStore };
}

test('products and folder membership survive closing and reopening the database', async t => {
  const { store, root, StudioStore } = await fixture(t);
  const first = store.read();
  assert.deepEqual(first.state.assets, []);
  assert.deepEqual(first.state.assetProducts, []);
  store.write({ ...first.state, assetProducts: [{ id: 'p1', name: '杯子', sku: '' }],
    assetFolders: { p1: [{ id: 'f1', name: '主图' }] },
    assets: [{ id: 'a1', name: 'cup.png', type: '图片', productId: 'p1', folderId: 'f1' }] }, first.revision);
  store.close();
  const reopened = new StudioStore(root);
  t.after(() => reopened.close());
  assert.equal(reopened.read().state.assetProducts[0].name, '杯子');
  assert.equal(reopened.read().state.assets[0].folderId, 'f1');
  reopened.close();
});

test('stale writes cannot overwrite a newer product edit', async t => {
  const { store } = await fixture(t);
  const initial = store.read();
  store.write({ ...initial.state, assetProducts: [{ id: 'p1', name: '新名称' }] }, initial.revision);
  assert.throws(() => store.write({ ...initial.state, assetProducts: [] }, initial.revision),
    error => error.code === 'revision-conflict');
  assert.equal(store.read().state.assetProducts[0].name, '新名称');
});

test('deleting a folder retains its files and cross-product moves clear folder membership', async t => {
  const { store } = await fixture(t);
  let snapshot = store.read();
  snapshot = store.write({ ...snapshot.state,
    assetProducts: [{ id: 'p1', name: '杯子' }, { id: 'p2', name: '水壶' }],
    assetFolders: { p1: [{ id: 'f1', name: '场景' }], p2: [] },
    assets: [{ id: 'a1', name: 'one.png', type: '图片', productId: 'p1', folderId: 'f1' }] }, snapshot.revision);
  snapshot = store.write({ ...snapshot.state, assetFolders: { p1: [], p2: [] } }, snapshot.revision);
  assert.equal(snapshot.state.assets.length, 1);
  assert.equal(snapshot.state.assets[0].folderId, null);
  snapshot = store.write({ ...snapshot.state, assets: [{ ...snapshot.state.assets[0], productId: 'p2', folderId: 'f1' }] }, snapshot.revision);
  assert.equal(snapshot.state.assets[0].productId, 'p2');
  assert.equal(snapshot.state.assets[0].folderId, null);
});

test('invalid product data rejects atomically without changing saved content', async t => {
  const { store } = await fixture(t);
  let saved = store.read();
  saved = store.write({ ...saved.state, assetProducts: [{ id: 'p1', name: '保留原资料' }] }, saved.revision);
  assert.throws(() => store.write({ ...saved.state, assetProducts: [{ id: 'p1', name: '  ' }] }, saved.revision));
  assert.equal(store.read().revision, saved.revision);
  assert.equal(store.read().state.assetProducts[0].name, '保留原资料');
});

test('real binary files persist with safe names and are read by stable file ID', async t => {
  const { store } = await fixture(t);
  const bytes = Buffer.from([0, 255, 7, 8, 42]);
  const file = store.putFile({ name: '../../原视频.mp4', mime: 'video/mp4', bytes });
  assert.equal(file.name, '原视频.mp4');
  assert.equal(file.size, 5);
  assert.deepEqual(store.readFile(file.id).bytes, bytes);
  assert.deepEqual(readFileSync(store.filePath(file.id)), bytes);
  assert.throws(() => store.filePath('../outside'), error => error.code === 'file-not-found');
});

test('three-way saves preserve server-created assets while applying user edits', async t => {
  const { store } = await fixture(t);
  const base = store.read().state;
  store.write({ ...base, assets: [{ id: 'server-result', name: '真实生成.png', type: '图片' }] }, store.read().revision);
  const merged = store.mergeWrite(base, { ...base, brand: { ...base.brand, name: '我的品牌' } });
  assert.equal(merged.state.brand.name, '我的品牌');
  assert.equal(merged.state.assets[0].id, 'server-result');
});

test('concurrent edits to the same field return a conflict instead of losing a change', async t => {
  const { store } = await fixture(t);
  const base = store.read().state;
  store.write({ ...base, brand: { ...base.brand, name: '其他窗口的新名称' } }, store.read().revision);
  assert.throws(() => store.mergeWrite(base, { ...base, brand: { ...base.brand, name: '当前窗口名称' } }),
    error => error.code === 'state-conflict');
  assert.equal(store.read().state.brand.name, '其他窗口的新名称');
});
