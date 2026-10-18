import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, context } from './fixtures.mjs';
const owners=await import('../src/native-results.ts').catch(()=>({}));
test('market analysis exposes completed report fields from its projection, excluding active drafts and chat text',async t=>{
  assert.equal(typeof owners.marketResults,'function');
  const sessions=new Map([['session-a',{id:'session-a'}],['saved-session',{id:'saved-session'}]]);
  const ctx={workspaceRegistry:{list:()=>[{id:'workspace-a',sessionIds:[...sessions.keys()]}]},sessions:{get:id=>sessions.get(id)},
    sessionProjections:{stateOf:session=>({active:{prompt:'PRIVATE DRAFT'},view:{outcomes:[{requestId:'request-one',brief:{query:'TEST flask',type:'market',region:'UK',period:'30d'}}],reports:session.id==='saved-session'?[{sessionId:'saved-session',requestId:'request-one',status:'completed',completedAt:'2026-10-18T00:00:00Z',summary:'Stored conclusion',items:[],audit:{verification:'partial'}}]:[]}})}};
  const f=fixture();t.after(()=>f.service.close());f.service.register(owners.marketResults(ctx,'market-projection'));
  const denied=await f.service.query({action:'search',dataset:'market_report',purpose:'Read a report from an unbound task',fields:['summary'],filters:{sessionId:'saved-session'}},context());
  assert.equal(denied.status,'complete');assert.equal(denied.records.length,0);
  const result=await f.service.query({action:'search',dataset:'market_report',purpose:'Read a selected saved report',fields:['summary','audit','request'],filters:{sessionId:'saved-session'}},{...context(),sessionId:'saved-session'});
  assert.equal(result.status,'complete');assert.equal(result.records[0].fields.summary.value,'Stored conclusion');
  assert.deepEqual(result.records[0].fields.audit.value,{verification:'partial'});assert.ok(!JSON.stringify(result).includes('PRIVATE DRAFT'));
  assert.equal(result.records[0].fields.request.value.region,'UK');assert.equal(result.records[0].fields.request.value.period,'30d');
});
