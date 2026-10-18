import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoData } from '../core/demo.mjs';
import { configuredReports, columnDefinitions, encodeReport, createExportFiles, sanitizeTemplate } from '../core/export-config.mjs';
import { unzipSync, strFromU8 } from 'fflate';
const data=createDemoData();
const opts={scope:{storeId:'us'},range:data.range,currency:'USD',aggregation:'day',currencyMode:'convert'};
test('multi-select activities and groups narrow all reports',()=>{
 const r=configuredReports(data,{...opts,campaignKeys:['us/c1'],groupKeys:['us/g1']});
 assert.equal(r.find(x=>x.id==='campaigns').rows.length,1);
 assert.ok(r.find(x=>x.id==='keywords').rows.every(x=>x.campaignId==='c1'&&x.adGroupId==='g1'));
 assert.equal(r.find(x=>x.id==='budget').rows.length,0);
});
test('week and period group trends with recomputed ratios',()=>{
 const daily=configuredReports(data,opts).find(x=>x.id==='sales').rows;
 const rows=configuredReports(data,{...opts,aggregation:'period'}).find(x=>x.id==='sales').rows;
 assert.equal(rows.length,1); assert.ok(Math.abs(rows[0].spend-daily.reduce((n,r)=>n+r.spend,0))<1e-6);
 assert.equal(rows[0].acos,rows[0].spend/rows[0].sales*100);
 assert.equal(configuredReports(data,{...opts,aggregation:'week'}).find(x=>x.id==='sales').rows.length,2);
});
test('separate currency keeps native currency and no mixed totals',()=>{
 const r=configuredReports(data,{...opts,scope:{storeId:'all'},currencyMode:'separate'});
 const currencies=new Set(r.find(x=>x.id==='sales').rows.map(x=>x.currency));
 assert.deepEqual([...currencies].sort(),['GBP','USD']);
});
test('logs filter by event date and monthly plan ignores report dates',()=>{
 const r=configuredReports(data,{...opts,range:{start:'2026-10-11',end:'2026-10-11'}});
 assert.ok(r.find(x=>x.id==='logs').rows.every(x=>x.occurredAt.startsWith('2026-10-11')));
 assert.equal(r.find(x=>x.id==='budget').rows[0].month,'2026-10');
});
test('captured filtered or selected rows export only the corresponding report',()=>{
 const source={view:'keywords',rows:data.keywords.slice(0,2),selectedKeys:['us/'+data.keywords[0].id]};
 const r=configuredReports(data,{...opts,recordMode:'selected',context:source});
 assert.equal(r.length,1); assert.equal(r[0].id,'keywords'); assert.equal(r[0].rows.length,1);
 assert.throws(()=>configuredReports(data,{...opts,recordMode:'selected',context:null}),/NO_CONTEXT/);
});
test('CSV matches chosen column order and Chinese units while preserving missing values',()=>{
 const fields=columnDefinitions('sales'); const report={id:'sales',rows:[{source:'示例数据',spend:5,acos:null,currency:'USD'}]};
 const csv=encodeReport(report,['source','acos','spend'],{language:'zh',fields});
 assert.equal(csv.split('\r\n')[0],'\ufeff"数据来源","ACOS (%)","广告花费"');
 assert.equal(csv.split('\r\n')[1],'"示例数据","","5"');
 assert.throws(()=>encodeReport(report,[],{fields}),/NO_COLUMNS/);
});
test('ZIP gives each selected report its own ordered headers and currency file',()=>{
 const reports=configuredReports(data,{...opts,scope:{storeId:'all'},currencyMode:'separate'}).filter(x=>['sales','traffic'].includes(x.id));
 const result=createExportFiles(reports,{columns:{sales:['source','date','spend'],traffic:['source','date','clicks']},language:'en',range:data.range,sample:true,currencyMode:'separate'});
 assert.equal(result.extension,'zip'); const files=unzipSync(result.bytes); assert.equal(Object.keys(files).length,4);
 assert.ok(Object.keys(files).every(x=>x.includes('sample')));
 assert.ok(Object.entries(files).filter(([k])=>k.includes('traffic')).every(([,v])=>strFromU8(v).includes('clicks')&&!strFromU8(v).includes('spend')));
});
test('custom ranges and stale templates are validated',()=>{
 assert.throws(()=>configuredReports(data,{...opts,range:{start:'2026-10-12',end:'2026-10-06'}}),/INVALID_RANGE/);
 const t=sanitizeTemplate({columns:{sales:['spend','nonexistent','spend']},language:'en'});
 assert.deepEqual(t.columns.sales,['source','spend','currency']);
});

test('conversion includes budget and bid settings while trend CPC recomputes from totals',()=>{
 const r=configuredReports(data,{...opts,scope:{storeId:'uk'}});
 const campaign=r.find(x=>x.id==='campaigns').rows[0];
 assert.equal(campaign.budget,50*data.rates.GBP/data.rates.USD);
 assert.equal(campaign.originalCurrency,'GBP');
 assert.equal(r.find(x=>x.id==='sales').rows[0].exchangeRate,1.25);
 const grouped=configuredReports(data,{...opts,aggregation:'period'});
 const traffic=grouped.find(x=>x.id==='traffic').rows[0];
 const sales=grouped.find(x=>x.id==='sales').rows[0];
 assert.ok(Math.abs(traffic.cpc-sales.spend/traffic.clicks)<1e-9);
});

test('CSV rounds financial display values and preserves meaningful negative numbers',()=>{
 const csv=encodeReport({id:'sales',rows:[{spend:0.1+0.2,acos:null,before:-3.25}]},['spend','acos','before'],{language:'en'});
 assert.match(csv,/"0.3","","-3.25"/);
});
test('merged source log selections retain source row identifiers and UTC event dates',()=>{
 const row={...data.logs[0],id:'merged-local-platform'};
 const r=configuredReports(data,{...opts,recordMode:'selected',context:{view:'logs',rows:[row],selectedKeys:['us/merged-local-platform']}});
 assert.equal(r.length,1);assert.equal(r[0].rows.length,1);assert.equal(r[0].rows[0].id,'merged-local-platform');
});
