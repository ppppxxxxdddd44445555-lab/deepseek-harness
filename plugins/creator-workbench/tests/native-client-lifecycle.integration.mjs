import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import {Context} from '@deepseek-ai/cordis';

test('native creator panel waits for Session scopes and conversation providers before registration',async()=>{
 const bundle=buildSync({entryPoints:[fileURLToPath(new URL('../src/client.mjs',import.meta.url))],bundle:true,write:false,format:'cjs',platform:'browser',external:['react','react-dom']});
 const module={exports:{}};
 // Components are not mounted: this fixture exercises Cordis service readiness, not React rendering.
 runInNewContext(bundle.outputFiles[0].text,{module,exports:module.exports,require:name=>name==='react'?{createContext:()=>({})}:{createPortal:()=>null}});
 const ctx=new Context();let panels=0,ready;
 const registered=new Promise(resolve=>{ready=resolve;});
 ctx.provide('slots',{inject:()=>{}});ctx.provide('locale',{register:()=>()=>{},bind:()=>key=>key});
 ctx.provide('connection',{});ctx.provide('layout',{});
 ctx.provide('uiWorkspace',{registerConversationPanel:()=>{panels++;ready();return()=>{panels--;};}});
 try{
  await ctx.plugin(module.exports);
  assert.equal(panels,0,'Session scope adapter is not installed');
  ctx.provide('uiSession',{});
  assert.equal(panels,0,'Conversation provider is not installed');
  ctx.provide('uiConversation',{});
  await registered;assert.equal(panels,1);
 }finally{await ctx.fiber.dispose();}
 assert.equal(panels,0);
});
