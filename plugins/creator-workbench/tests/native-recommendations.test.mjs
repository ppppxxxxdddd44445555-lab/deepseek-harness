import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {renderAIPage} from '../src/workspace-ui.mjs';

const who=(sessionId='a',workspaceId='w')=>({sessionId,workspaceId,signal:new AbortController().signal});
const record=(id='fastmoss:123')=>({id,handle:'@test.creator',name:'Test creator',country:'英国',category:'家居',followers:10000,
 gmv:1234,currency:'GBP',engagement:null,periodDays:28,capturedAt:'2026-10-21T00:00:00.000Z',source:'FastMoss',sample:false,
 reason:'同类商品合作记录',evidenceIds:['https://www.fastmoss.com/influencer/detail/123']});
async function setup(){let disk,broken=false;const repo={read:async()=>structuredClone(disk),write:async v=>{if(broken)throw Error('disk unavailable');disk=structuredClone(v);}};
 const app=await createService(repo);return {app,repo,fail:()=>{broken=true;}};}
const save=(revision,records=[record()],requestId='save-a')=>({op:'save-recommendations',expectedRevision:revision,records,requestId});

test('external recommendations persist in their Session and retain saved candidates across replacement',async()=>{
 const {app,repo}=await setup();
 try{
  const a=(await app.native({op:'bind',shopId:'shop-uk',country:'英国'},who())).task;
  await app.native({op:'bind',shopId:'shop-us',country:'美国'},who('b'));
  const before=await app.dispatch('backup');
  const saved=await app.native(save(a.revision),who());
  assert.equal(saved.count,1);assert.equal(saved.revision,a.revision+1);
  const task=(await app.native({op:'state'},who())).task;
  assert.equal(task.results[0].periodDays,28);assert.equal(task.results[0].gmv,null);assert.equal(task.results[0].periodGmv,1234);assert.equal(task.results[0].engagement,null);
  await app.dispatch('workspace',{op:'retain',id:task.id,creatorId:task.results[0].id,keep:true,requestId:'retain-a'});
  await app.native(save(task.revision,[], 'empty-a'),who());
  const after=await app.dispatch('backup');
  assert.equal(after.db.aiRetained.length,1);assert.equal(after.db.aiTasks.find(t=>t.id===task.id).results.length,0);
  assert.deepEqual(after.db.products,before.db.products);assert.deepEqual(after.db.creators,before.db.creators);assert.deepEqual(after.db.deals,before.db.deals);
  assert.equal((await app.native({op:'state'},who('b'))).task.results.length,0);
  await assert.rejects(app.native(save(1),who('a','another')),{code:'SCOPE_REQUIRED'});
  await app.native(save(3,[record('fastmoss:456')],'replacement-a'),who());
 }finally{await app.close();}
 const reopened=await createService(repo);
 try{assert.equal((await reopened.dispatch('backup')).db.aiRetained[0].creator.id,'fastmoss:123');assert.equal((await reopened.native({op:'state'},who())).task.results[0].id,'fastmoss:456');}finally{await reopened.close();}
});

test('save rejects stale, invalid and cancelled requests without overwriting results; identical retries do not write again',async()=>{
 const {app,fail}=await setup();
 try{
  await app.native({op:'bind',shopId:'shop-uk',country:'英国'},who());
  await app.native(save(1),who());
  await app.native(save(1),who());
  assert.equal((await app.native({op:'state'},who())).task.revision,2);
  await assert.rejects(app.native(save(1,[],'stale'),who()),{code:'REVISION_CONFLICT'});
  for(const change of [{country:'美国'},{followers:-1},{periodDays:null},{evidenceIds:[]},{source:''},{sample:undefined},{id:'../app.js'},{capturedAt:'yesterday'}]){
   await assert.rejects(app.native(save(2,[{...record(),...change}],'bad'),who()),{code:'INVALID_REQUEST'});
  }
  await assert.rejects(app.native(save(2,[record(),record()],'duplicate'),who()),{code:'INVALID_REQUEST'});
  const stop=new AbortController();stop.abort();await assert.rejects(app.native(save(2,[],'cancelled'),{...who(),signal:stop.signal}),{name:'AbortError'});
  fail();await assert.rejects(app.native(save(2,[],'disk'),who()),/disk unavailable/);
  assert.equal((await app.native({op:'state'},who())).task.results.length,1);
 }finally{await app.close();}
});

test('recommendation table displays the actual period, missing metrics and sample labels',async()=>{
 const {app}=await setup();try{
  await app.native({op:'bind',shopId:'shop-uk',country:'英国'},who());
  await app.native(save(1,[{...record(),sample:true}]),who());
  const snapshot=await app.dispatch('read');
  const task=snapshot.aiTasks.find(t=>t.nativeSessionId==='a');
  const html=renderAIPage(snapshot,{shopId:'shop-uk',country:'英国',nativeConversation:true,nativeSessionId:'a',nativeTaskId:task.id});
  assert.match(html,/28天/);assert.doesNotMatch(html,/近30天/);assert.match(html,/暂无数据/);assert.match(html,/模拟/);
 }finally{await app.close();}
});
