const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM}=require('jsdom');
const React=require('react'),{act}=React;
const {createRoot}=require('react-dom/client');
const Core=require('../src/core.cjs');
const createClient=require('../src/client.cjs');

// node:test runs these cases serially; each case restores its own DOM globals.
for(const language of ['zh','en'])test(`completed reports open in research materials and preserve manual navigation (${language})`,async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost'});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const globals={window:dom.window,document:dom.window.document,Event:dom.window.Event,IS_REACT_ACT_ENVIRONMENT:true};
 const previous=new Map(Object.keys(globals).map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 let root;const cleanups=[];
 try{
  for(const [key,value]of Object.entries(globals))Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
  const locale={zh:require('../locale/zh.json'),en:require('../locale/en.json')},t=key=>locale[language][key];
  let reports=[],tasks=[],outcome={status:'submitted'};
  const listeners=new Set(),rows=[];
  const reportSource={getSnapshot:()=>reports,getTasks:()=>tasks,getOutcome:()=>outcome,
   subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);},watchSession:()=>()=>{}};
  const ctx={effect:fn=>{const dispose=fn();cleanups.push(dispose);return dispose;},locale:{register:()=>()=>{},bind:()=>t},
   slots:{inject:(_name,fn)=>{cleanups.push(fn());},register:(options,component)=>{rows.push({options,component});return()=>{};}},
   sessions:{create:async()=> 's1'},remote:{session:{prompt:async()=>{throw Error('UI navigation must not send a model request');}}},
   uiWorkspace:{openSession(){},registerConversationPanel:()=>()=>{}},layout:{selectPanel(){}}};
  createClient(React,Core,require('../src/bridge.cjs'),'',locale,require('../src/state.cjs'),{Results:require('../src/analysis-results.cjs'),reportSource}).apply(ctx,{});
  const page=rows.find(row=>row.options.name==='market-analysis.page');
  const props={...page.options.inject(),t,sessionId:'s1',useSession:fn=>fn({openState:'open',blank:false}),
   useSessions:fn=>fn({byId:{}}),renderFactorySlot:()=>React.createElement('div',{'data-native-transcript':true},'Native transcript',React.createElement(rows.find(row=>row.options.id==='market-analysis-templates').component,{sessionId:'s1',useInput:fn=>fn({draft:'',draftRev:0,phase:'idle'}),inputActions:{}}))};
  root=createRoot(document.getElementById('root'));
  const render=async()=>{await act(async()=>root.render(React.createElement(page.component,props)));};
  const publish=async()=>{await act(async()=>{for(const listener of listeners)listener();});};
  await render();
  assert.ok(document.querySelector('.ma-right').textContent.includes(t('emptyResults')));
  assert.ok(document.querySelector('.ma-left [data-native-transcript]'));
  const brief=Core.createBrief({query:'Travel bowls'});
  tasks=[{sessionId:'s1',requestId:'request-1',status:'submitted',brief,submittedAt:'2026-10-21T08:00:00Z'}];
  reports=[];await publish();
  assert.ok(document.querySelector('.ma-right .ma-analysis-progress'));
  const report={sessionId:'s1',requestId:'request-1',status:'completed',completedAt:'2026-10-21T08:01:00Z',summary:'Existing research; sales unavailable',
   items:[{id:'car',brief:{...brief,query:'Car travel bowls'},reason:'Check usable capacity'},
    {id:'large',brief:{...brief,query:'Large dog bowls'},reason:'Check demand'}]};
  await act(async()=>document.querySelector('[data-analysis-type=compliance]').click());
  let builder=document.querySelector('.ma-builder-dialog');
  assert.ok(builder.open);
  const change=async(node,value)=>{await act(async()=>require('react-dom/test-utils').Simulate.change(node,{target:{value}}));};
  await change(builder.querySelector('[data-testid=analysis-query]'),'Keep my compliance work');
  await change(builder.querySelector('textarea'),'Only this compliance draft');
  const analysisTab=type=>[...builder.querySelectorAll('[role=tab]')].find(x=>x.textContent===t('analysis.'+type));
  await act(async()=>analysisTab('keywords').click());
  assert.equal(builder.querySelector('[data-testid=analysis-query]').value,'');
  assert.equal(builder.querySelector('textarea').value,'');
  await act(async()=>analysisTab('compliance').click());
  assert.equal(builder.querySelector('textarea').value,'Only this compliance draft');
  await act(async()=>root.render(null));
  await render();
  await act(async()=>document.querySelector('[data-analysis-type=compliance]').click());
  builder=document.querySelector('.ma-builder-dialog');
  assert.equal(builder.querySelector('textarea').value,'Only this compliance draft','changing panels must not discard an unfinished form');
  await act(async()=>root.render(React.createElement(page.component,{...props,sessionId:'s2'})));
  await act(async()=>document.querySelector('[data-analysis-type=compliance]').click());
  builder=document.querySelector('.ma-builder-dialog');
  assert.equal(builder.querySelector('textarea').value,'','a different conversation starts with its own form');
  await change(builder.querySelector('textarea'),'Other conversation only');
  await render();
  await act(async()=>document.querySelector('[data-analysis-type=compliance]').click());
  builder=document.querySelector('.ma-builder-dialog');
  assert.equal(builder.querySelector('textarea').value,'Only this compliance draft','returning restores this conversation without taking another conversation’s notes');
  await act(async()=>builder.querySelector('[data-testid=new-analysis-task]').click());
  assert.equal(builder.querySelector('[data-testid=analysis-query]').value,'');
  assert.equal(builder.querySelector('textarea').value,'');
  reports=[report];outcome={status:'completed'};await publish();
  assert.equal(document.querySelector('.ma-builder-dialog'),builder,'report arrival retains the open form');
  assert.ok(builder.closest('.ma-left')===null,'an open modal must remain outside the pane hidden by materials navigation');
  const presentation=()=>({
   title:document.querySelector('.ma-panel-heading h2').textContent,
   builderOutsidePane:!builder.closest('.ma-left'),
   tabs:[...document.querySelectorAll('.ma-right [role=tab]')].map(node=>node.textContent.replace(/\d+$/,'')),
   activeTab:document.querySelector('.ma-right [role=tab][aria-selected=true]').textContent.replace(/\d+$/,''),
   mobileViews:[...document.querySelectorAll('.ma-mobile-switch button')].map(node=>node.textContent),
   resultsInConversation:document.querySelectorAll('.ma-left .ma-results').length,
   resultsInMaterials:document.querySelectorAll('.ma-right .ma-results').length,
   candidateCount:document.querySelectorAll('.ma-right [data-result-id]').length,
   materialsSelected:document.querySelector('.ma-page').classList.contains('ma-view-markets'),
   reportToggle:document.querySelector('[data-testid=toggle-report]').textContent,
   reportExpanded:document.querySelector('[data-testid=toggle-report]').getAttribute('aria-expanded'),
  });
  assert.deepEqual(presentation(),JSON.parse(readFileSync(join(__dirname,`fixtures/result-panel-${language}.expected.json`),'utf8')));
  assert.doesNotMatch(document.querySelector('.ma-right-footer').textContent,/关注市场|followed markets/i);
  assert.doesNotMatch(document.querySelector('.ma-results-actions').textContent,/关注市场|followed markets/i);
  await act(async()=>builder.querySelector('button[aria-label]').click());
  assert.equal(document.querySelector('.ma-builder-dialog'),null);
  const tab=label=>[...document.querySelectorAll('.ma-right [role=tab]')].find(node=>node.textContent.startsWith(t(label)));
  await act(async()=>tab('followTab').click());
  reports=[report];await publish();
  assert.equal(document.querySelector('.ma-right [role=tab][aria-selected=true]').textContent,t('followTab'),'unchanged reports must not override a manually chosen tab');
  await act(async()=>tab('analysisResults').click());
  await act(async()=>document.querySelector('[data-result-id=car]').click());
  const toggle=()=>document.querySelector('[data-testid=toggle-report]');
  assert.ok(toggle(),'completed reports have an explicit collapse control');
  assert.equal(toggle().textContent,t('collapseReport'));
  await act(async()=>toggle().click());
  assert.equal(toggle().getAttribute('aria-expanded'),'false');
  assert.equal(toggle().textContent,t('expandReport'));
  assert.equal(document.querySelector('.ma-report-body').hidden,true);
  assert.ok(document.querySelector('.ma-right [data-testid=report-picker]'));
  assert.ok(document.querySelector('.ma-results > .ma-result-meta'));
  reports=[report];await publish();
  assert.equal(document.querySelector('.ma-report-body').hidden,true,'refreshing the same report retains its folded state');
  await act(async()=>toggle().click());
  assert.equal(document.querySelector('.ma-report-body').hidden,false);
  assert.equal(document.querySelector('[data-result-id=car]').checked,true,'folding retains selected candidates');
  assert.equal(props.store.read().bookmarks.length,0,'folding does not follow or change saved data');
  await act(async()=>document.querySelector('[data-testid=follow-selected]').click());
  assert.equal(props.store.read().bookmarks.length,1);
  assert.equal(props.store.read().bookmarks[0].query,'Car travel bowls');
  await act(async()=>tab('analysisResults').click());
  assert.equal(document.querySelector('[data-result-id=car]').disabled,true);
  assert.equal(document.querySelector('[data-result-id=large]').checked,false);
  assert.equal(document.querySelector('[data-testid=follow-selected]').disabled,true);
  assert.ok(document.querySelector('.ma-left [data-native-transcript]'),'changing materials tabs retains the native transcript');
  await act(async()=>toggle().click());
  const next={...report,requestId:'request-2',completedAt:'2026-10-21T08:02:00Z'};
  tasks=[{...tasks[0],requestId:'request-2'},...tasks];reports=[next,report];await publish();
  assert.equal(toggle().getAttribute('aria-expanded'),'true','a newly completed report starts expanded');
  const empty={...report,requestId:'empty-report',brief:{...brief,type:'competitor',seller:'Amazon.com'},summary:'No verified seller match',items:[],completedAt:'2026-10-21T08:03:00Z'};
  tasks=[{...tasks[0],requestId:empty.requestId,brief:empty.brief},...tasks];reports=[empty,next,report];await publish();
  assert.ok(document.querySelector('.ma-results-summary').textContent.includes(empty.summary));
  assert.equal(document.querySelectorAll('[data-result-id]').length,0);
  assert.equal(document.querySelector('[data-testid=follow-selected]'),null);
  assert.equal(document.querySelector('.ma-results-actions'),null);
  assert.equal(document.querySelector('[data-testid=no-result-candidates]').textContent,t('noResultCandidates'));
  assert.ok(document.querySelector('.ma-results > .ma-result-meta').textContent.includes(t('analysis.competitor')));
  await act(async()=>tab('historyTab').click());
  await act(async()=>document.querySelector('[data-testid=view-report]').click());
  assert.equal(document.querySelector('[data-testid=report-picker]').value,'empty-report');
  assert.ok(document.querySelector('[data-testid=no-result-candidates]'));
  await act(async()=>{const picker=document.querySelector('[data-testid=report-picker]');picker.value='request-1';picker.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  assert.ok(document.querySelector('[data-result-id=large]'));
  assert.equal(props.store.read().bookmarks.length,1,'an empty report must not add or remove followed candidates');
  for(const type of ['reviews','compliance','keywords']){
   const original={...brief,type,notes:'User supplied 800mL'};
   const audit=require('../src/report-audit.cjs').normalizeAudit({verification:'partial',coverage:[],evidence:[{id:'e1',kind:'user',claim:'<img src=x onerror=alert(1)>',excerpt:'800mL'}],calculations:[{id:'bytes',operation:'utf8Bytes',input:{text:'wassernapf unterwegs outdoor tierbedarf hundezubehör'},reported:51}]},original,[]);
   const typed={...report,requestId:'typed-'+type,brief:original,audit,items:[{...report.items[0],brief:{...brief,type}}]};
   reports=[typed];tasks=[{...tasks[0],requestId:typed.requestId,brief:{...brief,type}}];await publish();
   await act(async()=>{const picker=document.querySelector('[data-testid=report-picker]');picker.value='';picker.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
   assert.ok(!document.querySelector('[data-testid=report-audit]').textContent.includes(t('salesUnavailable')));
   assert.equal(document.querySelector('[data-testid=follow-selected]').textContent,t('followSelected'));
   assert.ok(document.querySelector('[data-testid=report-original-scope]').textContent.includes(original.notes));
   assert.ok(document.querySelector('[data-testid=report-evidence]').textContent.includes(t('sourceMatch.user-input')));
   assert.equal(document.querySelector('.ma-evidence-row img'),null,'source excerpts and claims remain plain text');
   assert.ok(document.querySelector('[data-testid=report-calculations]').textContent.includes(t('calculationsMismatch')));
   assert.ok(document.querySelector('[data-testid=report-calculations]').textContent.includes(t('calculationComputed')+' 53'));
  }
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const cleanup of cleanups.reverse())cleanup?.();dom.window.close();
  for(const [key,descriptor]of previous){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
 }
});
