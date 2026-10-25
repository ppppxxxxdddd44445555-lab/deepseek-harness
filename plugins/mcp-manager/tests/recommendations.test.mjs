import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listRecommendations, prepareRecommendation } from '../src/recommendations.js';
const services = [
 ['sellersprite', 'https://mcp.sellersprite.com/mcp', 'secret-key', ''],
 ['zhenghe', 'https://mcp.zhenghedata.com/mcp', 'Authorization', 'Bearer '],
 ['similarweb', 'https://mcp.similarweb.com/', 'api-key', ''],
 ['google-trends', 'https://mcp.serpapi.com/mcp', 'Authorization', 'Bearer '],
];
for (const [id, url, header, prefix] of services) {
 test(`${id} accepts one Key and separates credentials from public metadata`, async () => {
  const entry = listRecommendations().find(item => item.id === id);
  assert.ok(entry);
  assert.equal(entry.status, 'ready');
  assert.equal(entry.connection, undefined);
  assert.deepEqual(entry.fields.map(f => [f.key, f.type, f.required]), [['apiKey', 'password', true]]);
  const result = await prepareRecommendation(id, { apiKey: 'test-only-key' }, false);
  assert.equal(result.server.id, id);
  assert.equal(result.server.url, url);
  assert.equal(result.server.transport, 'streamable-http');
  assert.equal(result.server.enabled, true);
  assert.equal(result.create, true);
  assert.deepEqual(result.secrets, { [header]: prefix + 'test-only-key' });
  assert.ok(!JSON.stringify(result.server).includes('test-only-key'));
  assert.ok(!JSON.stringify(entry).includes('test-only-key'));
 });
 test(`${id} rejects missing, blank, placeholder and injected Keys`, async () => {
  for (const apiKey of [undefined, '', '  ', 'YOUR_API_KEY', 'bad\r\nX-Injected: value'])
   await assert.rejects(prepareRecommendation(id, { apiKey }, false));
  await assert.rejects(prepareRecommendation(id, { apiKey: 'test-only-key', url: 'https://other.example/mcp' }, false));
 });
}
test('Google Trends identifies SerpApi as the Key issuer', () => {
 const entry = listRecommendations().find(item => item.id === 'google-trends');
 assert.match(entry.name, /谷歌趋势/);
 assert.match(entry.fields[0].label, /SerpApi/);
 assert.match(entry.description, /google_trends/);
});
test('existing connector IDs and configuration remain available', async () => {
 const result = await prepareRecommendation('fastmoss', { apiKey: 'test-only-key' }, false);
 assert.equal(result.server.id, 'fastmoss');
 assert.equal(result.server.url, 'https://mcp.fastmoss.com/mcp');
 assert.deepEqual(result.secrets, { Authorization: 'Bearer test-only-key' });
 assert.equal(new Set(listRecommendations().map(item => item.serverId)).size, listRecommendations().length);
});
import { Manager } from '../src/manager.js';

for (const [id, url, header, prefix] of services) {
 test(`${id} saves its Key only through credentials and rejects duplicate additions`, async () => {
  const config = { servers: [], developerMode: false };
  const records = new Map();
  const manager = new Manager({
   settings: { async mutate(namespace, operations) { config.servers = operations[0].value; } },
   credentials: {
    async modifyRecord(key, update) { records.set(JSON.stringify(key), update()); },
    async describeRecord(key) { return { configured: records.has(JSON.stringify(key)) }; },
    async deleteRecord(key) { records.delete(JSON.stringify(key)); },
   },
  }, config);
  try {
   const payload = await prepareRecommendation(id, { apiKey: 'test-only-key' }, false);
   const visible = await manager.save(payload);
   assert.equal(visible.servers[0].hasCredentials, true);
   assert.equal(visible.servers[0].url, url);
   assert.equal(visible.servers[0].credentialSlot, undefined);
   assert.ok(!JSON.stringify(config).includes('test-only-key'));
   assert.ok(!JSON.stringify(visible).includes('test-only-key'));
   assert.deepEqual([...records.values()][0].payload.values, { [header]: prefix + 'test-only-key' });
   await assert.rejects(manager.save(payload), error => error.code === 'conflict');
   assert.equal(records.size, 1);
  } finally { await manager.close(); }
 });
}
