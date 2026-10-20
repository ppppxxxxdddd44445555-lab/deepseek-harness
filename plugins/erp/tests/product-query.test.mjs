import test from 'node:test';
import assert from 'node:assert/strict';
import {createErpProductProvider} from '../src/host/product-query.mjs';
import {tsImport} from 'tsx/esm/api';
const {DataQueryService}=await tsImport('../../data-access/src/service.ts',import.meta.url);
const config={defaultPageSize:20,maxPageSize:100,maxFields:32,maxRequestBytes:65536,maxResultBytes:262144,timeoutMs:5000,cursorTtlMs:1000,maxCursors:16};

test('shared queries expose selected durable fields only to associated workspaces',async t=>{
  let reads=0;
  const product={id:'p1',name:'Brush',sku:'DEV-1',status:'开发中',updated:'2026-10-21T00:00:00.000Z',
    selectionOrigins:[{workspaceId:'ws-a'}],selectionResearch:{summary:'Private research'},cost:15,images:['https://example.com/brush.png']};
  const owner={dispatch:async()=>{reads++;return{business:{products:[product]}};}};
  const registry={list:()=>[{id:'ws-a',sessionIds:['s-a']},{id:'ws-b',sessionIds:['s-b']}]};
  const query=new DataQueryService({...config,maxFields:32},{now:()=>Date.parse('2026-10-21T00:00:00Z'),reportError:e=>{throw e;}});
  t.after(()=>query.close());query.register(createErpProductProvider(owner,registry));
  const context={sessionId:'s-a',workspaceId:'ws-a',signal:new AbortController().signal};
  const request={action:'search',dataset:'product',purpose:'Choose a product for Listing',fields:['name','sku','brand'],filters:{available:true}};
  const result=await query.query(request,context);
  assert.equal(result.status,'partial');assert.equal(result.records.length,1);
  assert.deepEqual(Object.keys(result.records[0].fields),['name','sku','brand']);
  assert.equal(result.records[0].fields.name.value,'Brush');
  assert.ok(!JSON.stringify(result).includes('Private research'));
  const other=await query.query(request,{...context,workspaceId:'ws-b',sessionId:'s-b'});
  assert.equal(other.records.length,0);
  const denied=await query.query(request,{...context,sessionId:'forged'});
  assert.equal(denied.error.code,'FORBIDDEN');
  const badField=await query.query({...request,fields:['cost']},context);
  assert.equal(badField.error.code,'INVALID_REQUEST');
  assert.ok(reads>=2);
});

test('product pagination uses the same identifier order for sorting and continuation',async()=>{
  const products=['a','B','b','A'].map(id=>({id,name:id,sku:id,selectionOrigins:[{workspaceId:'ws'}]}));
  const provider=createErpProductProvider({dispatch:async()=>({business:{products}})},{list:()=>[{id:'ws',sessionIds:['s']}]});
  const signal=new AbortController().signal;
  const access=await provider.resolveAccess({workspaceId:'ws',sessionId:'s'},{},signal);
  const ids=[];let cursor=null;
  do{
    const page=await provider.search({filters:{},query:'',cursor,limit:1},access,signal);
    ids.push(...page.records.map(row=>row.ref.id));cursor=page.nextCursor;
  }while(cursor);
  assert.deepEqual(ids,['A','B','a','b']);
});
