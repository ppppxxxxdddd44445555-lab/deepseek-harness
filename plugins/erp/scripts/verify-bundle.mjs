// Structural/runtime-factory check against the delivered JS, without installing
// into a user's DSH profile. Full installed activation is a separate acceptance.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {requireDependency} from './dependencies.mjs';
const manifest=JSON.parse(await readFile('package.json','utf8'));
for(const target of Object.values(manifest.exports))await readFile(target);
const source=await readFile('lib/client.js','utf8');let registration;
runInNewContext(source,{window:{__ModuleLoader__:{load(v){registration=v;}}}});
assert.equal(registration.id,manifest.name);
const client=registration.factory(name=>{assert.equal(name,'react');return requireDependency(name);});
assert.deepEqual(Array.from(client.inject),['slots','locale','connection','layout']);
const contributions=new Map(),disposals=[];let dictionaries;
const ctx={
 effect(fn){const disposal=fn();disposals.push(disposal);return disposal;},
 locale:{register(ns,value){assert.equal(ns,'local.erp');dictionaries=value;return()=>{dictionaries=null;};},bind(){return key=>dictionaries.zh[key]||key;},subscribe(){return()=>{};},getSnapshot(){return {active:'zh',revision:0};}},
 connection:{rpc:{call(){throw Error('factory registration must not request business data');}}},
 slots:{inject(name,fn){disposals.push(fn());},register(options,component){assert.equal(options.id,'local-dsh-erp');assert.equal(typeof component,'function');contributions.set(options.name,{options,component});return()=>contributions.delete(options.name);}},
};
client.apply(ctx);assert.equal(contributions.size,2);assert.ok(contributions.has('main'));assert.equal(contributions.get('sidebar.panellist').options.label(),'跨境 ERP');assert.ok(dictionaries.zh&&dictionaries.en);
for(const dispose of disposals.reverse())dispose?.();assert.equal(contributions.size,0);assert.equal(dictionaries,null);
assert.doesNotMatch(source,/ReactDOM|createRoot|<iframe|document\.body/);
const host=await readFile('lib/index.js','utf8');assert.match(host,/@deepseek-ai\/dsh-storage-domain/);assert.match(host,/local_erp/);assert.doesNotMatch(host,/createServer\(/);
const report={timestamp:new Date().toISOString(),package:manifest.name,version:manifest.version,targetDsh:manifest.engines.dsh,moduleFactory:'PASS',hostExternals:'PASS',nativeSlots:['main','sidebar.panellist'],mockDisposal:'PASS',productionIframe:false,reactDomIncluded:false,liveDshActivation:'NOT TESTED'};
await mkdir('verification',{recursive:true});await writeFile('verification/bundle-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
