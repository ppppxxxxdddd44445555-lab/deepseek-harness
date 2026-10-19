import test from 'node:test';
import assert from 'node:assert/strict';
import {createPageHistory} from '../src/page-history.mjs';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';
import {JSDOM} from 'jsdom';
const page=(route,scroll=0)=>({route,scroll,views:{[route]:{page:3,filters:{q:'宠物'},activeAnchor:'p-creators'}},ui:{country:'英国',shopId:'shop-uk',aiTaskId:'task'}});
test('nested details return to the immediate source and then the original list with independent state',()=>{
 const h=createPageHistory(),list=page('products/0',320),product=page('product-detail/p1',950),creator=page('creator-detail/c1',600);
 h.visit(list,product.route);h.visit(product,creator.route);h.visit(creator,'product-detail/p2');
 assert.deepEqual(h.previous('product-detail/p2'),creator);assert.deepEqual(h.previous(creator.route),product);assert.deepEqual(h.previous(product.route),list);assert.equal(h.canBack(),false);
});
test('return list restores the browsing origin, and navigation to another section clears the chain',()=>{
 const h=createPageHistory(),origin=page('ai-creators',220);h.visit(origin,'product-detail/p1');h.visit(page('product-detail/p1',900),'creator-detail/c1');
 origin.views['ai-creators'].page=9;assert.equal(h.list('creator-detail/c1').views['ai-creators'].page,3);assert.equal(h.canBack(),false);
 h.visit(page('creators/0'),'creator-detail/c1');h.visit(page('creator-detail/c1'),'store-products');assert.equal(h.canBack(),false);
 assert.equal(h.list('product-detail/p1').route,'store-products');assert.equal(h.previous('creator-detail/c1').route,'creators/0');
});
test('both detail pages expose distinct returns and removed AI generation has no backend or table actions',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{presentation:present});
 try{for(const route of ['product-detail/p1','creator-detail/c1']){
  const result=await service.dispatch('view',{route,ui:{canGoBack:true}}),d=new JSDOM(result.html).window.document;
  assert.ok(d.querySelector('[data-action="back-previous"]'));assert.equal(d.querySelector('[data-action="back-previous"]').disabled,false);assert.ok(d.querySelector('[data-action="back"]'));
  assert.equal(d.querySelector('[data-action="ai"]'),null);assert.doesNotMatch(d.body.textContent,/生成带货视频|AI标题优化|AI脚本仿写|AI内容洞察|AI智能切片/);
  for(const row of d.querySelectorAll('table tr')){const header=row.closest('table').querySelector('thead tr');if(header)assert.equal(row.children.length,header.children.length);}
 }
 const direct=new JSDOM((await service.dispatch('view',{route:'product-detail/p1'})).html).window.document;assert.equal(direct.querySelector('[data-action="back-previous"]').disabled,true);
 await assert.rejects(service.dispatch('simulate',{kind:'ai',id:'p1'}),/未知模拟能力/);
 }finally{await service.close();}
});
