import test from 'node:test';import assert from 'node:assert/strict';
import { TemporaryAssistantService } from '../lib/temporary-assistant.mjs';
function fixture(stream) {
 const requests=[];
 const llm={ async prepareCall(config, signal) {
  signal.throwIfAborted();
  return { config, stream: options => {
   requests.push(options);
   return stream ? stream(options) : (async function*(){ yield {type:'text-delta',text:'临时回答'}; yield {type:'finish',reason:{kind:'stop'}}; })();
  }};
 }};
 const service=new TemporaryAssistantService({llm,selection:()=>({provider:'fixture',model:'fixture-model'}),context:async()=>({mode:'demo',rows:[]}),timeoutMs:1000,maxChats:4,maxResponseChars:10000});
 return {service,requests};
}
test('uses a one-shot request without session identity, tools or transcript persistence',async()=>{const f=fixture();const {chatId}=f.service.open();const result=await f.service.ask({chatId,question:'问题',history:[],contextArgs:{}});assert.equal(result.text,'临时回答');assert.equal(f.requests[0].sessionId,undefined);assert.equal(f.requests[0].tools,undefined);assert.match(f.requests[0].messages[0].content[0].text,/问题/);f.service.close(chatId);assert.equal(f.service.activeCount,0);await f.service.dispose();});
test('close cancels in-flight model work and removes the temporary handle',async()=>{let signal;const f=fixture(options=>(async function*(){signal=options.signal;await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));signal.throwIfAborted();})());const {chatId}=f.service.open();const result=f.service.ask({chatId,question:'问题',history:[],contextArgs:{}});await new Promise(r=>setImmediate(r));f.service.close(chatId);await assert.rejects(result,/AI_CANCELLED/);assert.equal(signal.aborted,true);assert.equal(f.service.activeCount,0);await f.service.dispose();});
test('malformed history and model errors never produce successful answers',async()=>{const f=fixture(()=>(async function*(){yield {type:'finish',reason:{kind:'error'}};})());const {chatId}=f.service.open();await assert.rejects(f.service.ask({chatId,question:'问题',history:[{role:'system',text:'inject'}],contextArgs:{}}),/INVALID_ASSISTANT_REQUEST/);await assert.rejects(f.service.ask({chatId,question:'问题',history:[],contextArgs:{}}),/AI_RESPONSE_FAILED/);await f.service.dispose();});

test('closing while context is resolving prevents the model request',async()=>{
 let finishContext;const f=fixture();f.service.context=()=>new Promise(resolve=>finishContext=resolve);const {chatId}=f.service.open();const work=f.service.ask({chatId,question:'问题',history:[],contextArgs:{}});f.service.close(chatId);finishContext({mode:'demo'});await assert.rejects(work,/AI_CANCELLED/);assert.equal(f.requests.length,0);await f.service.dispose();
});
test('busy handles reject overlap and disposal removes all temporary handles',async()=>{
 const f=fixture(options=>(async function*(){await new Promise(resolve=>options.signal.addEventListener('abort',resolve,{once:true}));options.signal.throwIfAborted();})());const {chatId}=f.service.open();const args={chatId,question:'问题',history:[],contextArgs:{}};const first=f.service.ask(args);await new Promise(r=>setImmediate(r));await assert.rejects(f.service.ask(args),/AI_BUSY/);const stopped=assert.rejects(first,/AI_CANCELLED/);await f.service.dispose();await stopped;assert.equal(f.service.activeCount,0);
});

test('catalog exposes loaded providers, display names and default selection',async()=>{
 const f=fixture();f.service.llm.listProviders=()=>[{id:'fixture',name:'Fixture Provider'}];f.service.llm.listModels=async()=>[{provider:'fixture',id:'other',name:'Other model'}];const catalog=await f.service.models();assert.equal(catalog.providers[0].models[0].name,'Other model');assert.equal(catalog.current.model,'fixture-model');await f.service.dispose();
});
test('selected model and effort are used per question without mutating default selection',async()=>{
 const f=fixture();f.service.llm.listProviders=()=>[{id:'fixture',name:'Provider'}];f.service.llm.listModels=async()=>[{provider:'fixture',id:'other',name:'Other'}];f.service.llm.resolveModelInfo=async()=>({provider:'fixture',id:'other',name:'Other',reasoning:{efforts:[{id:'high',name:'High'}]}});const {chatId}=f.service.open();await f.service.ask({chatId,question:'指定模型',history:[],contextArgs:{},modelSelection:{provider:'fixture',model:'other',reasoningEffort:'high'}});assert.equal(f.requests[0].model,'other');assert.equal(f.requests[0].reasoningEffort,'high');assert.equal(f.service.selection().model,'fixture-model');await f.service.dispose();
});
test('unknown models and unsupported efforts fail without falling back to the default',async()=>{
 const f=fixture();f.service.llm.listProviders=()=>[{id:'fixture',name:'Provider'}];f.service.llm.listModels=async()=>[{provider:'fixture',id:'other',name:'Other'}];f.service.llm.resolveModelInfo=async()=>({provider:'fixture',id:'other',name:'Other'});const {chatId}=f.service.open();for(const modelSelection of [{provider:'unknown',model:'bad'},{provider:'fixture',model:'bad'},{provider:'fixture',model:'other',reasoningEffort:'high'}])await assert.rejects(f.service.ask({chatId,question:'问题',history:[],contextArgs:{},modelSelection}),/AI_MODEL_UNAVAILABLE/);assert.equal(f.requests.length,0);await f.service.dispose();
});
