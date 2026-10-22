import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createDemoData } from '../core/demo.mjs';

const root = new URL('../', import.meta.url);
const workspaceRequire = createRequire(new URL('../../node_modules/.pnpm/node_modules/package.json', root));
const compiled = await build({ entryPoints: [fileURLToPath(new URL('index.js', root))], bundle: true,
  write: false, format: 'esm', platform: 'node', plugins: [{ name: 'current-host-packages', setup(builder) {
    builder.onResolve({ filter: /^@deepseek-ai\// }, args => ({ path: pathToFileURL(workspaceRequire.resolve(args.path)).href, external: true }));
  } }] });
const plugin = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text + '\n//# sourceURL=ads-merged-host.mjs').toString('base64'));

function environment(saved) {
  const disposers = [], routes = [], tools = [], events = [], storage = new Map(saved ? [['main', saved]] : []);
  const ctx = {
    effect(install) { const dispose = install(); if (typeof dispose === 'function') disposers.push(dispose); },
    storageDomain: { async open(spec) {
      events.push('open:' + spec.name);
      return { table: () => ({ get: key => storage.get(key), async put(key, value) {
        spec.tables.state.valueSchema.parse(value); storage.set(key, value);
      } }), async close() { events.push('storage-closed'); } };
    } },
    connection: { fetch: { register(route) { routes.push(route); return () => { routes.splice(routes.indexOf(route), 1); events.push('route-closed'); }; } } },
    tools: { register(tool) { tools.push(tool); return () => { tools.splice(tools.indexOf(tool), 1); events.push('tool-closed'); }; } },
    llm: { listProviders: () => [], listModels: async () => [] },
    agentDefaultModel: { currentSelection: () => ({ provider: 'fixture', model: 'fixture' }) },
    logger: { error: () => {} },
  };
  const call = async (action, args = {}) => {
    const response = await routes[0].fetch(new Request('http://localhost/api/amazon-ads-workbench', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', method: 'amazon-ads-workbench', rpcId: 'merge-test', payload: { action, args } }),
    }));
    return (await response.json()).result;
  };
  return { ctx, routes, tools, storage, events, call, async dispose() { for (const dispose of disposers.reverse()) await dispose(); } };
}

test('current host accepts live configuration while keeping writes and scheduling disabled', async t => {
  const env = environment(); t.after(() => env.dispose());
  await plugin.apply(env.ctx, plugin.Config({ mode: 'live', clientIdEnv: 'ADS_MERGE_FIXTURE_MISSING_ID',
    clientSecretEnv: 'ADS_MERGE_FIXTURE_MISSING_SECRET', refreshTokenEnv: 'ADS_MERGE_FIXTURE_MISSING_REFRESH' }));
  const snapshot = (await env.call('snapshot')).value;
  assert.equal(snapshot.mode, 'live'); assert.equal(snapshot.connected, false);
  assert.equal(snapshot.connection.configured, false); assert.equal(snapshot.connection.allowWrites, false);
  assert.equal(snapshot.connection.scheduleEnabled, false); assert.equal(env.tools.length, 4);
  assert.equal((await env.call('sync')).error.message, 'NOT_CONFIGURED');
  assert.equal((await env.call('manage', {})).error.message, 'CONFIRMATION_REQUIRED');
  assert.equal((await env.call('assistantModels')).ok, true);
  assert.equal(env.events[0], 'open:amazon_ads_workbench_live_v1');
});

test('default configuration excludes cached sample data and refuses advertising changes', async t => {
  const env = environment({ version: 1, data: createDemoData() }); t.after(() => env.dispose());
  await plugin.apply(env.ctx, plugin.Config({}));
  const snapshot = (await env.call('snapshot')).value;
  assert.equal(snapshot.mode, 'empty');
  assert.equal(snapshot.connected, false);
  for (const name of ['stores', 'campaigns', 'adGroups', 'keywords', 'ads', 'searchTerms', 'targets', 'placements', 'logs']) {
    assert.deepEqual(snapshot.data[name], [], name);
  }
  assert.deepEqual((await env.call('query', { view: 'campaigns' })).value.rows, []);
  assert.equal((await env.call('manage', { operation: 'create' })).error.message, 'NOT_CONNECTED');
});

test('shared mock mode obtains its catalog from the shared owner without opening private or formal storage',async t=>{
 const env=environment();t.after(()=>env.dispose());let reads=0,initialization;
 env.ctx.inject=(names,apply)=>{assert.deepEqual(names,['sharedMockData']);initialization=apply({...env.ctx,sharedMockData:{advertisingCatalog(){reads++;return createDemoData();},replaceAdvertising(){}}});return {fiber:'injection'};};
 assert.equal(await plugin.apply(env.ctx,plugin.Config({mode:'demo',sharedMock:true})),undefined);await initialization;
 const result=await env.call('snapshot');assert.equal(result.ok,true);assert.ok(reads>=2);
 assert.equal(env.events.some(event=>event.startsWith('open:')),false);
});

test('demo management and temporary AI share RPC without creating or storing a Session', async () => {
  const env = environment();
  try {
    await plugin.apply(env.ctx, plugin.Config({ mode: 'demo' }));
    const draft = (await env.call('draft', { storeId: 'us', entityType: 'keywords', entityId: 'k1', field: 'bid', value: 1.2 })).value;
    assert.equal((await env.call('simulate', { draftId: draft.id })).ok, true);
    assert.equal(env.storage.get('main').version, 1);
    const opened = (await env.call('assistantOpen')).value;
    assert.equal(typeof opened.chatId, 'string');
    assert.equal((await env.call('assistantClose', { chatId: opened.chatId })).ok, true);
    assert.equal(env.events[0], 'open:amazon_ads_workbench_demo');
    assert.deepEqual(env.tools.map(tool => tool.name), ['amazon_ads_workbench_query', 'amazon_ads_workbench_draft', 'amazon_ads_workbench_plan', 'amazon_ads_workbench_sync']);
  } finally { await env.dispose(); }
  assert.equal(env.routes.length, 0); assert.equal(env.tools.length, 0);
  assert.equal(env.events.at(-1), 'storage-closed');
});

test('saved demo edits survive additive management fields without moving their storage generation', async t => {
  const previous = createDemoData(); previous.campaigns[0].budget = 123;
  delete previous.catalog; delete previous.portfolios; delete previous.strategies;
  delete previous.adGroups[0].defaultBid;
  const env = environment({ version: 1, data: previous }); t.after(() => env.dispose());
  await plugin.apply(env.ctx, plugin.Config({ mode: 'demo' }));
  const snapshot = (await env.call('snapshot')).value;
  assert.equal(snapshot.data.campaigns[0].budget, 123);
  assert.ok(snapshot.data.catalog.length > 0);
  assert.equal(typeof snapshot.data.adGroups[0].defaultBid, 'number');
  assert.equal(env.events[0], 'open:amazon_ads_workbench_demo');
  assert.equal(env.storage.get('main').version, 1);
});


test('default workbench consumes existing store authorization without opening or changing a data domain',async t=>{
 const env=environment();t.after(()=>env.dispose());
 env.ctx.ziniaoStores={status:async()=>({configured:true}),list:async()=>({stores:[{id:'store',name:'Authorized store',platform:'Amazon US'}]})};
 await plugin.apply(env.ctx,plugin.Config({}));
 const snapshot=(await env.call('snapshot')).value;
 assert.equal(snapshot.mode,'ziniao');assert.equal(snapshot.data.stores[0].id,'store');assert.equal(snapshot.connected,true);
 assert.equal(env.events.some(e=>e.startsWith('open:')),false);
 assert.equal((await env.call('prepare',{storeId:'store'})).error.message,'ZINIAO_READ_ONLY');
});


test('connection failures include the carrier code, message and details required by the desktop client',async t=>{
 const env=environment();t.after(()=>env.dispose());await plugin.apply(env.ctx,plugin.Config({}));
 const result=await env.call('manage',{});assert.deepEqual(result.error,{code:'NOT_CONNECTED',message:'NOT_CONNECTED',details:{}});
});


test('sample switching preserves authorization and expires earlier temporary AI handles',async t=>{
 const env=environment();t.after(()=>env.dispose());env.ctx.ziniaoStores={status:async()=>({configured:true}),list:async()=>({stores:[{id:'real',name:'Authorized store',platform:'Amazon US'}]})};
 await plugin.apply(env.ctx,plugin.Config({}));const handle=(await env.call('assistantOpen')).value;
 assert.equal((await env.call('testData',{enabled:true})).ok,true);const demo=(await env.call('snapshot')).value;assert.equal(demo.mode,'demo');assert.equal(demo.connection.testData,true);assert.equal(demo.data.campaigns.length,8);
 const old=await env.call('assistantAsk',{chatId:handle.chatId,question:'Read my earlier store',contextArgs:{scope:{storeId:'us'}},history:[]});assert.equal(old.ok,false);assert.equal(old.error.message,'AI_CHAT_EXPIRED');
 const draft=(await env.call('draft',{storeId:'us',campaignId:'c1',field:'budget',value:99})).value;assert.equal((await env.call('simulate',{draftId:draft.id})).ok,true);assert.equal(env.storage.size,0);
 assert.equal((await env.call('testData',{enabled:false})).ok,true);const primary=(await env.call('snapshot')).value;assert.equal(primary.mode,'ziniao');assert.equal(primary.data.stores[0].id,'real');assert.equal(primary.connection.testData,false);
});
