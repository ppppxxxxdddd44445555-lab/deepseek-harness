import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoData } from '../core/demo.mjs';
import { buildDownloadReports, reportsToCsv } from '../core/downloads.mjs';
const data=createDemoData();
const options={scope:{storeId:'us'},range:data.range,currency:'USD'};
test('download center exports eight distinct dashboard datasets',()=>{
 const r=buildDownloadReports(data,options); assert.equal(r.length,8);
 assert.equal(r.find(x=>x.id==='sales').rows.length,7);
 assert.ok(r.find(x=>x.id==='sales').rows.every(x=>x.date && 'sales' in x && !('id' in x)));
 assert.ok(r.find(x=>x.id==='traffic').rows.every(x=>'impressions' in x && !('sales' in x)));
 assert.equal(r.find(x=>x.id==='types').rows.length,3);
 assert.equal(r.find(x=>x.id==='budget').rows[0].monthlyBudget,15000);
});
test('scope and dates filter reports and exclude unrelated monthly plans',()=>{
 const r=buildDownloadReports(data,{...options,scope:{storeId:'us',campaignId:'c1'},range:{start:'2026-10-10',end:'2026-10-12'}});
 assert.equal(r.find(x=>x.id==='sales').rows.length,3);
 assert.equal(r.find(x=>x.id==='campaigns').rows.length,1);
 assert.equal(r.find(x=>x.id==='budget').rows.length,0);
});
test('empty selection is rejected and combined CSV marks each report',()=>{
 assert.throws(()=>reportsToCsv([]),/NO_REPORTS/);
 const r=buildDownloadReports(data,options).filter(x=>['sales','traffic'].includes(x.id));
 const csv=reportsToCsv(r,{...options,source:'sample_data'});
 assert.ok(csv.startsWith('\ufeff')); assert.match(csv,/sample_data/); assert.match(csv,/sales/); assert.match(csv,/traffic/);
 assert.equal(csv.trim().split('\r\n').length,15);
});
test('CSV quotes values and neutralizes spreadsheet formulas after whitespace',()=>{
 const csv=reportsToCsv([{id:'test',rows:[{name:' =HYPERLINK("x")',note:'a,b\nc'}]}],{...options,source:'sample_data'});
 assert.match(csv,/' =HYPERLINK\(""x""\)/); assert.match(csv,/"a,b\nc"/);
});

test('combined-store reports convert money to the displayed currency',()=>{
 const r=buildDownloadReports(data,{...options,scope:{storeId:'all'}});
 const totals=r.find(x=>x.id==='campaigns').rows;
 assert.ok(totals.every(x=>x.currency==='USD'));
 const uk=totals.find(x=>x.storeId==='uk');
 const native=buildDownloadReports(data,{...options,scope:{storeId:'uk'},currency:'GBP'}).find(x=>x.id==='campaigns').rows.find(x=>x.id===uk.id);
 assert.equal(uk.spend,native.spend*data.rates.GBP/data.rates.USD);
});
test('empty ad scope produces no downloadable reports',()=>{
 const r=buildDownloadReports(data,{...options,scope:{storeId:'us',campaignId:'missing'}});
 assert.ok(r.every(x=>x.rows.length===0));
});
