import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountCreatorTools} from '../src/creator-tools-runtime.mjs';
import {mountWorkspace} from '../src/workspace-runtime.mjs';
import {renderAIPage} from '../src/workspace-ui.mjs';

function setup(){
 const dom=new JSDOM('<div id="root"><div id="modal-root"></div></div>'),root=dom.window.document.querySelector('#root'),delivered=[];
 const db={shops:[{id:'us',name:'美国店',market:'美国'},{id:'uk',name:'英国店',market:'英国'}],shopCatalog:[{shopId:'us',productId:'p1',name:'水杯',status:'active',currency:'USD',price:20},{shopId:'us',productId:'p2',name:'宠物碗',status:'active',currency:'USD',price:10}]};
 const modal=(title,body,footer)=>{root.querySelector('#modal-root').innerHTML=`<section class="modal"><div class="modal-head"><h2>${title}</h2><button data-action="close">×</button></div><div class="modal-body">${body}</div><footer>${footer}</footer></section>`;};
 const tools=mountCreatorTools(root,{getDb:()=>db,getScope:()=>({shopId:'us',country:'美国'}),modal,closeModal:()=>root.querySelector('#modal-root').replaceChildren(),syncCatalog:async()=>{},deliver:async(text,context)=>{delivered.push({text,context});root.querySelector('#modal-root').replaceChildren();}});
 const q=s=>root.querySelector(s),click=(a,value)=>q(`[data-ct-action="${a}"]${value?`[data-value="${value}"]`:''}`).click(),change=input=>input.dispatchEvent(new dom.window.Event('change',{bubbles:true})),settle=()=>new Promise(resolve=>setImmediate(resolve));
 return {dom,tools,q,click,change,delivered,settle,close(){tools.dispose();dom.window.close();}};
}
test('nested category cancel discards tentative selections while confirm preserves tabs and keyword text',async()=>{
 const s=setup();try{
  await s.tools.open(2);s.q('[data-ct-field="keywords"]').value='宠物测评';s.click('categories');
  s.click('expand','pets');const input=s.q('[data-ct-category="pets-care"]');input.checked=true;s.change(input);s.click('cancel');
  assert.match(s.q('.ct-tags').textContent,/不限/);assert.equal(s.q('[data-ct-field="keywords"]').value,'宠物测评');
  s.click('categories');s.click('expand','pets');const second=s.q('[data-ct-category="pets-care"]');second.checked=true;s.change(second);s.click('confirm-categories');assert.match(s.q('.ct-tags').textContent,/护理/);
  s.click('tab','conditions');s.click('direction','寻找未合作达人');s.click('tab','keywords');assert.equal(s.q('[data-ct-field="keywords"]').value,'宠物测评');
  s.click('generate');await s.settle();assert.equal(s.delivered.length,1);assert.match(s.delivered[0].text,/宠物.*护理/);assert.equal(s.q('.modal'),null);
 }finally{s.close();}
});
test('product search retains selected products hidden by the query and cancellation does not deliver',async()=>{
 const s=setup();try{await s.tools.open(0);const input=s.q('[data-ct-product="p1"]');input.checked=true;s.change(input);
 const search=s.q('[data-ct-search-products]');search.value='宠物';search.dispatchEvent(new s.dom.window.Event('input',{bubbles:true}));assert.equal(s.q('[data-ct-product="p1"]'),null);
 s.click('generate');await s.settle();assert.deepEqual(s.delivered[0].context.productIds,['p1']);
 await s.tools.open(1);s.click('cancel');assert.equal(s.delivered.length,1);
 }finally{s.close();}
});
test('validation stays in the reference dialog and escape returns from the category picker',async()=>{
 const s=setup();try{await s.tools.open(1);s.click('generate');await s.settle();assert.match(s.q('[role="alert"]').textContent,/参考达人/);assert.equal(s.delivered.length,0);assert.equal(s.q('[data-ct-field="reference"]').getAttribute('aria-invalid'),'true');
 await s.tools.open(2);s.click('categories');s.q('[data-ct-category-search]').dispatchEvent(new s.dom.window.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));assert.ok(s.q('[role="tablist"]'));
 }finally{s.close();}
});

test('workspace appends generated text to an existing draft and never starts a model run',async()=>{
 const dom=new JSDOM('<div id="root"><div id="app"></div><div id="modal-root"></div></div>'),{window}=dom,root=window.document.querySelector('#root');
 const savedAbort=globalThis.AbortController;globalThis.AbortController=window.AbortController;window.ResizeObserver=class{observe(){}disconnect(){}};
 const db={shops:[],aiTasks:[],aiRetained:[],shopCatalog:[]},ui={country:'英国',shopId:''},calls=[];let runtime;
 const render=async()=>{root.querySelector('#app').innerHTML=renderAIPage(db,ui);runtime?.afterRender();};
 const api=async(method,p)=>{calls.push(p.op);if(p.op==='task-new'){const task={id:'draft',shopId:'',country:'英国',status:'idle',draft:'',messages:[],results:[],selectedIds:[],revision:1};db.aiTasks.push(task);return {task};}if(p.op==='task-save'){const task=db.aiTasks.find(t=>t.id===p.id);Object.assign(task,p.patch);return {task};}throw Error('Unexpected '+p.op);};
 const modal=(title,body,footer)=>{root.querySelector('#modal-root').innerHTML=`<section class="modal"><div class="modal-head"><button data-action="close">×</button></div><div class="modal-body">${body}</div>${footer}</section>`;};
 try{
  runtime=mountWorkspace(root,{api,getDb:()=>db,setDb:()=>{},getRoute:()=> 'ai-creators',ui,views:{},render,go:async()=>{},modal,closeModal:()=>root.querySelector('#modal-root').replaceChildren(),toast:message=>{throw Error(message);},flushDrafts:async()=>{}});
  await render();root.querySelector('[data-ai-prompt]').value='已有需求';root.querySelector('[data-ai="tool"][data-tool="1"]').click();
  await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(calls,[]);
  root.querySelector('[data-ct-field="reference"]').value='@creator';root.querySelector('[data-ct-action="generate"]').click();
  for(let n=0;n<30&&root.querySelector('.modal');n++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(root.querySelector('.modal'),null);assert.match(root.querySelector('[data-ai-prompt]').value,/^已有需求\n\n.*@creator/s);
  assert.match(db.aiTasks[0].draft,/已有需求/);assert.equal(root.ownerDocument.activeElement,root.querySelector('[data-ai-prompt]'));assert.ok(!calls.includes('task-start'));assert.equal(db.aiTasks[0].messages.length,0);
 }finally{runtime?.dispose();await new Promise(resolve=>setImmediate(resolve));globalThis.AbortController=savedAbort;dom.window.close();}
});
