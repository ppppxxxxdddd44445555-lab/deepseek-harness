import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';
import {activeTask,renderAIPage} from '../src/workspace-ui.mjs';

test('example preview renders without saving a task or replacing the current shop and draft',async()=>{
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{presentation:present});
 try{
  const snapshot=await service.dispatch('read');
  const ui={shopId:'shop-us',country:'美国',aiPreview:{shopId:'shop-uk'},expanded:[]};
  const before=structuredClone(snapshot);
  const result=await service.dispatch('view',{route:'ai-creators',ui,views:{}});
  const document=new JSDOM(result.html).window.document;
  assert.equal(document.querySelector('[data-ai="example"]'),null);
  assert.equal(document.querySelectorAll('tbody tr').length,6);
  assert.equal(document.querySelector('[data-ai="history"]'),null);
  assert.equal(document.querySelector('[data-ai="new"]'),null);
  assert.equal(document.querySelector('[data-global-shop]').value,'shop-us');
  assert.deepEqual(await service.dispatch('read'),before);
  delete ui.aiPreview;
  assert.equal(activeTask(snapshot,ui),undefined);
 }finally{await service.close();}
});

test('previously saved example tasks do not reopen as real research',()=>{
 const real={id:'real',shopId:'shop-us',country:'美国',draft:'原有草稿',example:false};
 const sample={id:'old-example',shopId:'shop-us',country:'美国',example:true};
 assert.equal(activeTask({aiTasks:[real,sample]},{shopId:'shop-us',aiTaskId:sample.id}),real);
 assert.equal(activeTask({aiTasks:[sample]},{shopId:'shop-us',aiTaskId:sample.id}),undefined);
});

test('preview view requests reject invalid pagination, selection and display controls',()=>{
 const db={mode:'demo',shops:[],aiTasks:[],aiRetained:[]};
 for(const patch of [{page:0},{page:3},{page:1.5},{tab:'other'},{sort:'other'},{selectedIds:'all'},{selectedIds:['real-creator']},{selectedIds:Array(13).fill('ai-example-1')},{evidenceId:42},{evidenceId:'real-creator'}]){
  assert.throws(()=>present('view',db,{route:'ai-creators',ui:{aiPreview:{shopId:'shop-uk',...patch}}}));
 }
 for(const aiPreview of [true,[],{shopId:42}])assert.throws(()=>present('view',db,{route:'ai-creators',ui:{aiPreview}}));
 assert.throws(()=>present('view',db,{route:'ai-creators',ui:{aiPane:'other'}}));
});

test('native page removes redundant headings and the private composer while preserving results',()=>{
 const task={id:'native-task',nativeSessionId:'session-a',shopId:'shop-us',messages:[],results:[],selectedIds:[],revision:1};
 const html=renderAIPage({mode:'demo',shops:[],aiTasks:[task],aiRetained:[]},{nativeConversation:true,nativeSessionId:'session-a',nativeTaskId:'native-task'});
 const doc=new JSDOM(html).window.document;
 assert.ok(doc.querySelector('[data-native-chat]'));
 assert.equal(doc.querySelector('.page-heading'),null);
 assert.equal(doc.querySelector('[data-ai-prompt]'),null);
 assert.equal(doc.querySelector('[data-ai="example"]'),null);
 assert.ok(doc.querySelector('#olda-ai-results'));
 assert.equal(activeTask({aiTasks:[task]},{nativeConversation:true,nativeSessionId:'session-b'}),undefined);
});
