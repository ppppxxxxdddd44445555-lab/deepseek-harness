import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { withDeepSeekPlanner } from '../src/deepseek-planner.mjs';


function fixture({ answer, finish = 'stop', selection = { provider: 'deepseek', model: 'deepseek-chat', reasoningEffort: 'high' }, checkpoint = true } = {}) {
  const events = [], calls = [];
  let visualCalls = 0, checkpoints = 0;
  const sessions = {
    create() { return { id: 'audit-session', append(type, data, options) {
      if (['system/message', 'user/message', 'assistant/message'].includes(type)) assert.deepEqual(options, { surfaceOp: 'append' });
      events.push({ type, data });
    } }; },
    async flush() { return typeof checkpoint === 'function' ? checkpoint(++checkpoints) : checkpoint; },
  };
  const llm = {
    listProviders: () => [{ id: 'deepseek' }, { id: 'other' }],
    async prepareCall(config) {
      calls.push({ config });
      return { config, adapterDefaults: {}, async *stream(request) {
        assert.ok(events.some(event => event.type === 'user/message'), 'input is logged before dispatch');
        calls.at(-1).request = request;
        yield { type: 'text-delta', index: 0, text: answer ?? JSON.stringify({ title: '商品展示', shots: [{ prompt: '瓶身正面', narration: '', duration: 5 }] }) };
        yield { type: 'finish', reason: { kind: finish } };
      } };
    },
  };
  const legacy = {
    listModels: () => [{ id: 'minimax-text', provider: 'minimax', kind: 'text', configured: true }, { id: 'seedance', provider: 'seedance', kind: 'video', configured: true }],
    async planVideo() { visualCalls++; return { title: '视觉方案' }; },
  };
  const registry = withDeepSeekPlanner(legacy, { llm, selection: () => selection, sessions, maxTokens: 8192 });
  return { registry, calls, events, get visualCalls() { return visualCalls; } };
}

test('text planning uses the configured host DeepSeek route and logs request and result', async () => {
  const f = fixture();
  assert.deepEqual(f.registry.listModels().filter(model => model.kind === 'text').map(model => model.provider), ['deepseek']);
  const plan = await f.registry.planVideo({ prompt: '保留商品外观，不增加功效宣称', duration: 5 });
  assert.equal(plan.shots[0].duration, 5);
  assert.equal(f.calls[0].config.provider, 'deepseek');
  assert.equal(f.calls[0].config.reasoningEffort, 'high');
  assert.equal(f.calls[0].request.tools, undefined);
  assert.equal(f.visualCalls, 0);
  assert.equal(Object.hasOwn(f.events.find(event => event.type === 'request/header').data.header, 'adapterDefaults'), false, 'empty adapter defaults must be omitted from Session headers');
  const expected = JSON.parse(await readFile(new URL('./fixtures/deepseek-plan-request.json', import.meta.url), 'utf8'));
  assert.deepEqual({ config: f.calls[0].config, system: f.calls[0].request.system, user: JSON.parse(f.calls[0].request.messages[0].content[0].text) }, expected);
  assert.ok(f.events.some(event => event.type === 'assistant/message'));
  assert.equal(f.events.at(-1).data.reason.kind, 'completed');
});

test('DeepSeek plans persist editable scenes and their audit session through task reload', async t => {
  const { StudioStore } = await import('../src/storage.mjs');
  const { TaskEngine } = await import('../src/tasks.mjs');
  const directory = await mkdtemp(join(tmpdir(), 'olda-deepseek-plan-'));
  const f = fixture();
  let store = new StudioStore(directory);
  let engine = new TaskEngine({ store, providers: f.registry });
  t.after(async () => { await engine.close(); store.close(); await rm(directory, { recursive: true, force: true }); });
  engine.start();
  const submitted = engine.submit({ requestId: 'deepseek-plan', kind: 'video.plan', params: { video: { duration: 5, productInfo: '瓶子，仅展示外观' }, mode: 'amazon' } });
  await engine.waitForIdle();
  const task = engine.get(submitted.id);
  assert.equal(task.status, '已完成');
  assert.equal(task.plan.script[0].desc, '瓶身正面');
  assert.equal(task.plan.auditSessionId, 'audit-session');
  assert.equal(store.read().state.videoProjects[0].script[0].duration, 5);
  await engine.close(); store.close();
  store = new StudioStore(directory);
  engine = new TaskEngine({ store, providers: f.registry });
  engine.start(); await engine.waitForIdle();
  assert.deepEqual(engine.get(task.id).plan, task.plan);
  assert.equal(f.calls.length, 1, 'reopening completed plans must not resubmit');
});

test('reference-video analysis retains its existing vision provider', async () => {
  const f = fixture();
  await f.registry.planVideo({ frames: [{ url: 'data:image/png;base64,AA==' }], provider: 'minimax' });
  assert.equal(f.visualCalls, 1);
  assert.equal(f.calls.length, 0);
});

test('a non-DeepSeek host selection does not silently use MiniMax or another model', async () => {
  const f = fixture({ selection: { provider: 'other', model: 'other-model' } });
  assert.equal(f.registry.listModels().some(model => model.kind === 'text' && model.configured), false);
  await assert.rejects(f.registry.planVideo({ prompt: '商品展示', duration: 5 }), { code: 'deepseek-not-configured' });
  assert.equal(f.calls.length, 0);
  assert.equal(f.visualCalls, 0);
});

test('invalid or truncated plans fail without resubmission', async () => {
  for (const options of [{ answer: '不是 JSON' }, { finish: 'max-tokens' }, { answer: '{"title":"方案","shots":[{"prompt":"画面","narration":"","duration":6}]}' }]) {
    const f = fixture(options);
    await assert.rejects(f.registry.planVideo({ prompt: '商品展示', duration: 5 }), { code: 'invalid-plan' });
    assert.equal(f.calls.length, 1);
    assert.equal(f.events.at(-1).data.reason.kind, 'error');
  }
});

test('cancelled planning and failed input checkpoints never submit a model request', async () => {
  const f = fixture();
  const controller = new AbortController(); controller.abort();
  await assert.rejects(f.registry.planVideo({ prompt: '商品展示', duration: 5, signal: controller.signal }));
  assert.equal(f.calls.length, 0);
  const blocked = fixture({ checkpoint: false });
  await assert.rejects(blocked.registry.planVideo({ prompt: '商品展示', duration: 5 }), { code: 'plan-log-failed' });
  assert.equal(blocked.calls[0].request, undefined);
});

test('planner shutdown drains the final audit checkpoint before releasing host dependencies', async () => {
  const entering = Promise.withResolvers(), gate = Promise.withResolvers(), order = [];
  const f = fixture({ checkpoint: async count => {
    if (count === 2) { entering.resolve(); await gate.promise; order.push('saved'); }
    return true;
  } });
  const plan = f.registry.planVideo({ prompt: '商品展示', duration: 5 });
  await entering.promise;
  const closing = f.registry.closePlanner().then(() => order.push('closed'));
  gate.resolve();
  await Promise.all([plan, closing]);
  assert.deepEqual(order, ['saved', 'closed']);
  await assert.rejects(f.registry.planVideo({ prompt: '商品展示', duration: 5 }), { code: 'closed' });
});
