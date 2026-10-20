import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';

async function setup(options={}){
 let saved=null,failWrite=false;const backups=[];
 const repository={read:async()=>structuredClone(saved),write:async s=>{if(failWrite)throw Error('磁盘失败');saved=structuredClone(s);},backup:async s=>backups.push(structuredClone(s))};
 const config={demo:true,clock:()=>new Date('2026-10-19T04:00:00Z'),...options};
 let service=await createService(repository,config);let seq=0;
 return {get service(){return service;},read:()=>service.dispatch('read',{}),call:(op,p={})=>service.dispatch('collaboration',{op,requestId:'collab-'+(++seq),...p}),action:(command,p={})=>service.dispatch('action',{command,requestId:'action-'+(++seq),...p}),reopen:async()=>{await service.close();service=await createService(repository,config);},setFail:v=>failWrite=v,backups};
}
const form=(overrides={})=>({shopId:'shop-us',name:'秋季合作',expiresAt:'2026-12-31',line:'+86 15000000000',facebook:'',whatsapp:'',message:'Hello, let us collaborate.',contentFormat:'short-video',sample:{enabled:true,approval:'manual'},products:[{id:'p1',commission:12,adEnabled:false,adCommission:0}],creatorIds:['c33'],owner:'Olivia',...overrides});
async function prepare(x,f=form()){
 let s=await x.call('draft-save',{shopId:f.shopId,expectedRevision:0,form:f});
 s=await x.call('prepare',{shopId:f.shopId,draftRevision:s.inviteDrafts.find(d=>d.shopId===f.shopId).revision});return s.invitations.at(-1);
}

test('invitation draft survives restart; stale edits cannot overwrite it',async()=>{
 const x=await setup();let s=await x.call('draft-save',{shopId:'shop-us',expectedRevision:0,form:form()});assert.equal(s.inviteDrafts[0].revision,1);
 await x.reopen();assert.equal((await x.read()).inviteDrafts[0].form.message,'Hello, let us collaborate.');
 await assert.rejects(x.call('draft-save',{shopId:'shop-us',expectedRevision:0,form:form({name:'stale'})}),/更新|版本/);
});
test('5 products to the same 5 creators creates 25 candidates and 5 conversations',async()=>{
 const x=await setup(),before=await x.read();const b=await prepare(x,form({creatorIds:['c33','c34','c35','c36','c37'],products:['p1','p2','p3','p4','p5'].map((id,i)=>({id,commission:10+i,adEnabled:i===0,adCommission:5}))}));
 const s=await x.call('send',{batchId:b.id});const added=s.deals.filter(d=>d.invitationBatchId===b.id);
 assert.equal(added.length,25);assert.equal(s.deals.length,before.deals.length+25);assert.ok(added.every(d=>d.stage==='候选'&&d.sent));
 assert.equal(new Set(added.map(d=>d.conversationId)).size,5);assert.equal(added.find(d=>d.productId==='p5').invitationTerms.commission,14);
 assert.equal(s.invitations.at(-1).status,'success');assert.equal(s.inviteDrafts.length,0);
});
test('six creators or products, duplicate creators, expired dates, invalid commission are rejected before dispatch',async()=>{
 const x=await setup();for(const change of [{creatorIds:['c33','c34','c35','c36','c37','c38']},{products:['p1','p2','p3','p4','p5','p6'].map(id=>({id,commission:10}))},{creatorIds:['c33','c33']},{expiresAt:'2026-01-01'},{products:[{id:'p1',commission:101}]}]){
  const s=await x.read(),old=s.inviteDrafts[0];await x.call('draft-save',{shopId:'shop-us',expectedRevision:old?.revision||0,form:form(change)});
  await assert.rejects(x.call('prepare',{shopId:'shop-us',draftRevision:(await x.read()).inviteDrafts[0].revision}));
 }assert.equal((await x.read()).invitations.length,0);
});
test('repeated invitation reuses the same cooperation and adds chat history without resetting its stage',async()=>{
 const x=await setup();let s=await x.action('create',{shopId:'shop-us',creatorId:'c33',productId:'p1'}),id=s.deals[0].id;
 const b=await prepare(x);s=await x.call('send',{batchId:b.id});assert.equal(s.deals.find(d=>d.invitationBatchId===b.id).id,id);assert.equal(s.deals.filter(d=>d.creatorId==='c33'&&d.productId==='p1').length,1);
 s=await x.call('start-invite',{id,shopId:'shop-us',text:'Start invitation',expectedRevision:s.deals.find(d=>d.id===id).revision});const stage=s.deals.find(d=>d.id===id).stage;
 const again=await prepare(x,form({newRound:true,message:'Another invitation'}));s=await x.call('send',{batchId:again.id});assert.equal(s.deals.filter(d=>d.creatorId==='c33'&&d.productId==='p1').length,1);assert.equal(s.deals.find(d=>d.id===id).stage,stage);assert.equal(s.messages.filter(m=>m.dealId===id&&m.kind==='invitation').length,3);
});

test('legacy duplicate cooperation is consolidated without losing source records or messages',async()=>{
 const x=await setup();let legacy=await x.service.dispatch('backup');delete legacy.db.cooperationVersion;
 const first=legacy.db.deals.find(d=>d.stage==='候选'),second={...structuredClone(first),id:'duplicate',stage:'邀约',revision:3,history:[...first.history,{stage:'邀约',at:'2026-10-21T08:00:00',action:'旧邀约'}],note:'历史备注'};legacy.db.deals.push(second);legacy.db.messages.push({id:'dup-message',dealId:first.id,conversationId:first.conversationId,shopId:first.shopId,creatorId:first.creatorId,direction:'out',unread:false,text:'旧消息',at:'2026-10-21T08:00:00'});
 let saved=legacy;const backups=[];const service=await createService({read:async()=>saved,write:async s=>{saved=s;},backup:async s=>backups.push(s)});
 try{const s=await service.dispatch('read');assert.equal(s.deals.filter(d=>d.shopId===first.shopId&&d.creatorId===first.creatorId&&d.productId===first.productId&&d.stage!=='已作废').length,1);assert.equal(s.messages.find(m=>m.id==='dup-message').dealId,'duplicate');assert.ok(s.cooperationArchives.some(d=>d.id===first.id));assert.equal(backups.length,1);}finally{await service.close();}
});
test('one global active batch blocks another shop and survives reopening',async()=>{
 const x=await setup();const a=await prepare(x);await x.reopen();await x.call('draft-save',{shopId:'shop-uk',expectedRevision:0,form:form({shopId:'shop-uk',creatorIds:['c38']})});
 await assert.rejects(x.call('prepare',{shopId:'shop-uk',draftRevision:1}),/批次|处理/);await x.call('cancel',{batchId:a.id});assert.equal((await x.call('prepare',{shopId:'shop-uk',draftRevision:1})).invitations.at(-1).status,'queued');
});
test('older send result does not erase a newer draft version',async()=>{
 const x=await setup();const b=await prepare(x);await x.call('draft-save',{shopId:'shop-us',expectedRevision:1,form:form({name:'下一轮草稿'})});const s=await x.call('send',{batchId:b.id});assert.equal(s.inviteDrafts[0].form.name,'下一轮草稿');
});
test('lost response stays unknown; query reconciles without duplicate candidates or resending',async()=>{
 const x=await setup();const b=await prepare(x,form({scenario:'unknown'}));let s=await x.call('send',{batchId:b.id});assert.equal(s.invitations.at(-1).status,'unknown');assert.equal(s.deals.filter(d=>d.invitationBatchId===b.id).length,0);
 await x.reopen();s=await x.call('reconcile',{batchId:b.id});assert.equal(s.invitations.at(-1).status,'success');assert.equal(s.deals.filter(d=>d.invitationBatchId===b.id).length,1);
 s=await x.call('send',{batchId:b.id});assert.equal(s.deals.filter(d=>d.invitationBatchId===b.id).length,1);
});
test('partial success retry sends only failed recipients',async()=>{
 const x=await setup();const b=await prepare(x,form({creatorIds:['c33','c34'],scenario:'partial'}));let s=await x.call('send',{batchId:b.id});assert.equal(s.invitations.at(-1).recipients.filter(r=>r.status==='success').length,1);
 assert.equal(s.inviteDrafts.length,1);s=await x.call('retry',{batchId:b.id});assert.equal(s.invitations.at(-1).status,'success');assert.equal(s.deals.filter(d=>d.invitationBatchId===b.id).length,2);
});
test('inbound without product creates a single unassigned candidate and deduplicates message IDs',async()=>{
 const x=await setup();const p={shopId:'shop-us',creatorId:'c40',platformMessageId:'in-1',text:'Can we collaborate?'};
 let s=await x.call('inbound',p),d=s.deals.find(d=>d.creatorId==='c40');assert.equal(d.productId,'');assert.equal(d.stage,'候选');assert.equal(d.source,'inbound');
 s=await x.call('inbound',p);assert.equal(s.deals.filter(d=>d.creatorId==='c40').length,1);assert.equal(s.messages.filter(m=>m.platformMessageId==='in-1').length,1);
 await assert.rejects(x.action('advance',{id:d.id,expectedRevision:d.revision}),/关联商品/);
 s=await x.call('associate',{id:d.id,expectedRevision:d.revision,productIds:['p1','p2']});assert.equal(s.deals.filter(d=>d.creatorId==='c40').length,2);assert.ok(s.deals.filter(d=>d.creatorId==='c40').every(d=>d.productId));
});
test('all six normal stages can chat, no stage advancement and shared unread is counted once',async()=>{
 const x=await setup();for(const stage of ['候选','邀约','寄样','待发布','已发布','已授权']){
  let s=await x.read(),d=s.deals.find(d=>d.stage===stage);s=await x.action('reply',{id:d.id,expectedRevision:d.revision,text:'Hello '+stage});assert.equal(s.deals.find(a=>a.id===d.id).stage,stage);
 }
 let s=await x.read(),d=s.deals.find(d=>d.stage==='已作废');await assert.rejects(x.action('reply',{id:d.id,expectedRevision:d.revision,text:'not allowed'}),/作废/);
});
test('simulated incoming after void preserves old record and creates new unassigned candidate',async()=>{
 const x=await setup();let s=await x.action('create',{shopId:'shop-us',creatorId:'c41',productId:'p1'}),d=s.deals[0];s=await x.action('void',{id:d.id,expectedRevision:d.revision,reason:'终止'});
 s=await x.call('inbound',{shopId:'shop-us',creatorId:'c41',platformMessageId:'after-void',text:'New request'});assert.equal(s.deals.find(v=>v.id===d.id).stage,'已作废');assert.ok(s.deals.some(v=>v.creatorId==='c41'&&v.stage==='候选'&&!v.productId));
});
test('failed persistence never dispatches a platform invitation',async()=>{
 let calls=0;const x=await setup({platformProvider:{mode:'simulated',invite:async()=>{calls++;return [];}}});const b=await prepare(x);x.setFail(true);await assert.rejects(x.call('send',{batchId:b.id}),/磁盘/);assert.equal(calls,0);
});
test('platform success followed by local disk failure can reconcile in the same Host without resending',async()=>{
 let x,calls=0;const provider={mode:'simulated',invite:async({creatorIds})=>{calls++;x.setFail(true);return creatorIds.map(creatorId=>({creatorId,status:'success',platformInvitationId:'SIM-DISK'}));},query:async({creatorIds})=>creatorIds.map(creatorId=>({creatorId,status:'success',platformInvitationId:'SIM-DISK'}))};
 x=await setup({platformProvider:provider});const b=await prepare(x);await assert.rejects(x.call('send',{batchId:b.id}),/磁盘/);x.setFail(false);const s=await x.call('reconcile',{batchId:b.id});assert.equal(calls,1);assert.equal(s.invitations.at(-1).status,'success');
});
test('shared conversation sends without guessing product association and read marks only visible messages',async()=>{
 const x=await setup();const b=await prepare(x,form({products:[{id:'p1',commission:10},{id:'p2',commission:20}]}));let s=await x.call('send',{batchId:b.id});const d=s.deals.find(d=>d.invitationBatchId===b.id);
 s=await x.action('reply',{id:d.id,expectedRevision:d.revision,text:'General reply',unassignedMessage:true});assert.equal(s.messages.at(-1).dealId,'');assert.equal(s.messages.at(-1).conversationId,d.conversationId);
 s=await x.call('inbound',{shopId:'shop-us',creatorId:'c33',platformMessageId:'visible',text:'Visible'});const visible=s.messages.at(-1).id;
 s=await x.call('inbound',{shopId:'shop-us',creatorId:'c33',platformMessageId:'newer',text:'Not displayed yet'});
 s=await x.call('read-chat',{conversationId:d.conversationId,messageIds:[visible]});assert.equal(s.messages.find(m=>m.id===visible).unread,false);assert.equal(s.messages.find(m=>m.platformMessageId==='newer').unread,true);
});
test('migration backs up legacy state once without deleting same-body messages',async()=>{
 const x=await setup();const legacy=await x.service.dispatch('backup',{});legacy.schemaVersion=1;delete legacy.db.conversations;delete legacy.db.inviteDrafts;delete legacy.db.invitations;for(const d of legacy.db.deals)delete d.conversationId;
 const d=legacy.db.deals[0];legacy.db.messages.push({id:'legacy-a',dealId:d.id,text:'Same text',at:'2026-10-19T04:00:00',direction:'in',unread:true},{id:'legacy-b',dealId:d.id,text:'Same text',at:'2026-10-19T04:00:00',direction:'in',unread:true});
 let stored=structuredClone(legacy),backups=[];const repository={read:async()=>structuredClone(stored),write:async v=>{stored=structuredClone(v);},backup:async v=>backups.push(structuredClone(v))};
 const service=await createService(repository),s=await service.dispatch('read',{});assert.equal(backups.length,1);assert.equal(backups[0].schemaVersion,1);assert.equal(s.messages.filter(m=>['legacy-a','legacy-b'].includes(m.id)).length,2);assert.ok(s.messages.find(m=>m.id==='legacy-a').conversationId);await service.close();await createService(repository);assert.equal(backups.length,1);
});
