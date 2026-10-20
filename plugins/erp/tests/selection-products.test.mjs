import test from 'node:test';
import assert from 'node:assert/strict';
import { createService } from '../src/host/service.mjs';

function fixture(failWrite=()=>false) {
  const state = new Map();
  const tables = Object.fromEntries(['business','settings','cache'].map(name => [name, {
    get: key => structuredClone(state.get(name+key)), put: async (key,value) => {if(failWrite())throw Error('disk full');state.set(name+key,structuredClone(value));},
  }]));
  return createService({tables});
}
const input = {action:'create', workspaceId:'ws', sku:'DEV-001', name:'Development brush',
  candidate:{id:'c1',title:'Research brush',platform:'TikTok Shop',siteCode:'US',itemId:'1729430665202930195',
    image:'https://example.com/brush.png',category:'Pets',brand:'',summary:'Research only',notes:'Verify material',evidence:[]}};

test('candidate transfer persists one development product and repeated requests reuse it', async () => {
  const service=fixture();
  const [first,second]=await Promise.all([service.dispatch('predevelopment',input),service.dispatch('predevelopment',input)]);
  assert.equal(first.product.id,second.product.id);
  const state=await service.dispatch('read');
  assert.equal(state.business.products.length,1);
  assert.equal(first.product.status,'开发中');
  assert.equal(first.product.sku,'DEV-001');
  assert.equal(first.product.selectionOrigins[0].candidateId,'c1');
  assert.equal(first.product.description,undefined);
  assert.equal(first.product.selectionResearch.summary,'Research only');
});

test('a failed durable product write and a cancelled transfer create no product',async()=>{
  let fail=true;const service=fixture(()=>fail);
  await assert.rejects(service.dispatch('predevelopment',input),/disk full/);
  assert.equal((await service.dispatch('read')).business.products.length,0);
  fail=false;const controller=new AbortController();controller.abort();
  await assert.rejects(service.dispatch('predevelopment',input,controller.signal),{name:'AbortError'});
  assert.equal((await service.dispatch('read')).business.products.length,0);
  await service.dispatch('predevelopment',input);
  assert.equal((await service.dispatch('read')).business.products.length,1);
});

test('duplicate SKUs require explicit association and preserve existing product facts', async () => {
  const service=fixture();
  const existing=await service.dispatch('predevelopment',input);
  const other={...input,candidate:{...input.candidate,id:'c2',itemId:'1729430665202930196'}};
  await assert.rejects(service.dispatch('predevelopment',other),{code:'duplicate-product'});
  const matches=await service.dispatch('predevelopment',{...other,action:'lookup'});
  assert.equal(matches.products.length,1);
  const associated=await service.dispatch('predevelopment',{...other,action:'associate',productId:existing.product.id,expectedUpdated:existing.product.updated});
  assert.equal(associated.product.selectionOrigins.length,2);
  assert.equal(associated.product.name,'Development brush');
  assert.equal((await service.dispatch('read')).business.products.length,1);
});

test('stale associations preserve product state', async () => {
  const service=fixture();
  const first=await service.dispatch('predevelopment',input);
  await assert.rejects(service.dispatch('predevelopment',{...input,action:'associate',candidate:{...input.candidate,id:'other',itemId:'1729430665202930199'},productId:first.product.id,expectedUpdated:'old'}),{code:'revision-conflict'});
  assert.equal((await service.dispatch('read')).business.products[0].selectionOrigins.length,1);
});
