import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeModelProvider} from '../src/native-model.mjs';

test('native stream yields only visible text and preserves selected model configuration',async()=>{
 let request;
 const model=nativeModelProvider(()=>({agentDefaultModel:{currentSelection:()=>({provider:'route',model:'m',reasoningEffort:'high'})},llm:{listProviders:()=>[{id:'route'}],listModels:async()=>[{provider:'route',id:'m',name:'Configured'}],async *stream(options){request=options;yield {type:'reasoning-delta',text:'private reasoning'};yield {type:'text-delta',text:'{"answer":'};yield {type:'text-delta',text:'"ok","recommendations":[]}'};yield {type:'finish',reason:{kind:'stop'}};}}}));
 const [selection]=await model.models();const output=await model.complete({phase:'analysis',model:selection,prompt:'pets',records:[]});
 assert.equal(output,'{"answer":"ok","recommendations":[]}');assert.equal(request.provider,'route');assert.equal(request.model,'m');assert.equal(request.reasoningEffort,'high');assert.ok(request.messages.some(m=>m.content.some(c=>c.text.includes('pets'))));assert.equal(request.tools,undefined);
});

test('native adapter rejects provider failure, truncation and missing terminal success',async()=>{
 for(const reason of [{kind:'error',failure:{code:'AUTH',message:'Not configured'}},{kind:'max-tokens'},null]){
  const provider=nativeModelProvider(()=>({llm:{async *stream(){yield {type:'text-delta',text:'partial'};if(reason)yield {type:'finish',reason};}}}));
  await assert.rejects(provider.complete({phase:'analysis',model:{provider:'route',id:'m'},records:[]}),error=>error.code===(reason?.kind==='error'?'AUTH':reason?.kind==='max-tokens'?'model-output-limit':'invalid-model-result'));
 }
});

test('missing native services expose no fake default model',async()=>{
 const provider=nativeModelProvider(()=>null);assert.deepEqual(await provider.models(),[]);await assert.rejects(provider.complete({phase:'analysis',model:{}}),/未挂载/);
});
