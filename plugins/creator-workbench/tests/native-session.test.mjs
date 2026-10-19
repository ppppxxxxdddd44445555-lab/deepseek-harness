import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {nativeContext,readSharedData} from '../src/native-session.mjs';

const context=(sessionId='a',workspaceId='w')=>({sessionId,workspaceId,signal:new AbortController().signal});
async function setup(){let saved;const repo={read:async()=>saved,write:async s=>{saved=structuredClone(s);},backup:async()=>{}};return createService(repo);}
test('native ownership retains legacy records and fixes each Session to its original store',async()=>{
 const app=await setup(),before=await app.dispatch('backup');
 const a=await app.native({op:'bind',shopId:'shop-uk',country:'英国'},context());
 assert.equal((await app.native({op:'bind',shopId:'shop-uk',country:'英国'},context())).task.id,a.task.id);
 await assert.rejects(app.native({op:'bind',shopId:'shop-us',country:'美国'},context()),{code:'SCOPE_CHANGED'});
 const b=await app.native({op:'bind',shopId:'shop-us',country:'美国'},context('b'));
 assert.notEqual(a.task.id,b.task.id);
 await assert.rejects(app.dispatch('workspace',{op:'task-start',id:a.task.id,prompt:'bypass'}),{code:'native-session-required'});
 await assert.rejects(app.native({op:'state'},context('a','other')),{code:'SCOPE_REQUIRED'});
 const result=await app.native({op:'recommend',limit:3},context());
 assert.ok(result.records.every(r=>r.country==='英国'));
 assert.equal((await app.native({op:'state'},context('b'))).task.results.length,0);
 const after=await app.dispatch('backup');
 assert.deepEqual(after.db.products,before.db.products);assert.deepEqual(after.db.deals,before.db.deals);
 await app.close();
});
test('shared reads preserve exact states/revisions, forward cancellation, and reject broadened scope',async()=>{
 const ctx=context(),scope={platform:'tiktok',site:'英国',storeId:'shop-uk'};
 const answer={records:[{ref:{dataset:'product',id:'stable-7',revision:'2'},fields:{price:{state:'conflict',value:5,unit:'GBP',evidence:['old','new'],conflictRef:'c'},stock:{state:'missing',reason:'not_provided',evidence:[]}}}],evidence:[]};
 let calls=0;const owner={async query(request,c){calls++;assert.equal(c,ctx);assert.deepEqual(request.fields,['price','stock']);return answer;}};
 assert.equal(await readSharedData(owner,{action:'get',dataset:'product',fields:['price','stock'],target:{id:'stable-7'}},ctx,scope),answer);
 await assert.rejects(readSharedData(owner,{action:'get',scope:{storeId:'other'}},ctx,scope),{code:'FORBIDDEN'});
 await assert.rejects(readSharedData(null,{action:'discover'},ctx,scope),{code:'UNAVAILABLE'});
 assert.equal(calls,1);
 const abort=new AbortController();abort.abort();await assert.rejects(readSharedData(owner,{action:'discover'},{...ctx,signal:abort.signal},scope),{name:'AbortError'});assert.equal(calls,1);
});
test('Host membership rejects fabricated or indirect Session ownership',()=>{
 const registry={list:()=>[{id:'w',sessionIds:['real']}]};
 assert.equal(nativeContext('real',registry,context().signal).workspaceId,'w');
 assert.throws(()=>nativeContext('fake',registry,context().signal),{code:'SCOPE_REQUIRED'});
});
