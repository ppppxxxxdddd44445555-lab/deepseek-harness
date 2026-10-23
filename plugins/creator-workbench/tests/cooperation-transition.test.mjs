import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
test('shipping requires address carrier and tracking; publication requires a valid HTTP link',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}});let seq=0;
 const action=(command,p)=>service.dispatch('action',{command,requestId:'step-'+(++seq),...p});
 try{let s=await service.dispatch('read'),d=s.deals.find(d=>d.stage==='寄样');
  for(const fields of [{},{address:'USA'},{address:'USA',carrier:'DHL'}]){await assert.rejects(action('advance',{id:d.id,expectedRevision:d.revision,fields}),/收货地址|物流公司|物流单号/);assert.equal((await service.dispatch('read')).deals.find(v=>v.id===d.id).stage,'寄样');}
  s=await action('advance',{id:d.id,expectedRevision:d.revision,fields:{address:'128 Maple Avenue',carrier:'DHL',tracking:'DEMO-1001'}});d=s.deals.find(v=>v.id===d.id);assert.equal(d.stage,'待发布');
  for(const videoUrl of ['', 'not-a-link','javascript:alert(1)'])await assert.rejects(action('advance',{id:d.id,expectedRevision:d.revision,fields:{videoUrl}}),/作品链接/);
  s=await action('advance',{id:d.id,expectedRevision:d.revision,fields:{videoUrl:'https://www.tiktok.com/@test/video/123'}});d=s.deals.find(v=>v.id===d.id);assert.equal(d.stage,'已发布');assert.equal(d.carrier,'DHL');
  await assert.rejects(action('edit',{id:d.id,expectedRevision:d.revision,fields:{videoUrl:''}}),/作品链接/);
 }finally{await service.close();}
});
