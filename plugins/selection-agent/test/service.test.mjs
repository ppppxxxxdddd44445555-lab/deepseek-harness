import test from 'node:test';
import assert from 'node:assert/strict';
import { SelectionService } from '../src/service.js';

function fixture(options={}) {
  let stored, serial=0;
  const service=new SelectionService({workspaceRegistry,read:()=>stored,write:async value=>{stored=structuredClone(value);},id:()=>`candidate-${++serial}`,now:()=>Date.parse('2026-10-15T00:00:00Z'),...options});
  const dispatch=service.dispatch.bind(service),snapshot=service.snapshot.bind(service);
  service.dispatch=(action,args={},context={kind:'ui'})=>dispatch(action,action==='snapshot'?{...scope,...args}:{...args,scope:{...scope,...args.scope}},{kind:'ui',...context});
  service.snapshot=(args={},context)=>snapshot({...scope,...args},context);
  return {service,get stored(){return stored;}};
}
const candidate={image:'https://example.com/product.jpg',title:'Portable bottle',platform:'Amazon',site:'US',itemId:'B012345678',keywords:['travel'],evidence:[{url:'https://www.amazon.com/dp/B012345678',note:'Actual product page'}]};
const scope={workspaceId:'workspace-a',sessionId:'session-a',targetPlatform:'Amazon'};
const workspaceRegistry={list:()=>[{id:'workspace-a',sessionIds:['session-a','session-b']},{id:'workspace-b',sessionIds:['other']}]};

test('provider cover URLs and categories persist with candidate facts and survive restart', async () => {
  const f=fixture();
  const result=await f.service.dispatch('saveCandidate',{candidate:{...candidate,image:undefined,cover_url:'https://example.com/image.jpg?size=small',category_name:'Pet supplies'},scope});
  const restarted=new SelectionService({read:()=>f.stored,workspaceRegistry});
  const row=(await restarted.dispatch('snapshot',scope,{kind:'ui'})).candidates[0];
  assert.equal(row.image,'https://example.com/image.jpg?size=small');
  assert.equal(row.category,'Pet supplies');
  assert.equal(row.id,result.candidate.id);
});
test('starts empty and keeps the formal library disconnected without sample data',async()=>{
  const {service}=fixture();const result=await service.dispatch('snapshot',{});
  assert.deepEqual(result,{candidates:[],preferences:{},unassignedCount:0,library:{connected:false},revision:0});
});
test('duplicate additions preserve existing evidence and do not add another source session',async()=>{
  const {service}=fixture();
  const first=await service.dispatch('saveCandidate',{candidate,scope},{kind:'agent',scope});
  const second=await service.dispatch('saveCandidate',{candidate:{...candidate,keywords:['outdoor'],evidence:[{url:'https://example.com/research',note:'Market research'}]},scope:{...scope,sessionId:'session-b'}},{kind:'agent',scope:{...scope,sessionId:'session-b'}});
  assert.equal(first.candidate.id,second.candidate.id);assert.equal(second.created,false);
  const row=(await service.dispatch('snapshot',{workspaceId:scope.workspaceId})).candidates[0];
  assert.equal(row.site,'美国');assert.equal(row.siteCode,'US');assert.equal(row.price,null);
  assert.deepEqual(row.keywords,['travel']);assert.equal(row.evidence.length,1);
  assert.deepEqual(row.contexts.map(c=>c.sessionId),['session-a']);
  assert.equal(row.transferStatus,'未入库');assert.equal(row.libraryId,null);
  assert.equal((await service.dispatch('snapshot',{sessionId:'session-b'})).candidates.length,0);
});
test('canonical URLs deduplicate tracking variants without merging different markets or anonymous titles',async()=>{
  const {service}=fixture();
  const a=await service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'',url:'https://example.com/product/42?utm_source=a#top'},scope});
  const b=await service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'',url:'https://example.com/product/42?utm_source=b'},scope});
  assert.equal(a.candidate.id,b.candidate.id);
  await service.dispatch('saveCandidate',{candidate:{...candidate,site:'GB'},scope});
  await service.dispatch('saveCandidate',{candidate:{image:'https://example.com/product.jpg',title:'Same title',platform:'Amazon',site:'US'},scope});
  await service.dispatch('saveCandidate',{candidate:{image:'https://example.com/product.jpg',title:'Same title',platform:'Amazon',site:'US'},scope});
  assert.equal((await service.dispatch('snapshot',{})).candidates.length,4);
});
test('serialized durable writes preserve concurrent saves and failures leave memory unchanged',async()=>{
  let reject=false, persisted;
  const {service}=fixture({write:async value=>{await new Promise(r=>setTimeout(r,3));if(reject)throw new Error('disk failure');persisted=structuredClone(value);}});
  await Promise.all([service.dispatch('saveCandidate',{candidate,scope}),service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'B087654321'},scope})]);
  assert.equal(persisted.candidates.length,2);assert.equal(persisted.revision,2);
  reject=true;await assert.rejects(service.dispatch('updateStatus',{ids:['candidate-1'],status:'放弃'}));
  const result=await service.dispatch('snapshot',{});assert.equal(result.revision,2);assert.equal(result.candidates[0].status,'待评估');
  result.candidates[0].keywords.push('mutated');assert.ok(!(await service.dispatch('snapshot',{})).candidates[0].keywords.includes('mutated'));
});
test('quota and multi-id validation fail atomically and deletes are repeatable',async()=>{
  const {service}=fixture({maxCandidates:1});await service.dispatch('saveCandidate',{candidate,scope});
  await assert.rejects(service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'B087654321'},scope}),{code:'QUOTA'});
  await assert.rejects(service.dispatch('updateStatus',{ids:['candidate-1','missing'],status:'放弃'}),{code:'NOT_FOUND'});
  assert.equal((await service.dispatch('snapshot',{})).candidates[0].status,'待评估');
  await service.dispatch('deleteCandidates',{ids:['candidate-1']});await service.dispatch('deleteCandidates',{ids:['candidate-1']});
  assert.deepEqual((await service.dispatch('snapshot',{})).candidates,[]);
});
test('updates preserve source identifiers and reject library writes, identity conflicts and invalid metrics',async()=>{
  const {service}=fixture();await service.dispatch('saveCandidate',{candidate,scope});
  await assert.rejects(service.dispatch('updateCandidate',{id:'candidate-1',patch:{sessionId:'forged'}}),{code:'VALIDATION'});
  await assert.rejects(service.dispatch('updateCandidate',{id:'candidate-1',patch:{transferStatus:'已入库'}}),{code:'VALIDATION'});
  await assert.rejects(service.dispatch('saveCandidate',{candidate:{...candidate,url:'https://amazon.com/dp/B087654321'},scope}),{code:'VALIDATION'});
  await assert.rejects(service.dispatch('saveCandidate',{candidate:{...candidate,price:true},scope}),{code:'VALIDATION'});
  await assert.rejects(service.dispatch('saveCandidate',{candidate:{...candidate,evidence:[{url:'javascript:alert(1)'}]},scope}),{code:'VALIDATION'});
  const changed=await service.dispatch('updateCandidate',{id:'candidate-1',patch:{notes:'Verify material',status:'值得跟进'}});
  assert.equal(changed.candidate.notes,'Verify material');assert.deepEqual(changed.candidate.contexts[0].sessionId,'session-a');
});
test('workspace preferences remain scoped and reject unsafe keys or non-JSON values',async()=>{
  const {service}=fixture();
  await service.dispatch('savePreferences',{key:'columns',value:{visibleColumns:['title']},workspaceId:'workspace-a'});
  assert.deepEqual((await service.dispatch('snapshot',{workspaceId:'workspace-a'})).preferences.columns,{visibleColumns:['title']});
  assert.deepEqual((await service.dispatch('snapshot',{workspaceId:'workspace-b',sessionId:'other'})).preferences,{});
  await assert.rejects(service.dispatch('savePreferences',{key:'__proto__',value:{}}),{code:'VALIDATION'});
  await assert.rejects(service.dispatch('savePreferences',{key:'columns',value:{x:NaN}}),{code:'VALIDATION'});
});
test('agent saves require trusted context and cannot spoof another workspace or update outside it',async()=>{
  const {service}=fixture();
  await assert.rejects(service.dispatch('saveCandidate',{candidate,scope},{kind:'agent'}),{code:'NO_SESSION'});
  await assert.rejects(service.dispatch('saveCandidate',{candidate,scope:{workspaceId:'forged',sessionId:'forged'}},{kind:'agent',scope}),{code:'FORBIDDEN'});
  const saved=await service.dispatch('saveCandidate',{candidate,scope},{kind:'agent',scope});
  assert.equal(saved.candidate.workspaceId,'workspace-a');assert.equal(saved.candidate.sessionId,'session-a');
  await assert.rejects(service.dispatch('updateCandidate',{id:saved.candidate.id,patch:{notes:'bad'}},{kind:'agent',scope:{workspaceId:'other',sessionId:'other'}}),{code:'FORBIDDEN'});
});
test('unverified market currencies remain unknown and active money needs an explicit currency',async()=>{
  const {service}=fixture();
  const saved=await service.dispatch('saveCandidate',{candidate:{image:'https://example.com/product.jpg',title:'Local item',platform:'TK',site:'AT',itemId:'123456789012345678'},scope});
  assert.equal(saved.candidate.currency,null);assert.equal(saved.candidate.platform,'TikTok Shop');
  await assert.rejects(service.dispatch('saveCandidate',{candidate:{image:'https://example.com/product.jpg',title:'Local item',platform:'TK',site:'AT',price:10},scope}),{code:'VALIDATION'});
});
test('different stable product IDs never merge because they cite the same page',async()=>{
  const {service}=fixture();
  await service.dispatch('saveCandidate',{candidate:{...candidate,url:'https://example.com/catalog'},scope});
  await service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'B087654321',url:'https://example.com/catalog'},scope});
  assert.deepEqual(service.snapshot().candidates.map(c=>c.itemId),['B012345678','B087654321']);
});
test('URL normalization retains meaningful reference product identifiers',async()=>{
  const {service}=fixture();
  for(const number of ['42','43'])await service.dispatch('saveCandidate',{candidate:{image:'https://example.com/product.jpg',title:'Item',platform:'Amazon',site:'US',url:`https://example.com/product?referenceProduct=${number}&utm_source=ad`},scope});
  assert.equal(service.snapshot().candidates.length,2);
});
test('queued cancellation cannot commit and persisted state reopens without mutation',async()=>{
  let release,stored;const gate=new Promise(resolve=>{release=resolve;});
  const {service}=fixture({write:async value=>{await gate;stored=structuredClone(value);}});
  const first=service.dispatch('saveCandidate',{candidate,scope});
  const controller=new AbortController();
  const second=service.dispatch('saveCandidate',{candidate:{...candidate,itemId:'B087654321'},scope},{signal:controller.signal});
  controller.abort();const rejected=assert.rejects(second,{name:'AbortError'});release();await first;await rejected;
  const reopened=new SelectionService({read:()=>stored,workspaceRegistry});assert.equal(reopened.snapshot(scope).candidates.length,1);
  assert.equal(reopened.snapshot(scope).candidates[0].itemId,'B012345678');assert.equal(reopened.snapshot(scope).revision,1);
});
test('evidence retains the original source anchor and query separately from product identity normalization',async()=>{
  const {service}=fixture();const source='https://example.com/report?utm_source=research#materials';
  const result=await service.dispatch('saveCandidate',{candidate:{...candidate,evidence:[{url:source}]},scope});
  assert.equal(result.candidate.evidence[0].url,source);assert.equal(result.candidate.evidence[0].observedAt,undefined);
});
