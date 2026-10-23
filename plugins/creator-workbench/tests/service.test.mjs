import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createService} from '../src/service.mjs';

async function setup(t){
 const base=new URL('../.test-data/',import.meta.url);await mkdir(base,{recursive:true});const dir=await mkdtemp(join(fileURLToPath(base),'service-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const file=join(dir,'state.json');let fail=false;
 const repo={async read(){try{return JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}},async write(state){if(fail)throw Error('模拟磁盘失败');await writeFile(file+'.tmp',JSON.stringify(state));await rename(file+'.tmp',file);}};
 const options={demo:true,clock:()=>new Date('2026-10-19T04:00:00Z')};
 const svc=await createService(repo,options);
 let sequence=0;
 const call=(command,payload={})=>svc.dispatch('action',{command,requestId:'test-'+(++sequence),...payload});
 return {svc,repo,options,call,setFail:v=>fail=v,reopen:()=>createService(repo,options)};
}
test('seeds demo once, restores changes after reopen, has three shops',async t=>{
 const x=await setup(t),s=await x.svc.dispatch('read',{});assert.equal(s.creators.length,64);assert.equal(s.products.length,48);assert.equal(s.deals.length,21);assert.equal(s.shops.length,3);
 const result=await x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us',owner:'Alex'});assert.equal(result.deals[0].owner,undefined);
 const second=await x.reopen();assert.equal((await second.dispatch('read',{})).deals.length,22);
});
test('all excludes void and selecting a shop scopes counters and records on Host',async t=>{
 const x=await setup(t),all=await x.svc.dispatch('read',{}),scoped=await x.svc.dispatch('read',{shopId:'shop-us'});
 assert.ok(scoped.deals.every(d=>d.shopId==='shop-us'));assert.equal(all.counts.全部,all.deals.filter(d=>d.stage!=='已作废').length);assert.equal(scoped.counts.全部,scoped.deals.filter(d=>d.stage!=='已作废').length);
 const d=all.deals.find(d=>d.shopId!=='shop-us');await assert.rejects(x.call('advance',{id:d.id,scope:'shop-us',expectedRevision:d.revision}),/店铺/);
});
test('same store creator and product reuses a single cooperation',async t=>{
 const x=await setup(t);const a=await x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us'}),b=await x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us'});assert.equal(a.deals[0].id,b.deals[0].id);
 await assert.rejects(x.call('create',{creatorId:'c33',productId:'p1',shopId:'bad'}),/店铺/);
});
test('validated advancement records shipment and publication independently of Code collection',async t=>{
 const x=await setup(t);let s=await x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us'}),d=s.deals[0];
 s=await x.svc.dispatch('collaboration',{op:'start-invite',requestId:'start',id:d.id,shopId:d.shopId,expectedRevision:d.revision,text:'Hello'});d=s.deals.find(v=>v.id===d.id);
 for(const stage of ['寄样','待发布','已发布','已授权']){s=await x.call('advance',{id:d.id,expectedRevision:d.revision,fields:stage==='待发布'?{address:'USA',carrier:'DHL',tracking:'TEST-1'}:stage==='已发布'?{videoUrl:'https://example.com/video'}:{}});d=s.deals.find(v=>v.id===d.id);assert.equal(d.stage,stage);}
 assert.equal(d.everCooperated,true);assert.ok(s.followups.some(f=>f.dealId===d.id&&f.text.includes('Code')));assert.equal(d.videos.filter(v=>v.code).length,0);
 await assert.rejects(x.call('advance',{id:d.id,expectedRevision:d.revision}),/推进/);await assert.rejects(x.call('void',{id:d.id,reason:'test',expectedRevision:d.revision}),/作废/);
});
test('void requires reason, preserves experienced history, cannot restore or edit',async t=>{
 const x=await setup(t);let s=await x.svc.dispatch('read',{}),d=s.deals.find(d=>d.stage==='寄样');
 await assert.rejects(x.call('void',{id:d.id,reason:'',expectedRevision:d.revision}),/原因/);
 s=await x.call('void',{id:d.id,reason:'档期冲突',expectedRevision:d.revision});const v=s.deals.find(z=>z.id===d.id);assert.equal(v.previousStage,'寄样');assert.equal(v.everCooperated,true);assert.equal(v.reason,'档期冲突');assert.ok(!s.followups.some(f=>f.dealId===d.id));
 await assert.rejects(x.call('edit',{id:d.id,fields:{note:'changed'},expectedRevision:v.revision}),/作废/);
});
test('draft edits do not change stage timestamps; video Code has one source',async t=>{
 const x=await setup(t);let s=await x.svc.dispatch('read',{}),d=s.deals.find(d=>d.stage==='已发布'),at=d.history.at(-1).at;
 s=await x.call('edit',{id:d.id,expectedRevision:d.revision,fields:{note:'abc',videoUrl:'https://www.tiktok.com/@demo/video/1',code:'CODE-A'}});d=s.deals.find(z=>z.id===d.id);assert.equal(d.history.at(-1).at,at);assert.equal(d.videos[0].code,'CODE-A');assert.equal(d.code,d.videos[0].code);
 s=await x.call('codes',{id:d.id,expectedRevision:d.revision,videos:[{title:'a',url:'https://example.com/video',code:'NEW'},{title:'b',url:'',code:''}]});d=s.deals.find(z=>z.id===d.id);assert.equal(d.code,'NEW');assert.equal(d.videos.length,2);assert.equal(d.stage,'已发布');
});
test('idempotency prevents duplicate create; stale concurrent stage request rejects',async t=>{
 const x=await setup(t),p={command:'create',requestId:'same',creatorId:'c33',productId:'p1',shopId:'shop-us'};
 const [a,b]=await Promise.all([x.svc.dispatch('action',p),x.svc.dispatch('action',p)]);assert.equal(a.deals[0].id,b.deals[0].id);assert.equal(b.deals.length,22);
 const d=b.deals[0];const started=await x.svc.dispatch('collaboration',{op:'start-invite',requestId:'start',id:d.id,shopId:d.shopId,expectedRevision:d.revision,text:'Hello'});Object.assign(d,started.deals.find(v=>v.id===d.id));const r=await Promise.allSettled([x.call('advance',{id:d.id,expectedRevision:d.revision}),x.call('advance',{id:d.id,expectedRevision:d.revision})]);assert.equal(r.filter(v=>v.status==='fulfilled').length,1);assert.match(r.find(v=>v.status==='rejected').reason.message,/更新/);
 await assert.rejects(x.svc.dispatch('action',{...p,productId:'p2'}),/重复/);
});
test('disk failure never publishes an optimistic success or mutates read snapshot',async t=>{
 const x=await setup(t),s=await x.svc.dispatch('read',{});x.setFail(true);await assert.rejects(x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us'}),/磁盘/);assert.deepEqual(await x.svc.dispatch('read',{}),s);
 x.setFail(false);assert.equal((await x.call('create',{creatorId:'c33',productId:'p1',shopId:'shop-us'})).deals.length,22);
});
test('chat send and failure persist without altering invitation status; normal stages can chat',async t=>{
 const x=await setup(t);let s=await x.svc.dispatch('read',{}),d=s.deals.find(d=>d.stage==='邀约');
 const wasSent=d.sent;s=await x.call('send',{id:d.id,expectedRevision:d.revision});d=s.deals.find(z=>z.id===d.id);assert.equal(d.stage,'邀约');assert.equal(d.sent,wasSent);assert.equal(s.messages.at(-1).direction,'out');
 s=await x.call('send-fail',{id:d.id,expectedRevision:d.revision});d=s.deals.find(z=>z.id===d.id);assert.equal(s.audit.at(-1).outcome,'simulated-failure');
 s=await x.call('incoming',{id:d.id,expectedRevision:d.revision});assert.equal(s.messages.at(-1).unread,true);d=s.deals.find(z=>z.id===d.id);
 s=await x.call('read-messages',{id:d.id,expectedRevision:d.revision});assert.ok(s.messages.filter(m=>m.dealId===d.id).every(m=>!m.unread));
 const candidate=s.deals.find(d=>d.stage==='候选');s=await x.call('send',{id:candidate.id,expectedRevision:candidate.revision});assert.equal(s.deals.find(d=>d.id===candidate.id).stage,'候选');
});
test('atomic import validates every handle first and distinguishes collecting from cooperation',async t=>{
 const x=await setup(t),before=await x.svc.dispatch('read',{});await assert.rejects(x.call('import',{handles:['new.person','bad account'],productId:'p1',shopId:'shop-us'}),/账号/);assert.equal((await x.svc.dispatch('read',{})).creators.length,before.creators.length);
 let s=await x.call('collect',{handle:'new.person',country:'美国'});assert.equal(s.deals.length,21);assert.equal(s.creators.length,65);
 s=await x.call('import',{handles:['new.person','NEW.PERSON'],productId:'p1',shopId:'shop-us'});assert.equal(s.deals.length,22);assert.equal(s.creators.length,65);assert.ok(s.deals.slice(0,2).every(d=>d.shopId==='shop-us'));
});
test('formal data starts empty and cannot be reset using demo action',async t=>{
 const x=await setup(t);let state=null;const s=await createService({read:async()=>state,write:async v=>state=structuredClone(v)},{demo:false});assert.equal((await s.dispatch('read',{})).deals.length,0);await assert.rejects(s.dispatch('action',{command:'reset',requestId:'formal-reset'}),/演示/);
});
test('queries validate filters, pagination, date ranges and sort before exporting all rows',async t=>{
 const x=await setup(t),q=await x.svc.dispatch('query',{kind:'deals',shopId:'shop-us',filters:{stage:'全部'},size:2,page:1});assert.equal(q.rows.length,2);assert.ok(q.all.length>q.rows.length);assert.ok(q.all.every(d=>d.shopId==='shop-us'));
 await assert.rejects(x.svc.dispatch('query',{kind:'deals',filters:{createdFrom:'2026-10-20',createdTo:'2026-10-01'}}),/日期/);
 await assert.rejects(x.svc.dispatch('query',{kind:'products',size:10000}),/分页/);
});
