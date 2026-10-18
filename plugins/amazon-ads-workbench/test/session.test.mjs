import test from 'node:test';
import assert from 'node:assert/strict';
import { createTemporaryAssistant } from '../ui/session.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};};
function fixture(overrides={}) {
 const calls=[];let next=0;
 const rpc=async(action,args)=>{calls.push({action,args});if(overrides[action])return overrides[action](args);if(action==='assistantOpen')return {chatId:'temp-'+(++next)};if(action==='assistantAsk')return {text:'回答'};return {closed:true};};
 return {assistant:createTemporaryAssistant(rpc,k=>k),calls};
}
test('temporary questions use no DSH session and include only in-memory previous turns',async()=>{
 const f=fixture();await f.assistant.send('第一问',{view:'campaigns'});await f.assistant.send('追问',{});
 const asks=f.calls.filter(c=>c.action==='assistantAsk');assert.equal(asks[1].args.history.length,2);assert.equal(f.calls.filter(c=>c.action==='assistantOpen').length,1);
 f.assistant.close();assert.deepEqual(f.assistant.getSnapshot().messages,[]);await f.assistant.send('新问题',{});assert.equal(f.calls.filter(c=>c.action==='assistantAsk').at(-1).args.history.length,0);assert.equal(f.calls.filter(c=>c.action==='assistantOpen').length,2);await f.assistant.dispose();
});
test('closing during opening reclaims a late handle without asking the model',async()=>{
 const open=deferred(),f=fixture({assistantOpen:()=>open.promise});const send=f.assistant.send('问题',{});f.assistant.close();open.resolve({chatId:'late'});await send;
 assert.equal(f.calls.filter(c=>c.action==='assistantAsk').length,0);assert.equal(f.calls.filter(c=>c.action==='assistantClose')[0].args.chatId,'late');assert.deepEqual(f.assistant.getSnapshot().messages,[]);await f.assistant.dispose();
});
test('late answers after close cannot refill or unlock a newly opened conversation',async()=>{
 const answer=deferred();let n=0;const f=fixture({assistantAsk:()=>++n===1?answer.promise:Promise.resolve({text:'新回答'})});const first=f.assistant.send('旧问题',{});await new Promise(r=>setImmediate(r));f.assistant.close();await f.assistant.send('新问题',{});answer.resolve({text:'旧回答'});await first;
 assert.deepEqual(f.assistant.getSnapshot().messages.map(x=>x.text),['新问题','新回答']);await f.assistant.dispose();
});
test('errors remain retryable and reset clears questions, answers and pending generation',async()=>{
 let n=0;const f=fixture({assistantAsk:()=>++n===1?Promise.reject(new Error('AI_RESPONSE_FAILED')):Promise.resolve({text:'恢复'})});await f.assistant.send('问题',{});assert.equal(f.assistant.getSnapshot().busy,false);await f.assistant.send('重试',{});assert.equal(f.assistant.getSnapshot().messages.at(-1).text,'恢复');f.assistant.reset();assert.deepEqual(f.assistant.getSnapshot().messages,[]);await f.assistant.dispose();
});

test('disposal waits until a late open is reclaimed',async()=>{
 const opening=deferred(),f=fixture({assistantOpen:()=>opening.promise});const send=f.assistant.send('问题',{});let disposed=false;const disposal=f.assistant.dispose().then(()=>disposed=true);await new Promise(r=>setImmediate(r));assert.equal(disposed,false);opening.resolve({chatId:'pending-dispose'});await Promise.all([send,disposal]);assert.equal(f.calls.filter(c=>c.action==='assistantClose')[0].args.chatId,'pending-dispose');assert.equal(disposed,true);
});

test('passes the temporary model selection without changing history or the default',async()=>{
 const f=fixture();const selection={provider:'local',model:'custom-model',reasoningEffort:'high'};await f.assistant.send('模型测试',{},selection);const sent=f.calls.find(c=>c.action==='assistantAsk');assert.deepEqual(sent.args.modelSelection,selection);f.assistant.close();await f.assistant.send('默认模型',{});assert.equal(f.calls.filter(c=>c.action==='assistantAsk').at(-1).args.modelSelection,undefined);await f.assistant.dispose();
});
