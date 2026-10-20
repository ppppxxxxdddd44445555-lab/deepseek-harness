import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {simulatedPlatform} from '../src/collaboration.mjs';
async function setup(failed=false){
 let count=0;const provider={...simulatedPlatform(),sendMessage:async()=>{count++;return {status:failed?'failed':'success',error:'模拟消息被拒绝',provider:'simulated'};}};
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{platformProvider:provider});
 const snapshot=await service.dispatch('action',{command:'create',requestId:'create',shopId:'shop-us',creatorId:'c33',productId:'p1'}),d=snapshot.deals[0];
 return {service,d,get count(){return count;},send:(overrides={})=>service.dispatch('collaboration',{op:'start-invite',requestId:'start',shopId:d.shopId,id:d.id,expectedRevision:d.revision,text:'Hi! Please review this invitation.',...overrides})};
}
test('starting invitation sends one message then advances, retrying the same request does not resend',async()=>{
 const x=await setup();try{let s=await x.send();assert.equal(s.deals[0].stage,'邀约');assert.equal(s.messages.at(-1).text,'Hi! Please review this invitation.');assert.equal(x.count,1);s=await x.send();assert.equal(x.count,1);assert.equal(s.deals[0].history.at(-1).action,'发送邀约（模拟）');}finally{await x.service.close();}
});
test('failed or empty invitation never advances or records a successful message',async()=>{
 const x=await setup(true);try{await assert.rejects(x.send({text:''}),/消息/);assert.equal(x.count,0);await assert.rejects(x.send(),/发送失败|拒绝/);const s=await x.service.dispatch('read');assert.equal(s.deals[0].stage,'候选');assert.equal(s.messages.filter(m=>m.dealId===x.d.id).length,0);}finally{await x.service.close();}
});
