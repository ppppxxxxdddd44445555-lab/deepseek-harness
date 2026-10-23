import test from 'node:test';
import assert from 'node:assert/strict';
import {setupFeatures} from './feature-fixture.mjs';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';
test('opening chat from a selected filtered row retains filters, page, selection and scroll',async()=>{
 const s=await setupFeatures();try{const d=s.db.deals.find(d=>d.shopId==='shop-us'&&d.stage==='邀约');s.ui.selected=d.id;const before=structuredClone(s.views);s.root.scrollTop=300;s.q('#app').innerHTML=`<button data-action="panel-tab" data-tab="chat" data-id="${d.id}">聊天</button>`;await s.click('panel-tab');assert.deepEqual(s.views,before);assert.equal(s.ui.selected,d.id);assert.equal(s.root.scrollTop,300);assert.equal(s.ui.panelTab,'chat');}finally{await s.close();}
});
test('changing stage filters does not silently select the first visible record',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{presentation:present});
 try{const db=await service.dispatch('read'),d=db.deals.find(d=>d.stage==='候选');const result=await service.dispatch('view',{route:'co',ui:{selected:d.id,panelTab:'chat',conversationId:d.conversationId},views:{co:{filters:{stage:'寄样'}}}});assert.equal(result.selected,null);assert.match(result.html,/请选择一条合作记录/);assert.doesNotMatch(result.html,/data-chat-compose/);}finally{await service.close();}
});
