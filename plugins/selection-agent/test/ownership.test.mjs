import test from 'node:test';
import assert from 'node:assert/strict';
import {SelectionService} from '../src/service.js';

const workspaceRegistry={list:()=>[{id:'ws',sessionIds:['s','market']},{id:'other',sessionIds:['other-s']}]};
const source={title:'Research cup',platform:'TikTok Shop',site:'US',itemId:'123456789',image:'https://example.com/cup.jpg'};
const scope={workspaceId:'ws',sessionId:'s',targetPlatform:'Amazon'};
function fixture(options={}){let stored,serial=0;const service=new SelectionService({workspaceRegistry,read:()=>stored,write:async v=>{stored=structuredClone(v);},id:()=>String(++serial),...options});return{service,get stored(){return stored;}};}
const ui={kind:'ui'};
const add=(service,candidate=source,where=scope)=>service.dispatch('saveCandidate',{candidate:{targetSite:'GB',...candidate},scope:where},ui);
const list=(service,where=scope,view='active')=>service.dispatch('snapshot',{...where,sessionId:undefined,view},ui);

test('ownership separates target platform and workspace from source market and independent evaluations',async()=>{
  const {service}=fixture();
  const a=await add(service);
  const b=await add(service,source,{...scope,targetPlatform:'TikTok Shop'});
  await add(service,source,{workspaceId:'other',sessionId:'other-s',targetPlatform:'Amazon'});
  assert.notEqual(a.candidate.id,b.candidate.id);
  assert.equal(a.candidate.targetPlatform,'Amazon');assert.equal(a.candidate.targetSiteCode,'UK');
  assert.equal(a.candidate.platform,'TikTok Shop');assert.equal(a.candidate.siteCode,'US');
  await service.dispatch('updateStatus',{ids:[a.candidate.id],status:'值得跟进',scope},ui);
  assert.equal((await list(service)).candidates.length,1);
  assert.equal((await list(service,{...scope,targetPlatform:'TikTok Shop'})).candidates[0].status,'待评估');
  for(const action of ['updateStatus','deleteCandidates','updateCandidate','getProduct','checkTransfer','transferCandidate']){
    await assert.rejects(service.dispatch(action,{id:b.candidate.id,ids:[b.candidate.id],status:'放弃',patch:{notes:'bad'},scope},ui),{code:'FORBIDDEN'});
  }
});

test('external additions start pending and duplicates cannot overwrite or append any existing data',async()=>{
  const f=fixture(),context={kind:'agent',scope:{workspaceId:'ws',sessionId:'market'}};
  const args={targetPlatform:'Amazon',candidate:{...source,targetSite:'GB',status:'值得跟进'}};
  const a=await f.service.dispatch('saveCandidate',args,context);
  assert.equal(a.candidate.status,'待评估');const before=structuredClone(f.stored);
  const again=await f.service.dispatch('saveCandidate',{...args,candidate:{...args.candidate,title:'Overwrite',notes:'New note',image:'https://example.com/other.jpg'}},context);
  assert.equal(again.created,false);assert.deepEqual(f.stored,before);assert.equal(again.location.targetPlatform,'Amazon');
  for(const action of ['updateCandidate','updateStatus','deleteCandidates','transferCandidate','assignOwnership','savePreferences']){
    await assert.rejects(f.service.dispatch(action,{id:a.candidate.id,ids:[a.candidate.id],scope},context),{code:'FORBIDDEN'});
  }
  await assert.rejects(f.service.dispatch('saveCandidate',{...args,id:a.candidate.id},context),{code:'FORBIDDEN'});
  await assert.rejects(f.service.dispatch('snapshot',{...scope,workspaceId:'other'},context),{code:'FORBIDDEN'});
});

test('new additions require an explicit target, valid image and real workspace membership',async()=>{
  const {service}=fixture();
  await assert.rejects(add(service,{...source,image:''}),{code:'IMAGE_REQUIRED'});
  await assert.rejects(add(service,{...source,image:'data:image/png;base64,fake'}),{code:'VALIDATION'});
  await assert.rejects(add(service,source,{...scope,targetPlatform:undefined}),{code:'TARGET_REQUIRED'});
  await assert.rejects(add(service,source,{...scope,workspaceId:'missing'}),{code:'FORBIDDEN'});
  await assert.rejects(add(service,source,{...scope,sessionId:'other-s'}),{code:'FORBIDDEN'});
  const a=await add(service,{...source,targetSite:undefined});assert.equal(a.candidate.targetSiteCode,null);
});

test('TikTok PDP links resolve source identity without requiring callers to repeat the product number',async()=>{
  const {service}=fixture();
  const first=await add(service,{...source,itemId:'',url:'https://shop.tiktok.com/us/pdp/cup/123456789?utm_source=market'});
  const second=await add(service,{...source,itemId:'123456789',url:'https://www.tiktok.com/shop/pdp/123456789'});
  assert.equal(first.candidate.itemId,'123456789');assert.equal(second.created,false);assert.equal(second.candidate.id,first.candidate.id);
});

test('an empty generic image field does not discard a supplied source cover URL',async()=>{
  const {service}=fixture();
  const saved=await add(service,{...source,image:'',cover_url:'https://example.com/source-cover.jpg'});
  assert.equal(saved.candidate.image,'https://example.com/source-cover.jpg');
});

test('legacy missing-image records await explicit ownership and are never guessed or dropped',async()=>{
  const legacy={version:1,revision:4,preferences:[],candidates:[{id:'old',title:'111',platform:'Amazon',site:'美国',siteCode:'US',image:'',workspaceId:'ws',contexts:[{workspaceId:'ws',sessionId:'s'}]}]};
  const f=fixture({read:()=>legacy});
  assert.deepEqual((await list(f.service)).candidates,[]);
  const pending=await list(f.service,scope,'unassigned');assert.equal(pending.candidates.length,1);assert.equal(pending.candidates[0].image,'');
  assert.equal(pending.candidates[0].targetPlatform,null);assert.equal(legacy.version,1);
  await f.service.dispatch('assignOwnership',{ids:['old'],scope,targetSite:'待确定'},ui);
  const assigned=(await list(f.service)).candidates[0];assert.equal(assigned.targetPlatform,'Amazon');assert.equal(assigned.targetSiteCode,null);assert.equal(assigned.image,'');
  assert.equal(f.stored.version,2);
  const reopened=new SelectionService({read:()=>f.stored,workspaceRegistry});
  assert.deepEqual((await list(reopened)).candidates,[assigned]);
});

test('default list hides only fully associated ERP transfers, retaining sources and deletion isolation',async()=>{
  const product={id:'erp-1',name:'Cup',sku:'DEV-CUP'};let erpWrites=0,fail=false;
  const f=fixture({library:()=>({transfer:async()=>{erpWrites++;if(fail)throw Error('ERP failed');return{product};},get:async()=>product})});
  const a=await add(f.service);
  fail=true;await assert.rejects(f.service.dispatch('transferCandidate',{id:a.candidate.id,scope,sku:'DEV-CUP'},ui));
  assert.equal((await list(f.service)).candidates.length,1);
  fail=false;await f.service.dispatch('transferCandidate',{id:a.candidate.id,scope,sku:'DEV-CUP'},ui);
  assert.equal((await list(f.service)).candidates.length,0);
  const transferred=await list(f.service,scope,'transferred');assert.equal(transferred.candidates[0].libraryId,'erp-1');
  await f.service.dispatch('deleteCandidates',{ids:[a.candidate.id],scope},ui);
  assert.equal(erpWrites,2);assert.equal(product.id,'erp-1');assert.equal((await list(f.service,scope,'transferred')).candidates.length,0);
});
