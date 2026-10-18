import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture as queryFixture, context, request, barrier } from './fixtures.mjs';

const implementation = await import('../src/products.ts').catch(() => ({}));
const seed = {
  testData: true,
  products: [{ id: 'test-flask', name: 'TEST ONLY flask', sku: 'TEST-001', material: 'Steel', status: '开发中' }],
  listings: [
    { id: 'amz-a', productId: 'test-flask', platform: 'amazon', site: 'US', storeId: 'test-amazon', platformId: 'B0TEST0001', price: 12, currency: 'USD', inventory: 4, inventoryUnit: 'listing_units', contentModifiedAt: '2026-10-18T00:00:00Z' },
    { id: 'tk-a', productId: 'test-flask', platform: 'tiktok', site: 'US', storeId: 'test-tiktok', platformId: 'TK-001', price: 15, currency: 'USD', inventory: 9, inventoryUnit: 'listing_units', contentModifiedAt: '2026-10-18T00:00:00Z' },
    { id: 'amz-b', productId: null, platform: 'amazon', site: 'US', storeId: 'other-store', platformId: 'B0TEST0002', price: 99, currency: 'USD', contentModifiedAt: null },
  ],
};
function setup(t, options={}) {
  assert.equal(typeof implementation.MemoryProducts, 'function', 'shared development product owner is required');
  let now = Date.parse('2026-10-18T02:00:00Z');
  const source = new implementation.MemoryProducts(seed, {
    now:()=>now, cacheTtlMs:1000, maxRefreshes:4, maxHistory:10,
    refreshTimeoutMs:5000, collect:async ({rows})=>rows,
    authorize: c=>c.workspaceId==='workspace-a'?{
      key:'owner-a', defaultScope:{platform:'amazon',site:'US',storeId:'test-amazon'},
      scopes:[{platform:'amazon',site:'US',storeId:'test-amazon'}],
      fields:['name','sku','material','productDimensions','testData','platformId','productId','price','inventory'],
    }:null, ...options,
  });
  const f=queryFixture();
  // Replace the old test-only product provider with the real shared domain owner.
  const ready=f.dispose().then(()=>{for(const provider of source.providers())f.service.register(provider);});
  t.after(async()=>{await source.close();await f.service.close();});
  return {source, ready, service:f.service, setTime:n=>{now=n;}};
}

test('selected shared product fields survive closing the page and a page edit invalidates cached Agent reads',async t=>{
  const f=setup(t);await f.ready;
  const a=await f.service.query(request(['name','material','productDimensions','testData'],{id:'test-flask'}),context());
  assert.equal(a.status,'partial');assert.equal(a.records[0].fields.material.value,'Steel');
  assert.deepEqual(a.records[0].fields.productDimensions,{state:'missing',reason:'not_provided',evidence:[]});
  assert.equal(a.records[0].fields.testData.value,true);
  const page=f.source.products();page[0].material='Aluminium';
  f.source.replaceProducts(page);
  const b=await f.service.query(request(['material'],{id:'test-flask'}),context());
  assert.equal(b.records[0].fields.material.value,'Aluminium');assert.notEqual(a.records[0].ref.revision,b.records[0].ref.revision);
  const historical=await f.service.query(request(['material'],{id:'test-flask',revision:a.records[0].ref.revision}),context());
  assert.equal(historical.records[0].fields.material.value,'Steel');
  const restarted=setup(t);await restarted.ready;
  assert.equal(restarted.source.products()[0].material,'Steel');
});

test('one cached source read serves concurrent tasks, with no refresh side effect',async t=>{
  const f=setup(t);await f.ready;
  await Promise.all(Array.from({length:20},()=>f.service.query(request(['name'],{id:'test-flask'}),context())));
  assert.deepEqual(f.source.statistics(),{sourceReads:1,refreshRequests:0,acquisitions:0,refreshFailures:0});
});

test('task defaults and explicit listing pairings keep platform and store observations separate',async t=>{
  const f=setup(t);await f.ready;
  const read={action:'search',dataset:'platform_listing',purpose:'Read the current task listing',fields:['productId','price','inventory'],filters:{productId:'test-flask'}};
  const a=await f.service.query(read,context());
  assert.equal(a.records.length,1);assert.equal(a.records[0].ref.id,'amz-a');
  assert.deepEqual(a.resolvedScope,{platform:'amazon',site:'US',storeId:'test-amazon'});
  assert.equal(a.records[0].fields.price.unit,'USD');
  for(const scope of [{platform:'tiktok'},{storeId:'other-store'}]){
    const denied=await f.service.query({...read,scope},context());assert.equal(denied.error.code,'FORBIDDEN');assert.ok(!denied.records);
  }
  const denied=await f.service.query(request(['cost'],{id:'test-flask'}),context());assert.equal(denied.error.code,'FORBIDDEN');
});

test('an owner refuses an unauthorized scope through the provider return value rather than a package-local exception',async t=>{
  const f=setup(t);await f.ready;
  const provider=f.source.providers().find(provider=>provider.descriptor.id==='platform_listing');
  const scope={platform:'tiktok',site:'US',storeId:'test-tiktok'};
  assert.equal(await provider.resolveAccess(context(),scope,new AbortController().signal),null);
});

test('compatible explicit refreshes coalesce while cancellation leaves other consumers active',async t=>{
  const gate=barrier(),started=barrier();let calls=0;
  const f=setup(t,{collect:async ({rows,signal})=>{calls++;started.resolve();await gate.promise;signal.throwIfAborted();return rows.map(r=>({...r,inventory:7,contentModifiedAt:'2026-10-18T01:00:00Z'}));}});await f.ready;
  const aborted=new AbortController();
  const a=f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context('workspace-a',aborted.signal));
  const b=f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context());
  await started.promise;aborted.abort();gate.resolve();
  assert.equal((await a).error.code,'CANCELLED');assert.equal((await b).status,'updated');assert.equal(calls,1);
  const v=await f.service.query({action:'get',dataset:'platform_listing',purpose:'Use refreshed stock',fields:['inventory'],target:{id:'amz-a'}},context());
  assert.equal(v.records[0].fields.inventory.value,7);
  assert.equal(f.source.statistics().acquisitions,1);
  assert.equal(typeof f.source.updateLog,'function');
  assert.deepEqual(f.source.updateLog().map(event=>event.phase),['started','updated']);
});

test('failed refresh, stale read and failed query remain different and preserve the last data',async t=>{
  const f=setup(t,{collect:async()=>{throw Error('private upstream diagnostic');}});await f.ready;
  const failed=await f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context());
  assert.equal(failed.error.code,'UPDATE_FAILED');assert.ok(!JSON.stringify(failed).includes('private upstream'));
  const stale=await f.service.query({action:'get',dataset:'platform_listing',purpose:'Check stored verification',fields:['inventory'],target:{id:'amz-a'},freshness:{mode:'verified_since',after:'2026-10-18T01:00:00Z'}},context());
  assert.equal(stale.status,'partial');assert.equal(stale.records[0].fields.inventory.state,'stale');
  assert.equal(stale.records[0].fields.inventory.value,4);
  const missing=await f.service.query(request(['name'],{id:'absent'}),context());assert.equal(missing.error.code,'NOT_FOUND');
});

test('unreliable content timestamps keep current values and conflict evidence',async t=>{
  const f=setup(t,{collect:async({rows})=>rows.map(r=>({...r,price:25,contentModifiedAt:null}))});await f.ready;
  assert.equal((await f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context())).status,'updated');
  const v=await f.service.query({action:'get',dataset:'platform_listing',purpose:'Check conflicting price',fields:['price'],target:{id:'amz-a'}},context());
  assert.equal(v.status,'partial');assert.equal(v.records[0].fields.price.state,'conflict');assert.equal(v.records[0].fields.price.value,12);
});

test('sample input must carry an explicit test marker and cannot pair merely by name',async t=>{
  assert.equal(typeof implementation.MemoryProducts,'function');
  assert.throws(()=>new implementation.MemoryProducts({...seed,testData:false},{}));
  const f=setup(t);await f.ready;
  f.source.replaceProducts([...f.source.products(),{id:'new-manual',sku:'MANUAL-2',name:'TEST ONLY flask'}]);
  const v=await f.service.query({action:'search',dataset:'platform_listing',purpose:'Check explicit relation',fields:['platformId'],filters:{productId:'new-manual'}},context());
  assert.deepEqual(v.records,[]);
});

test('page browsing is bounded by an explicit available-product filter and excludes archived records',async t=>{
  const f=setup(t);await f.ready;
  f.source.replaceProducts([...f.source.products(),{id:'archived',sku:'OLD',name:'Archived test',archivedAt:'2026-10-18T00:00:00Z'}]);
  const result=await f.service.query({action:'search',dataset:'product',purpose:'Browse available products in the page',fields:['name'],filters:{available:true}},context());
  assert.equal(result.status,'complete');assert.deepEqual(result.records.map(row=>row.ref.id),['test-flask']);
});

test('a refresh deadline stops consumer delivery while close retains the still-running collector',async t=>{
  const gate=barrier(),aborted=barrier();
  const f=setup(t,{refreshTimeoutMs:5,collect:async({rows,signal})=>{
    signal.addEventListener('abort',()=>aborted.resolve(),{once:true});
    await gate.promise;return rows;
  }});await f.ready;t.after(()=>gate.resolve());
  let delivered;
  const pending=f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context()).then(value=>{delivered=value;return value;});
  await aborted.promise;await new Promise(setImmediate);
  try{assert.equal(delivered?.error?.code,'TIMEOUT');}
  finally{gate.resolve();await pending;}
});

test('different owner permissions and freshness requirements never share one simulated acquisition',async t=>{
  const gate=barrier();let calls=0;
  const f=setup(t,{authorize:c=>({key:c.workspaceId,defaultScope:{platform:'amazon',site:'US',storeId:'test-amazon'},scopes:[{platform:'amazon',site:'US',storeId:'test-amazon'}],fields:['price']}),collect:async({rows})=>{calls++;await gate.promise;return rows;}});await f.ready;
  const jobs=[f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context()),
    f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context('workspace-b')),
    f.source.refresh({scope:{},after:'2026-10-18T01:30:00Z'},context())];
  assert.equal(calls,3);gate.resolve();assert.ok((await Promise.all(jobs)).every(result=>result.status==='updated'));
});

test('malformed basic field types cannot become accepted shared facts or partially alter the collection',async t=>{
  const f=setup(t);await f.ready;
  assert.throws(()=>f.source.replaceProducts([{...f.source.products()[0],material:42}]));
  assert.equal(f.source.products()[0].material,'Steel');
});

test('a later compatible refresh reuses a completed verification instead of starting another acquisition',async t=>{
  const f=setup(t);await f.ready;
  const demand={scope:{},after:'2026-10-18T01:00:00Z'};
  assert.equal((await f.source.refresh(demand,context())).status,'updated');
  assert.equal((await f.source.refresh(demand,context())).status,'current');
  assert.equal(f.source.statistics().acquisitions,1);assert.deepEqual(f.source.updateLog().map(row=>row.phase),['started','updated']);
  f.setTime(Date.parse('2026-10-18T04:00:00Z'));
  assert.equal((await f.source.refresh({...demand,after:'2026-10-18T03:00:00Z'},context())).status,'updated');
  assert.equal(f.source.statistics().acquisitions,2);
});

test('numbers without an identified unit stay missing; explicit zero with currency remains a known zero',async t=>{
  const f=setup(t,{authorize:()=>({key:'unit-reader',defaultScope:{},scopes:[],fields:['productDimensions','cost']})});await f.ready;
  const row={...f.source.products()[0],productDimensions:{length:1,width:2,height:3},cost:0};f.source.replaceProducts([row]);
  const before=await f.service.query(request(['productDimensions','cost'],{id:'test-flask'}),context());
  assert.equal(before.records[0].fields.productDimensions.state,'missing');assert.equal(before.records[0].fields.cost.state,'missing');
  f.source.replaceProducts([{...row,dimensionUnit:'cm',currency:'CNY'}]);
  const after=await f.service.query(request(['productDimensions','cost'],{id:'test-flask'}),context());
  assert.equal(after.records[0].fields.productDimensions.unit,'cm');assert.equal(after.records[0].fields.cost.unit,'CNY');assert.equal(after.records[0].fields.cost.value,0);
});

test('an unresolved time conflict survives another untrusted response containing the retained value',async t=>{
  let response=20,modified=null;
  const f=setup(t,{collect:async({rows})=>rows.map(row=>({...row,price:response,contentModifiedAt:modified}))});await f.ready;
  const query={action:'get',dataset:'platform_listing',purpose:'Check an unresolved price conflict',fields:['price'],target:{id:'amz-a'}};
  await f.source.refresh({scope:{},after:'2026-10-18T01:00:00Z'},context());
  const first=await f.service.query(query,context());assert.equal(first.records[0].fields.price.state,'conflict');
  response=12;f.setTime(Date.parse('2026-10-18T03:00:00Z'));
  await f.source.refresh({scope:{},after:'2026-10-18T02:30:00Z'},context());
  const second=await f.service.query(query,context());assert.equal(second.records[0].fields.price.state,'conflict');assert.equal(second.records[0].fields.price.value,12);
  assert.ok(second.evidence.some(row=>row.contentModifiedAt===null));
  modified='2026-10-18T03:30:00Z';f.setTime(Date.parse('2026-10-18T04:00:00Z'));
  await f.source.refresh({scope:{},after:'2026-10-18T03:30:00Z'},context());
  const resolved=await f.service.query(query,context());assert.equal(resolved.records[0].fields.price.state,'present');assert.equal(resolved.records[0].fields.price.value,12);
});
