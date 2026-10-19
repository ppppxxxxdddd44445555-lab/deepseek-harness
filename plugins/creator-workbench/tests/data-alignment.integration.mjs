import test from 'node:test';
import assert from 'node:assert/strict';
import {DataQueryService} from '../../data-access/src/service.ts';
import {MemoryProducts} from '../../data-access/src/products.ts';
import {readPairedProducts,readSharedData} from '../src/native-session.mjs';

test('creator chooser and Agent read the same owner, retain revisions, deny foreign stores and never refresh',async()=>{
 const scope={platform:'tiktok',site:'US',storeId:'tk-owner-1'},who={sessionId:'native-session',workspaceId:'workspace-one',signal:new AbortController().signal};
 const owner=new MemoryProducts({testData:true,products:[{id:'stable-product',name:'Owner name',sku:'SOURCE-SKU'}],listings:[
  {id:'listing-1',productId:'stable-product',platformId:'platform-123',...scope,currency:'USD',contentModifiedAt:null},
  {id:'unpaired',productId:null,platformId:'legacy-sku-looking-value',...scope,currency:'USD',contentModifiedAt:null},
 ]},{now:()=>Date.parse('2026-10-19T00:00:00Z'),cacheTtlMs:1000,maxRefreshes:2,maxHistory:10,refreshTimeoutMs:1000,
  collect:async()=>{throw Error('A passive read must never collect');},
  authorize:c=>c.workspaceId==='workspace-one'?{key:'one',defaultScope:scope,scopes:[scope],fields:['name','sku','brand','category','description','productId','platformId']}:null});
 const query=new DataQueryService({defaultPageSize:20,maxPageSize:100,maxFields:32,maxRequestBytes:65536,maxResultBytes:262144,timeoutMs:10000,cursorTtlMs:300000,maxCursors:256},{now:()=>Date.parse('2026-10-19T00:00:00Z'),reportError:e=>{throw e;}});
 const disposers=owner.providers().map(provider=>query.register(provider));
 try{
  const first=await readPairedProducts(query,who,scope,'Owner');
  assert.equal(first.records.length,1);assert.equal(first.unpaired,0);
  const product=first.records[0];assert.equal(product.ref.id,'stable-product');assert.equal(product.listingRef.id,'listing-1');
  assert.equal(product.fields.brand.state,'missing');
  const request={action:'get',dataset:'product',purpose:'Check selected facts',target:{id:product.ref.id},fields:['name','sku','brand','category','description']};
  const agent=await readSharedData(query,request,who,scope);
  assert.deepEqual(agent.records[0].fields,product.fields);
  const edited=owner.products();edited[0].name='Owner edit';owner.replaceProducts(edited);
  const later=await readPairedProducts(query,who,scope,'Owner');
  assert.equal(later.records[0].fields.name.value,'Owner edit');assert.notEqual(later.records[0].ref.revision,product.ref.revision);
  await assert.rejects(readPairedProducts(query,{...who,workspaceId:'foreign'},scope,'Owner'),{code:'FORBIDDEN'});
  await assert.rejects(readPairedProducts(query,who,{...scope,storeId:'other'},'Owner'),{code:'FORBIDDEN'});
  assert.equal(owner.statistics().refreshRequests,0);assert.equal(owner.statistics().acquisitions,0);
  assert.equal(owner.products().length,1);
 }finally{for(const dispose of disposers)await dispose();await query.close();await owner.close();}
});
