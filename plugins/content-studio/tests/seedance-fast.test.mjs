import test from 'node:test';
import assert from 'node:assert/strict';
import { createModelPackages } from '../src/content-models/packages.mjs';
import { createProviderRegistry } from '../src/providers/index.js';
import { modelPresets } from '../src/content-models/catalog.mjs';

test('Seedance 1.0 Pro Fast routes one first frame with legacy limits and preserves its upstream ID', async () => {
  const id = 'doubao-seedance-1-0-pro-fast-251015';
  assert.ok(modelPresets.some(m => m.id === id));
  const legacy = createProviderRegistry({ ark: { enabled: true, videoModel: id } }, { env: { ARK_API_KEY: 'TEST_ONLY' } });
  const legacyModel = legacy.listModels().find(m => m.id === id);
  assert.equal(legacyModel.capabilities.maxImages, 1);
  assert.ok(legacyModel.capabilities.resolutions.includes('1080p'));
  let document;
  const secrets = new Map(), sent = [];
  const store = { db: { prepare: () => ({ get: () => document ? { payload: document } : undefined, run: (_key, value) => { document = value; } }) }, transaction: f => f() };
  const credentials = { describe: async ref => ({ configured: secrets.has(ref) }), resolve: async ref => ({ value: secrets.get(ref) }), set: async (ref, value) => { secrets.set(ref, value); } };
  const packages = await createModelPackages({ store, credentials, registry: { listModels: () => [] }, createBase: createProviderRegistry,
    fetchImpl: async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return Response.json({ id: 'test-job' }); } });
  await packages.call('save', { connection: { name: 'Fast test', vendor: 'ark', region: 'cn', service: 'standard', models: [{ id, enabled: true }] }, apiKey: 'TEST_ONLY' });
  const model = packages.registry.listModels()[0];
  assert.equal(model.capabilities.minDuration, 2);
  assert.equal(model.capabilities.maxDuration, 12);
  assert.deepEqual(model.capabilities.resolutions, ['480p', '720p', '1080p']);
  for (const key of ['referenceImages', 'referenceVideos', 'referenceAudio', 'nativeAudio']) assert.equal(model.capabilities[key], false);
  assert.equal(model.capabilities.maxImages, 1);
  const request = { model: model.id, provider: 'seedance', prompt: 'Show the cup', duration: 5, resolution: '720p', ratio: '9:16', images: [{ url: 'data:image/png;base64,aA==', role: 'first_frame' }] };
  await packages.registry.submitVideo(request);
  assert.equal(sent[0].url, 'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks');
  assert.equal(sent[0].body.model, id);
  assert.equal(sent[0].body.content[1].role, 'first_frame');
  assert.equal(sent[0].body.generate_audio, undefined);
  await assert.rejects(packages.registry.submitVideo({ ...request, duration: 13 }), /视频时长/);
  await assert.rejects(packages.registry.submitVideo({ ...request, images: [...request.images, ...request.images] }), /参考图数量/);
  await assert.rejects(packages.registry.submitVideo({ ...request, images: [{ ...request.images[0], role: 'reference_image' }] }), /多图参考/);
  await assert.rejects(packages.registry.submitVideo({ ...request, videos: [{ url: 'https://example.com/v.mp4', duration: 5 }] }), /视频参考/);
  assert.equal(sent.length, 1);
});
