import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import * as tar from 'tar';
import { repackAdapter } from '../scripts/repack-business-ui.mjs';
import { modelPresets } from '../src/content-models/catalog.mjs';

test('image model and A+ changes retain outer, settings and product-text scroll after the save commits',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'olda-image-scroll-'));
  t.after(()=>rm(directory,{recursive:true,force:true}));
  const specification=JSON.parse(await readFile(new URL('../src/brand-replacements.json',import.meta.url),'utf8')).plugins.find(p=>p.contentStudio);
  const result=await repackAdapter(specification,{outputDirectory:directory});
  await tar.x({file:join(directory,result.archive),cwd:directory});
  const source=(await readFile(join(directory,'package/client.js'),'utf8')).replace('return createClientPlugin(React);','return {mountStudio};');
  const require=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {chromium}=require('playwright');
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.setDefaultTimeout(10000);
  await page.setContent('<div id="host" style="width:1280px;height:800px"></div>');
  await page.evaluate(()=>{window.__ModuleLoader__={load:entry=>{window.client=entry.factory(()=>({}));}};});
  await page.addScriptTag({content:source});
  await page.evaluate(async models=>{
    let snapshot={revision:1,state:{uiRoute:'images',imageStudio:{aplusEnabled:true,contentEnabled:true,aplusEditOpen:true,productInfo:Array(35).fill('Product facts and materials').join('\n')}},capabilities:{models},settings:{}};
    window.instance=await window.client.mountStudio(document.querySelector('#host'),{call:async(operation,payload)=>{
      if(operation==='save'){await new Promise(resolve=>setTimeout(resolve,30));snapshot={...snapshot,revision:snapshot.revision+1,state:structuredClone(payload.next)};}
      return structuredClone(snapshot);
    }});
  },modelPresets);
  const root=page.locator('.oldaai-root');
  const model=root.getByRole('combobox',{name:'选择图片模型',exact:true});
  await model.waitFor();
  async function choose(control,value){await control.click();await root.locator('.studio-select-option').filter({hasText:value}).first().click();}
  const position=()=>page.evaluate(()=>{
    const shadow=window.instance.shadow;
    return ['.oldaai-root','.is-config-scroll','[data-info-field] textarea'].map(selector=>shadow.querySelector(selector).scrollTop);
  });
  async function change(control,action){
    await control.scrollIntoViewIfNeeded();
    await page.evaluate(()=>{const shadow=window.instance.shadow;shadow.querySelector('.oldaai-root').scrollTop=80;shadow.querySelector('[data-info-field] textarea').scrollTop=45;});
    const before=await position();assert.ok(before[1]>0,'the settings column must be scrolled before changing a control');
    await action();
    await page.waitForFunction(()=>window.instance.shadow.querySelector('.oldaai-root').dataset.busy!=='true');
    await page.evaluate(async()=>{await window.instance.controller.flush();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
    assert.deepEqual(await position(),before,'the committed redraw must retain all existing scroll positions');
  }
  await t.test('selecting a different image model',()=>change(model,()=>choose(model,'Seedream 5.0 Lite')));
  const type=root.getByRole('combobox',{name:'模块类型',exact:true});
  await t.test('changing the A+ module type',()=>change(type,()=>choose(type,'普通 A+')));
  const count=root.locator('[data-action="image-studio-count"][data-key="aplusCount"][data-step="1"]');
  await t.test('increasing the A+ module count',()=>change(count,()=>count.click()));
  const theme=root.locator('[data-action="is-aplus-edit"][data-key="theme"][data-value="卖点展示"]');
  await t.test('adjusting advanced A+ settings',()=>change(theme,()=>theme.click()));
  const enabled=root.getByRole('checkbox',{name:'A+ 图设置',exact:true});
  await t.test('collapsing A+ settings',()=>change(enabled,()=>enabled.uncheck()));
  await t.test('expanding A+ settings',()=>change(enabled,()=>enabled.check()));
  assert.equal(await root.locator('select[data-input="package-image-model"]').inputValue(),'doubao-seedream-5-0-lite-260128');
  assert.equal(await root.locator('select[data-image-option="aplusType"]').inputValue(),'普通 A+');
  await t.test('navigation does not transfer image settings scroll to a new visit',async()=>{
    await root.getByRole('button',{name:'总览',exact:true}).first().click();
    await root.locator('#overview-create-form').waitFor();
    await root.getByRole('button',{name:'商品图创作',exact:true}).first().click();
    await model.waitFor();
    assert.equal((await position())[1],0);
  });
  await page.evaluate(()=>window.instance.dispose());
});
