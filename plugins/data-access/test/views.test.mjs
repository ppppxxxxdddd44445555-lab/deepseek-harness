import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, context } from './fixtures.mjs';
const views=await import('../src/views.ts').catch(()=>({}));
test('selected native results retain Session ownership and never load full chat messages',async t=>{
  assert.equal(typeof views.createResultProvider,'function');
  const sessions=[{id:'workspace-a',sessionIds:['session-a','saved-session']}];
  let reads=0;
  const provider=views.createResultProvider({dataset:'market_report',description:'Completed market reports',visibility:'workspace',
    fields:{summary:{type:'string',description:'Selected report conclusion'},audit:{type:'json',description:'Coverage limitations'}},
    workspaces:{list:()=>sessions},readRows:async sessionIds=>{reads++;return [
      {id:'report-a',sessionId:'saved-session',revision:'r1',modifiedAt:null,fields:{summary:'Stored AI conclusion',audit:{coverage:'incomplete'},hidden:'NOT REQUESTED'}},
      {id:'foreign',sessionId:'other-session',revision:'r1',modifiedAt:null,fields:{summary:'PRIVATE'}}].filter(row=>sessionIds.includes(row.sessionId));}});
  const f=fixture();t.after(()=>f.service.close());f.service.register(provider);
  const query={action:'get',dataset:'market_report',purpose:'Refer to one saved conclusion',fields:['summary'],target:{id:'report-a'}};
  const a=await f.service.query(query,context());assert.equal(a.records[0].fields.summary.value,'Stored AI conclusion');
  assert.deepEqual(Object.keys(a.records[0].fields),['summary']);assert.equal(a.evidence[0].origin,'ai_result');
  assert.ok(!JSON.stringify(a).includes('NOT REQUESTED'));assert.ok(!JSON.stringify(a).includes('PRIVATE'));
  const b=await f.service.query({...query,target:{id:'foreign'}},context());assert.equal(b.error.code,'NOT_FOUND');
  sessions[0].sessionIds=['session-a'];
  const c=await f.service.query(query,context());assert.equal(c.error.code,'NOT_FOUND');assert.equal(reads,3);
});
