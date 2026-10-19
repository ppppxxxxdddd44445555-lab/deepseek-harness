import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SharedMockOwner } from '../src/owner.mjs';
import { MemoryProducts } from '../../data-access/src/products.ts';
import { createDevelopmentTables } from '../../erp/src/host/development.mjs';
import { createService as createErp } from '../../erp/src/host/service.mjs';
import {DataQueryService} from '../../data-access/src/service.ts';
import {readPairedProducts} from '../../creator-workbench/src/native-session.mjs';
import {AdsService} from '../../amazon-ads-workbench/lib/service.mjs';

const seed = JSON.parse(await readFile(new URL('../data.json', import.meta.url), 'utf8'));
const options = { now: Date.now, cacheTtlMs: 30000, maxRefreshes: 8, maxHistory: 20, refreshTimeoutMs: 10000,
  authorize: () => ({ key: 'test-owner', defaultScope: seed.defaultScope, scopes: seed.allowedScopes,
    fields: ['name','sku','material','brand','category','description','testData','productId','platformId','price','inventory'] }), collect: async ({rows}) => rows };

test('all product views use one stable shared product id and clearly marked mock facts', async t => {
  const owner = new SharedMockOwner(seed, { MemoryProducts, options, maxReadLogEntries: 100 });
  t.after(() => owner.close());
  const products = owner.productFace.products(), creator = owner.creatorCatalog();
  assert.equal(products.length, 3);
  assert.ok(products.every(p => p.testData && p.name.startsWith('【模拟】')));
  assert.deepEqual(creator.products.map(p => p.id), products.map(p => p.id));
  assert.ok(creator.creators.every(c => c.name.startsWith('【模拟】')));
  assert.ok(creator.shops.every(s => s.name.startsWith('【模拟】')));
  assert.deepEqual(creator.deals, undefined);
  const snapshot=owner.snapshot(),pick=(rows,keys)=>rows.map(row=>Object.fromEntries(keys.map(key=>[key,row[key]])));
  const expected=JSON.parse(await readFile(new URL('./expected/catalog.json',import.meta.url),'utf8'));
  assert.deepEqual({testData:snapshot.testData,products:pick(snapshot.products,['id','name','sku','material','testData']),
    shops:pick(snapshot.shops,['id','name','platform','site']),creators:pick(snapshot.creators,['id','name','handle','testData'])},expected);
});

test('an ERP edit is immediately visible in the creator catalog and shared product query', async t => {
  const owner = new SharedMockOwner(seed, { MemoryProducts, options, maxReadLogEntries: 100 });
  const erp = createErp({tables:createDevelopmentTables(owner.productFace),collectorFactory:()=>{throw Error('Real connector must not run');}});
  t.after(async()=>{erp.dispose();await owner.close();});
  const before=await erp.dispatch('read'), product=before.business.products[0];
  await erp.dispatch('mutate',{expectedRevision:before.business.revision,operation:{type:'upsert',collection:'products',record:{...product,material:'修改后的共享模拟材质'}}});
  assert.equal(owner.creatorCatalog().products[0].material,'修改后的共享模拟材质');
  const provider=owner.providers().find(p=>p.descriptor.id==='product');
  const signal=new AbortController().signal,access=await provider.resolveAccess({}, {}, signal);
  const record=await provider.get({target:{id:product.id}},access,signal);
  assert.equal(record.fields.material.value,'修改后的共享模拟材质');
  assert.ok(owner.readLog().some(row=>row.consumer==='ERP'));
  assert.ok(owner.readLog().some(row=>row.consumer==='达人合作'));
});

test('shared mock data rejects unmarked seed and duplicate or unpaired identities', () => {
  assert.throws(()=>new SharedMockOwner({...seed,testData:false},{MemoryProducts,options,maxReadLogEntries:100}),/mock|模拟/u);
  assert.throws(()=>new SharedMockOwner({...seed,commerce:[{...seed.commerce[0],productId:'missing'}]},{MemoryProducts,options,maxReadLogEntries:100}),/product|商品/u);
});

test('native creator pairing and selected-field queries read the shared owner and retain the mock marker',async()=>{
 const scope=seed.allowedScopes.find(row=>row.platform==='tiktok');
 const who={sessionId:'mock-session',workspaceId:'mock-workspace',signal:new AbortController().signal};
 const owner=new SharedMockOwner(seed,{MemoryProducts,maxReadLogEntries:100,options:{...options,authorize:c=>c.workspaceId===who.workspaceId?options.authorize():null}});
 const service=new DataQueryService({defaultPageSize:20,maxPageSize:100,maxFields:32,maxRequestBytes:65536,maxResultBytes:262144,timeoutMs:10000,cursorTtlMs:300000,maxCursors:256},{now:Date.now,reportError:()=>assert.fail('Unexpected provider failure')});
 const disposers=owner.providers().map(provider=>service.register(provider));
 try{
  const page=await readPairedProducts(service,who,scope,'MOCK-001');
  assert.equal(page.records.length,1);assert.equal(page.records[0].ref.id,'mock-product-1');
  assert.match(page.records[0].fields.name.value,/^【模拟】/u);
  const result=await service.query({action:'get',dataset:'product',purpose:'Listing 模拟联调',target:{id:page.records[0].ref.id},fields:['name','material','testData']},who);
  assert.equal(result.status,'complete');assert.equal(result.records[0].fields.testData.value,true);
  assert.equal(result.records[0].ref.revision,page.records[0].ref.revision);
  const denied=await service.query({action:'search',dataset:'product',purpose:'验证权限',query:'MOCK',fields:['name']},{...who,workspaceId:'foreign'});
  assert.equal(denied.status,'error');assert.equal(denied.error.code,'FORBIDDEN');
  assert.ok(owner.readLog().some(row=>row.consumer==='Listing 模拟联调'));
 }finally{for(const dispose of disposers)await dispose();await service.close();await owner.close();}
});

test('Ads and Studio use the current shared product facts; simulated advertising changes have one owner',async t=>{
 const owner=new SharedMockOwner(seed,{MemoryProducts,options,maxReadLogEntries:100});t.after(()=>owner.close());
 const ads=new AdsService({mode:'demo',dataset:owner.advertisingCatalog(),catalogSource:()=>owner.advertisingCatalog(),persist:data=>owner.replaceAdvertising(data)});
 const rows=owner.productFace.products();rows[0].name='【模拟】跨插件更新';rows[0].material='共享材质';owner.productFace.replaceProducts(rows);
 const snapshot=await ads.dispatch('snapshot');
 assert.equal(snapshot.data.catalog[0].id,rows[0].id);assert.equal(snapshot.data.ads[0].productId,rows[0].id);
 assert.equal(snapshot.data.ads[0].name,rows[0].name);assert.equal(snapshot.data.catalog[0].material,'共享材质');
 assert.equal(owner.studioProducts()[0].id,rows[0].id);assert.equal(owner.studioProducts()[0].spec,'共享材质');
 const campaign=snapshot.data.campaigns[0];
 const draft=await ads.dispatch('draft',{storeId:campaign.storeId,entityType:'campaigns',entityId:campaign.id,field:'budget',value:99});
 await ads.dispatch('simulate',{draftId:draft.id});
 assert.equal(owner.advertisingCatalog().campaigns[0].budget,99);
 const context=await ads.dispatch('context',{scope:{storeId:campaign.storeId},view:'ads'});
 assert.equal(context.dataSource.mode,'demo');assert.equal(context.rows[0].material,'共享材质');
 assert.ok(owner.readLog().some(row=>row.consumer==='广告工作台'));
 assert.ok(owner.readLog().some(row=>row.consumer==='内容工作室'));
});
