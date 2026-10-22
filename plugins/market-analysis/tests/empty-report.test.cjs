const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Core=require('../src/core.cjs');
const Reports=require('../src/report-projection.cjs');
const Results=require('../src/analysis-results.cjs');

const brief=Core.createBrief({type:'competitor',query:'travel bowl',brand:'OHMO',seller:'Amazon.com'});
function replay({items=[],summary='No seller could be verified.',analysisId='empty-analysis',reason='completed'}={}) {
  const projection=Reports.createReportProjection();
  let state=projection.init({id:'empty-session'});
  const prompt=Reports.buildNativeReportPrompt({prompt:'Check the seller',brief,analysisId:'empty-analysis'});
  const answer={analysisId,summary,items};
  const events=[
    {type:'turn/start',data:{turn:1}},
    {type:'user/message',data:{source:{kind:'user',rpcId:'empty-request'},content:[{type:'text',text:prompt}]}},
    {type:'assistant/message',data:{turn:1,message:{content:[{type:'text',text:'```dsh-market-analysis\n'+JSON.stringify(answer)+'\n```'}]}}},
    {type:'turn/end',data:{turn:1,reason:{kind:reason}}},
  ];
  for(const [seq,event] of events.entries())state=projection.apply(state,{...event,seq,time:1792600000000+seq});
  return {projection,state};
}

test('zero-candidate reports retain the requested scope across projection persistence and client reads',()=>{
  const {projection,state}=replay();
  assert.equal(state.view.outcomes[0].status,'completed');
  assert.equal(state.view.reports.length,1);
  const persisted=projection.stateSchema.parse(JSON.parse(JSON.stringify(state)));
  const view=projection.wire.viewSchema.parse(projection.wire.view(persisted));
  const report=Results.normalizeCompletedReport(Core,view.reports[0]);
  assert.deepEqual(report.brief,brief);
  assert.deepEqual(report.items,[]);
  assert.deepEqual(Results.createSelectedBookmarks(Core,report,['invented-candidate']),[]);
  assert.equal(JSON.stringify(report,null,2)+'\n',fs.readFileSync(path.join(__dirname,'fixtures/empty-report.expected.json'),'utf8'));
  assert.ok(Reports.buildNativeReportPrompt({prompt:'Check the seller',brief,analysisId:'empty-analysis'}).includes('items: []'));
});

test('an empty candidate list does not admit mismatched, incomplete or malformed reports',()=>{
  for(const options of [{analysisId:'another-analysis'},{summary:''},{items:null},{items:{}},{reason:'aborted'},{reason:'failed'}]) {
    const {state}=replay(options);
    assert.equal(state.view.reports.length,0);
    assert.equal(state.view.outcomes[0].status,'failed');
  }
  const {projection}=replay();
  const report={status:'completed',sessionId:'empty-session',requestId:'empty-request',completedAt:'2026-10-22T00:00:00Z',summary:'No matches',items:[]};
  assert.throws(()=>projection.wire.viewSchema.parse({reports:[report],outcomes:[]}));
  assert.throws(()=>Results.normalizeCompletedReport(Core,report));
  assert.throws(()=>Results.normalizeCompletedReport(Core,{...report,brief,summary:''}));
});
