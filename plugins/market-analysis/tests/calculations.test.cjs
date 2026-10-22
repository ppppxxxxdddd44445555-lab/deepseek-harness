const {test}=require('node:test');
const assert=require('node:assert/strict');
const Audit=require('../src/report-audit.cjs');

test('report calculations recompute Unicode counts, normalized words, ratios and unit prices',()=>{
 const german='wassernapf unterwegs outdoor tierbedarf hundezubehör';
 const calculations=[
  {id:'chars',operation:'characters',input:{text:german},reported:52},
  {id:'bytes',operation:'utf8Bytes',input:{text:german},reported:51,calculated:51,matches:true},
  {id:'words',operation:'wordFrequency',input:{text:'Bowl bowl BOWL dog bowl.',word:'bowl'},reported:4},
  {id:'duplicates',operation:'duplicates',input:{text:'Bowl bowl PET pet'},reported:[]},
  {id:'overlap',operation:'overlap',input:{text:'Portable PET bowl',otherText:'pet travel portable'},reported:['pet','portable']},
  {id:'percentage',operation:'percentage',input:{numerator:3,denominator:6},reported:50},
  {id:'unit',operation:'unitPrice',input:{price:23.98,quantity:2},reported:23.98},
  {id:'unique',operation:'uniqueCount',input:{values:['A','a',' B ']},reported:2},
 ];
 const audit=Audit.normalizeAudit({verification:'partial',coverage:[],calculations},{query:'bowl'});
 assert.ok(audit.calculations);
 const output=audit.calculations.map(({id,calculated,matches})=>({id,calculated,matches}));
 assert.deepEqual(output,require('./fixtures/calculations.expected.json'));
 assert.equal(Audit.assessAudit(audit).verification,'unverified');
 const again=Audit.normalizeAudit(JSON.parse(JSON.stringify(audit)),{query:'bowl'});
 assert.deepEqual(again.calculations,audit.calculations);
});

test('missing package quantity, zero denominators and malformed numeric inputs never yield a calculated value',()=>{
 for(const row of [
  {operation:'unitPrice',input:{price:23.98}},
  {operation:'unitPrice',input:{price:23.98,quantity:0}},
  {operation:'unitPrice',input:{price:23.98,quantity:1.5}},
  {operation:'percentage',input:{numerator:1,denominator:0}},
  {operation:'percentage',input:{numerator:7,denominator:6}},
  {operation:'percentage',input:{numerator:'3',denominator:6}},
  {operation:'characters',input:{text:null}},
  {operation:'uniqueCount',input:{values:['A',' ']}},
  {operation:'unknown',input:{text:'x'}},
 ]){
  const audit=Audit.normalizeAudit({verification:'verified',coverage:[],calculations:[{id:'bad',...row}]},{});
  assert.equal(audit.invalid,true);assert.equal(audit.calculations,undefined);
 }
});

test('calculation checks survive the real projection and client normalization',()=>{
 const Protocol=require('../src/report-projection.cjs'),Core=require('../src/core.cjs'),Results=require('../src/analysis-results.cjs');
 const p=Protocol.createReportProjection();let s=p.init({id:'s'});const brief=Core.createBrief({type:'keywords',query:'bowl'});
 const prompt=Protocol.buildNativeReportPrompt({prompt:'Test',analysisId:'a',brief});
 const audit={verification:'partial',coverage:[],calculations:[{id:'ratio',operation:'percentage',input:{numerator:1,denominator:3},reported:33.3}]};
 const answer={analysisId:'a',summary:'Needs review',items:[],audit};
 const events=[{type:'turn/start',data:{turn:1}},{type:'user/message',data:{source:{kind:'user',rpcId:'r'},content:[{type:'text',text:prompt}]}},{type:'assistant/message',data:{turn:1,message:{content:[{type:'text',text:'```dsh-market-analysis\n'+JSON.stringify(answer)+'\n```'}]}}},{type:'turn/end',data:{turn:1,reason:{kind:'completed'}}}];
 events.forEach((e,seq)=>{s=p.apply(s,{...e,seq,time:1792600000000+seq});});
 const view=p.wire.viewSchema.parse(p.wire.view(p.stateSchema.parse(JSON.parse(JSON.stringify(s)))));
 const result=Results.normalizeCompletedReport(Core,view.reports[0]);
 assert.equal(result.audit.calculations[0].calculated,33.33);
 assert.equal(result.audit.calculations[0].matches,false);
 assert.ok(prompt.includes('不推算未知包装数量'));
});
