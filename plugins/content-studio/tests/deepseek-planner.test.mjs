import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { withDeepSeekPlanner } from '../src/deepseek-planner.mjs';


function fixture({ visualFailure, answer, finish = 'stop', selection = { provider: 'deepseek', model: 'deepseek-chat', reasoningEffort: 'high' }, checkpoint = true, failWriter = false, closeWriter = async () => {} } = {}) {
  const events = [], calls = [];
  let visualCalls = 0, checkpoints = 0, writers = 0, closedWriters = 0;
  const sessions = {
    prepare() { return { id: 'audit-session', header: { id: 'audit-session' }, append(type, data, options) {
      if (['system/message', 'user/message', 'assistant/message'].includes(type)) assert.deepEqual(options, { surfaceOp: 'append' });
      events.push({ type, data });
    } }; },
    enter() { return () => {}; }, announce() {},
    async flush() { return typeof checkpoint === 'function' ? checkpoint(++checkpoints) : checkpoint; },
  };
  const llm = {
    listProviders: () => [{ id: 'deepseek' }, { id: 'other' }],
    listModels: async provider => [{ id: provider === 'deepseek' ? 'deepseek-chat' : 'other-model', name: provider === 'deepseek' ? 'DeepSeek Chat' : '预设模型' }],
    async prepareCall(config) {
      calls.push({ config });
      return { config, adapterDefaults: {}, async *stream(request) {
        assert.ok(events.some(event => event.type === 'user/message'), 'input is logged before dispatch');
        calls.at(-1).request = request;
        yield { type: 'text-delta', index: 0, text: answer ?? JSON.stringify({ title: '商品展示', script: '这是待确认的脚本', document: '# 完整方案\n商品事实待核验', shots: [{ prompt: '瓶身正面', narration: '', duration: 5 }] }) };
        yield { type: 'finish', reason: { kind: finish } };
      } };
    },
  };
  const legacy = {
    listModels: () => [{ id: 'minimax-text', provider: 'minimax', kind: 'text', configured: true }, { id: 'seedance', provider: 'seedance', kind: 'video', configured: true }],
    async planVideo() { visualCalls++; if (visualFailure) throw visualFailure; return { title: '视觉方案' }; },
  };
  const persistence = { async create() { if (failWriter) throw new Error('disk unavailable'); writers++; return { async close() { await closeWriter(); closedWriters++; } }; } };
  const registry = withDeepSeekPlanner(legacy, { llm, selection: () => selection, sessions, persistence, maxTokens: 8192 });
  return { registry, calls, events, get visualCalls() { return visualCalls; }, get writers() { return writers; }, get closedWriters() { return closedWriters; } };
}

test('storyboard revisions log feedback and reject changes outside the selected shot', async () => {
  const shots = [{ prompt: '原画面一', narration: '台词一', duration: 2 }, { prompt: '原画面二', narration: '台词二', duration: 3 }];
  const req = { prompt: '商品', duration: 5, phase: 'storyboard', confirmedScript: '台词一台词二', storyboardRevision: { feedback: '第一个镜头改特写', shotIndex: 0, shots } };
  const f = fixture({ answer: JSON.stringify({ title: '修改分镜', script: req.confirmedScript, document: '修改说明', shots: [{ ...shots[0], prompt: '产品特写' }, shots[1]] }) });
  const plan = await f.registry.planVideo(req);
  assert.equal(plan.script, req.confirmedScript);
  assert.deepEqual(plan.shots[1], shots[1]);
  assert.deepEqual(JSON.parse(f.calls[0].request.messages[0].content[0].text).storyboardRevision, req.storyboardRevision);
  for (const changed of [
    [{ ...shots[0], narration: '新台词' }, shots[1]],
    [shots[0], { ...shots[1], prompt: '不该改的画面' }],
    [{ ...shots[0], duration: 3 }, { ...shots[1], duration: 2 }],
  ]) {
    const bad = fixture({ answer: JSON.stringify({ title: '修改', script: req.confirmedScript, document: '修改说明', shots: changed }) });
    await assert.rejects(bad.registry.planVideo(req), { code: 'invalid-plan-revision' });
  }
});

test('invalid storyboard revision input stops before a model request', async () => {
  const f = fixture();
  const shots = [{ prompt: '画面', narration: '', duration: 5 }];
  for (const revision of [{ feedback: '', shots }, { feedback: '修改', shots: [] }, { feedback: '修改', shots, shotIndex: 1 }, { feedback: '修改', shots: [{ ...shots[0], duration: 4 }] }]) {
    await assert.rejects(f.registry.planVideo({ prompt: '修改', duration: 5, phase: 'storyboard', storyboardRevision: revision }), { code: 'invalid-plan-revision' });
  }
  assert.equal(f.calls.length, 0);
});

test('whole-storyboard feedback can change all visuals while retaining every spoken line', async () => {
  const shots = [{ prompt: '原画面一', narration: '台词一', duration: 2 }, { prompt: '原画面二', narration: '台词二', duration: 3 }];
  const edited = shots.map(shot => ({ ...shot, prompt: '手持' + shot.prompt }));
  const f = fixture({ answer: JSON.stringify({ title: '修改', script: '台词一台词二', document: '手持拍摄', shots: edited }) });
  const plan = await f.registry.planVideo({ prompt: '商品', duration: 5, phase: 'storyboard', confirmedScript: '拆分前的脚本；当前分镜已手动改过台词', storyboardRevision: { feedback: '统一手持拍摄', shots } });
  assert.deepEqual(plan.shots, edited);
});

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
  assert.deepEqual({ config: f.calls[0].config, systemSha256: createHash('sha256').update(f.calls[0].request.system).digest('hex'), user: JSON.parse(f.calls[0].request.messages[0].content[0].text) }, expected);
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
  assert.equal(task.plan.planSkill.id, 'seedance-ugc');
  assert.equal(store.read().state.video.planDocument, '# 完整方案\n商品事实待核验');
  assert.equal(store.read().state.videoProjects[0].script[0].duration, 5);
  await engine.close(); store.close();
  store = new StudioStore(directory);
  engine = new TaskEngine({ store, providers: f.registry });
  engine.start(); await engine.waitForIdle();
  assert.deepEqual(engine.get(task.id).plan, task.plan);
  assert.equal(f.calls.length, 1, 'reopening completed plans must not resubmit');
});

test('reference-video analysis is passed to DeepSeek as limited evidence, never as a transcript', async () => {
  const f = fixture();
  await f.registry.planVideo({ frames: [{ url: 'data:image/png;base64,AA==' }], provider: 'minimax', prompt: '参考视频改写', duration: 5, mode: 'remix' });
  assert.equal(f.visualCalls, 1);
  assert.equal(f.calls.length, 1);
  const data = JSON.parse(f.calls[0].request.messages[1].content[0].text);
  assert.equal(data.referenceAnalysis.title, '视觉方案');
  assert.match(data.referenceLimitations, /不是逐字转写/);
  assert.ok(!JSON.stringify(data).includes('data:image'));
});

test('the configured host default may use a non-DeepSeek provider', async () => {
  const f = fixture({ selection: { provider: 'other', model: 'other-model' } });
  await f.registry.planVideo({ prompt: '商品展示', duration: 5 });
  assert.equal(f.calls[0].config.provider, 'other');
  assert.equal(f.calls[0].config.model, 'other-model');
  assert.equal(f.visualCalls, 0);
});

test('an explicit settings model routes planning and rejects a removed preset without fallback', async () => {
  const f = fixture();
  await f.registry.refreshPlanningModels();
  const model = f.registry.listModels().find(item => item.kind === 'text' && item.provider === 'other');
  assert.ok(model);
  await f.registry.planVideo({ prompt: '商品展示', duration: 5, planModelId: model.id });
  assert.equal(f.calls[0].config.provider, 'other');
  assert.equal(f.calls[0].config.model, 'other-model');
  await assert.rejects(f.registry.planVideo({ prompt: '商品展示', duration: 5, planModelId: 'removed' }), { code: 'planning-model-unavailable' });
  assert.equal(f.calls.length, 1);
});

test('invalid or truncated plans fail without resubmission', async () => {
  for (const options of [{ answer: '不是 JSON' }, { finish: 'max-tokens' }, { answer: '{"title":"方案","script":"脚本","document":"方案说明","shots":[{"prompt":"画面","narration":"","duration":6}]}' }]) {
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


test('each video mode receives its supplied Skill and keeps task data separate', async () => {
  for (const [mode, source] of [['amazon', 'seedance-ugc'], ['remix', 'viral-video-replicate'], ['talking', 'talking-director']]) {
    const f = fixture({ answer: JSON.stringify({ title: '商品', script: 'Take a closer look.', document: '方案', shots: [{ prompt: '商品展示', narration: 'Take a closer look.', duration: 5 }] }) });
    const result = await f.registry.planVideo({ prompt: 'USER_DATA_SENTINEL', duration: 5, mode, phase: 'script', settings: { language: 'English', ratio: '16:9' } });
    assert.equal(result.skill.id, source);
    assert.match(f.calls[0].request.system, /Skill/);
    assert.match(f.calls[0].request.system, /不写秒数、时间轴、镜头编号、运镜和逐镜拍摄说明/);
    assert.ok(!f.calls[0].request.system.includes('USER_DATA_SENTINEL'));
    const data = JSON.parse(f.calls[0].request.messages[0].content[0].text);
    assert.equal(data.phase, 'script');
    assert.equal(data.settings.language, 'English');
    assert.equal(f.events.find(event => event.type === 'system/message').data.message.content[0].text, f.calls[0].request.system);
  }
});


test('missing Skill bindings stop before preparing a paid model call', async () => {
  const f = fixture();
  await assert.rejects(f.registry.planVideo({ prompt: '商品', duration: 5, mode: 'unbound' }), { code: 'planning-skill-missing' });
  assert.equal(f.calls.length, 0);
});


test('storyboard generation rejects spoken words outside the confirmed script', async () => {
  const f = fixture({ answer: JSON.stringify({ title: '方案', script: '用户已确认的台词', document: '分镜', shots: [{ prompt: '画面', narration: '模型新增的台词', duration: 5 }] }) });
  await assert.rejects(f.registry.planVideo({ prompt: '拆分镜头', duration: 5, phase: 'storyboard', confirmedScript: '用户已确认的台词' }), { code: 'invalid-plan' });
  assert.equal(f.calls.length, 1);
});


test('planning acquires a durable Session writer and closes it after its final checkpoint', async () => {
  const f = fixture();
  await f.registry.planVideo({ prompt: '只写脚本', duration: 5 });
  assert.equal(f.writers, 1);
  assert.equal(f.closedWriters, 1);
});


test('a missing durable writer blocks both vision analysis and DeepSeek dispatch', async () => {
  const f = fixture({ failWriter: true });
  await assert.rejects(f.registry.planVideo({ prompt: '参考改编', duration: 5, mode: 'remix', frames: [] }), { code: 'plan-log-failed' });
  assert.equal(f.visualCalls, 0);
  assert.equal(f.calls[0].request, undefined);
});

test('planner unload waits for the writer close and releases it after rejected output', async () => {
  const entered = Promise.withResolvers(), gate = Promise.withResolvers();
  let shutdown = false;
  const f = fixture({ answer: 'invalid JSON', closeWriter: async () => { entered.resolve(); await gate.promise; } });
  const failure = assert.rejects(f.registry.planVideo({ prompt: '脚本', duration: 5 }), { code: 'invalid-plan' });
  await entered.promise;
  const closing = f.registry.closePlanner().then(() => { shutdown = true; });
  assert.equal(shutdown, false);
  gate.resolve();
  await Promise.all([failure, closing]);
  assert.equal(f.closedWriters, 1);
});


test('visual provider access failures retain their actionable report and stop the writing model', async () => {
  const failure = Object.assign(new Error('请开通所选视觉模型'), { name: 'ProviderError', code: 'PROVIDER_HTTP_ERROR' });
  const f = fixture({ visualFailure: failure });
  await assert.rejects(f.registry.planVideo({ mode: 'remix', prompt: '参考改编', duration: 5, frames: [{ time: 0, url: 'data:image/png;base64,aA==' }] }), error => error === failure);
  assert.equal(f.visualCalls, 1);
  assert.equal(f.calls[0].request, undefined);
});


test('talking plans reject missing dialogue without retrying or saving a silent plan', async () => {
  for (const phase of ['script', 'storyboard']) {
    const f = fixture();
    await assert.rejects(f.registry.planVideo({ prompt: '口播介绍商品', duration: 5, mode: 'talking', phase }), { code: 'missing-plan-narration' });
    assert.equal(f.calls.length, 1);
    assert.equal(f.closedWriters, 1);
  }
});

test('talking plans retain spoken words with a silent video model and allow silent cutaways', async () => {
  const answer = { title: '口播', script: 'Take a closer look.', document: '口播方案', shots: [
    { prompt: '人物开口', narration: 'Take a closer look.', duration: 3 },
    { prompt: '商品特写', narration: '', duration: 2 },
  ] };
  const f = fixture({ answer: JSON.stringify(answer) });
  const plan = await f.registry.planVideo({ prompt: '口播介绍商品', duration: 5, mode: 'talking', phase: 'script', settings: { modelCapabilities: { nativeAudio: false } } });
  assert.equal(plan.shots[0].narration, answer.shots[0].narration);
  assert.equal(plan.shots[1].narration, '');
  assert.match(f.calls[0].request.system, /不能因视频模型不支持声音/);
});


test('storyboard keeps the confirmed draft when the model omits editorial notes', async () => {
  const confirmedScript = '【镜1】\nNo filter — this is what it actually looks like.\n【替换提示】资料确认后再替换卖点。';
  const f = fixture({ answer: JSON.stringify({ title: '口播', script: 'No filter — this is what it actually looks like.', document: '分镜', shots: [
    { prompt: '人物手持产品说话', narration: 'No filter — this is what it actually looks like.', duration: 3 },
    { prompt: '产品特写', narration: '', duration: 1 },
  ] }) });
  const plan = await f.registry.planVideo({ prompt: '生成分镜', duration: 4, mode: 'talking', phase: 'storyboard', confirmedScript });
  assert.equal(plan.script, confirmedScript);
  assert.equal(plan.shots[0].narration, 'No filter — this is what it actually looks like.');
  assert.equal(f.calls.length, 1);
});
