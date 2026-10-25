import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { modelPresets } from '../../src/content-models/catalog.mjs';

test('video modes isolate their editors and clear/new does not require a manual save before generation',async t=>{
 const require=createRequire(new URL('../../../../apps/web/package.json',import.meta.url));const {chromium}=require('playwright');
 const browser=await chromium.launch({channel:'chrome'});t.after(()=>browser.close());const page=await browser.newPage({viewport:{width:1100,height:850}});page.setDefaultTimeout(2000);
 const source=(await readFile(new URL('../../client.js',import.meta.url),'utf8')).replace('return createClientPlugin(React);','return {mountStudio};');
 await page.setContent('<div id="host" style="height:800px"></div>');await page.evaluate(()=>{let nextId=0;Object.defineProperty(window.crypto,'randomUUID',{value:()=>"test-id-"+(++nextId)});window.__ModuleLoader__={load:entry=>{window.client=entry.factory(()=>({}));}};});await page.addScriptTag({content:source});
 await page.evaluate(async preset=>{
  const model={...preset,id:'pkg:video',configured:true,connectionName:'Test',capabilities:{...preset.capabilities,nativeAudio:true}};
  window.submissions=[];window.snapshot={revision:1,state:{uiRoute:'video',video:{mode:'amazon',modelId:model.id,duration:5}},capabilities:{models:[model,{id:'text',kind:'text',configured:true}]},settings:{}};
  window.instance=await window.client.mountStudio(document.querySelector('#host'),{call:async(operation,payload)=>{
   if(operation==='save')window.snapshot={...window.snapshot,revision:window.snapshot.revision+1,state:structuredClone(payload.next)};
   if(operation==='submit'){window.submissions.push(structuredClone(payload));return {...structuredClone(window.snapshot),task:{id:'fake-task',status:'等待中'}};}
   return structuredClone(window.snapshot);
  }});
 },modelPresets.find(model=>model.kind==='video'));
 const root=page.locator('.oldaai-root'),script=root.getByRole('textbox',{name:'视频脚本',exact:true});
 await script.fill('商品脚本');
 await root.getByRole('button',{name:/^TK 爆款复刻/}).click();await page.waitForFunction(()=>window.instance.controller.state.video.mode==='remix').catch(async error=>{throw Error(error.message+' '+JSON.stringify(await page.evaluate(()=>({mode:window.instance.controller.state.video.mode,toast:document.querySelector('#host').shadowRoot.querySelector('#toast').textContent}))));});assert.equal(await script.inputValue(),'');
 await script.fill('复刻脚本');
 await root.getByRole('button',{name:/^口播视频/}).click();await page.waitForFunction(()=>window.instance.controller.state.video.mode==='talking');assert.equal(await script.inputValue(),'');
 await root.getByRole('button',{name:/^亚马逊视频/}).click();await page.waitForFunction(()=>window.instance.controller.state.video.mode==='amazon');assert.equal(await script.inputValue(),'商品脚本');
 await root.getByRole('button',{name:'清空并新建',exact:true}).click();assert.equal(await script.inputValue(),'');
 await root.getByRole('button',{name:/^TK 爆款复刻/}).click();await page.waitForFunction(()=>window.instance.controller.state.video.mode==='remix');assert.equal(await script.inputValue(),'复刻脚本');
 await root.getByRole('button',{name:/^亚马逊视频/}).click();await page.waitForFunction(()=>window.instance.controller.state.video.mode==='amazon');assert.equal(await script.inputValue(),'');
 await page.evaluate(()=>{window.instance.controller.state.script=[{text:'旧分镜'}];});
 await script.fill('直接生成的新脚本');await root.getByRole('button',{name:'生成视频',exact:true}).click();await page.waitForFunction(()=>window.submissions.length===1);
 assert.equal(await page.evaluate(()=>window.submissions[0].params.video.script),'直接生成的新脚本');
 assert.deepEqual(await page.evaluate(()=>window.submissions[0].params.scenes),[]);
 await page.evaluate(()=>{const state=window.instance.controller.state;state.video.stage='planned';state.video.planDocument='0–5 秒：分镜专属说明';state.script=[{text:'直接生成的新脚本',desc:'产品正面',duration:5,time:'0–5s'}];});
 await root.getByRole('button',{name:'分镜',exact:true}).click();
 await root.getByRole('button',{name:'修改这个镜头',exact:true}).click();
 await root.getByRole('textbox',{name:'分镜修改意见',exact:true}).fill('改成手持特写');
 await root.getByRole('button',{name:'按意见修改分镜',exact:true}).click();
 await page.waitForFunction(()=>window.submissions.length===2);
 assert.deepEqual(await page.evaluate(()=>window.submissions[1].params.storyboardRevision),{feedback:'改成手持特写',shotIndex:0});
 assert.equal(await page.evaluate(()=>window.submissions[1].kind),'video.plan');
 await root.getByRole('button',{name:'给整个分镜提意见',exact:true}).click();
 await root.getByRole('textbox',{name:'分镜修改意见',exact:true}).fill('全部换成稳定运镜');
 await root.getByRole('button',{name:'按意见修改分镜',exact:true}).click();
 await page.waitForFunction(()=>window.submissions.length===3);
 assert.deepEqual(await page.evaluate(()=>window.submissions[2].params.storyboardRevision),{feedback:'全部换成稳定运镜'});
 await page.evaluate(()=>window.instance.dispose());
});
