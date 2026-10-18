import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, request } from './fixtures.mjs';
const bridge=await import('../bridge.mjs').catch(()=>({}));
test('the Client bridge uses registered Session membership and the same strict selected-field service',async t=>{
  assert.equal(typeof bridge.createQueryHandler,'function');
  const f=fixture();t.after(()=>f.service.close());
  const handler=bridge.createQueryHandler(f.service,{list:()=>[{id:'workspace-a',sessionIds:['session-a']}]},{productPanelId:'local-dsh-erp'});
  const call=payload=>handler(new Request('http://localhost/api/local-data',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'client-request',method:'local-data',rpcId:'read-a',payload})})).then(r=>r.json());
  const own=await call({action:'query',sessionId:'session-a',query:request(['material'])});
  assert.equal(own.result.value.records[0].fields.material.value,'Stainless steel');assert.deepEqual(Object.keys(own.result.value.records[0].fields),['material']);
  const forged=await call({action:'query',sessionId:'foreign-session',workspaceId:'workspace-a',query:request()});
  assert.equal(forged.result.value.error.code,'INVALID_REQUEST');assert.ok(!forged.result.value.records);
  const absent=await call({action:'query',sessionId:'foreign-session',query:request()});assert.equal(absent.result.value.error.code,'SCOPE_REQUIRED');
});
