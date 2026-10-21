const {test}=require('node:test');
const assert=require('node:assert/strict');
const Protocol=require('../src/report-projection.cjs');
const Core=require('../src/core.cjs');

test('user stops remain distinct from failed or malformed analysis turns after replay',()=>{
 const expected=[];
 for(const reason of [{kind:'aborted',reason:{kind:'user'}},{kind:'aborted',reason:{kind:'shutdown'}},{kind:'error'},{kind:'completed'}]){
  const projection=Protocol.createReportProjection();let state=projection.init({id:'s'});
  const text=Protocol.buildNativeReportPrompt({prompt:'Test',analysisId:'a',brief:Core.createBrief({query:'cup'})});
  const events=[{type:'turn/start',data:{turn:1}},{type:'user/message',data:{source:{kind:'user',rpcId:'r'},content:[{type:'text',text}]}},{type:'turn/end',data:{turn:1,reason}}];
  for(const [seq,event]of events.entries())state=projection.apply(state,{...event,seq,time:1792600000000+seq});
  const view=projection.wire.viewSchema.parse(projection.wire.view(projection.stateSchema.parse(JSON.parse(JSON.stringify(state)))));
  expected.push(view.outcomes[0].status);
  assert.equal(view.reports.length,0);
 }
 assert.deepEqual(expected,['stopped','failed','failed','failed']);
});

test('task labels use each request outcome rather than the session-wide running flag',()=>{
 const {taskState}=require('../src/report-source.cjs');
 const task={status:'submitted'};
 assert.equal(taskState(task,{status:'completed'},true),'completed');
 assert.equal(taskState(task,{status:'stopped'},false),'stopped');
 assert.equal(taskState(task,{status:'failed'},false),'failed');
 assert.equal(taskState(task,{status:'invalid'},false),'failed');
 assert.equal(taskState(task,{status:'running'},true),'running');
 assert.equal(taskState(task,{status:'running'},false),'interrupted');
 assert.equal(taskState(task,undefined,true),'submitted');
 assert.equal(taskState({status:'failed'},undefined,false),'submissionFailed');
});
