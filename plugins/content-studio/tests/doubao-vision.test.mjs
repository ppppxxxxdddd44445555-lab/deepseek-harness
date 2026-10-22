import test from 'node:test';
import assert from 'node:assert/strict';
import { createModelPackages } from '../src/content-models/packages.mjs';
import { createProviderRegistry } from '../src/providers/index.js';

const id = 'doubao-seed-2-0-mini-260428';
async function fixture(reply) {
  let document;
  const secrets = new Map(), sent = [];
  const store = { db: { prepare: () => ({ get: () => document ? { payload: document } : undefined, run: (_key, value) => { document = value; } }) }, transaction: fn => fn() };
  const credentials = { describe: async ref => ({ configured: secrets.has(ref) }), resolve: async ref => secrets.has(ref) ? { value: secrets.get(ref) } : undefined, set: async (ref, value) => { secrets.set(ref, value); } };
  const packages = await createModelPackages({ store, credentials, registry: { listModels: () => [] }, createBase: createProviderRegistry,
    fetchImpl: async (url, init) => { sent.push({ url, body: JSON.parse(init.body), key: init.headers.Authorization }); return reply(); } });
  await packages.call('save', { connection: { name: 'Mini', vendor: 'ark', region: 'cn', service: 'standard', models: [{ id, enabled: true }] }, apiKey: 'TEST_ONLY' });
  return { packages, sent };
}
const result = () => Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ title: '分析', shots: [{ prompt: '商品特写', narration: '', duration: 4 }] }) } }] });

test('Doubao Mini analyzes timed local frames through the selected Ark credential with thinking disabled', async () => {
  const { packages, sent } = await fixture(result);
  const model = packages.registry.listModels()[0];
  assert.equal(model.kind, 'vision');
  assert.equal(model.capabilities.frameAnalysis, true);
  const plan = await packages.registry.planVideo({ provider: model.provider, model: model.id, prompt: '分析镜头', duration: 4,
    frames: [{ time: 0, url: 'data:image/png;base64,aA==' }, { time: 2, url: 'data:image/png;base64,aA==' }] });
  assert.equal(plan.shots.length, 1);
  assert.equal(sent[0].url, 'https://ark.cn-beijing.volces.com/api/v3/chat/completions');
  assert.equal(sent[0].key, 'Bearer TEST_ONLY');
  assert.equal(sent[0].body.model, id);
  assert.deepEqual(sent[0].body.thinking, { type: 'disabled' });
  assert.deepEqual(sent[0].body.response_format, { type: 'json_object' });
  assert.equal(sent[0].body.messages[1].content.filter(p => p.type === 'image_url').length, 2);
  assert.match(sent[0].body.messages[1].content[3].text, /2/);
  await assert.rejects(packages.registry.planVideo({ provider: model.provider, model: model.id, prompt: '分析', frames: [{ time: -1, url: 'data:image/png;base64,aA==' }] }));
  assert.equal(sent.length, 1);
});

test('Doubao HTTP failures never auto-retry or reveal vendor error bodies', async () => {
  const { packages, sent } = await fixture(() => Response.json({ error: { message: 'PRIVATE_VENDOR_DETAIL' } }, { status: 403 }));
  const model = packages.registry.listModels()[0];
  await assert.rejects(packages.registry.planVideo({ provider: model.provider, model: model.id, prompt: '分析', frames: [{ time: 0, url: 'data:image/png;base64,aA==' }] }), error => !error.message.includes('PRIVATE_VENDOR_DETAIL'));
  assert.equal(sent.length, 1);
});


test('an edited or disabled vision connection cannot redirect a queued request', async () => {
  const { packages, sent } = await fixture(result);
  const model = packages.registry.listModels()[0];
  const connection = (await packages.call('list')).connections[0];
  await packages.call('save', { connection: { ...connection, name: 'Changed' } });
  await assert.rejects(packages.registry.planVideo({ provider: model.provider, model: model.id, mediaConnectionRevision: model.connectionRevision, prompt: '分析', frames: [{ time: 0, url: 'data:image/png;base64,aA==' }] }), error => error.code === 'connection-changed');
  assert.equal(sent.length, 0);
});
