import test from 'node:test';
import assert from 'node:assert/strict';
import { SelectionService } from '../src/service.js';
import { createRpcHandler,registerTools,scopeFromExecution } from '../src/rpc.js';
const candidate={image:'https://example.com/bottle.jpg',title:'Bottle',platform:'Amazon',site:'US',itemId:'B012345678'};
function fixture(){let stored;return new SelectionService({workspaceRegistry:{list:()=>[{id:'workspace-1',sessionIds:['session-1']},{id:'actual-workspace',sessionIds:['actual-session']}]},read:()=>stored,write:async value=>{stored=structuredClone(value);},id:()=> 'candidate-1'});}
const request=(payload,options={})=>new Request('http://localhost/api/selection-agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),...options});
const envelope=(action,args={})=>({type:'client-request',method:'selection-agent',rpcId:'rpc-1',payload:{action,args:action==='snapshot'?{workspaceId:'workspace-1',targetPlatform:'Amazon',...args}:{...args,scope:{workspaceId:'workspace-1',sessionId:'session-1',targetPlatform:'Amazon',...args.scope}}}});
test('RPC preserves native correlation and UI/tool data use the same durable service',async()=>{
  const service=fixture(),handler=createRpcHandler(service);
  const response=await handler(request(envelope('saveCandidate',{candidate,scope:{workspaceId:'workspace-1',sessionId:'session-1'}})));
  const body=await response.json();assert.equal(body.type,'server-response');assert.equal(body.rpcId,'rpc-1');assert.equal(body.result.ok,true);
  const snapshot=await(await handler(request(envelope('snapshot')))).json();assert.equal(snapshot.result.value.candidates[0].id,body.result.value.candidate.id);
});
test('RPC rejects bad envelopes, oversized bodies, malformed JSON and wrong content types before writes',async()=>{
  const service=fixture(),handler=createRpcHandler(service,{maxRequestBytes:500});
  assert.equal((await handler(request({action:'saveCandidate'}))).status,400);
  const oversized=await handler(request(envelope('saveCandidate',{candidate:{...candidate,notes:'x'.repeat(600)}})));
  assert.equal(oversized.status,413);
  assert.equal((await handler(new Request('http://localhost/api/selection-agent',{method:'POST',headers:{'content-type':'application/json'},body:'{'}))).status,400);
  assert.equal((await handler(request(envelope('snapshot'),{headers:{'content-type':'text/plain'}}))).status,415);
  assert.equal(service.snapshot({workspaceId:'workspace-1',targetPlatform:'Amazon'}).revision,0);
});
test('business errors include the native details object and cancellation cannot save',async()=>{
  const service=fixture(),handler=createRpcHandler(service);
  const failed=await(await handler(request(envelope('formalLibraryCommit')))).json();
  assert.equal(failed.result.ok,false);assert.equal(failed.result.error.code,'UNKNOWN_ACTION');assert.deepEqual(failed.result.error.details,{});
  const controller=new AbortController();controller.abort();
  const cancelled=await(await handler(request(envelope('saveCandidate',{candidate}),{signal:controller.signal}))).json();
  assert.equal(cancelled.result.error.code,'CANCELLED');assert.equal(service.snapshot({workspaceId:'workspace-1',targetPlatform:'Amazon'}).candidates.length,0);
});
test('tool origin comes from exec.agent.session and actual workspace membership, never model arguments',async()=>{
  const registry={list:()=>[{id:'actual-workspace',sessionIds:['actual-session']}]};
  const exec={agent:{session:{id:'actual-session',header:{cwd:'E:/actual',parentSession:'parent'}}},signal:new AbortController().signal};
  assert.deepEqual(scopeFromExecution(exec,registry),{workspaceId:'actual-workspace',sessionId:'actual-session',workspacePath:'E:/actual',parentSessionId:'parent'});
  const service=fixture(),definitions=[];registerTools({register:def=>{definitions.push(def);return()=>{};}},def=>def,service,registry);
  assert.deepEqual(definitions.map(d=>d.name),['selection_candidate_save','selection_candidate_list']);
  const save=definitions[0];assert.equal(save.isConcurrencySafe(),false);
  const saved=await save.execute({targetPlatform:'Amazon',candidate},exec);
  assert.equal(saved.candidate.sessionId,'actual-session');assert.equal(saved.candidate.workspaceId,'actual-workspace');
  const listed=await definitions[1].execute({targetPlatform:'Amazon'},exec);assert.equal(listed.candidates.length,1);assert.deepEqual(listed.library,{connected:false});
  assert.equal(listed.total,1);assert.equal(listed.offset,0);assert.equal(listed.limit,50);
  const emptyPage=await definitions[1].execute({targetPlatform:'Amazon',offset:1,limit:1},exec);assert.equal(emptyPage.candidates.length,0);assert.equal(emptyPage.total,1);
  const noSession=await save.execute({candidate},{});assert.equal(noSession.error.code,'NO_SESSION');
  const missingImage=await save.execute({candidate:{...candidate,image:''},targetPlatform:'Amazon'},exec);
  const newWithoutImage=await save.execute({candidate:{...candidate,itemId:'B087654321',image:''},targetPlatform:'Amazon'},exec);
  assert.equal(missingImage.created,false);assert.equal(newWithoutImage.error.code,'IMAGE_REQUIRED');
});

test('direct RPC cannot add without an image or use another target library to edit a candidate',async()=>{
  const service=fixture(),handler=createRpcHandler(service);
  const add=async args=>(await(await handler(request(envelope('saveCandidate',args)))).json()).result;
  const missing=await add({candidate:{...candidate,image:''}});assert.equal(missing.error.code,'IMAGE_REQUIRED');
  const saved=await add({candidate});assert.equal(saved.ok,true);
  const result=await(await handler(request(envelope('deleteCandidates',{ids:[saved.value.candidate.id],scope:{targetPlatform:'TikTok Shop'}})))).json();
  assert.equal(result.result.error.code,'FORBIDDEN');
  assert.equal(service.snapshot({workspaceId:'workspace-1',targetPlatform:'Amazon'}).candidates.length,1);
});
