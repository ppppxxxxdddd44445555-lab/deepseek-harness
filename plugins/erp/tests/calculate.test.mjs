import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {importDependency,requireDependency,nodePaths} from '../scripts/dependencies.mjs';

let calculateEstimate = () => ({});
try { ({calculateEstimate} = await import('../src/shared/calculate.mjs')); } catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
}

const base = {mode:'FBA', currency:'USD', costsCurrency:'USD', exchangeRate:7.2, quantity:1,
  salePrice:50, shippingIncome:0, discount:0, grossWeight:1.1, packagingDimensions:{length:30,width:20,height:10},
  purchaseCost:10, freight:5, platformFee:0, platformFeeRate:15, marketingCost:2, afterSalesCost:1,
  tax:0, fulfilmentFee:3, storageFee:0.5, otherFee:0};

test('manual FBA costs produce cent-consistent profit and margins', () => {
  const result = calculateEstimate(base);
  assert.equal(result.revenue,50);
  assert.equal(result.costTotal,29);
  assert.equal(result.netProfit,21);
  assert.equal(result.netMargin,42);
  assert.equal(result.roi,72.41);
  assert.equal(result.chargeableWeight,1.5);
  assert.equal(result.dimensionalWeight,1.2);
  assert.equal(result.detail.reduce((sum,row)=>sum+Math.round(row.amount*100),0),2900);
});

test('quotation bills the greater of gross and dimensional weight then rounds upward', () => {
  const result = calculateEstimate({...base,freight:''},{divisor:5000,weightStep:0.5,minimumWeight:2,baseFee:1,perKgRate:4,currency:'USD'});
  assert.equal(result.chargeableWeight,2);
  assert.equal(result.freight,9);
  assert.equal(result.freightSource,'channel');
});

test('CNY costs and channel freight convert with CNY per USD exchange rate', () => {
  const result = calculateEstimate({...base,costsCurrency:'CNY',purchaseCost:72,freight:'',marketingCost:0,afterSalesCost:0,fulfilmentFee:0,storageFee:0},
    {divisor:5000,weightStep:0.5,baseFee:7.2,perKgRate:14.4,currency:'CNY'});
  assert.equal(result.detail.find(row=>row.key==='purchaseCost').amount,10);
  assert.equal(result.freight,4);
  assert.equal(result.costTotal,21.5);
});

test('USD costs convert to CNY and multiply rounded unit amounts by quantity', () => {
  const result = calculateEstimate({...base,currency:'CNY',costsCurrency:'USD',quantity:3,salePrice:360,platformFeeRate:0,purchaseCost:10,freight:5,
    marketingCost:0,afterSalesCost:0,fulfilmentFee:0,storageFee:0});
  assert.equal(result.unitCostTotal,108);
  assert.equal(result.costTotal,324);
  assert.equal(result.revenue,1080);
  assert.equal(result.netProfit,756);
});

test('FBM is supported and zero totals have null ratios instead of NaN', () => {
  const result = calculateEstimate({...base,mode:'FBM',salePrice:0,purchaseCost:0,freight:0,platformFeeRate:0,
    marketingCost:0,afterSalesCost:0,fulfilmentFee:0,storageFee:0});
  assert.equal(result.mode,'FBM');
  assert.equal(result.netMargin,null);
  assert.equal(result.roi,null);
  assert.equal(result.netProfit,0);
});

test('explicit freight including zero overrides a channel quotation', () => {
  const result = calculateEstimate({...base,freight:0},{perKgRate:100,baseFee:100,currency:'CNY'});
  assert.equal(result.freight,0);
  assert.equal(result.freightSource,'manual');
});

test('rounds each converted fee to cents before totaling', () => {
  const result = calculateEstimate({...base,salePrice:1,platformFee:0.105,platformFeeRate:0,purchaseCost:0.105,freight:0,
    marketingCost:0,afterSalesCost:0,fulfilmentFee:0,storageFee:0});
  assert.equal(result.costTotal,0.22);
  assert.equal(result.netProfit,0.78);
});

test('discount reduces revenue and platform percentage basis', () => {
  const result = calculateEstimate({...base,shippingIncome:5,discount:10,platformFee:1,platformFeeRate:10});
  assert.equal(result.revenue,45);
  assert.equal(result.detail.find(row=>row.key==='platformFee').amount,5.5);
});

test('requires dimensions and a positive gross weight for a quote', () => {
  assert.throws(()=>calculateEstimate({...base,packagingDimensions:{length:30,width:20}}),/包装尺寸/);
  assert.throws(()=>calculateEstimate({...base,grossWeight:0}),/包装毛重/);
  assert.throws(()=>calculateEstimate({...base,grossWeight:-1}),/包装毛重/);
});

test('rejects invalid rates, currencies, quantities and nonfinite numbers', () => {
  assert.throws(()=>calculateEstimate({...base,exchangeRate:0}),/汇率/);
  assert.throws(()=>calculateEstimate({...base,currency:'EUR'}),/币种/);
  assert.throws(()=>calculateEstimate({...base,quantity:1.5}),/数量/);
  assert.throws(()=>calculateEstimate({...base,purchaseCost:Infinity}),/采购成本/);
  assert.throws(()=>calculateEstimate({...base,platformFeeRate:101}),/平台费率/);
  assert.throws(()=>calculateEstimate(base,{weightStep:0}),/进位/);
  assert.throws(()=>calculateEstimate(base,{divisor:0}),/材积/);
  assert.throws(()=>calculateEstimate({...base,mode:'UNKNOWN'}),/配送模式/);
});

test('does not quote freight from an unconfigured channel', () => {
  assert.throws(()=>calculateEstimate({...base,freight:''}),/运费|渠道/);
});

test('rejects a discount exceeding revenue and negative costs', () => {
  assert.throws(()=>calculateEstimate({...base,discount:51}),/折扣/);
  assert.throws(()=>calculateEstimate({...base,otherFee:-1}),/其他费用/);
});

async function logisticsApi() {
  if (!existsSync(new URL('../src/client/Logistics.jsx',import.meta.url))) return {render:()=>'',parse:()=>[]};
  const {build}=await importDependency('esbuild');
  const {fileURLToPath}=await import('node:url');
  const root=fileURLToPath(new URL('../',import.meta.url));
  const page=fileURLToPath(new URL('../src/client/Logistics.jsx',import.meta.url));
  const localReact=fileURLToPath(new URL('../src/client/react-localized.jsx',import.meta.url));
  const result=await build({stdin:{contents:`import React from 'react'; import {renderToStaticMarkup} from 'react-dom/server'; import {TranslationContext} from ${JSON.stringify(localReact)}; import {LogisticsPage,parseLogisticsCsv} from ${JSON.stringify(page)}; export const render=(props)=>renderToStaticMarkup(React.createElement(LogisticsPage,props)); export const renderLocalized=(props)=>renderToStaticMarkup(React.createElement(TranslationContext.Provider,{value:label=>({'物流商管理':'Logistics carriers','启用':'Enabled','停用':'Disabled'}[label]||label)},React.createElement(LogisticsPage,props))); export const parse=parseLogisticsCsv;`,resolveDir:root},bundle:true,format:'cjs',platform:'node',write:false,loader:{'.css':'text'},nodePaths});
  const module={exports:{}};
  new Function('require','module','exports',result.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);
  return module.exports;
}

test('carrier and channel routes render actual business data without fake integration status',async()=>{
  const api=await logisticsApi();
  const business={carriers:[{id:'C1',name:'华东运输',code:'HD',status:'启用',contact:'陈一'}],channels:[],quotes:[]};
  const carrierHtml=api.render({route:'carriers',business,draft:{},setDraft:()=>{}});
  assert.match(carrierHtml,/华东运输/);
  assert.match(carrierHtml,/未配置/);
  assert.match(carrierHtml,/添加物流商/);
  const channelHtml=api.render({route:'channels',business,draft:{},setDraft:()=>{}});
  assert.match(channelHtml,/添加物流渠道/);
  assert.match(channelHtml,/暂无物流渠道/);
});

test('estimate page exposes required currency, packing, fee and scheme inputs',async()=>{
  const api=await logisticsApi();
  const html=api.render({route:'estimate',business:{carriers:[],channels:[],quotes:[]},draft:{},setDraft:()=>{}});
  for(const label of ['每箱包装毛重','每箱单品数量','汇率','测算名称','保存测算方案','头程运费测算','总方数','重量单位','长度单位']) assert.match(html,new RegExp(label));
  assert.ok(!html.includes('平台费率'));assert.ok(!html.includes('采购成本'));
});

test('logistics import parses quoted CSV and TSV, rejects duplicates and unknown columns',async()=>{
  const api=await logisticsApi();
  assert.deepEqual(api.parse('code,name,status\nA,"运输,华东",启用','carriers'),[{code:'A',name:'运输,华东',status:'启用'}]);
  assert.deepEqual(api.parse('code\tname\tcarrierId\nCH\t渠道一\tC1','channels'),[{code:'CH',name:'渠道一',carrierId:'C1'}]);
  assert.throws(()=>api.parse('code,name\nA,一\nA,二','carriers'),/重复/);
  assert.throws(()=>api.parse('code,password\nA,secret','carriers'),/列/);
  assert.throws(()=>api.parse('code,name\nA,"未闭合','carriers'),/引号/);
});

test('saved quote timestamp and channel detail link preserve context',async()=>{
  const api=await logisticsApi();
  const business={carriers:[{id:'C1',name:'华东运输'}],channels:[{id:'CH1',name:'美国空运',carrierId:'C1',currency:'CNY',divisor:5000,weightStep:0.5,status:'启用'}],quotes:[{id:'Q1',name:'方案甲',updated:'2026-10-14T12:00:00.000Z',input:{mode:'FBA'}}]};
  const html=api.render({route:'estimate',entity:'CH1',business,draft:{},setDraft:()=>{}});
  assert.match(html,/value="CH1"[^>]*selected=""/);
  assert.match(html,/2026-10-14T12:00:00.000Z/);
});

test('scoped logistics styles are mounted with the page in the plugin text-loader build',async()=>{
  const api=await logisticsApi();
  const html=api.render({route:'carriers',business:{},draft:{},setDraft:()=>{}});
  assert.match(html,/<style>/);
  assert.match(html,/\.derp \.derp-logistics-estimate-grid/);
});

test('logistics uses host translation context and preserves saved status values',async()=>{
  const api=await logisticsApi();
  const html=api.renderLocalized({route:'carriers',business:{},draft:{},setDraft:()=>{}});
  assert.match(html,/Logistics carriers/);
  assert.match(html,/<option value="启用">Enabled<\/option>/);
  assert.match(html,/\.derp \.derp-logistics-estimate-grid/);
});

test('a logistics business name matching a locale key remains source text',async()=>{
  const api=await logisticsApi();
  const business={carriers:[{id:'C1',code:'启用',name:'物流商管理',status:'启用'}],channels:[],quotes:[]};
  const html=api.renderLocalized({route:'carriers',business,draft:{},setDraft:()=>{}});
  assert.match(html,/Logistics carriers/);
  assert.match(html,/>物流商管理<\/button>/);
  assert.match(html,/<td[^>]*>启用<\/td>/);
});

// Run with DSH_BROWSER_TEST=1 for the actual delayed React/DOM interaction checks.
if(process.env.DSH_BROWSER_TEST==='1') {
  async function logisticsBrowser() {
    const {build}=await importDependency('esbuild');
    const {chromium}=requireDependency('playwright');
    const {fileURLToPath}=await import('node:url');
    const root=fileURLToPath(new URL('../',import.meta.url));
    const component=fileURLToPath(new URL('../src/client/Logistics.jsx',import.meta.url));
    const calc=fileURLToPath(new URL('../src/shared/calculate.mjs',import.meta.url));
    const businessModel=fileURLToPath(new URL('../src/host/business.mjs',import.meta.url));
    const source=`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {LogisticsPage} from ${JSON.stringify(component)};import {calculateEstimate} from ${JSON.stringify(calc)};import {emptyBusiness,applyOperation} from ${JSON.stringify(businessModel)};
      let release,serverBusiness=emptyBusiness();window.fixture={writes:0,mutations:[],finish(){release();}};
      const mount=document.createElement('div');document.body.appendChild(mount);const root=createRoot(mount);window.fixture.unmount=()=>root.unmount();
      function Harness(){const[draft,setDraft]=useState({estimate:${JSON.stringify(base)},quoteName:'pending quote'});const[route,setRoute]=useState('estimate');const[business,setBusiness]=useState(serverBusiness);window.fixture.navigate=setRoute;window.fixture.snapshot=()=>draft;return React.createElement('div',{className:'derp'},React.createElement(LogisticsPage,{route,business,draft:{...draft,estimate:{...draft.estimate,length:30,width:20,height:10}},setDraft(value){window.fixture.writes++;setDraft(value);},calculate:({input,channel})=>new Promise(resolve=>{window.fixture.pending=true;release=()=>resolve(calculateEstimate(input,channel));}),mutate:async operation=>{window.fixture.mutations.push(structuredClone(operation));serverBusiness=applyOperation(serverBusiness,{expectedRevision:serverBusiness.revision,operation},{now:'2026-10-15T01:00:'+String(window.fixture.mutations.length).padStart(2,'0')+'.000Z'});setBusiness(serverBusiness);return {business:serverBusiness};},go:setRoute}));}root.render(React.createElement(Harness));`;
    const built=await build({stdin:{contents:source,resolveDir:root},bundle:true,platform:'browser',format:'iife',write:false,loader:{'.css':'text'},nodePaths});
    const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
    const page=await browser.newPage();await page.setContent('<html><body></body></html>');await page.addScriptTag({content:built.outputFiles[0].text});await page.getByRole('button',{name:'计算费用',exact:true}).waitFor();
    return {page,browser};
  }
  test('all logistics form inputs stay disabled during a delayed calculation',async()=>{
    const {page,browser}=await logisticsBrowser();try{
      await page.getByRole('button',{name:'计算费用',exact:true}).click();await page.waitForFunction(()=>window.fixture.pending);
      const state=await page.locator('.derp-logistics input, .derp-logistics select, .derp-logistics textarea').evaluateAll(elements=>({count:elements.length,disabled:elements.every(element=>element.matches(':disabled'))}));
      assert.ok(state.count>15);assert.equal(state.disabled,true);
      await page.evaluate(()=>window.fixture.finish());await page.getByRole('button',{name:'计算费用',exact:true}).waitFor();
      assert.equal(await page.getByLabel('售价币种',{exact:true}).isDisabled(),false);
    }finally{await browser.close();}
  });
  test('finishing a calculation after unmount never writes an old tab draft',async()=>{
    const {page,browser}=await logisticsBrowser();try{
      await page.getByRole('button',{name:'计算费用',exact:true}).click();await page.waitForFunction(()=>window.fixture.pending);
      const before=await page.evaluate(()=>window.fixture.writes);
      await page.evaluate(()=>{window.fixture.unmount();window.fixture.finish();});await page.waitForTimeout(40);
      assert.equal(await page.evaluate(()=>window.fixture.writes),before);
    }finally{await browser.close();}
  });
  test('saving a quote twice reuses its ID and carries the latest durable timestamp',async()=>{
    const {page,browser}=await logisticsBrowser();try{
      await page.getByRole('button',{name:'计算费用',exact:true}).click();await page.waitForFunction(()=>window.fixture.pending);
      await page.evaluate(()=>window.fixture.finish());await page.getByRole('button',{name:'计算费用',exact:true}).waitFor();
      await page.getByRole('button',{name:'保存测算方案',exact:true}).click();await page.waitForFunction(()=>window.fixture.mutations.length===1);
      await page.getByRole('button',{name:'保存测算方案',exact:true}).click();await page.waitForFunction(()=>window.fixture.mutations.length===2);
      const saved=await page.evaluate(()=>({operations:window.fixture.mutations,draft:window.fixture.snapshot()}));
      assert.equal(saved.operations[1].record.id,saved.operations[0].record.id);
      assert.equal(saved.operations[1].record.updated,'2026-10-15T01:00:01.000Z');
      assert.equal(saved.draft.quoteId,saved.operations[0].record.id);
      assert.equal(saved.draft.quoteUpdated,'2026-10-15T01:00:02.000Z');
      assert.equal(await page.getByRole('table',{name:'测算方案',exact:true}).locator('tbody tr').count(),1);
    }finally{await browser.close();}
  });
  test('new quote clears record identity and loading restores its durable timestamp',async()=>{
    const {page,browser}=await logisticsBrowser();try{
      await page.getByRole('button',{name:'计算费用',exact:true}).click();await page.waitForFunction(()=>window.fixture.pending);
      await page.evaluate(()=>window.fixture.finish());await page.getByRole('button',{name:'计算费用',exact:true}).waitFor();
      await page.getByRole('button',{name:'保存测算方案',exact:true}).click();await page.waitForFunction(()=>window.fixture.mutations.length===1);
      await page.getByRole('button',{name:'新建方案',exact:true}).click();
      const fresh=await page.evaluate(()=>window.fixture.snapshot());assert.equal(fresh.quoteId,null);assert.equal(fresh.quoteUpdated,null);
      await page.getByRole('button',{name:'载入',exact:true}).click();
      const loaded=await page.evaluate(()=>window.fixture.snapshot());
      assert.equal(loaded.quoteId,await page.evaluate(()=>window.fixture.mutations[0].record.id));
      assert.equal(loaded.quoteUpdated,'2026-10-15T01:00:01.000Z');
    }finally{await browser.close();}
  });
}
