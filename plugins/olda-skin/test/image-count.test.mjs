import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import * as tar from 'tar';
import {repackAdapter} from '../scripts/repack-business-ui.mjs';
import {modelPresets} from '../src/content-models/catalog.mjs';

test('single-output image models offer one through four images and retain the chosen batch size',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'olda-image-count-'));t.after(()=>rm(directory,{recursive:true,force:true}));
  const specification=JSON.parse(await readFile(new URL('../src/brand-replacements.json',import.meta.url),'utf8')).plugins.find(p=>p.contentStudio);
  const result=await repackAdapter(specification,{outputDirectory:directory});await tar.x({file:join(directory,result.archive),cwd:directory});
  const source=(await readFile(join(directory,'package/client.js'),'utf8')).replace('return createClientPlugin(React);','return {mountStudio};');
  const require=createRequire(new URL('../../../apps/web/package.json',import.meta.url));const{chromium}=require('playwright');
  const browser=await chromium.launch({channel:'chrome'});t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1400,height:1000}});page.setDefaultTimeout(3000);
  await page.route('http://localhost/image-count-test',route=>route.fulfill({contentType:'text/html',body:'<div id="host" style="height:960px"></div>'}));
  await page.goto('http://localhost/image-count-test');
  await page.evaluate(()=>{window.__ModuleLoader__={load:e=>{window.client=e.factory(()=>({}));}};});await page.addScriptTag({content:source});
  await page.evaluate(async models=>{
    window.submissions=[];
    let snapshot={revision:1,state:{uiRoute:'overview',composer:{type:'图片生成',modelId:'doubao-seedream-5-0-pro-260628',prompt:'A cup',count:1}},capabilities:{models:models.map(m=>({...m,configured:true}))},settings:{}};
    window.mount=async()=>{window.instance=await window.client.mountStudio(document.querySelector('#host'),{call:async(op,payload)=>{
      if(op==='save')snapshot={...snapshot,revision:snapshot.revision+1,state:structuredClone(payload.next)};
      if(op==='submit')window.submissions.push(structuredClone(payload));
      return structuredClone(snapshot);
    }});};await window.mount();
  },modelPresets.filter(m=>m.kind==='image'));
  const root=page.locator('.oldaai-root');
  const recorded=[];
  for(const count of [1,2,3,4]){
    await root.locator('[data-action="composer-menu"][data-menu="parameters"]').click();
    assert.deepEqual(await root.locator('[data-action="composer-count"]').evaluateAll(elements=>elements.map(el=>Number(el.dataset.value))),[1,2,3,4]);
    await root.locator('[data-action="composer-count"][data-value="'+count+'"]').click();
    await page.keyboard.press('Escape');
    await page.evaluate(async()=>{await window.instance.controller.flush();window.instance.dispose();await window.mount();});
    assert.equal(await page.evaluate(()=>window.instance.controller.state.composer.count),count);
    await root.getByRole('button',{name:'生成内容',exact:true}).click();
    await page.waitForFunction(expected=>window.submissions.length===expected,count);
    const submission=await page.evaluate(()=>window.submissions.at(-1));
    recorded.push({count,kind:submission.kind,model:submission.params.model,outputs:submission.params.outputSpecs.length});
  }
  assert.deepEqual(recorded,JSON.parse(await readFile(new URL('./expected/image-count.json',import.meta.url),'utf8')));
  await page.evaluate(()=>window.instance.dispose());
});
