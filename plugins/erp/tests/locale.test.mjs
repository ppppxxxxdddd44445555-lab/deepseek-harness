import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {importDependency,requireDependency,nodePaths} from '../scripts/dependencies.mjs';
const {build}=await importDependency('esbuild');
const React=requireDependency('react'),{renderToStaticMarkup}=requireDependency('react-dom/server');
async function bundle(path){const result=await build({entryPoints:[fileURLToPath(new URL(path,import.meta.url))],bundle:true,write:false,format:'cjs',platform:'node',external:['react'],loader:{'.css':'text'},nodePaths,logLevel:'silent'});const module={exports:{}};new Function('require','module','exports',result.outputFiles[0].text)(requireDependency,module,module.exports);return module.exports;}
const locale=await import('../src/locale.mjs').catch(()=>({}));
test('store settings have matching Chinese and English keys',async()=>{
 const {storeLocales}=await import('../src/store-locales.mjs');assert.deepEqual(Object.keys(storeLocales.zh).sort(),Object.keys(storeLocales.en).sort());
});
test('static locale dictionaries use the installed DSH built-in zh/en IDs with complete Chinese keys',()=>{
 assert.equal(typeof locale.localeDictionaries,'object');const {zh,en}=locale.localeDictionaries;assert.ok(zh&&en);assert.equal(zh.title,'跨境 ERP');assert.equal(en.title,'Cross-border ERP');assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort());
 for(const text of ['首页','产品列表','品牌所有者','单品净重 (kg)','供应商管理','出入库工作台','物流商管理','连接设置','近三十天'])assert.equal(zh[locale.localeKeyFor(text)],text);
});
test('translation only binds registered static UI labels and preserves unknown user text',()=>{
 assert.equal(typeof locale.createTranslator,'function');const calls=[];const t=locale.createTranslator(key=>{calls.push(key);return locale.localeDictionaries.en[key]||key;});
 assert.equal(t('产品列表'),'Products');const count=calls.length;assert.equal(t('客户填写的真实品牌'),'客户填写的真实品牌');assert.equal(calls.length,count);assert.equal(locale.createTranslator(key=>key)('产品列表'),'产品列表');
});
test('locale face follows live snapshot revisions and releases its subscription',()=>{
 assert.equal(typeof locale.localeFace,'function');let snapshot={active:'zh',revision:0};const listeners=new Set();
 const face=locale.localeFace({getSnapshot:()=>snapshot,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);}});let observed=0;const dispose=face.subscribe(()=>observed++);
 assert.strictEqual(face.getSnapshot(),snapshot);snapshot={active:'en',revision:1};for(const fn of listeners)fn();assert.equal(face.getSnapshot().active,'en');assert.equal(observed,1);dispose();assert.equal(listeners.size,0);
});
test('DSH locale registration owns a disposal and does not change the host locale preference',async()=>{
 const client=await bundle('../src/client-entry.jsx'),disposals=[],entries=[],registered=[];let active='zh',snapshot={active,revision:0};const listeners=new Set();
 const service={register(ns,dicts){assert.ok(dicts.zh&&dicts.en,'installed DSH requires zh/en dictionaries');registered.push([ns,dicts]);return()=>registered.pop();},bind(ns){return key=>registered.find(x=>x[0]===ns)?.[1][active][key]||key;},subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);},getSnapshot(){return snapshot;},setLocale(){throw Error('plugin must not change host preference');}};
 const ctx={locale:service,connection:{rpc:{call:async()=>({ok:true,value:{}})}},effect(fn){disposals.push(fn());},slots:{inject(name,fn){disposals.push(fn());},register(options,component){entries.push({options,component});return()=>entries.pop();}}};
 assert.doesNotThrow(()=>client.apply(ctx));assert.equal(registered[0][0],'local.erp');assert.equal(entries.length,3);
 const store=entries.find(e=>e.options.id==='olda-store-management');assert.equal(store.options.name,'settings.section');assert.equal(store.options.label(),'店铺管理');
 assert.match(renderToStaticMarkup(React.createElement(store.component,{...store.options.inject(),t:service.bind('local.erp.store')})),/连接亚马逊店铺/);
 const main=entries.find(e=>e.options.name==='main').component;assert.match(renderToStaticMarkup(React.createElement(main)),/经营总览/);
 active='en';snapshot={active,revision:1};for(const fn of listeners)fn();assert.match(renderToStaticMarkup(React.createElement(main)),/Overview/);
 for(const dispose of disposals.reverse())dispose?.();assert.equal(registered.length,0);assert.equal(entries.length,0);assert.equal(listeners.size,0);
});
test('named business options remain Chinese while system options translate without changing saved values',async()=>{
 assert.equal(typeof locale.createTranslator,'function');
 // Components and provider must share one bundled Context, so use one test entry.
 const result=await build({stdin:{contents:"export {Select} from './src/client/components.jsx';export {TranslationContext} from './src/client/react-localized.jsx';",resolveDir:fileURLToPath(new URL('..',import.meta.url)),loader:'jsx'},bundle:true,write:false,format:'cjs',platform:'node',external:['react'],nodePaths,logLevel:'silent'});const module={exports:{}};new Function('require','module','exports',result.outputFiles[0].text)(requireDependency,module,module.exports);const UI=module.exports;
 const t=locale.createTranslator(key=>locale.localeDictionaries.en[key]||key);
 const html=renderToStaticMarkup(React.createElement(UI.TranslationContext.Provider,{value:t},React.createElement('div',null,React.createElement(UI.Select,{label:'品牌',options:[{value:'b',label:'产品列表'}],onChange(){}}),React.createElement(UI.Select,{label:'状态',options:['在售'],onChange(){}}),React.createElement(UI.Select,{label:'时间范围',options:[{value:'30',label:'近三十天'}],onChange(){}}))));
 assert.match(html,/value="b"[^>]*>产品列表</);assert.match(html,/value="在售"[^>]*>For sale</);assert.match(html,/value="30"[^>]*>Past 30 days</);
});
