import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {renderAIPage} from '../src/workspace-ui.mjs';

test('AI results expose a keyboard-focusable separator between conversation and results',()=>{
 const html=renderAIPage({shops:[],aiTasks:[],aiRetained:[],mode:'demo'},{});
 const {document}=new JSDOM(html).window;
 const splitter=document.querySelector('[data-ai-splitter]');
 assert.ok(splitter,'AI workspace needs a draggable separator');
 assert.equal(splitter.getAttribute('role'),'separator');
 assert.equal(splitter.getAttribute('aria-orientation'),'vertical');
 assert.equal(splitter.tabIndex,0);
 assert.ok(splitter.previousElementSibling.matches('.chat-panel'));
 assert.ok(splitter.nextElementSibling.matches('.results-panel'));
});

async function setup(){
 const {mountAISplitter}=await import('../src/ai-splitter.mjs');
 const dom=new JSDOM('<div id="plugin"></div>'),{window}=dom,root=window.document.querySelector('#plugin');
 let width=1200,observer;
 window.ResizeObserver=class{constructor(callback){this.callback=callback;observer=this;}observe(){}disconnect(){}};
 const page=()=>{
  root.innerHTML='<div class="ai-view"><div class="workspace" style="--ai-chat-min:320px;--ai-results-min:360px"><aside class="chat-panel"></aside><div data-ai-splitter style="display:block"></div><section class="results-panel"></section></div></div>';
  const workspace=root.querySelector('.workspace'),handle=root.querySelector('[data-ai-splitter]'),chat=root.querySelector('.chat-panel');
  workspace.getBoundingClientRect=()=>({left:100,width});
  handle.getBoundingClientRect=()=>({width:20,left:100+chat.getBoundingClientRect().width});
  chat.getBoundingClientRect=()=>({width:Number.parseFloat(workspace.style.getPropertyValue('--ai-chat-width'))||416});
  let capture;
  handle.setPointerCapture=id=>{capture=id;};handle.hasPointerCapture=id=>id===capture;handle.releasePointerCapture=()=>{capture=undefined;};
  return {workspace,handle,chat};
 };
 const nodes=page(),split=mountAISplitter(root);split.refresh();
 const pointer=(type,x,id=1,target=nodes.handle)=>{const event=new window.Event(type,{bubbles:true,cancelable:true});Object.assign(event,{clientX:x,pointerId:id,button:0,isPrimary:true});target.dispatchEvent(event);};
 const key=key=>nodes.handle.dispatchEvent(new window.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
 const left=()=>nodes.chat.getBoundingClientRect().width;
 return {dom,root,split,...nodes,page,pointer,key,left,resize(value){width=value;observer.callback();}};
}

test('dragging highlights the divider, preserves the grab offset and protects both panel minimums',async()=>{
 const s=await setup();
 try{
  s.pointer('pointerdown',526);
  assert.ok(s.root.classList.contains('ai-split-dragging'));
  s.pointer('pointermove',626);
  assert.equal(s.left(),516);
  s.pointer('pointermove',-1000);assert.equal(s.left(),320);
  s.pointer('pointermove',5000);assert.equal(s.left(),820);
  s.pointer('pointerup',5000);
  assert.ok(!s.root.classList.contains('ai-split-dragging'));
  s.pointer('pointermove',526);assert.equal(s.left(),820);
 }finally{s.split.dispose();s.dom.window.close();}
});

test('double-click restores the default, rerender preserves the current split, reopening forgets it',async()=>{
 const s=await setup();
 try{
  s.key('ArrowRight');assert.equal(s.left(),432);
  s.handle.dispatchEvent(new s.dom.window.MouseEvent('dblclick',{bubbles:true}));assert.equal(s.left(),416);
  s.key('ArrowRight');
  const next=s.page();s.split.refresh();assert.equal(next.chat.getBoundingClientRect().width,432);
  s.root.innerHTML='';s.split.refresh();
  const reopened=s.page();s.split.refresh();assert.equal(reopened.chat.getBoundingClientRect().width,416);
 }finally{s.split.dispose();s.dom.window.close();}
});

test('container resize clamps the current ratio and keyboard reaches both limits',async()=>{
 const s=await setup();
 try{
  s.key('End');assert.equal(s.left(),820);
  s.resize(800);assert.equal(s.left(),420);
  s.key('Home');assert.equal(s.left(),320);
  s.key('Enter');assert.equal(s.left(),416);
 }finally{s.split.dispose();s.dom.window.close();}
});

test('pointer cancellation, lost capture and disposal release drag state and listeners',async()=>{
 const s=await setup();
 try{
  for(const ending of ['pointercancel','lostpointercapture']){
   s.pointer('pointerdown',526);s.pointer(ending,526);
   assert.ok(!s.root.classList.contains('ai-split-dragging'));
  }
  s.pointer('pointerdown',526);s.split.dispose();
  assert.ok(!s.root.classList.contains('ai-split-dragging'));
  s.pointer('pointerdown',526);s.pointer('pointermove',626);assert.equal(s.left(),416);
 }finally{s.dom.window.close();}
});
