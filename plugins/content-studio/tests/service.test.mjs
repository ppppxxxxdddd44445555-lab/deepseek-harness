import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

async function fixture(t, providers = { listModels: () => [] }, options = {}) {
  const mod = await import('../src/service.mjs').catch(e => { if (e.code === 'ERR_MODULE_NOT_FOUND') return null; throw e; });
  assert.equal(typeof mod?.createStudioService, 'function', 'the shared Host studio service must be implemented');
  mkdirSync(resolve('tests/.tmp'), { recursive: true });
  const dataDir = mkdtempSync(join(resolve('tests/.tmp'), 'service-'));
  const service = await mod.createStudioService({ dataDir, providers, ...options });
  t.after(async () => { await service.close(); rmSync(dataDir, { recursive: true, force: true }); });
  return { service, dataDir, createStudioService: mod.createStudioService };
}
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=', 'base64');

test('stream uploads become durable assets in the selected product folder', async t => {
  const { service } = await fixture(t);
  const base = await service.call('bootstrap');
  const next = structuredClone(base.state);
  next.assetProducts.push({ id: 'p1', name: '杯子' });
  next.assetFolders.p1 = [{ id: 'f1', name: '主图' }];
  await service.call('save', { base: base.state, next });
  async function* body() { yield png.subarray(0, 10); yield png.subarray(10); }
  const result = await service.upload({ name: '原图.png', mime: 'image/png', productId: 'p1', folderId: 'f1', body: body() });
  assert.equal(result.asset.productId, 'p1');
  assert.equal(result.asset.folderId, 'f1');
  const file = await service.readFile(result.asset.fileId);
  assert.deepEqual(readFileSync(file.path), png);
  const restored = await service.call('bootstrap');
  assert.equal(restored.state.assets[0].fileId, result.asset.fileId);
  assert.ok(restored.state.assets[0].url.startsWith('/api/oldaai/file?id='));
});

test('unsupported operations and malformed imports cannot alter current data', async t => {
  const { service } = await fixture(t);
  const original = await service.call('bootstrap');
  await assert.rejects(service.call('runShell', { command: 'anything' }), e => e.code === 'unsupported-operation');
  await assert.rejects(service.call('importData', { state: { assetProducts: [{ id: 'p1', name: '' }] } }));
  assert.deepEqual((await service.call('bootstrap')).state, original.state);
});

test('legacy embedded images are materialized while simulated videos remain marked as examples', async t => {
  const { service } = await fixture(t);
  await service.call('importData', { state: { assets: [
    { id: 'old-image', name: '图片.png', type: '图片', image: `data:image/png;base64,${png.toString('base64')}` },
    { id: 'old-video', name: '示例.mp4', type: '视频', image: 'bottle-sky' }
  ], assetProducts: [] } });
  const { state } = await service.call('bootstrap');
  assert.ok(state.assets[0].fileId);
  assert.equal(state.assets[0].origin, 'imported');
  assert.equal(state.assets[1].origin, 'prototype');
  assert.equal(state.assets[1].fileMissing, true);
  assert.equal(state.assets[1].url, undefined);
});

test('a full ZIP backup restores actual file bytes and preserves asset associations', async t => {
  const { service, createStudioService } = await fixture(t);
  const uploaded = await service.upload({ name: '真实文件.png', mime: 'image/png', body: (async function* () { yield png; })() });
  const backup = await service.call('exportBackup');
  const backupId = new URL(backup.url, 'http://local').searchParams.get('id');
  const bytes = readFileSync((await service.readFile(backupId)).path);
  const secondRoot = mkdtempSync(join(resolve('tests/.tmp'), 'restored-'));
  const second = await createStudioService({ dataDir: secondRoot, providers: { listModels: () => [] } });
  t.after(async () => { await second.close(); rmSync(secondRoot, { recursive: true, force: true }); });
  await second.importFile({ name: 'backup.zip', body: (async function* () { yield bytes; })() });
  const restored = await second.call('bootstrap');
  const asset = restored.state.assets.find(a => a.id === uploaded.asset.id);
  assert.ok(asset);
  assert.deepEqual(readFileSync((await second.readFile(asset.fileId)).path), png);
});

test('frontend state saves cannot manufacture successful generation tasks', async t => {
  const { service } = await fixture(t);
  const base = await service.call('bootstrap');
  const next = structuredClone(base.state);
  next.tasks = [{ id: 'invented', status: '已完成', title: 'fake' }];
  const result = await service.call('save', { base: base.state, next });
  assert.deepEqual(result.state.tasks, []);
});

test('bootstrap exposes configured model status without any credentials or provider configuration', async t => {
  const { service } = await fixture(t);
  const snapshot = await service.call('bootstrap');
  assert.equal(snapshot.capabilities.digitalHuman, false);
  assert.equal(snapshot.capabilities.independentAudio, false);
  assert.ok(Array.isArray(snapshot.capabilities.models));
  assert.equal(Object.hasOwn(snapshot, 'providerConfig'), false);
  assert.equal(Object.hasOwn(snapshot.settings, 'apiKey'), false);
});

test('bootstrap describes configured vision and approved actors without claiming account verification', async t => {
  const { service } = await fixture(t, {
    listModels: () => [{ provider: 'minimax', id: 'vision', kind: 'vision', configured: true, accountVerified: false, capabilities: { referenceVideoAnalysis: true } },
      { provider: 'seedance', id: 'video', kind: 'video', configured: true, accountVerified: false, capabilities: { fixedDigitalHuman: true } },
      { provider: 'minimax', id: 'speech', kind: 'speech', configured: true, accountVerified: false }],
    listActors: () => [{ index: 0, id: 'maya', name: 'Maya', assetUrl: 'asset://approved-maya' }]
  }, { ffmpegPath: 'ffmpeg-configured-for-account-test' });
  const snapshot = await service.call('bootstrap');
  assert.equal(snapshot.capabilities.digitalHuman, true);
  assert.equal(snapshot.capabilities.referenceVideoAnalysis, true);
  assert.equal(snapshot.capabilities.videoNarration, true);
  assert.equal(snapshot.capabilities.actors[0].assetUrl, 'asset://approved-maya');
  assert.equal(snapshot.capabilities.models.every(model => model.accountVerified === false), true);
});

test('an import paused on its stream cannot erase a generation submitted during the upload', async t => {
  const { service } = await fixture(t, { listModels: () => [], submitImage: async () => new Promise(() => {}) });
  const backup = await service.call('exportBackup');
  const bytes = readFileSync((await service.readFile(backup.fileId)).path);
  let resume;
  const gate = new Promise(resolve => { resume = resolve; });
  const importing = service.importFile({ name: 'backup.zip', body: (async function* () { yield bytes.subarray(0, 10); await gate; yield bytes.subarray(10); })() });
  await new Promise(resolve => setImmediate(resolve));
  const { task } = await service.call('submit', { requestId: 'while-importing', kind: 'image.batch', params: {} });
  await new Promise(resolve => setImmediate(resolve));
  resume();
  await assert.rejects(importing, error => error.code === 'tasks-running');
  assert.ok((await service.call('bootstrap')).state.tasks.some(item => item.id === task.id));
});

test('failed legacy import rolls back both metadata and newly materialized binary files', async t => {
  const { service, dataDir } = await fixture(t);
  await assert.rejects(service.call('importData', { state: { assets: [
    { id: 'valid', name: '图片.png', type: '图片', image: `data:image/png;base64,${png.toString('base64')}` },
    { id: 'invalid', name: '损坏.png', type: '图片', image: 'data:image/png;base64,??' }
  ] } }));
  assert.deepEqual((await service.call('bootstrap')).state.assets, []);
  assert.deepEqual(readdirSync(join(dataDir, 'files')), []);
});

test('malformed backed-up tasks are rejected before import and do not break the next startup', async t => {
  const { service, dataDir, createStudioService } = await fixture(t);
  const { createArchive } = await import('../src/archive.mjs');
  const original = await service.call('bootstrap');
  const manifest = { format: 'oldaai-studio-backup', version: 1, state: original.state, files: [],
    tasks: [{ id: 'bad-task', requestId: 'bad-request', status: 'invalid-status' }] };
  const bytes = createArchive([{ name: 'manifest.json', bytes: Buffer.from(JSON.stringify(manifest)) }]);
  await assert.rejects(service.importFile({ name: 'bad.zip', body: (async function* () { yield bytes; })() }), error => error.code === 'invalid-backup-task');
  await service.close();
  const reopened = await createStudioService({ dataDir, providers: { listModels: () => [] } });
  assert.deepEqual((await reopened.call('bootstrap')).state.tasks, []);
  await reopened.close();
});

test('replacing an existing library creates a downloadable backup of the previous files', async t => {
  const { service } = await fixture(t);
  const { asset } = await service.upload({ name: '导入前.png', mime: 'image/png', body: (async function* () { yield png; })() });
  const imported = await service.call('importData', { state: { assets: [] } });
  assert.equal(imported.state.assets.length, 0);
  assert.ok(imported.settings.lastImportBackup?.fileId);
  const backup = readFileSync((await service.readFile(imported.settings.lastImportBackup.fileId)).path);
  const { readArchive } = await import('../src/archive.mjs');
  const manifest = JSON.parse(readArchive(backup).get('manifest.json'));
  assert.equal(manifest.state.assets[0].id, asset.id);
  assert.ok(manifest.files.length > 0);
});

test('a complete backup restores cached narration files referenced only by video tasks', async t => {
  const { service, dataDir, createStudioService } = await fixture(t);
  const { StudioStore } = await import('../src/storage.mjs');
  const connection = new StudioStore(dataDir);
  const voiceBytes = Buffer.from('ID3cached-narration');
  const audio = connection.putFile({ name: '任务配音.mp3', mime: 'audio/mpeg', bytes: voiceBytes });
  const shot = connection.putFile({ name: '中间镜头.mp4', mime: 'video/mp4', bytes: Buffer.from('000000146674797069736f6d0000020069736f6d', 'hex') });
  const task = { id: 'cached-video-task', requestId: 'cached-video-request', kind: 'video.render', status: '失败',
    snapshot: { params: {}, referenceFiles: [] }, composition: { audioFileId: audio.id },
    items: [{ id: 'cached-shot', index: 0, state: 'succeeded', spec: {}, attempts: 1, outputs: [{ fileId: shot.id }] }] };
  connection.db.prepare('INSERT INTO tasks(id,idempotency_key,payload,updated_at) VALUES(?,?,?,?)').run(task.id, task.requestId, JSON.stringify(task), new Date().toISOString());
  connection.close();
  const backup = await service.call('exportBackup');
  const bytes = readFileSync((await service.readFile(backup.fileId)).path);
  const restoredDir = mkdtempSync(join(resolve('tests/.tmp'), 'cached-audio-restore-'));
  const restored = await createStudioService({ dataDir: restoredDir, providers: { listModels: () => [] } });
  t.after(async () => { await restored.close(); rmSync(restoredDir, { recursive: true, force: true }); });
  await restored.importFile({ name: 'backup.zip', body: (async function* () { yield bytes; })() });
  const restoredTask = (await restored.call('bootstrap')).state.tasks.find(item => item.id === task.id);
  let recoveredFile;
  assert.doesNotThrow(() => { recoveredFile = restored.readFile(restoredTask.composition.audioFileId); });
  assert.deepEqual(readFileSync(recoveredFile.path), voiceBytes);
});

test('a backup with malformed composition cannot enter a retry loop after import', async t => {
  const { service } = await fixture(t);
  const { createArchive } = await import('../src/archive.mjs');
  const state = (await service.call('bootstrap')).state;
  const task = { id: 'bad-composition', requestId: 'bad-composition-key', kind: 'video.render', status: '失败', snapshot: { params: {}, referenceFiles: [] },
    composition: 'invalid-composition', items: [{ id: 'one', index: 0, spec: {}, state: 'failed', attempts: 0, outputs: [] }] };
  const manifest = { format: 'oldaai-studio-backup', version: 1, state, files: [], tasks: [task] };
  const bytes = createArchive([{ name: 'manifest.json', bytes: Buffer.from(JSON.stringify(manifest)) }]);
  await assert.rejects(service.importFile({ name: 'bad.zip', body: (async function* () { yield bytes; })() }), error => error.code === 'invalid-backup-task');
  assert.deepEqual((await service.call('bootstrap')).state.tasks, []);
});
