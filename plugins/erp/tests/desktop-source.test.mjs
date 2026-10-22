import test from 'node:test';
import assert from 'node:assert/strict';
import {Context} from '../../../vendor/cordis/lib/index.js';
import * as source from '../src/host/index.mjs';
import * as published from '../lib/entry.js';
for(const [name,host] of [['source',source],['package entrypoint',published]])test(name+' Cordis lifecycle mounts shared mock RPC and drains it on unload',async()=>{
 const ctx=new Context(),handlers=new Map();
 ctx.provide('connection',{fetch:{register(spec){handlers.set(spec.path,spec);return()=>handlers.delete(spec.path);}}});
 ctx.provide('tools',{register(){return()=>{};}});
 ctx.provide('credentials',{});
 ctx.provide('storageDomain',{open(){throw Error('Shared mock must not open production storage');}});
 ctx.provide('localProductData',{version:0,products:()=>[],replaceProducts(){}});
 try{ctx.plugin(host,{sharedMock:true});await new Promise(r=>setTimeout(r,50));assert.equal(handlers.size,12,'Parent initialization must not wait for a child that depends on it');const result=await (await handlers.get('/api/local-erp-v100/read').fetch(new Request('http://localhost/api/local-erp-v100/read',{method:'POST',body:JSON.stringify({type:'client-request',rpcId:'source-test',method:'local-erp-v100/read',payload:{}})}))).json();assert.equal(result.result.value.runtime.testData,true);assert.ok(result.result.value.runtime.instanceId);}finally{await ctx.fiber.dispose();}assert.equal(handlers.size,0);
});
