import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {renderStoreProducts} from '../src/workspace-ui.mjs';

test('store product names open details and the action column only offers AI matching',()=>{
 const db={shops:[{id:'shop-uk',name:'英国店'}],shopCatalog:[{shopId:'shop-uk',productId:'p1',name:'补水杯',status:'active',price:25,currency:'USD',commission:5}],catalogSync:[]};
 const document=new JSDOM(renderStoreProducts(db,{})).window.document;
 const name=document.querySelector('tbody .name-link:has(strong)');
 assert.equal(name.dataset.action,'product');assert.equal(name.dataset.id,'p1');
 assert.deepEqual([...document.querySelectorAll('tbody td:last-child button')].map(n=>n.textContent),['AI找达人']);
});

async function setup(){
 const {mountDetailNavigation}=await import('../src/detail-navigation.mjs');
 const dom=new JSDOM('<div id="root"><main><nav class="detail-nav"><a data-scroll="a">总览</a><a data-scroll="b">分析</a><a data-scroll="c">商品</a></nav><section id="a" class="detail-section"></section><section id="b" class="detail-section"></section><section id="c" class="detail-section"></section></main></div>');
 const {window}=dom,root=window.document.querySelector('#root'),nav=root.querySelector('nav'),frames=new Map(),active=[];
 let seq=0,height=60,observer,scrollRequest;
 window.requestAnimationFrame=fn=>{frames.set(++seq,fn);return seq;};window.cancelAnimationFrame=id=>frames.delete(id);
 window.ResizeObserver=class{constructor(fn){observer=fn;}observe(){}disconnect(){}};
 Object.defineProperties(root,{clientHeight:{value:600},scrollHeight:{value:2200}});
 root.getBoundingClientRect=()=>({top:0,height:600});nav.getBoundingClientRect=()=>({height,top:Math.max(0,400-root.scrollTop)});
 for(const [id,top] of [['a',500],['b',1000],['c',1600]])root.querySelector('#'+id).getBoundingClientRect=()=>({top:top-root.scrollTop});
 root.scrollTo=options=>{scrollRequest=options;};
 const controller=mountDetailNavigation(root,{onActive:id=>active.push(id)});controller.refresh();
 return {dom,root,nav,controller,active,get request(){return scrollRequest;},scroll(top){root.scrollTop=top;root.dispatchEvent(new window.Event('scroll'));for(const [id,fn] of frames){frames.delete(id);fn();}},resize(value){height=value;observer();}};
}

test('scrolling highlights the current module and clicking leaves space for the frozen navigation',async()=>{
 const s=await setup();
 try{
  s.scroll(1050);assert.equal(s.nav.querySelector('.active').dataset.scroll,'b');
  assert.equal(s.nav.querySelector('.active').getAttribute('aria-current'),'location');
  s.nav.querySelector('[data-scroll="c"]').click();assert.equal(s.request.top,1528);
  s.resize(90);s.nav.querySelector('[data-scroll="c"]').click();assert.equal(s.request.top,1498);
 }finally{s.controller.dispose();s.dom.window.close();}
});

test('the last module remains active at the end and navigation listeners are released on disposal',async()=>{
 const s=await setup();
 try{
  s.scroll(1600);assert.equal(s.active.at(-1),'c');
  s.controller.dispose();s.scroll(0);assert.equal(s.active.at(-1),'c');
 }finally{s.dom.window.close();}
});

test('anchor navigation leaves space for both the pinned app header and detail action bar',async()=>{
 const s=await setup();try{const header=s.dom.window.document.createElement('header');header.className='site-header';header.getBoundingClientRect=()=>({height:100});s.root.prepend(header);const actions=s.dom.window.document.createElement('div');actions.className='detail-actions';actions.getBoundingClientRect=()=>({height:60});s.root.querySelector('main').prepend(actions);s.controller.refresh();s.nav.querySelector('[data-scroll="c"]').click();assert.equal(s.request.top,1368);}finally{s.controller.dispose();s.dom.window.close();}
});
