const {test}=require('node:test');
const assert=require('node:assert/strict');
const Audit=require('../src/report-audit.cjs');
const Protocol=require('../src/report-projection.cjs');
const Results=require('../src/analysis-results.cjs');
const Core=require('../src/core.cjs');
const brief={...Core.createBrief({query:'cup'}),listingSample:100,headListings:10,newProductAge:'180d',categories:[],filters:{}};
function complete(audit){
 const p=Protocol.createReportProjection();let s=p.init({id:'s1'});
 const prompt=Protocol.buildNativeReportPrompt({prompt:'Research cups',brief,analysisId:'a1'});
 const answer={analysisId:'a1',summary:'Evidence limits',items:[{id:'one',query:'cup with handle',reason:'Needs research'}],...(audit?{audit}:{})};
 const events=[{type:'turn/start',data:{turn:1}},{type:'user/message',data:{source:{kind:'user',rpcId:'rpc1'},content:[{type:'text',text:prompt}]}},{type:'assistant/message',data:{turn:1,message:{content:[{type:'text',text:'```dsh-market-analysis\n'+JSON.stringify(answer)+'\n```'}]}}},{type:'turn/end',data:{turn:1,reason:{kind:'completed'}}}];
 events.forEach((e,i)=>{s=p.apply(s,{...e,seq:i,time:1700000000000+i});});
 return s.view.reports[0];
}
test('new report prompts require actual coverage and forbid summing overlapping sales lower bounds',()=>{
 const text=Protocol.buildNativeReportPrompt({prompt:'Research cups',brief,analysisId:'a1'});
 assert.ok(text.includes('请求条件 / 实际覆盖 / 未完成原因'));
 assert.ok(text.includes('不能称为销量下限'));
 assert.ok(text.includes('nonOverlapping'));
});
test('coverage compares actual sample counts to the original request rather than trusting a verified label',()=>{
 const audit=Audit.normalizeAudit({verification:'verified',coverage:[{key:'listingSample',actual:94,status:'verified',reason:'Only 94 unique products'},{key:'headListings',actual:12,status:'verified',reason:'Used 12'}]},brief);
 const result=Audit.assessAudit(audit);
 assert.equal(result.coverage.find(r=>r.key==='listingSample').status,'partial');
 assert.equal(result.coverage.find(r=>r.key==='headListings').requested,10);
 assert.notEqual(result.verification,'verified');
 assert.equal(result.coverage.find(r=>r.key==='newProductAge').status,'unverified');
});
test('sales totals require declared nonoverlap, unique groups and matching source period',()=>{
 const sales={nonOverlapping:true,source:'https://example.com/data',period:'30d',unit:'units',observations:[{groupId:'parent-a',lowerBound:100},{groupId:'parent-b',lowerBound:200}]};
 const check=value=>Audit.assessAudit(Audit.normalizeAudit({verification:'partial',coverage:[],sales:value},brief)).sales;
 assert.equal(check(sales).total,300);
 assert.equal(check({...sales,observations:[sales.observations[0],sales.observations[0]]}).total,null);
 assert.equal(check({...sales,nonOverlapping:false}).total,null);
 assert.equal(check({...sales,source:''}).total,null);
 assert.equal(check({...sales,period:'7d'}).total,null);
 assert.equal(check({...sales,observations:[{groupId:'bad',lowerBound:-1}]}).total,null);
});
test('optional audit survives the projection, wire view and client normalization without changing legacy reports',()=>{
 const report=complete({verification:'partial',coverage:[{key:'headListings',actual:12,status:'verified',reason:'Used 12'}]});
 assert.ok(report.audit);
 Protocol.createReportProjection().wire.viewSchema.parse({reports:[report],outcomes:[]});
 const normalized=Results.normalizeCompletedReport(Core,JSON.parse(JSON.stringify(report)));
 assert.deepEqual(normalized.audit,report.audit);
 assert.equal(Audit.assessAudit(normalized.audit).coverage.find(r=>r.key==='headListings').status,'partial');
 const legacy=complete();assert.equal(legacy.audit,undefined);
 assert.equal(Results.normalizeCompletedReport(Core,legacy).summary,'Evidence limits');
 assert.equal(Audit.assessAudit().verification,'unverified');
});
test('malformed audit is visibly unverified while the original completed report remains available',()=>{
 const report=complete({verification:'verified',coverage:'bad'});
 assert.ok(report);assert.equal(Audit.assessAudit(report.audit).verification,'unverified');
 assert.equal(report.audit.invalid,true);
});
test('model-provided request values cannot replace the original scope and invalid grouping never creates a total',()=>{
 const audit=Audit.normalizeAudit({verification:'verified',requested:{headListings:12},coverage:[{key:'headListings',actual:12,status:'verified',reason:'Changed scope'}]},brief);
 assert.equal(audit.requested.headListings,10);
 assert.equal(Audit.assessAudit(audit).coverage.find(r=>r.key==='headListings').status,'partial');
 const custom={...brief,period:'custom',startDate:'2026-10-01',endDate:'2026-10-17'};
 const sales={nonOverlapping:true,source:'https://example.com/data',period:'custom',unit:'units',observations:[{groupId:'parent',lowerBound:10}]};
 assert.equal(Audit.assessAudit(Audit.normalizeAudit({verification:'partial',coverage:[],sales},custom)).sales.total,null);
 assert.equal(Audit.assessAudit(Audit.normalizeAudit({verification:'partial',coverage:[],sales:{...sales,startDate:custom.startDate,endDate:custom.endDate}},custom)).sales.total,10);
});
test('recorded result metadata remains readable after persistence and matches the owner-local output snapshot',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const p=Protocol.createReportProjection();
 const report=complete({verification:'partial',coverage:[{key:'listingSample',actual:94,status:'partial',reason:'Only 94 unique products'},{key:'headListings',actual:12,status:'verified',reason:'12 positions were used'}],sales:{nonOverlapping:false,source:'https://example.com/observations',period:'30d',unit:'units',observations:[{groupId:'same-parent',lowerBound:100},{groupId:'same-parent',lowerBound:100}]}});
 const value=p.wire.viewSchema.parse(JSON.parse(JSON.stringify({reports:[report],outcomes:[]})));
 const output={report:Results.normalizeCompletedReport(Core,value.reports[0]),assessment:Audit.assessAudit(value.reports[0].audit)};
 assert.equal(JSON.stringify(output,null,2)+'\n',fs.readFileSync(path.join(__dirname,'fixtures/report-audit.expected.json'),'utf8'));
});
