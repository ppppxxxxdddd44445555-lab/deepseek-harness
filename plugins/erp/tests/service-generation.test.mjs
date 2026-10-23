import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/host/service.mjs';
import {mergeSnapshot} from '../src/client/snapshot.mjs';
const make=()=>createService({tables:Object.fromEntries(['business','cache','settings'].map(k=>[k,{get:()=>undefined,put:async()=>{}}])),collectorFactory:()=>({})});
test('service restarts have distinct identities and reject writes from the previous instance even at revision zero',async()=>{
 const first=make(),second=make();try{const a=await first.dispatch('read'),b=await second.dispatch('read');assert.ok(a.runtime.instanceId);assert.notEqual(a.runtime.instanceId,b.runtime.instanceId);await assert.rejects(second.dispatch('mutate',{expectedInstanceId:a.runtime.instanceId,expectedRevision:0,operation:{type:'upsert',collection:'brands',record:{id:'b',name:'old draft'}}}),e=>e.code==='revision-conflict');}finally{first.dispose();second.dispose();}
});
test('a fresh service generation replaces old domains while same-generation late replies cannot lower revisions',()=>{
 const old={runtime:{instanceId:'old'},business:{revision:30},cache:{revision:8},settings:{revision:2}};
 const fresh={runtime:{instanceId:'new'},business:{revision:0},cache:{revision:0},settings:{revision:0}};
 assert.equal(mergeSnapshot(old,fresh).business.revision,0);
 assert.equal(mergeSnapshot({...old,runtime:{instanceId:'new'}},fresh).business.revision,30);
});
