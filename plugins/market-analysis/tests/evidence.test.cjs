const {test}=require('node:test');
const assert=require('node:assert/strict');
const Audit=require('../src/report-audit.cjs');
const Protocol=require('../src/report-projection.cjs');
const Core=require('../src/core.cjs');
const brief=Core.createBrief({type:'reviews',query:'Travel bowl',notes:'Confirmed: capacity 800mL. Packaging quantity is unknown.'});

test('evidence distinguishes exact current tool excerpts, supplied text, history and inference',()=>{
 const evidence=[
  {id:'tool',kind:'tool',claim:'Observed current excerpt',excerpt:'Capacity is 800mL.',url:'https://example.com/product',sourceMatch:'current-tool'},
  {id:'fabricated',kind:'tool',claim:'Made-up packaging',excerpt:'Includes two bowls.',url:'https://example.com/product',sourceMatch:'current-tool'},
  {id:'input',kind:'user',claim:'User supplied capacity',excerpt:'capacity 800mL'},
  {id:'history',kind:'history',claim:'Old source only',excerpt:'Capacity is 800mL.',url:'https://example.com/product'},
  {id:'hypothesis',kind:'inference',claim:'Try a carry pouch',excerpt:''},
 ];
 const audit=Audit.normalizeAudit({verification:'partial',coverage:[],evidence},brief,[{text:'https://example.com/product\nCapacity is 800mL.',loggedAt:'2026-10-22T00:00:00Z'}]);
 assert.deepEqual(audit.evidence.map(x=>x.sourceMatch),['current-tool','unmatched','user-input','history','inference']);
 assert.equal(audit.evidence[0].loggedAt,'2026-10-22T00:00:00Z');
 assert.equal(audit.evidence[1].loggedAt,undefined);
 assert.deepEqual({matches:audit.evidence.map(x=>x.sourceMatch),loggedAt:audit.evidence[0].loggedAt},require('./fixtures/evidence.expected.json'));
 assert.equal(Audit.assessAudit(audit).verification,'unverified');
 const noCurrent=Audit.normalizeAudit({verification:'verified',coverage:[],evidence:[evidence[0]]},brief,[]);
 assert.equal(noCurrent.evidence[0].sourceMatch,'unmatched');
 assert.equal(Audit.assessAudit(noCurrent).verification,'unverified');
 assert.equal(Audit.normalizeAudit({verification:'partial',coverage:[],evidence:[{...evidence[0],url:'javascript:alert(1)'}]},brief,[]).invalid,true);
});

test('projection matches evidence only to committed non-error tool results in the current request',()=>{
 const p=Protocol.createReportProjection();let s=p.init({id:'s'});
 const prompt=Protocol.buildNativeReportPrompt({prompt:'Research',brief,analysisId:'a'});
 const answer={analysisId:'a',summary:'Limits',items:[],audit:{verification:'partial',coverage:[],evidence:[{id:'one',kind:'tool',claim:'Observed',url:'https://example.com/product',excerpt:'Capacity is 800mL.'}]}};
 const events=[{type:'turn/start',data:{turn:1}},
  {type:'tool/result',data:{turn:1,message:{content:[{type:'text',text:'https://example.com/product\nCapacity is 800mL.'}]}}},
  {type:'user/message',data:{source:{kind:'user',rpcId:'r'},content:[{type:'text',text:prompt}]}},
  {type:'tool/result',data:{turn:1,message:{isError:true,content:[{type:'text',text:'https://example.com/product\nCapacity is 800mL.'}]}}},
  {type:'assistant/message',data:{turn:1,message:{content:[{type:'text',text:'```dsh-market-analysis\n'+JSON.stringify(answer)+'\n```'}]}}},
  {type:'turn/end',data:{turn:1,reason:{kind:'completed'}}}];
 events.forEach((e,seq)=>{s=p.apply(s,{...e,seq,time:1792600000000+seq});});
 assert.equal(s.view.reports[0].audit.evidence[0].sourceMatch,'unmatched');
 assert.deepEqual(s.view.reports[0].brief,brief);
 p.wire.viewSchema.parse(s.view);
 let current=p.init({id:'s'});
 const positive=[...events.slice(0,4),{type:'tool/result',data:{turn:1,message:{content:[{type:'text',text:'https://example.com/product\nCapacity is 800mL.'}]}}},...events.slice(4)];
 positive.forEach((e,seq)=>{current=p.apply(current,{...e,seq,time:1792600000000+seq});});
 const persisted=p.wire.viewSchema.parse(p.wire.view(p.stateSchema.parse(JSON.parse(JSON.stringify(current)))));
 assert.equal(persisted.reports[0].audit.evidence[0].sourceMatch,'current-tool');
 assert.equal(require('../src/analysis-results.cjs').normalizeCompletedReport(Core,persisted.reports[0]).audit.evidence[0].sourceMatch,'current-tool');
});
