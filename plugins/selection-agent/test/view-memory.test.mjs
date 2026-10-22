import test from 'node:test';
import assert from 'node:assert/strict';

const page={view:'chat',expanded:false,width:44};
const candidates={view:'active',onlySession:false};
const load=async()=>(await import('../src/view-memory.js')).createViewMemory;

test('conversation layout and candidate range reopen independently after recreating the client',async()=>{
  const create=await load();const values=new Map();const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  const first=create(()=>storage);
  first.update('page',['old'],{view:'candidates',expanded:true,width:53},page);
  first.update('candidates',['ws','old','Amazon'],{view:'transferred',onlySession:true},candidates);
  first.update('page',['other'],{view:'chat',width:40},page);
  const reopened=create(()=>storage);
  assert.deepEqual(reopened.read('page',['old'],page),{view:'candidates',expanded:true,width:53});
  assert.deepEqual(reopened.read('candidates',['ws','old','Amazon'],candidates),{view:'transferred',onlySession:true});
  assert.equal(reopened.read('page',['other'],page).view,'chat');
  assert.deepEqual(reopened.read('candidates',['ws','other','Amazon'],candidates),candidates);
  assert.deepEqual(reopened.read('candidates',['ws','old','TikTok Shop'],candidates),candidates);
});

test('the first defaults of a new conversation survive becoming nonblank without resetting prior choices',async()=>{
  const create=await load();const values=new Map();const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  const memory=create(()=>storage),fresh={view:'unassigned',onlySession:false},key=['ws','new','Amazon'];
  memory.initialize('candidates',key,fresh);
  assert.equal(create(()=>storage).read('candidates',key,candidates).view,'unassigned');
  memory.update('candidates',key,{view:'active'},fresh);
  assert.equal(memory.read('candidates',key,fresh).view,'active');
  memory.update('candidates',key,{onlySession:true},fresh);
  memory.update('candidates',key,{view:'transferred'},fresh);
  assert.deepEqual(memory.read('candidates',key,fresh),{view:'transferred',onlySession:true});
});

test('unavailable storage and malformed preferences cannot break navigation or restore invalid fields',async()=>{
  const create=await load();const blocked=create(()=>{throw Error('storage blocked');});
  blocked.update('page',['s'],{view:'candidates'},page);
  assert.equal(blocked.read('page',['s'],page).view,'candidates');
  const corrupt=create(()=>({getItem:()=>'{bad',setItem(){}}));assert.deepEqual(corrupt.read('page',['s'],page),page);
  const invalid=create(()=>({getItem:()=>JSON.stringify({view:'invalid',expanded:'yes',width:999,workspaceId:'forged'}),setItem(){}}));
  assert.deepEqual(invalid.read('page',['s'],page),page);
});
