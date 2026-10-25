import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { StudioStore } from '../src/storage.mjs';

async function setup(t, providers, options = {}) {
  const mod = await import('../src/tasks.mjs').catch(e => { if (e.code === 'ERR_MODULE_NOT_FOUND') return null; throw e; });
  assert.equal(typeof mod?.TaskEngine, 'function', 'persistent task execution must be implemented');
  mkdirSync(resolve('tests/.tmp'), { recursive: true });
  const root = mkdtempSync(join(resolve('tests/.tmp'), 'tasks-'));
  const store = new StudioStore(root);
  const engine = new mod.TaskEngine({ store, providers, pollIntervalMs: 1, ...options });
  t.after(async () => { await engine.close(); store.close(); rmSync(root, { recursive: true, force: true }); });
  return { store, engine, TaskEngine: mod.TaskEngine };
}
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64');
const image = () => ({ status: 'succeeded', outputs: [{ bytes: png, kind: 'image', mimeType: 'image/png' }] });

test('single-shot feedback preserves script, timing, images and every other shot without visual or media calls', async t => {
  let request;
  const scenes = [{ text: '台词一', desc: '原画面一', duration: 2, time: '0–2s', image: 'image-one' }, { text: '台词二', desc: '原画面二', duration: 3, time: '2–5s', image: 'image-two' }];
  const { store, engine } = await setup(t, { planVideo: async req => {
    request = req;
    return { title: '修改', document: '第一个镜头改成特写', shots: [{ prompt: '产品特写', narration: '台词一', duration: 2 }, { prompt: '原画面二', narration: '台词二', duration: 3 }] };
  } });
  const before = store.read(), video = { projectId: 'project', mode: 'remix', script: '台词一台词二', duration: 5 };
  store.write({ ...before.state, video, script: scenes, videoProjects: [{ id: 'project', video, script: scenes }] }, before.revision);
  const task = engine.submit({ requestId: 'shot-feedback', kind: 'video.plan', params: { video, mode: 'remix', scenes, storyboardRevision: { feedback: '改特写', shotIndex: 0 } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(request.frames, undefined);
  assert.equal(request.referenceVideo, undefined);
  assert.equal(request.storyboardRevision.feedback, '改特写');
  assert.deepEqual(store.read().state.script, [{ ...scenes[0], desc: '产品特写' }, scenes[1]]);
  assert.equal(store.read().state.video.script, video.script);
  assert.equal(store.read().state.assets.length, 0);
});

test('feedback cannot overwrite edits made while the model was running', async t => {
  let entered, finish;
  const called = new Promise(resolve => { entered = resolve; });
  const response = new Promise(resolve => { finish = resolve; });
  const { store, engine } = await setup(t, { planVideo: async () => { entered(); return response; } });
  const scenes = [{ text: '台词', desc: '原画面', duration: 5 }], video = { projectId: 'project', mode: 'amazon', script: '台词', duration: 5 };
  const before = store.read();
  store.write({ ...before.state, video, script: scenes, videoProjects: [{ id: 'project', video, script: scenes }] }, before.revision);
  const task = engine.submit({ requestId: 'late-feedback', kind: 'video.plan', params: { video, scenes, storyboardRevision: { feedback: '改特写' } } });
  await called;
  const during = store.read();
  store.write({ ...during.state, script: [{ ...scenes[0], desc: '用户新改的画面' }] }, during.revision);
  finish({ title: '修改', shots: [{ prompt: '模型的新画面', narration: '台词', duration: 5 }] });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  assert.equal(engine.get(task.id).items[0].error.code, 'storyboard-changed');
  assert.equal(store.read().state.script[0].desc, '用户新改的画面');
});

test('the same request ID reuses a task and freezes the product input before later edits', async t => {
  const { store, engine } = await setup(t, { submitImage: async () => image() });
  let s = store.read();
  store.write({ ...s.state, assetProducts: [{ id: 'p1', name: '杯子', desc: '旧卖点' }] }, s.revision);
  const request = { requestId: 'request-one', kind: 'image.batch', productId: 'p1', params: { provider: 'seedream', model: 'test', prompt: '白底', outputs: [{ label: '主图' }] } };
  const first = engine.submit(request);
  const duplicate = engine.submit(request);
  assert.equal(duplicate.id, first.id);
  s = store.read();
  store.write({ ...s.state, assetProducts: [{ id: 'p1', name: '杯子', desc: '新卖点' }] }, s.revision);
  await engine.waitForIdle();
  const task = engine.get(first.id);
  assert.equal(task.snapshot.product.desc, '旧卖点');
  assert.equal(task.status, '已完成');
  assert.equal(store.read().state.assets.length, 1);
  assert.equal(store.read().state.assets[0].productId, 'p1');
  assert.ok(Array.isArray(task.outputs), 'completed task projection must identify its persisted output files');
  assert.equal(task.outputs[0].fileId, store.read().state.assets[0].fileId);
});

test('partial image failure retains completed files and retries only failed output items', async t => {
  let recovered = false;
  const completed = [];
  const { store, engine } = await setup(t, { submitImage: async req => {
    if (req.prompt.includes('第二张') && !recovered) throw Object.assign(new Error('temporary busy'), { code: 'upstream-busy', publicMessage: '生成服务暂时繁忙' });
    completed.push(req.prompt); return image();
  } });
  const task = engine.submit({ requestId: 'partial', kind: 'image.batch', params: { provider: 'seedream', model: 'test', prompt: '商品', outputs: [{ label: '第一张' }, { label: '第二张' }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '部分失败');
  const firstAssetId = store.read().state.assets[0].id;
  recovered = true;
  engine.retry(task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(store.read().state.assets.length, 2);
  assert.ok(store.read().state.assets.some(a => a.id === firstAssetId));
  assert.equal(completed.filter(p => p.includes('第一张')).length, 1);
});

test('cancelling a running task prevents a late provider response from adding a result', async t => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const { store, engine } = await setup(t, { submitImage: async () => { await pending; return image(); } });
  const task = engine.submit({ requestId: 'cancel', kind: 'image.batch', params: { prompt: '商品', outputs: [{ label: '主图' }] } });
  await new Promise(resolve => setImmediate(resolve));
  engine.cancel(task.id);
  release();
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已取消');
  assert.equal(store.read().state.assets.length, 0);
});

test('recovering an accepted video task polls the saved provider ID instead of submitting twice', async t => {
  const { store, engine, TaskEngine } = await setup(t, {
    submitVideo: async () => ({ provider: 'seedance', taskId: 'provider-123', status: 'submitted' }),
    pollVideo: async () => new Promise(() => {})
  });
  const task = engine.submit({ requestId: 'recover', kind: 'video.render', params: { provider: 'seedance', prompt: '商品视频', duration: 5 } });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(engine.get(task.id).items[0].providerJobId, 'provider-123');
  // Closing stops local observation; the accepted cloud task remains resumable.
  await engine.close();
  const resumed = new TaskEngine({ store, pollIntervalMs: 1, providers: {
    submitVideo: async () => { assert.fail('an accepted provider task must never be resubmitted'); },
    pollVideo: async req => {
      assert.equal(req.taskId, 'provider-123');
      return { provider: 'seedance', status: 'succeeded', outputs: [{ bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex'), kind: 'video', mimeType: 'video/mp4' }] };
    }
  } });
  t.after(() => resumed.close());
  resumed.start();
  await resumed.waitForIdle();
  assert.equal(resumed.get(task.id).status, '已完成');
  assert.equal(store.read().state.assets.length, 1);
});

test('provider failures persist a readable failure and never fabricate completed assets', async t => {
  const { store, engine } = await setup(t, { submitImage: async () => {
    throw Object.assign(new Error('raw upstream error must not escape'), { code: 'not-configured', publicMessage: '请配置图片模型' });
  } });
  const task = engine.submit({ requestId: 'missing-key', kind: 'image.batch', params: { outputs: [{ label: '主图' }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  assert.equal(engine.get(task.id).items[0].error.message, '请配置图片模型');
  assert.equal(store.read().state.assets.length, 0);
});

test('edited image outputs preserve the original asset and record the parent version', async t => {
  const { store, engine } = await setup(t, { submitImage: async () => image() });
  const s = store.read();
  const file = store.putFile({ name: '原图.png', mime: 'image/png', bytes: png });
  store.write({ ...s.state, assets: [{ id: 'original', name: '原图.png', type: '图片', productId: null, fileId: file.id }] }, s.revision);
  const task = engine.submit({ requestId: 'edit', kind: 'image.edit', params: { sourceAssetId: 'original', prompt: '换白底' } });
  await engine.waitForIdle();
  const assets = store.read().state.assets;
  assert.equal(assets.length, 2);
  assert.equal(assets.find(a => a.taskId === task.id).parentAssetId, 'original');
  assert.equal(assets.find(a => a.id === 'original').name, '原图.png');
});

test('HTML error bodies cannot be saved as completed image output files', async t => {
  const { store, engine } = await setup(t, { submitImage: async () => ({ status: 'succeeded', outputs: [{ bytes: Buffer.from('<html>error</html>'), kind: 'image', mimeType: 'image/png' }] }) });
  const task = engine.submit({ requestId: 'invalid-image', kind: 'image.batch', params: {} });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  assert.equal(store.read().state.assets.length, 0);
});

test('a submission with an unknown acceptance result is blocked from ordinary retry', async t => {
  const { engine } = await setup(t, { submitImage: async () => { throw Object.assign(new Error('请求可能已接收'), { name: 'ProviderError', code: 'AMBIGUOUS_SUBMISSION', ambiguous: true }); } });
  const task = engine.submit({ requestId: 'ambiguous', kind: 'image.batch', params: {} });
  await engine.waitForIdle();
  assert.throws(() => engine.retry(task.id), error => error.code === 'submission-unknown');
  assert.equal(engine.get(task.id).status, '失败');
});

test('explicit retry of a known failed video creates a new provider job', async t => {
  let nextId = 0;
  const { engine } = await setup(t, {
    submitVideo: async () => ({ provider: 'seedance', taskId: ++nextId === 1 ? 'known-failed' : 'replacement' }),
    pollVideo: async req => req.taskId === 'known-failed' ? { status: 'failed' } : { provider: 'seedance', status: 'succeeded', outputs: [{ bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex'), kind: 'video', mimeType: 'video/mp4' }] }
  });
  const task = engine.submit({ requestId: 'retry-known-video', kind: 'video.render', params: { duration: 5 } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  engine.retry(task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(engine.get(task.id).items[0].providerJobId, 'replacement');
});

test('retry after an image download failure downloads the known result without another paid generation', async t => {
  let generations = 0, downloads = 0;
  const { store, engine } = await setup(t, {
    submitImage: async () => { generations++; return { provider: 'seedream', outputs: [{ url: 'https://example.tos-cn-beijing.volces.com/known.png', kind: 'image', mimeType: 'image/png' }] }; },
    downloadOutput: async () => { if (++downloads === 1) throw new Error('connection lost'); return { bytes: png, mimeType: 'image/png' }; }
  });
  const task = engine.submit({ requestId: 'download-retry', kind: 'image.batch', params: {} });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  engine.retry(task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(generations, 1);
  assert.equal(store.read().state.assets.length, 1);
});

test('storyboard rendering produces separate valid-duration shots and one silent final asset without configured speech', async t => {
  let ready = false, submitted = 0, speechCalls = 0;
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { store, engine } = await setup(t, {
    listModels: () => [{ provider: 'seedance', id: 'test-video', kind: 'video', configured: true, capabilities: { minDuration: 4, maxDuration: 15, nativeAudio: true } }],
    submitVideo: async req => { assert.equal(ready, true); assert.equal(req.generateAudio, false); assert.ok([4, 5].includes(req.duration)); return { provider: 'seedance', taskId: 'shot-' + ++submitted }; },
    pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] }),
    synthesizeSpeech: async req => { speechCalls++; assert.ok(['第一句', '第二句'].includes(req.text)); return { outputs: [{ bytes: Buffer.from('ID3test-audio-' + req.text), mimeType: 'audio/mpeg', durationMs: 1000 }] }; }
  }, { renderer: {
    check: async () => { ready = true; },
    compose: async request => {
      assert.deepEqual(request.clips.map(clip => clip.duration), [3, 5]);
      assert.equal(request.audioSegments, undefined); assert.equal(request.audioPath, undefined);
      return { bytes: mp4, kind: 'video', mimeType: 'video/mp4' };
    }
  } });
  const task = engine.submit({ requestId: 'storyboard', kind: 'video.render', params: { video: { duration: 8, ratio: '16:9' }, scenes: [
    { desc: '开场', text: '第一句', duration: 3 }, { desc: '细节', text: '第二句', duration: 5 }
  ] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(engine.get(task.id).items.length, 2);
  assert.equal(store.read().state.assets.length, 1);
  assert.equal(store.read().state.assets[0].type, '视频');
  assert.equal(speechCalls, 0);
  assert.deepEqual(engine.get(task.id).snapshot.params.scenes.map(scene => scene.text), ['第一句', '第二句']);
});

test('an unavailable local compositor prevents all paid storyboard generation requests', async t => {
  let paidRequests = 0;
  const { engine } = await setup(t, { submitVideo: async () => { paidRequests++; } }, { renderer: { check: async () => { throw new Error('encoder missing'); } } });
  const task = engine.submit({ requestId: 'no-local-renderer', kind: 'video.render', params: { scenes: [{ desc: '镜头', duration: 5 }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  assert.equal(paidRequests, 0);
});

test('reference-video planning sends timed local frames and the actual product requirements to the vision model', async t => {
  const { store, engine } = await setup(t, {
    listModels: () => [{ provider: 'minimax', id: 'vision-model', kind: 'vision', configured: true }],
    planVideo: async req => {
      assert.equal(req.model, 'vision-model');
      assert.ok(req.prompt.includes('产品实际卖点'));
      assert.equal(req.frames[0].time, 0);
      assert.ok(req.frames[0].url.startsWith('data:image/png;base64,'));
      return { title: '参考视频改编', shots: [{ prompt: '近景展示杯盖', narration: '轻松随行', duration: 5 }] };
    }
  }, { renderer: { extractFrames: async () => [{ bytes: png, mimeType: 'image/png', time: 0 }] } });
  const file = store.putFile({ name: '参考.mp4', mime: 'video/mp4', bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex') });
  const base = store.read();
  store.write({ ...base.state, assets: [{ id: 'reference-video', name: '参考.mp4', type: '视频', fileId: file.id }] }, base.revision);
  const task = engine.submit({ requestId: 'vision-plan', kind: 'video.plan', referenceAssetIds: ['reference-video'], params: { mode: 'remix', video: { refAsset: 'reference-video', productInfo: '产品实际卖点' } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(store.read().state.script[0].desc, '近景展示杯盖');
});

test('talking-head generation uses an explicitly configured actor and per-shot speech reference', async t => {
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { store, engine } = await setup(t, {
    listModels: () => [{ provider: 'seedance', id: 'actor-video', kind: 'video', configured: true, capabilities: { minDuration: 4, maxDuration: 15, fixedDigitalHuman: true, nativeAudio: true } }, { provider: 'minimax', id: 'voice', kind: 'speech', configured: true }],
    listActors: () => [{ index: 0, id: 'maya', name: 'Maya', assetUrl: 'asset://approved-maya' }],
    synthesizeSpeech: async req => { assert.equal(req.text, '这是本次口播'); return { outputs: [{ bytes: Buffer.from('ID3voice'), mimeType: 'audio/mpeg', durationMs: 2000 }] }; },
    submitVideo: async req => {
      assert.equal(req.mode, 'digital-human');
      assert.equal(req.actorAssetUrl, 'asset://approved-maya');
      assert.equal(req.images[0].role, 'reference_image');
      assert.equal(req.audios.length, 1);
      assert.ok(req.audios[0].url.startsWith('data:audio/'));
      assert.equal(req.generateAudio, true);
      return { provider: 'seedance', taskId: 'actor-shot' };
    },
    pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, compose: async req => { assert.equal(req.audioPath, undefined); return { bytes: mp4 }; } } });
  const task = engine.submit({ requestId: 'actor', kind: 'video.render', params: { mode: 'talking', video: { avatar: 0, actorMode: 'authorized' }, scenes: [{ desc: '正对镜头讲解', text: '这是本次口播', duration: 4 }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(store.read().state.assets.length, 1);
  assert.equal(engine.get(task.id).snapshot.actor.assetUrl, 'asset://approved-maya');
});

test('an unmapped demonstration actor cannot initiate a paid talking-head generation', async t => {
  const { engine } = await setup(t, { listModels: () => [], listActors: () => [] });
  assert.throws(() => engine.submit({ requestId: 'demo-actor', kind: 'video.render', params: { mode: 'talking', video: { avatar: 0, actorMode: 'authorized' }, scenes: [{ text: '讲解', duration: 5 }] } }), error => error.code === 'actor-not-configured');
  assert.equal(engine.list().length, 0);
});

test('a plan completed after switching projects only updates its originating project', async t => {
  let release;
  const { store, engine } = await setup(t, { planVideo: () => new Promise(resolve => { release = resolve; }) });
  let base = store.read();
  store.write({ ...base.state, videoProjects: [{ id: 'one', name: '项目一', status: '草稿' }, { id: 'two', name: '项目二', status: '草稿' }], video: { projectId: 'one' }, script: [] }, base.revision);
  const task = engine.submit({ requestId: 'isolated-plan', kind: 'video.plan', params: { video: { projectId: 'one', productInfo: '杯子' } } });
  await new Promise(resolve => setImmediate(resolve));
  base = store.read();
  store.write({ ...base.state, video: { projectId: 'two', stage: 'draft' }, script: [{ desc: '项目二自己的镜头' }] }, base.revision);
  release({ title: '项目一方案', shots: [{ prompt: '项目一新镜头', narration: '第一项目', duration: 5 }] });
  await engine.waitForIdle();
  const state = store.read().state;
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(state.script[0].desc, '项目二自己的镜头');
  assert.equal(state.video.stage, 'draft');
  assert.equal(state.videoProjects.find(project => project.id === 'one').script[0].desc, '项目一新镜头');
  assert.equal(state.generated.video, undefined);
});

test('a newly submitted video plan creates a durable draft project without a separate save click', async t => {
  const { store, engine } = await setup(t, { planVideo: async () => ({ title: '商品展示', shots: [{ prompt: '展示细节', narration: '轻便', duration: 5 }] }) });
  const task = engine.submit({ requestId: 'new-project', kind: 'video.plan', params: { video: { productInfo: '随行杯' } } });
  await engine.waitForIdle();
  const state = store.read().state;
  assert.ok(engine.get(task.id).snapshot.videoProjectId);
  assert.equal(state.video.projectId, engine.get(task.id).snapshot.videoProjectId);
  assert.equal(state.videoProjects.length, 1);
  assert.equal(state.videoProjects[0].script[0].desc, '展示细节');
});

test('writing a talking script fills the script input without marking a video as generated', async t => {
  const { store, engine } = await setup(t, { planVideo: async req => { assert.ok(!req.prompt.includes('OLD_SILENT_SCRIPT')); return ({ title: '口播', shots: [{ prompt: '人物', narration: '第一句', duration: 4 }, { prompt: '特写', narration: '第二句', duration: 4 }] }); } });
  const task = engine.submit({ requestId: 'write-script', kind: 'video.plan', params: { scriptOnly: true, mode: 'talking', video: { stage: 'draft', productInfo: '杯子', script: 'OLD_SILENT_SCRIPT: NO VOICEOVER' } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(store.read().state.video.script, '第一句\n第二句');
  assert.equal(store.read().state.video.stage, 'draft');
  assert.equal(store.read().state.generated.video, undefined);
});

test('writing a product script saves editable text before storyboard generation', async t => {
  const { store, engine } = await setup(t, { planVideo: async () => ({ title: '商品脚本', shots: [{ prompt: '展示外观', narration: '瓶身正面展示', duration: 5 }] }) });
  const before = store.read();
  store.write({ ...before.state, script: [{ desc: '旧分镜不能用于新脚本', duration: 5, text: '旧台词' }] }, before.revision);
  const task = engine.submit({ requestId: 'product-script-first', kind: 'video.plan', params: { scriptOnly: true, mode: 'amazon', video: { stage: 'draft', productInfo: '瓶子' } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(store.read().state.video.script, '瓶身正面展示');
  assert.equal(store.read().state.video.stage, 'scripted');
  assert.equal(store.read().state.video.tab, 'script');
  assert.deepEqual(store.read().state.script, []);
  assert.deepEqual(store.read().state.videoProjects[0].script, []);
  assert.equal(store.read().state.generated.video, undefined);
});

test('previously saved narration is prepared and checked before any paid video shot is submitted', async t => {
  let videoCalls = 0;
  const { store, engine } = await setup(t, {
    listModels: () => [{ kind: 'video', provider: 'seedance', id: 'video', configured: true }, { kind: 'speech', provider: 'minimax', id: 'voice', configured: true }],
    synthesizeSpeech: async () => ({ outputs: [{ bytes: Buffer.from('ID3audio'), mimeType: 'audio/mpeg', durationMs: 9000 }] }),
    submitVideo: async () => { videoCalls++; throw new Error('must not reach cloud'); }
  }, { renderer: { check: async () => {}, compose: async () => {} } });
  const task = engine.submit({ requestId: 'long-narration', kind: 'video.render', params: { scenes: [{ duration: 4, text: '这段音频比视频长', desc: '杯子' }] } });
  task.composition = { narration: '这段音频比视频长', dialogue: false };
  store.db.prepare('UPDATE tasks SET payload=? WHERE id=?').run(JSON.stringify(task), task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  assert.equal(engine.get(task.id).composition.error?.code, 'narration-too-long');
  assert.equal(videoCalls, 0);
});

test('restarting during a speech submission never silently charges for the same narration again', async t => {
  let speechCalls = 0;
  const providers = {
    listModels: () => [{ kind: 'video', provider: 'seedance', id: 'video', configured: true }, { kind: 'speech', provider: 'minimax', id: 'voice', configured: true }],
    synthesizeSpeech: async () => { speechCalls++; return new Promise(() => {}); }
  };
  const renderer = { check: async () => {}, compose: async () => {} };
  const { store, engine, TaskEngine } = await setup(t, providers, { renderer });
  const task = engine.submit({ requestId: 'speech-recovery', kind: 'video.render', params: { scenes: [{ duration: 4, text: '口播', desc: '杯子' }] } });
  task.composition = { narration: '口播', dialogue: false };
  store.db.prepare('UPDATE tasks SET payload=? WHERE id=?').run(JSON.stringify(task), task.id);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(speechCalls, 1);
  await engine.close();
  const resumed = new TaskEngine({ store, renderer, providers: { ...providers, synthesizeSpeech: async () => { speechCalls++; throw new Error('duplicate speech must not run'); } } });
  t.after(() => resumed.close());
  resumed.start(); await resumed.waitForIdle();
  assert.equal(speechCalls, 1);
  assert.equal(resumed.get(task.id).status, '失败');
  assert.throws(() => resumed.retry(task.id), error => error.code === 'submission-unknown');
});

test('persisted tasks from the initial draft still appear in their real batch after reopening', async t => {
  const { store, engine } = await setup(t, { submitImage: async () => image() });
  const task = engine.submit({ requestId: 'old-task-record', kind: 'image.batch', params: { imageConfig: { referenceImages: [], resolution: '2K' } } });
  await engine.waitForIdle();
  const raw = engine.get(task.id);
  delete raw.origin; delete raw.imageConfig; delete raw.context; delete raw.outputs;
  store.db.prepare('UPDATE tasks SET payload=? WHERE id=?').run(JSON.stringify(raw), task.id);
  const restored = engine.list().find(item => item.id === task.id);
  assert.equal(restored.origin, 'image-studio');
  assert.equal(restored.outputs[0].fileId, store.read().state.assets[0].fileId);
});

test('reusing an idempotency key for different content rejects instead of returning the wrong task', async t => {
  const { engine } = await setup(t, { submitImage: async () => image() });
  const request = { requestId: 'same-key', kind: 'image.batch', params: { prompt: '第一版' } };
  engine.submit(request);
  assert.throws(() => engine.submit({ ...request, params: { prompt: '不同内容' } }), error => error.code === 'request-id-conflict');
});

test('image settings honor no-text and layout without applying an explicitly disabled brand', async t => {
  const { store, engine } = await setup(t, { submitImage: async req => {
    assert.ok(req.prompt.includes('自然留白'));
    assert.ok(req.prompt.includes('不要绘制文字'));
    assert.equal(req.prompt.includes('秘密品牌口号'), false);
    return image();
  } });
  const base = store.read();
  store.write({ ...base.state, brand: { ...base.state.brand, tagline: '秘密品牌口号' } }, base.revision);
  const task = engine.submit({ requestId: 'image-settings', kind: 'image.batch', params: { imageConfig: { productInfo: '杯子', layout: '自然留白', noText: true, applyBrand: false } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
});

test('a cached actor voice is reused when retrying failed local audio inspection', async t => {
  let voices = 0, probes = 0;
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { engine } = await setup(t, {
    listModels: () => [{ provider: 'seedance', id: 'video', kind: 'video', configured: true, capabilities: { fixedDigitalHuman: true, nativeAudio: true } }, { provider: 'minimax', id: 'voice', kind: 'speech', configured: true }],
    listActors: () => [{ index: 0, id: 'maya', name: 'Maya', assetUrl: 'asset://approved-maya' }],
    synthesizeSpeech: async () => { voices++; return { outputs: [{ bytes: Buffer.from('ID3voice'), mimeType: 'audio/mpeg' }] }; },
    submitVideo: async () => ({ provider: 'seedance', taskId: 'actor-video' }),
    pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, probeDuration: async () => { if (++probes === 1) throw new Error('temporary local inspection failure'); return { hasAudio: true, durationMs: 2000 }; }, compose: async () => ({ bytes: mp4 }) } });
  const task = engine.submit({ requestId: 'cached-actor-audio', kind: 'video.render', params: { mode: 'talking', video: { actorMode: 'authorized' }, scenes: [{ duration: 4, text: '你好', desc: '人物' }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '失败');
  engine.retry(task.id); await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(voices, 1);
});

test('unsupported video resolution is rejected before creating a task or generating paid narration', async t => {
  let voices = 0;
  const { engine } = await setup(t, {
    listModels: () => [{ provider: 'minimax', id: 'hailuo', kind: 'video', configured: true, capabilities: { resolutions: ['768P', '1080P'] } }, { provider: 'minimax', id: 'voice', kind: 'speech', configured: true }],
    synthesizeSpeech: async () => { voices++; }
  });
  assert.throws(() => engine.submit({ requestId: 'invalid-video-resolution', kind: 'video.render', params: { video: { resolution: '720p' }, scenes: [{ duration: 5, text: '台词' }] } }), error => error.code === 'unsupported-video-resolution');
  assert.equal(voices, 0);
  assert.equal(engine.list().length, 0);
});

test('video ratio display labels are normalized before provider submission', async t => {
  const { engine } = await setup(t, {
    submitVideo: async req => { assert.equal(req.ratio, '9:16'); return { provider: 'seedance', taskId: 'vertical' }; },
    pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex'), kind: 'video', mimeType: 'video/mp4' }] })
  });
  const task = engine.submit({ requestId: 'display-ratio', kind: 'video.render', params: { video: { ratio: '9:16 竖屏' } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
});

test('MiniMax video uses its legal defaults and local composition instead of sending an unsupported ratio', async t => {
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { engine } = await setup(t, {
    listModels: () => [{ provider: 'minimax', id: 'hailuo', kind: 'video', configured: true, capabilities: { resolutions: ['768P', '1080P'], durations: [6, 10], maxDuration: 10, minDuration: 6, maxImages: 1 } }],
    submitVideo: async req => { assert.equal(Object.hasOwn(req, 'ratio'), false); assert.equal(req.resolution, '768p'); assert.equal(req.duration, 10); return { provider: 'minimax', taskId: 'hailuo-native' }; },
    pollVideo: async () => ({ provider: 'minimax', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, compose: async req => { assert.equal(req.width, 768); assert.equal(req.height, 1366); assert.equal(req.clips[0].duration, 8); return { bytes: mp4 }; } } });
  const task = engine.submit({ requestId: 'hailuo-vertical', kind: 'video.render', params: { video: { ratio: '9:16', duration: 8, request: '展示杯子' } } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
});

test('4K storyboard composition retains its requested output dimensions', async t => {
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { engine } = await setup(t, { submitVideo: async () => ({ provider: 'seedance', taskId: '4k' }), pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] }) },
    { renderer: { check: async () => {}, compose: async req => { assert.equal(req.width, 3840); assert.equal(req.height, 2160); return { bytes: mp4 }; } } });
  const task = engine.submit({ requestId: '4k-final', kind: 'video.render', params: { video: { resolution: '4k', ratio: '16:9' }, scenes: [{ desc: '产品全景', duration: 4 }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
});

test('video reference limits are checked before requesting any narration', async t => {
  let voices = 0;
  const { store, engine } = await setup(t, { listModels: () => [{ provider: 'seedance', id: 'video', kind: 'video', configured: true, capabilities: { maxImages: 1 } }], synthesizeSpeech: async () => { voices++; } });
  const file = store.putFile({ name: '参考.png', mime: 'image/png', bytes: png });
  const base = store.read();
  store.write({ ...base.state, assets: [{ id: 'first', fileId: file.id }, { id: 'second', fileId: file.id }] }, base.revision);
  assert.throws(() => engine.submit({ requestId: 'reference-limit', kind: 'video.render', referenceAssetIds: ['first', 'second'], params: { scenes: [{ duration: 4, text: '配音' }] } }), error => error.code === 'too-many-video-references');
  assert.equal(voices, 0);
  assert.equal(engine.list().length, 0);
});

test('an overlong MiniMax video prompt cannot charge narration before failing validation', async t => {
  let voices = 0;
  const { engine } = await setup(t, { listModels: () => [{ provider: 'minimax', id: 'hailuo', kind: 'video', configured: true, capabilities: { resolutions: ['720P'] } }, { provider: 'minimax', id: 'voice', kind: 'speech', configured: true }], synthesizeSpeech: async () => { voices++; } });
  assert.throws(() => engine.submit({ requestId: 'overlong-video-prompt', kind: 'video.render', params: { video: { productInfo: '商品资料'.repeat(600) }, scenes: [{ duration: 6, text: '配音' }] } }), error => error.code === 'video-prompt-too-long');
  assert.equal(voices, 0);
  assert.equal(engine.list().length, 0);
});

test('previously saved scene narration is cached and placed at its own storyboard time', async t => {
  const voices = [];
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { store, engine } = await setup(t, {
    listModels: () => [{ provider: 'seedance', id: 'video', kind: 'video', configured: true }, { provider: 'minimax', id: 'speech', kind: 'speech', configured: true }],
    synthesizeSpeech: async req => { voices.push(req.text); return { outputs: [{ bytes: Buffer.from('ID3-' + req.text), mimeType: 'audio/mpeg', durationMs: 1000 }] }; },
    submitVideo: async () => ({ provider: 'seedance', taskId: 'shot' }), pollVideo: async () => ({ provider: 'seedance', status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, compose: async req => {
    assert.equal(req.audioPath, undefined);
    assert.deepEqual(req.audioSegments.map(segment => [segment.start, segment.duration]), [[0, 3], [3, 5]]);
    assert.notEqual(req.audioSegments[0].path, req.audioSegments[1].path);
    return { bytes: mp4 };
  } } });
  const task = engine.submit({ requestId: 'aligned-narration', kind: 'video.render', params: { scenes: [{ desc: '先展示杯身', text: '第一句', duration: 3 }, { desc: '再展示杯盖', text: '第二句', duration: 5 }] } });
  task.composition = { narration: '第一句\n第二句', dialogue: false, audioSegments: [{ text: '第一句', start: 0, duration: 3 }, { text: '第二句', start: 3, duration: 5 }] };
  store.db.prepare('UPDATE tasks SET payload=? WHERE id=?').run(JSON.stringify(task), task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.deepEqual(voices, ['第一句', '第二句']);
  assert.equal(store.read().state.assets.length, 1);
});

test('repeated video polling releases its completed delay cancellation listeners', async t => {
  const { getEventListeners } = await import('node:events');
  let polls = 0, signal;
  const { engine } = await setup(t, { submitVideo: async () => ({ provider: 'seedance', taskId: 'slow-video' }), pollVideo: async req => {
    signal = req.signal;
    return ++polls < 14 ? { status: 'queued' } : { provider: 'seedance', status: 'succeeded', outputs: [{ bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex'), kind: 'video', mimeType: 'video/mp4' }] };
  } });
  const task = engine.submit({ requestId: 'poll-delay-cleanup', kind: 'video.render', params: { duration: 5 } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(getEventListeners(signal, 'abort').length, 0);
});


test('a new video project cannot inherit a previous project Skill document', async t => {
  const { store, engine } = await setup(t, { planVideo: async () => ({ title: '新项目', shots: [{ prompt: '展示', narration: '台词', duration: 5 }] }) });
  const before = store.read();
  store.write({ ...before.state, video: { projectId: 'old', planDocument: '旧项目专属方案', planSkill: { id: 'talking-director' } } }, before.revision);
  engine.submit({ requestId: 'fresh-skill-project', kind: 'video.plan', params: { scriptOnly: true, mode: 'amazon', video: { productInfo: '新项目产品' } } });
  await engine.waitForIdle();
  assert.equal(store.read().state.video.planDocument || '', '');
  assert.equal(store.read().state.video.planSkill || null, null);
});

for (const mode of ['amazon', 'remix']) test(`${mode} retry clears a previous missing-speech preflight without calling configured speech`, async t => {
  let speechCalls = 0;
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { store, engine } = await setup(t, {
    listModels: () => [{ kind: 'video', provider: 'seedance', id: 'video', configured: true }, { kind: 'speech', provider: 'minimax', id: 'voice', configured: true }],
    synthesizeSpeech: async () => { speechCalls++; throw new Error('automatic narration is disabled'); },
    submitVideo: async () => ({ provider: 'seedance', taskId: 'silent-shot' }),
    pollVideo: async () => ({ status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, compose: async req => { assert.equal(req.audioSegments, undefined); assert.equal(req.audioPath, undefined); return { bytes: mp4 }; } } });
  const task = engine.submit({ requestId: `retry-silent-${mode}`, kind: 'video.render', params: { mode, scenes: [{ duration: 4, text: '保留台词', desc: '商品' }] } });
  task.status = '失败'; task.phase = 'preflight';
  task.composition = { narration: '保留台词', dialogue: false, audioSegments: [{ text: '保留台词', start: 0, duration: 4 }], error: { code: 'speech-not-configured', message: 'missing voice' } };
  for (const item of task.items) { item.state = 'failed'; item.error = task.composition.error; }
  store.db.prepare('UPDATE tasks SET payload=? WHERE id=?').run(JSON.stringify(task), task.id);
  engine.retry(task.id);
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(engine.get(task.id).snapshot.params.scenes[0].text, '保留台词');
  assert.equal(speechCalls, 0);
});


test('reference analysis freezes its configured model and connection revision before queue execution', async t => {
  const models = [{ kind: 'vision', provider: 'doubao', id: 'vision-a', configured: true, connectionRevision: 3 }, { kind: 'vision', provider: 'minimax', id: 'vision-b', configured: true }];
  const { store, engine } = await setup(t, { listModels: () => models, planVideo: async req => {
    assert.equal(req.model, 'vision-a'); assert.equal(req.provider, 'doubao'); assert.equal(req.mediaConnectionRevision, 3);
    return { title: '分析', shots: [{ prompt: '商品', narration: '', duration: 4 }] };
  } }, { renderer: { extractFrames: async () => [{ bytes: png, mimeType: 'image/png', time: 0 }] } });
  const file = store.putFile({ name: 'reference.mp4', mime: 'video/mp4', bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex') });
  const before = store.read();
  store.write({ ...before.state, assets: [{ id: 'reference', type: '视频', fileId: file.id }] }, before.revision);
  const task = engine.submit({ requestId: 'pinned-vision', kind: 'video.plan', referenceAssetIds: ['reference'], params: { mode: 'remix', video: { duration: 4, refAsset: 'reference' } } });
  models.reverse();
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(engine.get(task.id).snapshot.params.visionModelId, 'vision-a');
});


test('undersized Seedance product references fail before speech or video requests and retain the original file', async t => {
  let paid = 0, dimensions = { width: 228, height: 223 };
  const mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { store, engine } = await setup(t, {
    listModels: () => [{ kind: 'video', provider: 'seedance', id: 'video', configured: true, capabilities: { referenceImageLimits: { minSide: 300, maxSide: 6000, minRatio: 0.4, maxRatio: 2.5 } } }],
    submitVideo: async () => { paid++; return { provider: 'seedance', taskId: 'accepted' }; },
    pollVideo: async () => ({ status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] }), synthesizeSpeech: async () => { paid++; }
  }, { renderer: { check: async () => {}, compose: async () => ({ bytes: mp4 }), probeImage: async () => dimensions } });
  const file = store.putFile({ name: 'small.png', mime: 'image/png', bytes: png });
  const before = store.read(); store.write({ ...before.state, assets: [{ id: 'small', type: '图片', fileId: file.id }] }, before.revision);
  const task = engine.submit({ requestId: 'small-product-reference', kind: 'video.render', referenceAssetIds: ['small'], params: { scenes: [{ desc: '商品', text: '台词', duration: 4 }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).items[0].error.code, 'invalid-video-image-size');
  assert.match(engine.get(task.id).items[0].error.message, /228.*223.*300/);
  assert.equal(paid, 0);
  assert.deepEqual(store.readFile(file.id).bytes, png);
  dimensions = { width: 300, height: 300 };
  const legal = engine.submit({ requestId: 'legal-product-reference', kind: 'video.render', referenceAssetIds: ['small'], params: { scenes: [{ desc: '商品', duration: 4 }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(legal.id).status, '已完成');
  assert.equal(paid, 1);
});


test('automatic fictional talking videos use one native-audio job without an actor or speech service', async t => {
  const requests = [], mp4 = Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex');
  const { engine } = await setup(t, {
    listModels: () => [{ kind: 'video', provider: 'seedance', id: 'native-video', configured: true, capabilities: { nativeAudio: true, minDuration: 4, maxDuration: 15 } }],
    synthesizeSpeech: async () => { throw new Error('automatic casting must not use TTS'); },
    submitVideo: async req => { requests.push(req); return { provider: 'seedance', taskId: 'native-talking' }; },
    pollVideo: async () => ({ status: 'succeeded', outputs: [{ bytes: mp4, kind: 'video', mimeType: 'video/mp4' }] })
  }, { renderer: { check: async () => {}, compose: async () => ({ bytes: mp4 }) } });
  const task = engine.submit({ requestId: 'fictional-talking', kind: 'video.render', params: { mode: 'talking', video: { actorMode: 'auto' }, scenes: [{ duration: 4, text: 'Hello there.', desc: '开场介绍' }, { duration: 4, text: 'Take a closer look.', desc: '展示商品' }] } });
  await engine.waitForIdle();
  assert.equal(engine.get(task.id).status, '已完成');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].duration, 8);
  assert.equal(requests[0].generateAudio, true);
  assert.equal(requests[0].actorAssetUrl, undefined);
  assert.equal(requests[0].audios, undefined);
  assert.match(requests[0].prompt, /虚构/);
  assert.match(requests[0].prompt, /Hello there/);
  assert.match(requests[0].prompt, /Take a closer look/);
  assert.equal(engine.get(task.id).snapshot.actor, undefined);
});

test('automatic casting rejects silent models and overlong scripts before queueing paid work', async t => {
  let nativeAudio = false;
  const { engine } = await setup(t, { listModels: () => [{ kind: 'video', provider: 'seedance', id: 'video', configured: true, capabilities: { nativeAudio, minDuration: 4, maxDuration: 15 } }] });
  const params = { mode: 'talking', video: { actorMode: 'auto' }, scenes: [{ duration: 10, text: '介绍', desc: '人物' }, { duration: 10, text: '展示', desc: '商品' }] };
  assert.throws(() => engine.submit({ requestId: 'silent-model', kind: 'video.render', params }), error => error.code === 'native-dialogue-unavailable');
  nativeAudio = true;
  assert.throws(() => engine.submit({ requestId: 'long-native-talking', kind: 'video.render', params }), error => error.code === 'native-dialogue-too-long');
  assert.equal(engine.list().length, 0);
});
