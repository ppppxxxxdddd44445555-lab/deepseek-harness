import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';

async function setup(options={}){
 let stored;const repository={read:async()=>stored?structuredClone(stored):null,write:async v=>{stored=structuredClone(v);},backup:async()=>{}};
 const service=await createService(repository,{presentation:present,...options});
 const call=(op,p={})=>service.dispatch('workspace',{op,requestId:crypto.randomUUID(),...p});
 return {service,call,reopen:()=>createService(repository,{presentation:present,...options})};
}
const waitJob=async(call,id)=>{for(let i=0;i<100;i++){const r=await call('task',{id});if(r.task.status!=='running')return r.task;await new Promise(r=>setTimeout(r,5));}throw Error('Job did not settle');};

test('obsolete owner filters cannot silently hide cooperation records or appear in exports',async()=>{
 const {service}=await setup();
 const a=await service.dispatch('view',{route:'co',views:{co:{filters:{owner:'deleted-owner'}}}});
 assert.ok(a.html.includes('达人 / 合作编号'));assert.doesNotMatch(a.html,/负责人|follow-inbox-grid|邀请记录|每批最多5/);
 const b=await service.dispatch('export',{route:'co',key:'co',views:{co:{filters:{owner:'deleted-owner'}}}});
 assert.ok(b.count>0);
});

test('dashboard and both funnels remove cancelled modules while keeping usable cooperation statistics',async()=>{
 const {service}=await setup();for(const route of ['dashboard','co']){
  const {html}=await service.dispatch('view',{route});
  assert.doesNotMatch(html,/待跟进事项|收到回信|发现好商品|发现潜力达人|让每一次合作|flow-arrow|待阅读回信/);
  assert.match(html,/店铺商品/);assert.match(html,/AI选达人/);assert.match(html,/funnel-label/);
 }
});

test('catalog sync scopes products by shop and retains last good data when provider fails',async()=>{
 let fail=false;
 const x=await setup({catalogProvider:{mode:'real',async list(){if(fail)throw Error('catalog unavailable');return {complete:true,items:[{platformProductId:'remote-1',name:'Store item',price:22,currency:'GBP',status:'active',commission:10}]};}}});
 const first=await x.call('catalog-sync',{shopId:'shop-uk'});assert.equal(first.catalog.length,1);assert.equal(first.catalog[0].name,'Store item');
 assert.equal((await x.call('catalog',{shopId:'shop-us'})).catalog.length,0);
 fail=true;await assert.rejects(x.call('catalog-sync',{shopId:'shop-uk'}),/catalog unavailable/);
 const restored=await x.call('catalog',{shopId:'shop-uk'});assert.equal(restored.catalog[0].platformProductId,'remote-1');assert.equal(restored.sync.status,'failed');
});

test('catalog sync never treats incomplete pages as a complete deletion and rejects cross-shop invitations',async()=>{
 const x=await setup();const s=await x.call('catalog-sync',{shopId:'shop-uk'});assert.ok(s.catalog.length>0);assert.ok(s.catalog.every(p=>p.shopId==='shop-uk'));
 await assert.rejects(x.call('catalog-sync',{shopId:'invalid'}),/店铺/);
 const view=await x.service.dispatch('view',{route:'store-products',ui:{shopId:'shop-uk'}});assert.match(view.html,/手动同步/);assert.doesNotMatch(view.html,/>库存|负责人/);
});

test('AI task drafts persist across restart with revision protection and shop isolation',async()=>{
 const x=await setup();let {task}=await x.call('task-new',{shopId:'shop-uk',country:'英国'});
 const saved=await x.call('task-save',{id:task.id,expectedRevision:task.revision,patch:{draft:'pets',selectedIds:[],scroll:{page:318,chat:52}}});
 await assert.rejects(x.call('task-save',{id:task.id,expectedRevision:task.revision,patch:{draft:'stale'}}),/更新|版本/);
 const reopened=await x.reopen();const result=await reopened.dispatch('workspace',{op:'task',id:task.id});assert.equal(result.task.draft,'pets');assert.equal(result.task.scroll.page,318);
 assert.equal((await x.call('tasks',{shopId:'shop-us'})).tasks.length,0);assert.ok(saved.task.revision>task.revision);
});

test('example result has twelve accessible rows, separate retention and no automatic cooperation creation',async()=>{
 const x=await setup();const before=await x.service.dispatch('read');const {task}=await x.call('example',{shopId:'shop-uk',country:'英国'});
 assert.equal(task.results.length,12);assert.equal(task.results[0].handle,'@lina.petdiary');assert.equal(task.results[6].id!==task.results[0].id,true);
 await x.call('retain',{id:task.id,creatorId:task.results[0].id,keep:true});
 assert.equal((await x.call('retained',{shopId:'shop-uk'})).rows.length,1);assert.equal((await x.call('retained',{shopId:'shop-us'})).rows.length,0);
 assert.equal((await x.service.dispatch('read')).deals.length,before.deals.length);
});

test('no configured model fails truthfully without fabricating an AI completion',async()=>{
 const x=await setup();const {task}=await x.call('task-new',{shopId:'shop-uk',country:'英国'});
 await assert.rejects(x.call('task-start',{id:task.id,prompt:'find pets'}),/模型/);
 const {task:after}=await x.call('task',{id:task.id});assert.notEqual(after.status,'completed');assert.equal(after.results.length,0);
});

test('model recommendations cannot inject unknown IDs or overwrite source metrics',async()=>{
 const model={async models(){return [{provider:'test',id:'one',name:'Test'}];},async complete({phase,records}){
  if(phase==='conditions')return JSON.stringify({intent:'search',country:'英国',minFollowers:10000,maxFollowers:200000});
  return JSON.stringify({answer:'Comparison',recommendations:[{id:records[0].id,reason:'Pets',followers:999999999},{id:'invented',reason:'fake'}]});
 }};
 const x=await setup({modelProvider:model});const {task}=await x.call('example',{shopId:'shop-uk',country:'英国'});
 await x.call('task-start',{id:task.id,prompt:'find pets'});const done=await waitJob(x.call,task.id);
 assert.equal(done.status,'completed');assert.equal(done.results.length,1);assert.equal(done.results[0].followers,86200);assert.ok(!done.results.some(r=>r.id==='invented'));
});

test('cancelled old AI request cannot replace a later result version',async()=>{
 let release;const gate=new Promise(r=>release=r);
 const model={async models(){return [{provider:'test',id:'one',name:'Test'}];},async complete({phase,records}){if(phase==='conditions')return '{"intent":"search"}';await gate;return JSON.stringify({answer:'Old response',recommendations:[{id:records[0].id,reason:'old'}]});}};
 const x=await setup({modelProvider:model});const {task}=await x.call('example',{shopId:'shop-uk',country:'英国'});const original=task.results.map(r=>r.id);
 await x.call('task-start',{id:task.id,prompt:'slow search'});await x.call('task-stop',{id:task.id});release();await new Promise(r=>setTimeout(r,25));
 const stopped=(await x.call('task',{id:task.id})).task;assert.equal(stopped.status,'stopped');assert.deepEqual(stopped.results.map(r=>r.id),original);
});

test('ambiguous requests ask a question without replacing the existing shortlist',async()=>{
 const model={models:async()=>[{provider:'test',id:'one'}],complete:async()=>'{"intent":"clarify","question":"你希望达人所在地还是受众在英国？"}'};
 const x=await setup({modelProvider:model}),{task}=await x.call('example',{shopId:'shop-uk',country:'英国'});
 await x.call('task-start',{id:task.id,prompt:'英国的宠物达人'});const done=await waitJob(x.call,task.id);assert.equal(done.status,'needs-input');assert.equal(done.results.length,12);assert.ok(done.messages.at(-1).text.includes('受众'));
});

test('newly queried creator detail has missing-data placeholders instead of NaN metrics',async()=>{
 const x=await setup();const {task}=await x.call('example',{shopId:'shop-uk',country:'英国'});
 const {html}=await x.service.dispatch('view',{route:'creator-detail/'+task.results[0].id});assert.doesNotMatch(html,/NaN|undefined/);assert.match(html,/粉丝分析|暂无/);
});

test('demo reset retains the v3 schema and can immediately sync and create tasks',async()=>{
 const x=await setup();await x.call('task-new',{shopId:'shop-uk',country:'英国'});await x.service.dispatch('action',{command:'reset',requestId:'reset-v3'});
 const s=await x.service.dispatch('read');assert.deepEqual(s.aiTasks,[]);assert.deepEqual(s.shopCatalog,[]);assert.ok((await x.call('catalog-sync',{shopId:'shop-uk'})).catalog.length);assert.ok((await x.call('task-new',{shopId:'shop-uk'})).task.id);
});

test('stopping a streaming answer retains visible partial text marked unfinished',async()=>{
 let release,started;const streaming=new Promise(r=>started=r),gate=new Promise(r=>release=r);
 const model={models:async()=>[{provider:'test',id:'m'}],async complete({phase,onProgress,records}){if(phase==='conditions')return '{"intent":"search"}';await onProgress('部分可见分析');started();await gate;return JSON.stringify({answer:'later',recommendations:[]});}};
 const x=await setup({modelProvider:model}),{task}=await x.call('task-new',{shopId:'shop-uk',country:'英国'});await x.call('task-start',{id:task.id,prompt:'pets'});await streaming;await x.call('task-stop',{id:task.id});release();
 const stopped=(await x.call('task',{id:task.id})).task;assert.equal(stopped.messages.at(-1).text,'部分可见分析');assert.equal(stopped.messages.at(-1).unfinished,true);
});

test('live recommendation history is derived from this shop rather than a third-party claim',async()=>{
 const model={models:async()=>[{provider:'test',id:'m'}],async complete({phase,records}){return phase==='conditions'?'{"intent":"search"}':JSON.stringify({answer:'facts',recommendations:records.map(r=>({id:r.id,reason:'source'}))});}};
 const x=await setup({modelProvider:model,dataProvider:{version:'test',async query(){return [{id:'c1',name:'ava.studio11',handle:'@ava.studio11',country:'英国',followers:50000,gmv:1000,history:'未合作',periodDays:30,evidenceIds:['r1']}];}}});
 const state=await x.service.dispatch('read'),deal=state.deals.find(d=>d.creatorId==='c1'&&d.everCooperated);assert.ok(deal);const {task}=await x.call('task-new',{shopId:deal.shopId,country:'英国'});await x.call('task-start',{id:task.id,prompt:'find'});const done=await waitJob(x.call,task.id);assert.equal(done.results[0].history,'有历史合作');
});

test('retained creators can be compared in a new task using their saved evidence',async()=>{
 const model={models:async()=>[{provider:'test',id:'m'}],async complete({phase,records}){return phase==='conditions'?'{"intent":"compare"}':JSON.stringify({answer:'对比已保留资料',recommendations:records.map(r=>({id:r.id,reason:'evidence'}))});}};
 const x=await setup({modelProvider:model,dataProvider:{async query(){throw Error('comparison must use saved evidence');}}}),{task:original}=await x.call('example',{shopId:'shop-uk',country:'英国'});
 for(const r of original.results.slice(0,2))await x.call('retain',{id:original.id,creatorId:r.id,keep:true});
 let {task}=await x.call('task-new',{shopId:'shop-uk',country:'英国'});({task}=await x.call('task-save',{id:task.id,expectedRevision:task.revision,patch:{selectedIds:original.results.slice(0,2).map(r=>r.id)}}));
 await x.call('task-start',{id:task.id,prompt:'比较所选达人'});const done=await waitJob(x.call,task.id);assert.equal(done.status,'completed');assert.equal(done.messages.at(-1).text,'对比已保留资料');
});
