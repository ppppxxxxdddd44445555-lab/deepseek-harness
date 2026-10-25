import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { modelPresets } from '../../src/content-models/catalog.mjs';

test('rebuilt Studio selectors show configured connections and refresh capability changes',async t=>{
 const require=createRequire(new URL('../../../../apps/web/package.json',import.meta.url));
 const {chromium}=require('playwright');
 const browser=await chromium.launch({channel:'chrome'});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:1100,height:850}});
 const source=(await readFile(new URL('../../client.js',import.meta.url),'utf8')).replace('return createClientPlugin(React);','return {mountStudio};');
 await page.setContent('<div id="host" style="height:800px"></div>');
 await page.evaluate(()=>{window.__ModuleLoader__={load:entry=>{window.client=entry.factory(()=>({}));}};});
 await page.addScriptTag({content:source});
 const video=modelPresets.find(model=>model.kind==='video'),image=modelPresets.find(model=>model.kind==='image');
 await page.evaluate(async({video,image})=>{
  const connected=model=>({...model,id:'pkg:connection:'+model.id,configured:true,connectionName:'我的套餐'});
  window.snapshot={revision:1,state:{uiRoute:'overview',composer:{type:'视频生成',modelId:video.id,prompt:'保留描述'},imageStudio:{modelId:image.id,aplusEnabled:true}},capabilities:{models:[{...video,configured:false},{...image,configured:false},connected(video),connected(image)]},settings:{}};
  window.instance=await window.client.mountStudio(document.querySelector('#host'),{call:async(operation,payload)=>{
   if(operation==='save')window.snapshot={...window.snapshot,revision:window.snapshot.revision+1,state:structuredClone(payload.next)};
   if(operation==='submit')throw Error('Generation must not be submitted by this test');
   return structuredClone(window.snapshot);
  }});
 },{video,image});
 const root=page.locator('.oldaai-root');
 await root.getByRole('button',{name:'选择模型',exact:true}).click();
 assert.equal(await root.locator('[data-action="select-provider-model"]').count(),1);
 assert.match(await root.locator('[data-action="select-provider-model"]').innerText(),/我的套餐.*已配置/s);
 assert.equal(await page.evaluate(()=>window.instance.controller.state.composer.modelId),'pkg:connection:'+video.id);
 await page.keyboard.press('Escape');
 await root.getByRole('button',{name:'商品图创作',exact:true}).first().click();
 assert.equal(await page.evaluate(()=>window.instance.controller.state.imageStudio.modelId),'pkg:connection:'+image.id);
 await page.evaluate(async()=>{window.snapshot.capabilities.models=window.snapshot.capabilities.models.map(model=>model.configured?{...model,connectionName:'已更新套餐'}:model);await window.instance.controller.refresh();});
 await root.getByRole('combobox',{name:'选择图片模型',exact:true}).click();
 assert.match(await root.getByRole('listbox').innerText(),/已更新套餐/);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>window.instance.dispose());
});
