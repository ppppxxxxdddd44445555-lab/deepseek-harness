import test from 'node:test';
import assert from 'node:assert/strict';
import { LiveAdsService } from '../lib/live-service.mjs';
import { liveData,normalizeEntities } from '../lib/live-model.mjs';
import { LiveScheduler } from '../lib/live-scheduler.mjs';
const store={id:'123',name:'Test store',currency:'USD',accountType:'seller',timeZone:'America/Los_Angeles'};
const collections=()=>({campaigns:[{campaignId:'c1',name:'Test campaign',state:'ENABLED',targetingType:'MANUAL',budget:{budget:80,budgetType:'DAILY'},dynamicBidding:{strategy:'MANUAL',placementBidding:[]},startDate:'2026-10-01'}],adGroups:[{adGroupId:'g1',campaignId:'c1',name:'Test group',state:'ENABLED',defaultBid:.8}],keywords:[],targets:[],productAds:[],negativeKeywords:[],negativeTargets:[],campaignNegativeKeywords:[],campaignNegativeTargets:[],portfolios:[]});
function fixture({mutate,persist}={}){
 const rows=collections(),data=normalizeEntities({...liveData(),stores:[store]},store,rows),writes=[];
 const api={config:{allowWrites:true},status:()=>({configured:true,allowWrites:true,region:'NA',missing:[]}),profiles:async()=>[{profileId:'123',currencyCode:'USD',countryCode:'US',timezone:store.timeZone,accountInfo:{name:store.name,type:'seller'}}],list:async key=>structuredClone(rows[key]),mutate:async(...args)=>{writes.push(args);if(mutate)return mutate(...args);const item=args[3][0];if(item.budget)rows.campaigns[0].budget=item.budget;return[{index:0,id:'c1',status:'success'}];},close(){}};
 return {rows,data,writes,api,service:new LiveAdsService({api,config:{allowWrites:true,planTtlMs:900000,exchangeRates:{USD:1}},record:{data,operations:[],reportJobs:[]},persist:persist||(async()=>{})})};
}
test('live draft never writes, agents cannot execute, confirmation is idempotent',async()=>{
 const f=fixture();const draft=await f.service.dispatch('draft',{storeId:'123',entityType:'campaigns',entityId:'c1',field:'budget',value:90},'agent');assert.equal(f.writes.length,0);
 await assert.rejects(f.service.dispatch('execute',{planId:draft.id},'agent'),/USER_ONLY/);
 const result=await f.service.dispatch('execute',{planId:draft.id},'ui');assert.equal(result.status,'success');assert.equal(f.writes.length,1);
 await f.service.dispatch('execute',{planId:draft.id},'ui');assert.equal(f.writes.length,1);
});
test('fresh upstream changes reject an old draft before mutation',async()=>{
 const f=fixture(),draft=await f.service.dispatch('draft',{storeId:'123',entityType:'campaigns',entityId:'c1',field:'budget',value:90},'ui');
 f.rows.campaigns[0].budget.budget=85;await assert.rejects(f.service.dispatch('execute',{planId:draft.id},'ui'),/STALE_DRAFT/);assert.equal(f.writes.length,0);
});
test('unknown write is durable and is never replayed by repeated confirmation or restart',async()=>{
 let saved;const f=fixture({mutate:async()=>{throw Error('OUTCOME_UNKNOWN');},persist:async r=>{saved=structuredClone(r);}});
 const draft=await f.service.dispatch('draft',{storeId:'123',entityType:'campaigns',entityId:'c1',field:'budget',value:90},'ui');const result=await f.service.dispatch('execute',{planId:draft.id},'ui');assert.equal(result.status,'unknown');
 await f.service.dispatch('execute',{planId:draft.id},'ui');assert.equal(f.writes.length,1);
 const restarted=new LiveAdsService({api:f.api,config:f.service.config,record:saved,persist:async()=>{}});await restarted.dispatch('execute',{planId:draft.id},'ui');assert.equal(f.writes.length,1);
});
test('journal persistence failure before dispatch prevents the remote write',async()=>{
 let rejectSave=false;const f=fixture({persist:async()=>{if(rejectSave)throw Error('disk unavailable');}});
 const draft=await f.service.dispatch('draft',{storeId:'123',entityType:'campaigns',entityId:'c1',field:'budget',value:90},'ui');rejectSave=true;
 await assert.rejects(f.service.dispatch('execute',{planId:draft.id},'ui'));assert.equal(f.writes.length,0);
});
test('startup converts a pending journal into unknown rather than assuming failure',async()=>{
 const f=fixture();const service=new LiveAdsService({api:f.api,config:f.service.config,record:{data:f.data,reportJobs:[],operations:[{id:'pending-1',status:'executing',steps:[]}]},persist:async()=>{}});
 const result=await service.dispatch('execute',{planId:'pending-1'},'ui');assert.equal(result.status,'unknown');assert.equal(f.writes.length,0);
});
test('scheduled budgets apply once and restore their original value after the window',async()=>{
 const f=fixture();f.service.config.scheduleEnabled=true;f.service.config.maxScheduledEntities=100;let clock=Date.parse('2026-10-19T18:30:00Z');f.service.now=()=>clock;
 const plan=await f.service.dispatch('prepare',{operation:'strategy',name:'Evening',storeId:'123',campaignIds:['c1'],weekdays:[0],start:'18:00',end:'19:00',timeZone:'UTC',field:'budget',percent:10,enabled:true},'ui');await f.service.dispatch('execute',{planId:plan.id},'ui');
 const scheduler=new LiveScheduler(f.service);await scheduler.tick();assert.equal(f.rows.campaigns[0].budget.budget,88);await scheduler.tick();assert.equal(f.writes.length,1);
 clock=Date.parse('2026-10-19T20:00:00Z');await scheduler.tick();assert.equal(f.rows.campaigns[0].budget.budget,80);assert.equal(f.writes.length,2);
});
test('scheduled restoration stops instead of overwriting another later change',async()=>{
 const f=fixture();f.service.config.scheduleEnabled=true;f.service.config.maxScheduledEntities=100;let clock=Date.parse('2026-10-19T18:30:00Z');f.service.now=()=>clock;
 const plan=await f.service.dispatch('prepare',{operation:'strategy',name:'Evening',storeId:'123',campaignIds:['c1'],weekdays:[0],start:'18:00',end:'19:00',timeZone:'UTC',field:'budget',percent:10,enabled:true},'ui');await f.service.dispatch('execute',{planId:plan.id},'ui');const scheduler=new LiveScheduler(f.service);await scheduler.tick();f.rows.campaigns[0].budget.budget=91;clock=Date.parse('2026-10-19T20:00:00Z');await scheduler.tick();assert.equal(f.rows.campaigns[0].budget.budget,91);assert.equal(f.service.data.strategies[0].enabled,false);assert.equal(f.service.data.strategies[0].lastError,'SCHEDULE_RESTORE_CONFLICT');
});
