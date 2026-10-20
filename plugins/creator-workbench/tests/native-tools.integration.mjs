import test from 'node:test';
import assert from 'node:assert/strict';
import {Context} from '@deepseek-ai/cordis';
import ToolRegistryService from '@deepseek-ai/dsh-tools';
import SystemPromptService from '@deepseek-ai/dsh-system-prompt';
import {createService} from '../src/service.mjs';
import {registerCreatorTools} from '../src/native-tools.mjs';
import {nativeContext} from '../src/native-session.mjs';

test('registered tool saves only for the actual calling Session and reports failures as errors',async()=>{
 const ctx=new Context();let stored;
 const app=await createService({read:async()=>stored,write:async s=>{stored=structuredClone(s);}});
 const stop=new AbortController(),workspaces={list:()=>[{id:'w',sessionIds:['a']}]};
 try{
  await ctx.plugin(SystemPromptService);await ctx.plugin(ToolRegistryService);
  registerCreatorTools(ctx,app,(id,signal)=>nativeContext(id,workspaces,signal),()=>{throw Object.assign(Error('公共服务不可用'),{code:'UNAVAILABLE'});});
  await app.native({op:'bind',shopId:'shop-uk',country:'英国'},nativeContext('a',workspaces,stop.signal));
  const invoke=async(args,sessionId='a')=>{const result=await ctx.tools.execute({name:'creator_recommend',arguments:args,callId:'call-test',signal:stop.signal,agent:{session:{id:sessionId}}});assert.equal(result.isError,false);return result.value;};
  const current=await invoke({action:'state'});
  assert.equal(current.task.revision,1);
  const saved=await invoke({action:'save',expectedRevision:1,requestId:'test-empty',records:[]});
  assert.equal(saved.count,0);assert.equal(saved.revision,2);
  assert.equal((await invoke({action:'state'},'another')).error.code,'SCOPE_REQUIRED');
  assert.equal((await invoke({action:'save',expectedRevision:1,requestId:'stale',records:[]})).error.code,'REVISION_CONFLICT');
 }finally{await ctx.fiber.dispose();await app.close();}
});
