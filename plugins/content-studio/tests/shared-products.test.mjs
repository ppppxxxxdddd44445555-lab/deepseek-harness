import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {StudioStore} from '../src/storage.mjs';
import {createStudioService} from '../src/service.mjs';

test('Studio reads shared facts on every refresh and saves assets without copying the shared catalog',async()=>{
 const parent=resolve(tmpdir()),directory=await mkdtemp(join(parent,'olda-shared-studio-'));
 assert.equal(dirname(resolve(directory)),parent);assert.ok(basename(directory).startsWith('olda-shared-studio-'));
 let products=[{id:'mock-product-1',name:'【模拟】保温杯',sku:'MOCK-001',spec:'钢',testData:true}];
 const store=new StudioStore(directory,{productSource:()=>structuredClone(products)});
 try{
  let view=store.read();assert.equal(view.state.assetProducts[0].id,products[0].id);
  view.state.assets.push({id:'asset-1',name:'用户素材',productId:products[0].id});
  view.state.assetProducts[0].cover='local-cover';
  store.write(view.state,view.revision);
  const raw=JSON.parse(store.db.prepare('SELECT payload FROM studio_state WHERE id=1').get().payload);
  assert.deepEqual(raw.assetProducts,[]);assert.equal(raw.assets[0].productId,products[0].id);
  products=[{...products[0],name:'【模拟】ERP 修改',spec:'共享新材质'}];
  view=store.read();assert.equal(view.state.assetProducts[0].name,products[0].name);
  assert.equal(view.state.assetProducts[0].spec,'共享新材质');assert.equal(view.state.assetProducts[0].cover,'local-cover');
  view.state.assetProducts[0].name='私有覆盖';store.write(view.state,view.revision);
  assert.equal(store.read().state.assetProducts[0].name,products[0].name);
 }finally{store.close();await rm(directory,{recursive:true,force:true});}
});

test('Studio refresh cursor changes with ERP facts and metadata edits are rejected before saving',async()=>{
 const parent=resolve(tmpdir()),directory=await mkdtemp(join(parent,'olda-shared-service-'));
 assert.equal(dirname(resolve(directory)),parent);assert.ok(basename(directory).startsWith('olda-shared-service-'));
 let products=[{id:'mock-product-1',name:'【模拟】杯子',sku:'MOCK-001',spec:'钢',testData:true}];
 let service;
 try{
  service=await createStudioService({dataDir:directory,productSource:()=>structuredClone(products),providers:{listModels:()=>[],listActors:()=>[]}});
  const first=await service.call('bootstrap',{});assert.equal(first.testData,true);
  products=[{...products[0],name:'【模拟】ERP 修改'}];
  const second=await service.call('refresh',{});assert.notEqual(second.cursor,first.cursor);
  const next=structuredClone(second.state);next.assetProducts[0].name='私有名称';
  await assert.rejects(service.call('save',{base:second.state,next}),{code:'shared-product-readonly'});
  assert.equal((await service.call('refresh',{})).state.assetProducts[0].name,products[0].name);
 }finally{await service?.close();await rm(directory,{recursive:true,force:true});}
});
