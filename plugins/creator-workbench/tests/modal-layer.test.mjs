import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';

test('product facts use the agreed two-row field order and keep the trend action beside price',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{presentation:present});
 try{
  const result=await service.dispatch('view',{route:'product-detail/p1'}),document=new JSDOM(result.html).window.document;
  const facts=document.querySelector('.product-facts');assert.ok(facts,'Product facts need their own aligned layout');
  assert.deepEqual([...facts.children].map(n=>n.textContent.split(/[：:]/)[0]),['上架','价格','佣金','运费','物流','店铺详情']);
  assert.ok(facts.children[1].querySelector('[data-action="price-trend"]'));
 }finally{await service.close();}
});

async function setup(){
 const {mountModalLayer}=await import('../src/modal-layer.mjs');
 const dom=new JSDOM('<style>.modal-active{overflow:hidden!important}</style><div id="root" style="overflow:auto"><button id="opener">打开</button><div id="modal-root"></div></div>');
 const {window}=dom,root=window.document.querySelector('#root'),holder=root.querySelector('#modal-root'),opener=root.querySelector('#opener');
 window.HTMLDialogElement.prototype.showModal=function(){this.open=true;this.dataset.topLayer='true';};
 window.HTMLDialogElement.prototype.close=function(){this.open=false;delete this.dataset.topLayer;};
 root.scrollTop=380;opener.focus();const layer=mountModalLayer(root);
 const settle=()=>new Promise(resolve=>window.queueMicrotask(resolve));
 const show=async()=>{holder.innerHTML='<dialog class="modal-overlay"><section class="modal"><button data-action="close">关闭</button></section></dialog>';await settle();return holder.firstElementChild;};
 return {dom,root,holder,opener,layer,show,settle};
}

test('opening promotes a modal above clipping ancestors and closing restores scrolling and focus',async()=>{
 const s=await setup();
 try{
  const dialog=await s.show();assert.ok(dialog.open);assert.equal(dialog.dataset.topLayer,'true');
  assert.equal(s.dom.window.getComputedStyle(s.root).overflow,'hidden');
  s.root.scrollTop=100;s.holder.replaceChildren();await s.settle();
  assert.equal(s.dom.window.getComputedStyle(s.root).overflow,'auto');assert.equal(s.root.scrollTop,380);
  assert.equal(s.dom.window.document.activeElement,s.opener);
 }finally{s.layer.dispose();s.dom.window.close();}
});

test('replacing nested modals retains the original scroll position and disposal closes the top layer',async()=>{
 const s=await setup();
 try{
  const parent=await s.show();const child=await s.show();
  s.holder.replaceChildren(parent);await s.settle();assert.ok(parent.open);assert.equal(parent.dataset.topLayer,'true');
  assert.ok(s.root.classList.contains('modal-active'));
  s.layer.dispose();assert.equal(parent.open,false);assert.equal(s.root.scrollTop,380);assert.ok(!s.root.classList.contains('modal-active'));
  assert.ok(!child.isConnected);
 }finally{s.dom.window.close();}
});
