import test from 'node:test';
import assert from 'node:assert/strict';
import { AdsService } from '../lib/service.mjs';
import { createDemoData } from '../core/demo.mjs';
import { projectTableRow, tableExportRows } from '../core/table-model.mjs';
const manage=(service,args)=>service.dispatch('manage',{requestId:crypto.randomUUID(),...args});
test('archived group prevents a delivering label for enabled children',()=>{
 const data=createDemoData(),group=data.adGroups[0];group.status='archived';
 assert.equal(projectTableRow(data,data.keywords.find(row=>row.adGroupId===group.id),'keywords').delivery,'广告组已归档');
});
test('multi-store exports identify original currency',()=>{
 const data=createDemoData(),output=tableExportRows(data,data.campaigns,'campaigns',{totals:{},currency:'USD',rates:data.rates});
 assert.ok(output.headers.includes('币种'));assert.equal(output.records[6][output.headers.indexOf('币种')],'GBP');
});
test('daily sample counts stay nonnegative',()=>{
 const data=createDemoData();assert.ok(data.performance.every(row=>['orders','directOrders','clicks','impressions'].every(key=>row[key]>=0)));
});
test('revert restores settings, records a new operation, and rejects reuse',async()=>{
 const service=new AdsService();const draft=await service.dispatch('draft',{storeId:'us',entityType:'campaigns',entityId:'c1',field:'budget',value:95});
 await service.dispatch('simulate',{draftId:draft.id});const log=service.data.logs.find(row=>row.source==='dsh'&&row.after===95);
 await manage(service,{operation:'rollback',logId:log.id});assert.equal(service.data.campaigns.find(row=>row.id==='c1').budget,80);
 assert.ok(service.data.logs.some(row=>row.rollbackOf===log.id));await assert.rejects(manage(service,{operation:'rollback',logId:log.id}));
});
test('revert refuses to overwrite a later edit even when the amount cycles back',async()=>{
 const service=new AdsService();let log;
 for(const value of [95,100,95]){const draft=await service.dispatch('draft',{storeId:'us',entityType:'campaigns',entityId:'c1',field:'budget',value});await service.dispatch('simulate',{draftId:draft.id});log??=service.data.logs.find(row=>row.source==='dsh'&&row.after===95);}
 await assert.rejects(manage(service,{operation:'rollback',logId:log.id}),/ROLLBACK_CONFLICT/);
});
test('settings reject stale version and update activity basics atomically',async()=>{
 const service=new AdsService();await manage(service,{operation:'settings',entityType:'campaigns',id:'c1',storeId:'us',version:1,values:{name:'改名活动',startDate:'2026-09-01',endDate:'2026-12-31',portfolioId:'us-home'}});
 assert.equal(service.data.campaigns[0].name,'改名活动');await assert.rejects(manage(service,{operation:'settings',entityType:'campaigns',id:'c1',storeId:'us',version:1,values:{name:'覆盖'}}),/STALE_DRAFT/);
});
test('multi-destination negatives retain explicit group and campaign levels',async()=>{
 const service=new AdsService();await manage(service,{operation:'multiNegatives',destinations:[{storeId:'us',campaignId:'c1',groupId:'g1'},{storeId:'us',campaignId:'c2'}],lines:['test irrelevant term'],targetKind:'keyword',matchType:'negativeExact'});
 const rows=service.data.negatives.filter(row=>row.text==='test irrelevant term');assert.equal(rows.length,2);assert.equal(rows.find(row=>row.campaignId==='c1').adGroupId,'g1');assert.equal(rows.find(row=>row.campaignId==='c2').adGroupId,undefined);
});
test('a duplicate destination fails the entire negative addition without partial records',async()=>{
 const service=new AdsService(),before=service.data.negatives.length;
 await assert.rejects(manage(service,{operation:'multiNegatives',destinations:[{storeId:'us',campaignId:'c1'},{storeId:'us',campaignId:'c1'}],lines:['test duplicate term'],targetKind:'keyword',matchType:'negativeExact'}),/DUPLICATE_TARGET/);
 assert.equal(service.data.negatives.length,before);
});
test('new catalog products are available before they have any advertising records',async()=>{
 const service=new AdsService();await manage(service,{operation:'products',storeId:'us',campaignId:'c1',groupId:'g1',productIds:['catalog:us:NP-BTL-NEW-32']});
 assert.ok(service.data.ads.some(row=>row.sku==='NP-BTL-NEW-32'&&row.adGroupId==='g1'));
});
test('category updates remain in their original advertising group',async()=>{
 const service=new AdsService();await manage(service,{operation:'category',storeId:'us',groupId:'g2',category:'保温杯',bid:.85,minPrice:10,maxPrice:60,minRating:4});
 const row=service.data.targets.find(row=>row.category==='保温杯');assert.equal(row.adGroupId,'g2');
 await manage(service,{operation:'category',storeId:'us',groupId:'g2',id:row.id,version:row.version,category:'运动水壶',bid:.95,minPrice:15,maxPrice:70,minRating:4.2});
 assert.equal(service.data.targets.find(item=>item.id===row.id).category,'运动水壶');
});
test('schedule and portfolio configuration save separately from advertisement execution',async()=>{
 const service=new AdsService(),budget=service.data.campaigns[0].budget;
 await manage(service,{operation:'strategy',storeId:'us',name:'测试时段',campaignIds:['c1'],weekdays:[0,2],start:'22:00',end:'03:00',timeZone:'America/Los_Angeles',field:'bid',percent:20,enabled:true});
 assert.ok(service.data.strategies.some(s=>s.name==='测试时段'));assert.equal(service.data.campaigns[0].budget,budget);
 await manage(service,{operation:'settings',entityType:'portfolios',storeId:'us',values:{name:'新品组合',budget:2000}});
 assert.ok(service.data.portfolios.some(p=>p.name==='新品组合'));
});
