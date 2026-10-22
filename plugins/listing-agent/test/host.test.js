import test from 'node:test';
import assert from 'node:assert/strict';

test('saved Listing results expose only completed drafts owned by explicitly authorized Sessions',async()=>{
  const {ListingService}=await import('../lib/host.js');
  let writes=0;
  const service=new ListingService({loadState:()=>({version:1,tasks:[{id:'done',sessionId:'s1',status:'completed'},{id:'pending',sessionId:'s1',status:'prepared'},{id:'foreign',sessionId:'s2',status:'completed'}],
    drafts:[{taskId:'done',productId:'p',version:2,updatedAt:1000,content:{title:'Saved title'}},{taskId:'pending',productId:'p',version:1,content:{title:'NOT READY'}},{taskId:'foreign',productId:'p',version:1,content:{title:'PRIVATE'}}]}),saveState:async()=>{writes++;}});
  assert.equal(typeof service.savedResults,'function');
  const rows=service.savedResults(['s1']);assert.equal(rows.length,1);assert.equal(rows[0].fields.content.title,'Saved title');assert.equal(rows[0].revision,'2');
  assert.equal(rows[0].sessionId,'s1');assert.equal(writes,0);await service.close();
});
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';

const projectionModule = await import('../lib/projection.js').catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND') return {};
  throw error;
});
const hostModule = await import('../lib/host.js').catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND') return {};
  throw error;
});
const product = { id: 'product-1', name: 'Desk lamp', brand: 'Acme', features: ['USB input'], keywords: ['desk lamp'], source: 'user' };
const item = { productId: 'product-1', title: 'Acme Desk Lamp', bullets: ['USB input'], keywords: ['desk lamp'], findings: [], evidence: ['User supplied USB input'], missingFacts: ['Wattage'] };
const marker = taskId => '```listing-task\n' + JSON.stringify({ kind: 'listing-task', taskId, products: [product] }) + '\n```';
const output = taskId => '```listing-result\n' + JSON.stringify({ kind: 'listing-result', taskId, items: [item] }) + '\n```';
const event = (type, data, seq) => ({ type, data, seq, time: 1700000000000 + seq });
function fold(events, sessionId = 's1') {
  assert.equal(typeof projectionModule.initialListingState, 'function', 'listing projection must be implemented');
  return events.reduce(projectionModule.reduceListingEvent, projectionModule.initialListingState({ id: sessionId }));
}
const turn = (taskId, reason = 'completed', result = output(taskId)) => [
  event('turn/start', { turn: 1 }, 0),
  event('user/message', { role: 'user', source: { kind: 'user', rpcId: 'req-1' }, content: [{ type: 'text', text: marker(taskId) }] }, 1),
  event('assistant/message', { turn: 1, step: 1, message: { role: 'assistant', source: { kind: 'model', provider: 'x', model: 'x' }, content: [{ type: 'text', text: result }] } }, 2),
  event('turn/end', { turn: 1, reason: { kind: reason } }, 3),
];

test('result remains pending until the matching completed native turn', () => {
  const pending = fold(turn('t1').slice(0, 3));
  assert.equal(pending.view.tasks[0].status, 'running');
  assert.equal(pending.view.tasks[0].result, undefined);
  const complete = projectionModule.reduceListingEvent(pending, turn('t1')[3]);
  assert.equal(complete.view.tasks[0].status, 'completed');
  assert.equal(complete.view.tasks[0].result.items[0].title, 'Acme Desk Lamp');
});

test('aborted, failed, truncated and invalid turns never publish a successful result', () => {
  for (const reason of ['aborted', 'error', 'max-tokens', 'blocked', 'forked', 'interrupted']) {
    const row = fold(turn('t1', reason)).view.tasks[0];
    assert.notEqual(row.status, 'completed');
    assert.equal(row.result, undefined);
  }
  const invalid = fold(turn('t1', 'completed', output('wrong-task'))).view.tasks[0];
  assert.equal(invalid.status, 'invalid');
  assert.equal(invalid.result, undefined);
});

test('tool context and unrelated assistant turns cannot impersonate a Listing request', () => {
  const events = turn('t1');
  events[1].data.source = { kind: 'tool-context' };
  assert.equal(fold(events).view.tasks.length, 0);
  const normal = turn('t1');
  normal[2].data.turn = 2;
  assert.equal(fold(normal).view.tasks[0].status, 'invalid');
  const state = fold([]);
  assert.equal(projectionModule.reduceListingEvent(state, event('step/start', { turn: 1, step: 1 }, 0)), state);
});

test('an ambiguous native turn stays invalid even after a third Listing request', () => {
  const events = [event('turn/start', { turn: 1 }, 0)];
  for (let index = 1; index <= 3; index++) events.push(event('user/message', { source: { kind: 'user', rpcId: `r${index}` }, content: [{ type: 'text', text: marker(`t${index}`) }] }, index));
  events.push(event('assistant/message', { turn: 1, message: { content: [{ type: 'text', text: output('t3') }] } }, 4));
  events.push(event('turn/end', { turn: 1, reason: { kind: 'completed' } }, 5));
  assert.equal(fold(events).view.tasks.some(task => task.status === 'completed'), false);
});

test('existing native draft text around a unique task marker preserves result tracking', () => {
  const events = turn('t1');
  events[1].data.content[0].text = 'Please use a concise tone.\n\n' + marker('t1') + '\n\nKeep the title short.';
  assert.equal(fold(events).view.tasks[0]?.status, 'completed');
  const duplicate = turn('t1');
  duplicate[1].data.content[0].text = marker('t1') + '\n' + marker('t2');
  assert.equal(fold(duplicate).view.tasks.some(task => task.status === 'completed'), false);
});

async function fixture(t, options = {}) {
  assert.equal(typeof hostModule.ListingService, 'function', 'durable Listing service must be implemented');
  const directory = await mkdtemp(join(tmpdir(), 'dsh-listing-host-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = join(directory, 'state.json');
  let stored;
  let index = 0;
  const session = { id: 's1', header: { id: 's1', cwd: 'E:/work/one' } };
  const projection = { current: null };
  const dependencies = {
    loadState: () => stored,
    saveState: async value => { await writeFile(path, JSON.stringify(value)); stored = JSON.parse(await readFile(path, 'utf8')); },
    getSession: id => id === session.id ? session : undefined,
    projectionStateOf: () => projection.current,
    newId: () => `task-${++index}`,
    now: () => 1700000000000 + index,
    ...options,
  };
  const service = new hostModule.ListingService(dependencies);
  return { service, dependencies, projection, path };
}
async function prepare(service) {
  return service.dispatch('task.create', { sessionId: 's1', workspaceId: 'spoofed', scenario: 'create', products: [product] });
}

test('scenario inputs persist with the task and report their scenario names', async t => {
  const { service } = await fixture(t);
  const { task, brief } = await service.dispatch('task.create', { sessionId: 's1', scenario: 'reference', products: [product],
    fields: { product: '便携电源', competitors: 'B012345678', sourceMode: 'asin', original: '旧文案', questions: '是否便携？', goal: '更清晰', requirements: '突出便携' },
    references: [{ id: 'ignored', name: '竞品一', asin: 'B012345678', features: ['坚固'], source: 'library' }],
    attachments: [{ name: 'notes.txt', text: '补充资料' }] });
  assert.equal(task.scenarioName, '参考竞品写 Listing');
  assert.deepEqual(task.references, [{ name: '竞品一', brand: '', asin: 'B012345678', features: ['坚固'], keywords: [], source: 'library' }]);
  assert.deepEqual(task.attachments, [{ name: 'notes.txt', text: '补充资料' }]);
  assert.ok(brief.includes('B012345678'));
  assert.ok(brief.includes('补充资料'));
  const stored = await service.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(stored.task.scenarioName, '参考竞品写 Listing');
  assert.ok(stored.task.fields.questions.includes('是否便携？'));
});

test('batch tasks resolve guide rows into per-line products with the cap enforced', async t => {
  const { service } = await fixture(t);
  const { task } = await service.dispatch('task.create', { sessionId: 's1', scenario: 'batch',
    fields: { product: '行一产品 | 卖点一\n行二产品' }, products: [] });
  assert.deepEqual(task.products.map(item => item.name), ['行一产品', '行二产品']);
  assert.deepEqual(task.products[0].features, ['卖点一']);
  await assert.rejects(service.dispatch('task.create', { sessionId: 's1', scenario: 'batch',
    fields: { product: Array.from({ length: 51 }, (_, index) => `P${index}`).join('\n') }, products: [product] }), { code: 'TOO_MANY_PRODUCTS' });
});

test('unsent workbench drafts persist per session and survive restart', async t => {
  const { service, dependencies } = await fixture(t);
  await service.dispatch('workbench.save', { sessionId: 's1', workbench: { scenario: 'reference', site: 'DE', language: 'de-DE',
    fields: { product: '便携电源', competitors: 'B012345678' },
    products: [{ id: 'p1', name: 'Own', brand: '', features: [], keywords: [], source: 'library', role: 'own' },
      { id: 'p2', name: 'Ref', brand: '', features: [], keywords: [], source: 'library', role: 'reference' }],
    attachments: [{ name: 'notes.txt', text: '资料' }] } });
  const restarted = new hostModule.ListingService(dependencies);
  const bootstrap = await restarted.dispatch('bootstrap', { sessionId: 's1' });
  assert.equal(bootstrap.workbench.scenario, 'reference');
  assert.deepEqual(bootstrap.workbench.products.map(item => item.role), ['own', 'reference']);
  assert.equal(bootstrap.workbench.attachments[0].name, 'notes.txt');
  await restarted.dispatch('workbench.save', { sessionId: 's1', workbench: { scenario: 'create', fields: {}, products: [], attachments: [] } });
  const replaced = await restarted.dispatch('bootstrap', { sessionId: 's1' });
  assert.equal(replaced.workbench.scenario, 'create');
  await assert.rejects(restarted.dispatch('workbench.save', { sessionId: 's1', workbench: { scenario: 'removed' } }), { code: 'UNKNOWN_SCENARIO' });
});

test('old persisted state without workbenches loads and saves through the merged defaults', async t => {
  const { service, dependencies, path } = await fixture(t);
  await prepare(service);
  const legacy = JSON.parse(await readFile(path, 'utf8'));
  delete legacy.workbenches;
  await writeFile(path, JSON.stringify(legacy));
  const restarted = new hostModule.ListingService(dependencies);
  const bootstrap = await restarted.dispatch('bootstrap', { sessionId: 's1' });
  assert.equal(bootstrap.workbench, null);
  assert.equal(bootstrap.tasks.length, 1, 'legacy tasks still load without the workbenches field');
  await restarted.dispatch('workbench.save', { sessionId: 's1', workbench: { scenario: 'create', fields: {}, products: [], attachments: [] } });
  const stored = JSON.parse(await readFile(path, 'utf8'));
  assert.equal(stored.workbenches.length, 1);
});

test('creating a task persists prepared state without starting or completing a model turn', async t => {
  const { service, path } = await fixture(t);
  const { task, brief } = await prepare(service);
  assert.equal(task.status, 'prepared');
  assert.equal(task.workspaceId, 'E:/work/one');
  assert.match(brief, /listing-task/);
  assert.equal(JSON.parse(await readFile(path, 'utf8')).tasks[0].id, task.id);
  await assert.rejects(service.dispatch('task.create', { sessionId: 'unknown', scenario: 'create', products: [product] }), /会话/);
});

test('only a known same-session task with the unchanged product snapshot can receive results', async t => {
  const { service } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn('unknown-task')));
  assert.equal((await service.dispatch('task.get', { sessionId: 's1', taskId: task.id })).task.status, 'prepared');
  await service.reconcile('other-session', fold(turn(task.id), 'other-session'));
  const tampered = turn(task.id);
  tampered[1].data.content[0].text = marker(task.id).replace('Desk lamp', 'Different lamp');
  await service.reconcile('s1', fold(tampered));
  assert.equal((await service.dispatch('task.get', { sessionId: 's1', taskId: task.id })).task.status, 'prepared');
  await service.reconcile('s1', fold(turn(task.id)));
  const saved = await service.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(saved.task.status, 'completed');
  assert.equal(saved.task.assistantSeq, 2);
  assert.equal(saved.task.userSeq, 1);
  assert.equal(saved.task.completedSeq, 3);
  assert.equal(saved.drafts[0].version, 1);
  assert.equal(saved.drafts[0].content.title, 'Acme Desk Lamp');
});

test('concurrent draft edits use expectedVersion and retain restart-safe version history', async t => {
  const { service, dependencies } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn(task.id)));
  const args = { sessionId: 's1', taskId: task.id, productId: 'product-1', expectedVersion: 1, content: { ...item, title: 'Edited title' } };
  const outcomes = await Promise.allSettled([service.dispatch('draft.save', args), service.dispatch('draft.save', { ...args, content: { ...item, title: 'Stale edit' } })]);
  assert.equal(outcomes.filter(value => value.status === 'fulfilled').length, 1);
  assert.equal(outcomes.find(value => value.status === 'rejected').reason.code, 'VERSION_CONFLICT');
  const restarted = new hostModule.ListingService(dependencies);
  const saved = await restarted.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(saved.drafts[0].version, 2);
  assert.deepEqual(saved.drafts[0].versions.map(version => version.version), [1, 2]);
  const exported = await restarted.dispatch('export', { sessionId: 's1', taskId: task.id, format: 'txt' });
  assert.match(exported.content, /Edited title/);
  await restarted.reconcile('s1', fold(turn(task.id)));
  assert.equal((await restarted.dispatch('task.get', { sessionId: 's1', taskId: task.id })).drafts[0].version, 2);
});

test('task exports resolve product names from the saved task snapshot', async t => {
  const { service } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn(task.id)));
  const txt = await service.dispatch('export', { sessionId: 's1', taskId: task.id, format: 'txt' });
  const csv = await service.dispatch('export', { sessionId: 's1', taskId: task.id, format: 'csv' });
  assert.match(txt.content, /商品名称：Desk lamp/);
  assert.ok(csv.content.includes('"Product Name"'));
  assert.ok(csv.content.includes('"Desk lamp"'));
});

test('description edits survive schema validation, restart and export without changing old drafts', async t => {
  const { service, dependencies } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn(task.id)));
  const before = await service.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(before.drafts[0].content.description, undefined);
  await service.dispatch('draft.save', { sessionId: 's1', taskId: task.id, productId: 'product-1', expectedVersion: 1,
    content: { ...item, description: 'An editable product description.' } });
  const restarted = new hostModule.ListingService(dependencies);
  const saved = await restarted.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(saved.drafts[0].content.description, 'An editable product description.');
  assert.equal(saved.drafts[0].versions[0].content.description, undefined);
  hostModule.makeListingStateSchema(z).parse(await dependencies.loadState());
  for (const format of ['txt', 'csv']) {
    const exported = await restarted.dispatch('export', { sessionId: 's1', taskId: task.id, format });
    assert.match(exported.content, /An editable product description\./);
  }
  await restarted.close();
});

test('tool callers cannot access another session through model supplied session IDs', async t => {
  const { service } = await fixture(t);
  const { task } = await prepare(service);
  await assert.rejects(service.dispatch('task.get', { sessionId: 's1', taskId: task.id }, { actor: 'agent', session: { id: 's2', header: { id: 's2', cwd: 'E:/work/two' } } }), /会话/);
  const own = await service.dispatch('task.get', { sessionId: 'made-up', taskId: task.id }, { actor: 'agent', session: { id: 's1', header: { id: 's1', cwd: 'E:/work/one' } } });
  assert.equal(own.task.id, task.id);
});

test('failed durable writes leave the service state unchanged and do not poison later calls', async t => {
  const { service, dependencies } = await fixture(t);
  const original = dependencies.saveState;
  let shouldFail = true;
  dependencies.saveState = async state => { if (shouldFail) throw new Error('disk full'); return original(state); };
  await assert.rejects(prepare(service), /disk full/);
  shouldFail = false;
  assert.equal((await service.dispatch('task.list', { sessionId: 's1' })).tasks.length, 0);
  const { task } = await prepare(service);
  assert.equal(task.status, 'prepared');
});

test('a later successful native retry clears the earlier failure without duplicating drafts', async t => {
  const { service } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn(task.id, 'aborted')));
  const cancelled = await service.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(cancelled.task.status, 'cancelled');
  const retry = turn(task.id).map(value => ({ ...value, seq: value.seq + 4, data: value.type === 'user/message' ? { ...value.data, source: { kind: 'user', rpcId: 'req-2' } } : { ...value.data, turn: 2 } }));
  await service.reconcile('s1', fold(retry));
  const completed = await service.dispatch('task.get', { sessionId: 's1', taskId: task.id });
  assert.equal(completed.task.status, 'completed');
  assert.equal(completed.task.error, undefined);
  assert.equal(completed.drafts.length, 1);
});

test('UI and agent imports share the same limits and workspace preferences survive restart', async t => {
  const { service, dependencies } = await fixture(t, { config: { maxBatchItems: 1, maxImportBytes: 100 } });
  const args = { name: 'products.csv', text: 'name,features\nLamp,USB' };
  const ui = await service.dispatch('import', args);
  const agent = await service.dispatch('import', args, { actor: 'agent', session: { id: 's1', header: { cwd: 'E:/work/one' } } });
  assert.deepEqual(ui, agent);
  await assert.rejects(service.dispatch('import', { ...args, text: 'name\nLamp\nSecond lamp' }), { code: 'TOO_MANY_PRODUCTS' });
  await assert.rejects(service.dispatch('import', { name: 'large.txt', text: 'x'.repeat(101) }), { code: 'IMPORT_TOO_LARGE' });
  await service.dispatch('preferences.save', { sessionId: 's1', preferences: { site: 'DE', language: 'de-DE', tone: 'concise' } });
  const restarted = new hostModule.ListingService(dependencies);
  const bootstrap = await restarted.dispatch('bootstrap', { sessionId: 's1' });
  assert.deepEqual(bootstrap.preferences, { site: 'DE', language: 'de-DE', tone: 'concise' });
  assert.equal(bootstrap.tasks.length, 0);
});

test('RPC rejects invalid envelopes and serializes explicit Connection error objects', async () => {
  assert.equal(typeof hostModule.createRpcHandler, 'function', 'Connection RPC handler must be implemented');
  const handler = hostModule.createRpcHandler(async () => { const error = new Error('Conflict'); error.code = 'VERSION_CONFLICT'; throw error; }, { maxRequestBytes: 2000 });
  const bad = await handler(new Request('http://localhost/api/listing-agent', { method: 'POST', body: '{}' }));
  assert.equal(bad.status, 400);
  const response = await handler(new Request('http://localhost/api/listing-agent', { method: 'POST', body: JSON.stringify({ type: 'client-request', method: 'listing-agent', rpcId: 'r1', payload: { action: 'draft.save', args: {} } }) }));
  const envelope = await response.json();
  assert.deepEqual(envelope, { type: 'server-response', rpcId: 'r1', result: { ok: false, error: { code: 'VERSION_CONFLICT', message: 'Conflict', details: {} } } });
});

test('the durable schema loads and validates real task and draft records before storage', async t => {
  const schema = hostModule.makeListingStateSchema(z);
  const { service, path } = await fixture(t);
  const { task } = await prepare(service);
  await service.reconcile('s1', fold(turn(task.id)));
  const saved = JSON.parse(await readFile(path, 'utf8'));
  assert.equal(schema.parse(saved).drafts[0].content.title, 'Acme Desk Lamp');
  saved.drafts[0].version = 'wrong';
  assert.equal(schema.safeParse(saved).success, false);
});
