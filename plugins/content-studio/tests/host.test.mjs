import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

let api = {};
try { api = await import('../index.js'); }
catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }

function captureContext({ withTools = false } = {}) {
  const routes = new Map();
  const channels = new Map();
  const cleanups = [];
  const tools = new Map();
  const listeners = new Map();
  let unregisters = 0;
  return {
    ctx: {
      effect(setup) { const cleanup = setup(); if (cleanup) cleanups.push(cleanup); return cleanup; },
      on(event, handler) { listeners.set(event, handler); return () => listeners.delete(event); },
      ...(withTools ? { tools: { register(tool) { tools.set(tool.name, tool); return () => tools.delete(tool.name); } } } : {}),
      connection: {
        rpc: { handle(channel, handler) { channels.set(channel, handler); return async () => { unregisters++; channels.delete(channel); }; } },
        fetch: { register(route) { routes.set(route.path, route); return async () => { unregisters++; routes.delete(route.path); }; } },
      },
    },
    routes,
    channels,
    tools,
    listeners,
    async dispose() { for (const cleanup of cleanups.reverse()) await cleanup(); },
    unregisters: () => unregisters,
  };
}

function rpcFor(harness) {
  return async (operation, payload, signal) => {
    const response = await harness.routes.get('/api/oldaai/rpc').fetch(new Request('http://dsh.internal/api/oldaai/rpc', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ operation, payload }), signal }));
    return response.json();
  };
}

test('Host adapter exposes its real route mounting entry point', () => {
  assert.equal(typeof api.mountStudioHost, 'function');
});

test('desktop API bridge dispatches studio operations through an exact /api route', async () => {
  const harness = captureContext();
  harness.ctx.connection.rpc.handle = () => { throw new Error('Private channels require additional Host route ownership'); };
  await api.mountStudioHost(harness.ctx, { call: async (operation, payload) => ({ operation, payload }), close() {} });
  const route = harness.routes.get('/api/oldaai/rpc');
  assert.ok(route, 'Desktop only proxies /api routes');
  const response = await route.fetch(new Request('http://dsh.internal/api/oldaai/rpc', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ operation: 'bootstrap', payload: {} }) }));
  assert.deepEqual(await response.json(), { ok: true, value: { operation: 'bootstrap', payload: {} } });
  await harness.dispose();
});

test('private RPC only accepts supported studio operations and object payloads', async () => {
  const harness = captureContext();
  let accepted;
  await api.mountStudioHost(harness.ctx, {
    call(operation, payload, signal) { accepted = { operation, payload, signal }; return { products: [{ id: 'p1' }] }; },
    close() {},
  });
  const handler = rpcFor(harness);
  const controller = new AbortController();
  const signal = controller.signal;
  assert.deepEqual(await handler('bootstrap', {}, signal), { ok: true, value: { products: [{ id: 'p1' }] } });
  assert.equal(accepted.operation, 'bootstrap');
  controller.abort();
  assert.equal(accepted.signal.aborted, true);
  assert.equal((await handler('../../read', {}, signal)).error.code, 'oldaai/operation-invalid');
  assert.equal((await handler('save', [], signal)).error.code, 'oldaai/input-invalid');
  await harness.dispose();
});

test('declared studio failures preserve safe explanations and normalize business codes', async () => {
  const harness = captureContext();
  await api.mountStudioHost(harness.ctx, {
    call() { throw Object.assign(new Error('internal details'), { name: 'StudioError', code: 'revision-conflict', publicMessage: '资料已被修改，请刷新后重试。' }); },
    close() {},
  });
  const result = await rpcFor(harness)('save', {}, new AbortController().signal);
  assert.equal(result.error.code, 'oldaai/revision-conflict');
  assert.equal(result.error.message, '资料已被修改，请刷新后重试。');
  await harness.dispose();
});

test('RPC error response does not disclose arbitrary provider exceptions', async () => {
  const harness = captureContext();
  await api.mountStudioHost(harness.ctx, {
    call() { throw new Error('Bearer sk-secret-must-not-leak'); }, close() {},
  });
  const result = await rpcFor(harness)('submit', {}, new AbortController().signal);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'oldaai/internal');
  assert.doesNotMatch(JSON.stringify(result), /sk-secret|Bearer/);
  await harness.dispose();
});

test('file route streams actual file bytes and honors bounded, suffix, open, and invalid Range requests', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'oldaai-host-'));
  const path = join(directory, 'sample.mp4');
  await writeFile(path, Buffer.from('0123456789'));
  const harness = captureContext();
  await api.mountStudioHost(harness.ctx, {
    readFile(id) { assert.equal(id, 'asset-1'); return { metadata: { name: '产品视频.mp4', mime: 'video/mp4' }, path }; },
    close() {},
  });
  try {
    const route = harness.routes.get('/api/oldaai/file');
    for (const [range, status, body, contentRange] of [
      [undefined, 200, '0123456789', null],
      ['bytes=2-5', 206, '2345', 'bytes 2-5/10'],
      ['bytes=7-', 206, '789', 'bytes 7-9/10'],
      ['bytes=-3', 206, '789', 'bytes 7-9/10'],
      ['bytes=0-100', 206, '0123456789', 'bytes 0-9/10'],
      ['bytes=10-', 416, '', 'bytes */10'],
      ['bytes=', 416, '', 'bytes */10'],
      ['bytes=0-1,4-5', 416, '', 'bytes */10'],
      ['bytes=-0', 416, '', 'bytes */10'],
    ]) {
      const response = await route.fetch(new Request('http://dsh.internal/api/oldaai/file?id=asset-1', { headers: range ? { Range: range } : {} }));
      assert.equal(response.status, status, range);
      assert.equal(await response.text(), body, range);
      assert.equal(response.headers.get('content-range'), contentRange, range);
    }
    const head = await route.fetch(new Request('http://dsh.internal/api/oldaai/file?id=asset-1', { method: 'HEAD' }));
    assert.equal(head.headers.get('content-length'), '10');
    assert.equal(await head.text(), '');
    const invalid = await route.fetch(new Request('http://dsh.internal/api/oldaai/file'));
    assert.equal(invalid.status, 400);
  } finally {
    await harness.dispose();
    await rm(directory, { recursive: true, force: true });
  }
});

test('upload route provides streamed bytes and product association and enforces size during consumption', async () => {
  const harness = captureContext();
  let uploaded;
  await api.mountStudioHost(harness.ctx, {
    async upload(value) {
      const chunks = [];
      for await (const chunk of value.body) chunks.push(Buffer.from(chunk));
      uploaded = { ...value, bytes: Buffer.concat(chunks).toString() };
      return { id: 'new-asset' };
    },
    close() {},
  }, { maxUploadBytes: 5 });
  const route = harness.routes.get('/api/oldaai/upload');
  assert.equal(route.requestBody, 'streaming');
  const ok = await route.fetch(new Request('http://dsh.internal/api/oldaai/upload?name=sample.png&productId=p1&folderId=f1', {
    method: 'POST', headers: { 'content-type': 'image/png' }, body: new Blob(['12345']),
  }));
  assert.equal(ok.status, 201);
  assert.equal(uploaded.bytes, '12345');
  assert.equal(uploaded.productId, 'p1');
  assert.equal(uploaded.folderId, 'f1');
  assert.equal(uploaded.mime, 'image/png');
  const tooBig = await route.fetch(new Request('http://dsh.internal/api/oldaai/upload?name=large.png', { method: 'POST', body: new Blob(['123456']) }));
  assert.equal(tooBig.status, 413);
  await harness.dispose();
});

test('plugin disposal removes media, model-package and RPC routes before closing storage once', async () => {
  const harness = captureContext();
  let closed = 0;
  await api.mountStudioHost(harness.ctx, { close() { assert.equal(harness.channels.size, 0); assert.equal(harness.routes.size, 0); closed++; } });
  assert.deepEqual([...harness.routes.keys()].sort(), ['/api/oldaai/file', '/api/oldaai/import', '/api/oldaai/model-packages', '/api/oldaai/rpc', '/api/oldaai/upload']);
  await harness.dispose();
  assert.equal(harness.unregisters(), 5);
  assert.equal(closed, 1);
});

test('invalid upload configuration closes an already-created service', async () => {
  const harness = captureContext();
  let closed = false;
  await assert.rejects(() => api.mountStudioHost(harness.ctx, { close() { closed = true; } }, { maxUploadBytes: 0 }), /maxUploadBytes/);
  assert.equal(closed, true);
  assert.equal(harness.channels.size, 0);
});

test('failed route registration rolls back earlier routes and closes the service', async () => {
  const harness = captureContext();
  const register = harness.ctx.connection.fetch.register;
  harness.ctx.connection.fetch.register = route => {
    if (route.path === '/api/oldaai/file') throw new Error('route already exists');
    return register(route);
  };
  let closed = false;
  await assert.rejects(() => api.mountStudioHost(harness.ctx, { close() { closed = true; } }), /route already exists/);
  assert.equal(harness.routes.size, 0);
  assert.equal(harness.channels.size, 0);
  assert.equal(closed, true);
});

test('agent tool and UI use the same business entry point and preserve safe failures', async () => {
  const harness = captureContext({ withTools: true });
  const records = [];
  await api.mountStudioHost(harness.ctx, {
    call(operation, payload) {
      if (operation === 'save') records.push(payload.name);
      if (payload.invalid) throw { code: 'validation-failed', publicMessage: '请输入产品名称。' };
      return { records: [...records] };
    },
    close() {},
  });
  const tool = harness.tools.get('oldaai_studio');
  assert.ok(tool, 'studio tool must be registered');
  const exec = { signal: new AbortController().signal };
  const uiResult = await rpcFor(harness)('save', { name: 'UI' }, exec.signal);
  assert.deepEqual(uiResult.value.records, ['UI']);
  const toolResult = await tool.execute({ operation: 'save', payload: { name: 'Agent' } }, exec);
  assert.deepEqual(toolResult.value.records, ['UI', 'Agent']);
  assert.deepEqual(await tool.execute({ operation: 'bootstrap', payload: { invalid: true } }, exec),
    await rpcFor(harness)('bootstrap', { invalid: true }, exec.signal));
  const forbidden = await tool.execute({ operation: 'configureApiKey', payload: { key: 'bad' } }, exec);
  assert.equal(forbidden.error.code, 'oldaai/operation-invalid');
  assert.ok(!tool.parameters.properties.operation.enum.includes('productCatalog'));
  assert.throws(() => tool.execute({ operation: 'productCatalog', payload: {} }, exec), { code: 'oldaai/unsupported-operation' });
  assert.throws(() => tool.execute({ operation: 'linkProduct', payload: { id: 'p1' } }, exec), { code: 'oldaai/unsupported-operation' });
  assert.equal(tool.isConcurrencySafe({ operation: 'bootstrap' }), true);
  assert.equal(tool.isConcurrencySafe({ operation: 'save' }), false);
  await harness.dispose();
  assert.equal(harness.tools.size, 0);
  assert.equal(harness.listeners.size, 0);
});

test('paid agent actions ask through the host approval seam without overriding other denials', async () => {
  const harness = captureContext({ withTools: true });
  await api.mountStudioHost(harness.ctx, { call() {}, close() {} });
  const gate = harness.listeners.get('tools/pre-execute');
  assert.equal(typeof gate, 'function');
  for (const [operation, payload] of [['submit', { approved: true }], ['taskAction', { action: 'retry' }]]) {
    const decision = await gate({ name: 'oldaai_studio', arguments: { operation, payload } }, async () => ({ kind: 'allow' }));
    assert.equal(decision.kind, 'ask');
    assert.match(decision.displayReason.zh, /费用/);
  }
  const denied = { kind: 'deny', reason: 'deployment policy refuses' };
  assert.equal(await gate({ name: 'oldaai_studio', arguments: { operation: 'submit', payload: {} } }, async () => denied), denied);
  const upstreamAsk = { kind: 'ask', reason: 'prior approval' };
  assert.equal(await gate({ name: 'oldaai_studio', arguments: { operation: 'submit', payload: {} } }, async () => upstreamAsk), upstreamAsk);
  assert.deepEqual(await gate({ name: 'oldaai_studio', arguments: { operation: 'bootstrap', payload: {} } }, async () => ({ kind: 'allow' })), { kind: 'allow' });
  assert.deepEqual(await gate({ name: 'oldaai_studio', arguments: { operation: 'taskAction', payload: { action: 'cancel' } } }, async () => ({ kind: 'allow' })), { kind: 'allow' });
  assert.deepEqual(await gate({ name: 'other_tool', arguments: {} }, async () => ({ kind: 'allow' })), { kind: 'allow' });
  await harness.dispose();
});

test('raw backup import uses its own streaming entry and exposes an import failure without saving state', async () => {
  const harness = captureContext();
  let imported;
  let saves = 0;
  await api.mountStudioHost(harness.ctx, {
    call() { saves++; },
    async importFile(value) {
      const chunks = [];
      for await (const chunk of value.body) chunks.push(Buffer.from(chunk));
      imported = { name: value.name, mime: value.mime, bytes: Buffer.concat(chunks).toString() };
      throw { code: 'backup-invalid', publicMessage: '备份文件校验失败。' };
    },
    close() {},
  });
  const route = harness.routes.get('/api/oldaai/import');
  assert.ok(route, 'backup import must have a separate endpoint');
  assert.equal(route.requestBody, 'streaming');
  const response = await route.fetch(new Request('http://dsh.internal/api/oldaai/import?name=backup.zip', { method: 'POST', headers: { 'content-type': 'application/zip' }, body: new Blob(['ZIP']) }));
  assert.deepEqual(imported, { name: 'backup.zip', mime: 'application/zip', bytes: 'ZIP' });
  assert.equal((await response.json()).error.code, 'oldaai/backup-invalid');
  assert.equal(saves, 0);
  await harness.dispose();
});

test('Host resolves visual model and explicit approved-asset JSON without inventing actors or exposing environment secrets', () => {
  assert.equal(typeof api.resolveHostOptions, 'function', 'Host configuration parsing must be implemented');
  const actor = { index: 2, id: 'test-presenter', name: '测试出镜人', assetId: 'asset-TEST_PLACEHOLDER_NOT_REAL' };
  const approved = { kind: 'video', assetId: 'asset-TEST_PLACEHOLDER_VIDEO' };
  const config = { dataDir: 'tests/.tmp/config-only', providers: { ark: { enabled: true, avatars: JSON.stringify([actor]), approvedAssets: JSON.stringify([approved]) } } };
  const result = api.resolveHostOptions(config, { OLDAAI_MINIMAX_VISION_MODEL: 'test-vision-model', OLDAAI_FFMPEG_PATH: 'test-ffmpeg-path', MINIMAX_API_KEY: 'TEST_ENV_SECRET_MUST_STAY_OUT' });
  assert.deepEqual(result.providerConfig.ark.avatars, [actor]);
  assert.deepEqual(result.providerConfig.ark.approvedAssets, [approved]);
  assert.equal(result.providerConfig.minimax.visionModel, 'test-vision-model');
  assert.equal(result.ffmpegPath, 'test-ffmpeg-path');
  assert.equal(typeof config.providers.ark.avatars, 'string', 'configuration input remains untouched');
  assert.doesNotMatch(JSON.stringify(result), /TEST_ENV_SECRET_MUST_STAY_OUT/);
  const empty = api.resolveHostOptions({ dataDir: 'tests/.tmp/config-only' }, {});
  assert.deepEqual(empty.providerConfig.ark.avatars, []);
  assert.deepEqual(empty.providerConfig.ark.approvedAssets, []);
  assert.deepEqual(empty.plannerLimits, { maxTokens: 16384, timeoutMs: 120000 });
  for (const invalid of [{ planMaxTokens: 10 }, { planTimeoutMs: 0 }, { planMaxTokens: '8192' }]) {
    assert.throws(() => api.resolveHostOptions({ dataDir: 'tests/.tmp/config-only', ...invalid }, {}), { code: 'oldaai/config-invalid' });
  }
});

test('Host rejects malformed or ambiguous approved-asset configuration before opening business storage', () => {
  for (const providers of [
    { ark: { avatars: 'TEST_BAD_JSON_DO_NOT_ECHO' } },
    { ark: { avatars: '{}' } },
    { ark: { avatars: [{ index: 6, id: 'a', name: '测试', assetId: 'asset-TEST_PLACEHOLDER' }] } },
    { ark: { avatars: [{ index: 0, id: 'a', name: '测试', assetId: 'file:///C:/photo.png' }] } },
    { ark: { avatars: [{ index: 0, id: 'a', name: '测试一', assetId: 'asset-TEST_ONE' }, { index: 0, id: 'b', name: '测试二', assetId: 'asset-TEST_TWO' }] } },
    { ark: { approvedAssets: [{ kind: 'script', assetId: 'asset-TEST_PLACEHOLDER' }] } },
  ]) {
    assert.throws(() => api.resolveHostOptions({ dataDir: 'tests/.tmp/config-only', providers }, {}), error => {
      assert.equal(error.code, 'oldaai/config-invalid');
      assert.doesNotMatch(error.publicMessage, /TEST_BAD_JSON_DO_NOT_ECHO|file:\/\/\/C:/);
      return true;
    });
  }
});
