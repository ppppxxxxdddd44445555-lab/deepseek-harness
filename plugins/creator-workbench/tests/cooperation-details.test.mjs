import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import * as forms from '../src/cooperation-forms.mjs';
import {createService} from '../src/service.mjs';
test('details display invitation terms contacts shipping publication and authorization together',()=>{
 const d={id:'d1',creatorId:'c',shopId:'us',stage:'已授权',address:'128 Maple',carrier:'DHL',tracking:'TRACK-1',videoUrl:'https://example.com/video',code:'SPARK-1',authorization:'广告使用30天',invitationTerms:{commission:18,adEnabled:true,adCommission:7,sample:{enabled:true,approval:'manual'}},invitationEvents:[{at:'2026-10-21T10:00:00',form:{name:'October',expiresAt:'2026-12-31',line:'+12345',message:'Hello'}}],history:[{stage:'候选',at:'2026-10-21T10:00:00'}]};
 const document=new JSDOM(forms.renderCooperationDetails({invitations:[],messages:[]},d)).window.document;
 assert.match(document.body.textContent,/18%/);assert.match(document.body.textContent,/7%/);assert.match(document.body.textContent,/\+12345/);assert.equal(document.querySelector('[name="address"]').value,'128 Maple');assert.equal(document.querySelector('[name="carrier"]').value,'DHL');assert.equal(document.querySelector('[name="tracking"]').value,'TRACK-1');assert.equal(document.querySelector('[name="videoUrl"]').value,'https://example.com/video');assert.match(document.body.textContent,/October/);
});
test('editing cooperation details retains before and after values',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}});
 try{let s=await service.dispatch('read'),d=s.deals.find(d=>d.stage==='寄样');for(const address of ['地址一','地址二']){s=await service.dispatch('action',{command:'edit',requestId:address,id:d.id,expectedRevision:d.revision,fields:{address,carrier:'DHL'}});d=s.deals.find(v=>v.id===d.id);}assert.equal(d.address,'地址二');assert.ok(d.fieldHistory.some(h=>h.field==='address'&&h.from==='地址一'&&h.to==='地址二'));}finally{await service.close();}
});
