/** Brand tools share the ERP write owner and expose no generic mutation operation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/host/service.mjs';
import {createBrandTool} from '../src/host/brand-tool.mjs';

function fixture(t) {
  const table = () => {
    const rows = new Map();
    return {get: key => rows.get(key), put: async (key, value) => { rows.set(key, structuredClone(value)); }};
  };
  const tables = {business: table(), cache: table(), settings: table()};
  const service = createService({tables, collectorFactory: () => { throw Error('No external connector in brand tests'); }});
  t.after(() => service.dispose());
  const tool = createBrandTool(service);
  const call = args => tool.execute(args, {signal: new AbortController().signal});
  return {tables, service, call};
}

const create = {action: 'create', name: 'AI测试-品牌A', owner: '测试负责人', description: '测试品牌说明',
  status: '启用', expectedRevision: 0, requestId: 'brand-tool-test'};

test('brand creation is visible to the ERP page and survives reopening its service', async t => {
  const {tables, service, call} = fixture(t);
  assert.deepEqual(await call({action: 'list'}), {revision: 0, brands: []});
  const saved = await call(create);
  assert.equal(saved.revision, 1);
  assert.equal(saved.brand.owner, create.owner);
  assert.equal(saved.brand.description, create.description);
  assert.equal(saved.brand.status, '启用');
  assert.equal((await service.dispatch('read')).business.brands[0].id, saved.brand.id);
  const reopened = createService({tables});
  t.after(() => reopened.dispose());
  assert.equal((await reopened.dispatch('read')).business.brands[0].description, create.description);
  assert.deepEqual(Object.keys(saved).sort(), ['brand', 'revision']);
});

test('repeating a successful request does not duplicate a brand', async t => {
  const {call} = fixture(t);
  const first = await call(create);
  assert.deepEqual(await call(create), first);
  assert.equal((await call({action: 'list'})).brands.length, 1);
  await assert.rejects(call({...create, description: 'different payload'}), error => error.code === 'request-conflict');
  assert.equal((await call({action: 'list'})).brands[0].description, create.description);
});

test('stale versions, invalid fields and general mutations leave business state unchanged', async t => {
  const {call, service} = fixture(t);
  await call(create);
  await assert.rejects(call({...create, requestId: 'stale'}), error => error.code === 'revision-conflict');
  for (const args of [
    {...create, expectedRevision: 1, name: ' '}, {...create, owner: undefined},
    {...create, description: undefined}, {...create, status: 'arbitrary'},
    {...create, collection: 'settings'}, {...create, operation: {type: 'settings', settings: {nodePath: 'unsafe'}}},
    {...create, expectedRevision: -1}, {...create, requestId: ''}, {action: 'delete'},
  ]) await assert.rejects(call(args), error => error.code === 'validation' || error.name === 'ToolArgsError');
  assert.equal((await service.dispatch('read')).business.brands.length, 1);
});

test('failed durable writes and cancellation never report a saved brand', async t => {
  const {tables, call} = fixture(t);
  tables.business.put = async () => { throw Error('disk full'); };
  await assert.rejects(call(create), /disk full/);
  assert.deepEqual(await call({action: 'list'}), {revision: 0, brands: []});
  const tool = createBrandTool({dispatch() { throw Error('must not reach storage'); }});
  await assert.rejects(tool.execute(create, {signal: AbortSignal.abort()}), error => error.name === 'AbortError');
});

test('service teardown waits for a brand write already inside durable storage', async t => {
  const {tables, service, call} = fixture(t);
  let release, entered;
  const gate = new Promise(resolve => { release = resolve; });
  const started = new Promise(resolve => { entered = resolve; });
  const put = tables.business.put;
  tables.business.put = async (...args) => { entered(); await gate; await put(...args); };
  const saved = call(create);
  await started;
  let closed = false;
  const closing = service.dispose().then(() => { closed = true; });
  await Promise.resolve();
  assert.equal(closed, false);
  release();
  await closing;
  assert.equal((await saved).brand.owner, create.owner);
  await assert.rejects(call({action: 'list'}), error => error.code === 'closed');
});
