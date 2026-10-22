import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {withTestData} from '../lib/test-data-service.mjs';
function fixture(){const calls=[];const primary={dispatch:async(action,args)=>{calls.push({action,args});return {mode:'ziniao',connection:{configured:true},data:{stores:[{id:'real',name:'Authorized store'}]}};},close:async()=>{calls.push({action:'close'});}};return {calls,service:withTestData(primary,{operator:'tester'})};}
test('explicit UI activation loads the complete fixed sample and returning preserves the authorized source',async()=>{
 const f=fixture();try{await assert.rejects(f.service.dispatch('testData',{enabled:true},'agent'),/UI_ONLY/);await assert.rejects(f.service.dispatch('testData',{enabled:'true'},'ui'),/INVALID_REQUEST/);
 await f.service.dispatch('testData',{enabled:true},'ui');const s=await f.service.dispatch('snapshot');assert.equal(s.mode,'demo');assert.equal(s.connection.testData,true);assert.equal(s.data.stores.length,2);assert.equal(s.data.campaigns.length,8);assert.deepEqual({mode:s.mode,testData:s.connection.testData,stores:s.data.stores.map(s=>s.id),campaigns:s.data.campaigns.length,types:[...new Set(s.data.campaigns.map(c=>c.adType))].sort(),keywords:s.data.keywords.length,searchTerms:s.data.searchTerms.length,logs:s.data.logs.length},JSON.parse(await readFile(new URL('./fixtures/test-data.expected.json',import.meta.url),'utf8')));for(const key of ['keywords','searchTerms','ads','targets','placements','logs'])assert.ok(s.data[key].length,key);
 const c=await f.service.dispatch('context',{scope:{storeId:'us'},view:'campaigns'});assert.ok(JSON.stringify(c).includes('fictional_sample_data'));assert.equal(JSON.stringify(c).includes('Authorized store'),false);
 await f.service.dispatch('testData',{enabled:false},'ui');const live=await f.service.dispatch('snapshot');assert.equal(live.mode,'ziniao');assert.equal(live.connection.testData,false);assert.deepEqual(live.data.stores,[{id:'real',name:'Authorized store'}]);assert.equal(f.calls.some(c=>['manage','prepare','execute'].includes(c.action)),false);
 }finally{await f.service.close();}
});
test('late replies from the previous data source are rejected after a switch',async()=>{
 const gate=Promise.withResolvers();const s=withTestData({dispatch:()=>gate.promise,close:async()=>{}},{operator:'tester'});
 const old=s.dispatch('snapshot');await s.dispatch('testData',{enabled:true},'ui');gate.resolve({mode:'ziniao'});await assert.rejects(old,/DATA_SOURCE_CHANGED/);await s.close();await assert.rejects(s.dispatch('snapshot'),/DISPOSED/);
});

test('fixed sample AI summaries retain the page exchange-rate calculation',async()=>{
 const f=fixture();try{
 await f.service.dispatch('testData',{enabled:true},'ui');
 const c=await f.service.dispatch('context',{view:'keywords',currency:'USD'});
 const actual={currency:c.currency,rowCount:c.rowCount,rowsTruncated:c.rowsTruncated,metrics:c.metrics,exchangeRates:c.exchangeRates};
 assert.deepEqual(actual,JSON.parse(await readFile(new URL('./fixtures/ai-context.expected.json',import.meta.url),'utf8')));
 }finally{await f.service.close();}
});


test('simulated budget edits remain in memory and leaving samples discards them',async()=>{
 const f=fixture();try{
 await f.service.dispatch('testData',{enabled:true},'ui');const original=(await f.service.dispatch('snapshot')).data.campaigns.find(c=>c.id==='c1').budget;
 const draft=await f.service.dispatch('draft',{storeId:'us',campaignId:'c1',field:'budget',value:99});await f.service.dispatch('simulate',{draftId:draft.id});
 assert.equal((await f.service.dispatch('snapshot')).data.campaigns.find(c=>c.id==='c1').budget,99);assert.equal(f.calls.length,0);
 await f.service.dispatch('testData',{enabled:false},'ui');await f.service.dispatch('testData',{enabled:true},'ui');assert.equal((await f.service.dispatch('snapshot')).data.campaigns.find(c=>c.id==='c1').budget,original);
 }finally{await f.service.close();}
});
