import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

test('unloading the shared Client prevents a previously resolved RPC result from reaching a late consumer',async()=>{
  let entry,service;
  vm.runInNewContext(await readFile(new URL('../client.js',import.meta.url),'utf8'),{window:{__ModuleLoader__:{load:value=>{entry=value;}}},AbortController,Error});
  const disposers=[];
  entry.factory().apply({connection:{rpc:{call:async()=>({ok:true,value:{status:'complete',records:[]}})}},layout:{selectPanel:()=>{throw Error('No navigation expected');}},
    effect:setup=>{const dispose=setup();disposers.push(dispose);return dispose;},provide:(_key,value)=>{service=value;}});
  const pending=service.query('session-a',{action:'discover'});
  for(const dispose of disposers.reverse())dispose();
  await assert.rejects(pending,error=>error.name==='AbortError');
});
