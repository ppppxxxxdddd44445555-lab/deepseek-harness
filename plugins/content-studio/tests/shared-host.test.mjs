import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {apply} from '../index.js';

test('async Studio activation owns the injected service without returning the Cordis fiber',async()=>{
 const parent=resolve(tmpdir()),directory=await mkdtemp(join(parent,'olda-studio-host-'));
 assert.equal(dirname(resolve(directory)),parent);assert.ok(basename(directory).startsWith('olda-studio-host-'));
 const routes=[],disposers=[];let initialization;
 const ctx={connection:{fetch:{register(route){routes.push(route);return()=>routes.splice(routes.indexOf(route),1);}}},
  effect(install){disposers.push(install());},
  inject(names,callback){assert.deepEqual(names,['sharedMockData']);initialization=callback({...ctx,sharedMockData:{studioProducts:()=>[{id:'mock-product-1',name:'【模拟】杯子'}]}});return {fiber:'injection'};}};
 try{
  assert.equal(await apply(ctx,{dataDir:directory,sharedMock:true}),undefined);
  const cleanup=await initialization;assert.equal(typeof cleanup,'function');
  assert.ok(routes.some(route=>route.path==='/api/oldaai/rpc'));
 }finally{for(const dispose of disposers.reverse())await dispose();await rm(directory,{recursive:true,force:true});}
});
