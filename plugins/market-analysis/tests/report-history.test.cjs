const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const React=require('react'),{act}=React;
const {createRoot}=require('react-dom/client');
const Core=require('../src/core.cjs');
const Results=require('../src/analysis-results.cjs');
const createClient=require('../src/client.cjs');
test('old report candidates remain selectable after a newer stopped task, including history navigation and following',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost'});
 const values={window:dom.window,document:dom.window.document,Event:dom.window.Event,IS_REACT_ACT_ENVIRONMENT:true};
 const previous=new Map(Object.keys(values).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 for(const [k,value]of Object.entries(values))Object.defineProperty(globalThis,k,{configurable:true,writable:true,value});
 let root;const cleanups=[];
 try{
  const brief=Core.createBrief({query:'cup'}),report={sessionId:'s1',requestId:'old',status:'completed',completedAt:'2026-10-17T01:00:00Z',summary:'Old saved evidence',items:[{id:'candidate-old',brief,reason:'Source missing'}]};
  const tasks=[{sessionId:'s1',requestId:'stopped',status:'submitted',brief,submittedAt:'2026-10-17T02:00:00Z'},{sessionId:'s1',requestId:'old',status:'submitted',brief,submittedAt:report.completedAt}];
  const reports=[report];
  const reportSource={getSnapshot:()=>reports,getTasks:()=>tasks,subscribe:()=>()=>{},getOutcome:t=>({status:t?.requestId==='old'?'completed':'stopped'}),watchSession:()=>()=>{}};
  const rows=[];const ctx={effect:fn=>{const dispose=fn();cleanups.push(dispose);return dispose;},locale:{register:()=>()=>{},bind:()=>key=>key},slots:{inject:(_n,fn)=>{cleanups.push(fn());},register:(options,component)=>{rows.push({options,component});return()=>{};}},sessions:{create:async()=> 's1'},remote:{session:{prompt:async()=>({})}},uiWorkspace:{openSession(){},registerConversationPanel:()=>()=>{}},layout:{selectPanel(){}}};
  createClient(React,Core,require('../src/bridge.cjs'),'',null,require('../src/state.cjs'),{Results,reportSource}).apply(ctx,{});
  const page=rows.find(r=>r.options.name==='market-analysis.page');
  const props={...page.options.inject(),t:key=>key,sessionId:'s1',useSession:fn=>fn({openState:'open',blank:false}),useSessions:fn=>fn({byId:{}}),renderFactorySlot:()=>React.createElement('div',null,'Native')};
  root=createRoot(document.getElementById('root'));await act(async()=>root.render(React.createElement(React.StrictMode,null,React.createElement(page.component,props))));
  assert.equal(props.store.read().history.length,2,'repeated mounting must not duplicate native task history');
  assert.deepEqual([...document.querySelectorAll('.ma-right [role="tab"]')].map(node=>node.textContent.replace(/\d+$/,'')),['analysisResults','followTab','historyTab']);
  assert.equal(document.querySelector('.ma-left .ma-report-picker'),null,'report navigation must not crowd the conversation');
  assert.ok(document.querySelector('.ma-right .ma-report-picker'));
  const picker=document.querySelector('[data-testid="report-picker"]');assert.ok(picker,'saved reports need a selection control after a stopped task');
  await act(async()=>{picker.value='old';picker.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.ok(document.querySelector('[data-result-id="candidate-old"]'));
  assert.ok(document.querySelector('.ma-right [data-testid="analysis-results"]'));
  assert.equal(document.querySelector('.ma-left [data-testid="analysis-results"]'),null);
  assert.ok(document.body.textContent.includes('legacyAudit'));
  assert.ok(document.body.textContent.includes('taskHelp.stopped'),'keep the latest stopped-task notice while viewing history');
  await act(async()=>document.querySelector('[data-result-id="candidate-old"]').click());
  await act(async()=>document.querySelector('[data-testid="follow-selected"]').click());
  assert.equal(props.store.read().bookmarks.length,1);
  await act(async()=>[...document.querySelectorAll('[role="tab"]')].find(e=>e.textContent.startsWith('historyTab')).click());
  const view=[...document.querySelectorAll('[data-testid="view-report"]')];assert.equal(view.length,1);
  assert.deepEqual([...document.querySelectorAll('.ma-history-card .ma-status')].map(x=>x.textContent),['taskStatus.stopped','taskStatus.completed']);
  await act(async()=>view[0].click());assert.ok(document.querySelector('.ma-right [data-result-id="candidate-old"]'));
  assert.ok(document.querySelector('.ma-page').classList.contains('ma-view-markets'),'history results open the research panel on narrow windows');
  await act(async()=>root.render(React.createElement(page.component,{...props,sessionId:'s2'})));
  assert.equal(document.querySelector('[data-result-id="candidate-old"]'),null,'selection must not leak into another session');
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const cleanup of cleanups.reverse())cleanup?.();dom.window.close();
  for(const [k,descriptor]of previous){if(descriptor)Object.defineProperty(globalThis,k,descriptor);else delete globalThis[k];}
 }
});
