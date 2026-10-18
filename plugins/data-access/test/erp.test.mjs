import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryProducts } from '../src/products.ts';
import { createService } from '../../erp/src/host/service.mjs';
import { fixture, context, request } from './fixtures.mjs';

const adapter=await import('../../erp/src/host/development.mjs').catch(()=>({}));
test('the existing ERP domain validates a page edit against the same source queried by the Agent',async t=>{
  assert.equal(typeof adapter.createDevelopmentTables,'function');
  const source=new MemoryProducts({testData:true,products:[{id:'p',name:'TEST ONLY flask',sku:'TEST-001',material:'Steel',status:'开发中'}],listings:[]},
    {now:()=>Date.parse('2026-10-18T02:00:00Z'),cacheTtlMs:1000,maxRefreshes:4,maxHistory:10,refreshTimeoutMs:5000,
      authorize:()=>({key:'dev',defaultScope:{},scopes:[],fields:['name','material']}),collect:async({rows})=>rows});
  const tables=adapter.createDevelopmentTables(source);
  const erp=createService({tables,collectorFactory:()=>{throw Error('Real connectors are disabled');}});
  const f=fixture();await f.dispose();for(const provider of source.providers())f.service.register(provider);
  t.after(async()=>{erp.dispose();await source.close();await f.service.close();});
  const page=await erp.dispatch('read');
  assert.equal(page.business.products[0].name,'TEST ONLY flask');
  await f.service.query(request(['material'],{id:'p'}),context());
  const changed=await erp.dispatch('mutate',{expectedRevision:page.business.revision,requestId:'edit-a',operation:{type:'upsert',collection:'products',record:{...page.business.products[0],material:'Aluminium'}}});
  assert.equal(changed.business.products[0].material,'Aluminium');
  const read=await f.service.query(request(['name','material'],{id:'p'}),context());
  assert.equal(read.records[0].fields.material.value,'Aluminium');
  erp.dispose();
  assert.equal((await f.service.query(request(['material'],{id:'p'}),context())).records[0].fields.material.value,'Aluminium');
  const reopened=createService({tables,collectorFactory:()=>{throw Error('disabled');}});t.after(()=>reopened.dispose());
  await assert.rejects(reopened.dispatch('mutate',{expectedRevision:page.business.revision,operation:{type:'upsert',collection:'products',record:{id:'p',name:'stale write',sku:'TEST-001'}}}),e=>e.code==='revision-conflict');
});

test('the development ERP table never stores AI results in shared product basics',async()=>{
  assert.equal(typeof adapter.createDevelopmentTables,'function');
  const source=new MemoryProducts({testData:true,products:[],listings:[]},{now:Date.now,cacheTtlMs:1000,maxRefreshes:4,maxHistory:10,refreshTimeoutMs:5000,authorize:()=>null,collect:async({rows})=>rows});
  const tables=adapter.createDevelopmentTables(source);
  const erp=createService({tables,collectorFactory:()=>{throw Error('disabled');}});
  await erp.dispatch('mutate',{expectedRevision:0,operation:{type:'upsert',collection:'products',record:{id:'manual-p',name:'TEST manual',sku:'MANUAL-001',note:'AI opinion is not a shared fact'}}});
  assert.equal(source.products()[0].id,'manual-p');assert.ok(!JSON.stringify(source.products()).includes('AI opinion'));
  erp.dispose();await source.close();
});
