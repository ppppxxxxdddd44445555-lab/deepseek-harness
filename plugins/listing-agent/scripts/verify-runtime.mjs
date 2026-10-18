/** Offline integration with extracted, unmodified DSH 0.2.0-rc.2 packages.
 * The session uses fixture messages; this does not exercise a model or desktop UI.
 * Provide those packages through a development node_modules, never a live profile.
 */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Context } from '@deepseek-ai/cordis';
import { Storage } from '@deepseek-ai/dsh-storage';
import { JsonStorageBackend } from '@deepseek-ai/dsh-storage-json';
import { DomainFacility } from '@deepseek-ai/dsh-storage-domain';
import { Session } from '@deepseek-ai/dsh-session';
import { SessionProjectionRegistry } from '@deepseek-ai/dsh-session-projection';
import * as listing from '../index.js';

const storageRoot = resolve(process.argv[2] ?? '../.runtime/verification', `run-${Date.now()}-${process.pid}`);
await mkdir(storageRoot, { recursive: true });
const ctx = new Context();
new Storage(ctx);
const backend = new JsonStorageBackend(storageRoot);
const unregisterBackend = ctx.storage.backend.register('json', backend);
const domains = new DomainFacility(ctx, { backend: 'json' });
ctx.provide('storageDomain', domains);
new SessionProjectionRegistry(ctx);
const session = Session.create('listing-integration-session');
ctx.provide('sessions', { get: id => id === session.id ? session : undefined });
const routes = new Map(), tools = new Map();
ctx.provide('connection', { fetch: { register(def) {
  assert.equal(def.path, '/api/listing-agent');
  assert.deepEqual(def.methods, ['POST']);
  assert.equal(def.requestBody, 'buffered');
  routes.set(def.path, def.fetch);
  return () => routes.delete(def.path);
} } });
ctx.provide('tools', { register(def) {
  // defineTool in the entry has already normalized and checked its schemas.
  assert.equal(def.name, 'listing_agent_manage');
  tools.set(def.name, def);
  return () => tools.delete(def.name);
} });
let fiber;
let requestId = 0;
async function rpc(action, args = {}) {
  const rpcId = `integration-${++requestId}`;
  const response = await routes.get('/api/listing-agent')(new Request('http://localhost/api/listing-agent', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', method: 'listing-agent', rpcId, payload: { action, args } }),
  }));
  assert.equal(response.status, 200);
  const envelope = await response.json();
  assert.equal(envelope.rpcId, rpcId);
  if (!envelope.result.ok) throw new Error(JSON.stringify(envelope.result.error));
  return envelope.result.value;
}
function append(type, data, options) {
  const event = session.append(type, data, options);
  ctx.emit('session/event', session, event);
  return event;
}
try {
  fiber = ctx.plugin(listing, {});
  await fiber;
  assert.equal(routes.size, 1);
  assert.equal(tools.size, 1);
  const { task, brief } = await rpc('task.create', { sessionId: session.id, scenario: 'create', products: [{ id: 'p1', name: 'Desk Lamp', features: ['USB input'], source: 'integration fixture' }] });
  assert.equal(task.status, 'prepared');
  append('turn/start', { turn: 1 });
  append('user/message', { id: 'user-integration', role: 'user', source: { kind: 'user', rpcId: 'native-request-1' }, content: [{ type: 'text', text: brief }] }, { surfaceOp: 'append' });
  const content = { productId: 'p1', title: 'Desk Lamp with USB Input', bullets: ['USB input'], keywords: ['desk lamp'], findings: [], evidence: ['User supplied USB input'], missingFacts: ['Confirm wattage'] };
  append('assistant/message', { turn: 1, step: 1, message: { id: 'assistant-integration', role: 'assistant', source: { kind: 'model', provider: 'fixture', model: 'fixture' }, content: [{ type: 'text', text: '```listing-result\n' + JSON.stringify({ kind: 'listing-result', taskId: task.id, items: [content] }) + '\n```' }] } }, { surfaceOp: 'append' });
  assert.equal((await rpc('task.get', { sessionId: session.id, taskId: task.id })).task.status, 'running');
  append('turn/end', { turn: 1, reason: { kind: 'completed' } });
  let saved = await rpc('task.get', { sessionId: session.id, taskId: task.id });
  assert.equal(saved.task.status, 'completed');
  assert.equal(saved.drafts[0].version, 1);
  await rpc('draft.save', { sessionId: session.id, taskId: task.id, productId: 'p1', expectedVersion: 1, content: { ...content, title: 'Edited Lamp' } });
  assert.match((await rpc('export', { sessionId: session.id, taskId: task.id, format: 'csv' })).content, /Edited Lamp/);
  const manage = tools.get('listing_agent_manage');
  const execution = { agent: { session }, signal: new AbortController().signal };
  const fromTool = await manage.execute({ action: 'task.get', args: { sessionId: 'model-supplied-spoof', taskId: task.id } }, execution);
  assert.equal(fromTool.drafts[0].content.title, 'Edited Lamp');
  await assert.rejects(() => manage.execute({ action: 'unsupported-operation' }, execution));
  await assert.rejects(() => manage.execute({ action: 'task.get', args: { taskId: task.id } }, { ...execution, agent: { session: Session.create('another-session') } }));
  await fiber.dispose();
  fiber = null;
  assert.equal(routes.size, 0);
  assert.equal(tools.size, 0);
  assert.equal(domains.get('listing_agent'), undefined);
  fiber = ctx.plugin(listing, {});
  await fiber;
  saved = await rpc('task.get', { sessionId: session.id, taskId: task.id });
  assert.equal(saved.drafts[0].content.title, 'Edited Lamp');
  assert.equal(saved.drafts[0].version, 2);
  console.log('PASS: actual Cordis activation/disposal, JSON storage, native Session validation, projection completion gate, RPC handler, defineTool schema/execution, editable versions, export and remount persistence.');
  console.log('Boundary doubles: Connection registration, Session lookup and Tools registration. Not tested: desktop rendering/transport, full ToolRuntime, current model inference or external product-library connectivity.');
} finally {
  if (fiber) await fiber.dispose();
  await domains.closeAll();
  unregisterBackend();
  await backend.close();
  await ctx.fiber.dispose();
}
