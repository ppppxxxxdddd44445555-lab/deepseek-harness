const {test}=require('node:test');
const assert=require('node:assert/strict');
const Core=require('../src/core.cjs');
const Fields=require('../src/market-fields.cjs');
const Panel=require('../src/market-panel.cjs');
const State=require('../src/ui-state.cjs');
const Protocol=require('../src/report-projection.cjs');
const {createAmazonCategories}=require('../src/amazon-category-data.cjs');
const {createCategorySelection}=require('../src/category-selection.cjs');
const h=(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity)});
const nodes=root=>[root,...root.children.filter(x=>x&&typeof x==='object').flatMap(nodes)];

test('market focus and optional requirements retain categories through request and history reads',()=>{
 const catalog=createAmazonCategories(null),selection=createCategorySelection(catalog);
 const output={};
 for(const lang of ['zh','en']){
  const locale=require('../locale/'+lang+'.json');
  let form={type:'market',query:'Travel bowls',region:'JP',period:'30d',subtype:'overview',manualCategoryText:'Pet supplies',notes:''};
  const tree=()=>nodes(Panel({createElement:h},Fields,Core.REGIONS,catalog)({form,t:key=>locale[key],onChange:(key,value)=>{form={...form,[key]:value};}}));
  const focus=tree().find(n=>n.props['data-testid']==='analysis-subtype');
  assert.ok(focus,'market focus must be editable');
  assert.deepEqual(focus.children.map(n=>n.props.value),['overview','opportunities','trends']);
  output[lang]={focus:focus.children.map(n=>n.children[0])};
  for(const subtype of ['opportunities','trends']){
   focus.props.onChange({target:{value:subtype}});
   tree().find(n=>n.props['data-testid']==='analysis-notes').props.onChange({target:{value:'Only user supplied constraints'}});
   const brief=State.normalizeMarketBrief(Core,Fields,catalog,form,selection);
   const text=Protocol.buildNativeReportPrompt({prompt:Core.buildPrompt(brief),brief,analysisId:'focus-test'});
   const request=JSON.parse(text.split('<dsh-market-analysis-request>')[1].split('</dsh-market-analysis-request>')[0]);
   assert.equal(request.brief.subtype,subtype);
   assert.equal(request.brief.notes,form.notes);
   assert.equal(request.brief.manualCategoryText,'Pet supplies');
   const restored=State.createUiStateNormalizer(Core,Fields,catalog,selection)({history:[{id:'test',brief,prompt:text,status:'submitted',sessionId:'s',submittedAt:'2026-10-22T00:00:00Z'}]});
   assert.equal(restored.history[0].brief.subtype,subtype);
   assert.equal(restored.history[0].prompt,text);
  }
 }
 assert.deepEqual(output,require('./fixtures/market-controls.expected.json'));
});
