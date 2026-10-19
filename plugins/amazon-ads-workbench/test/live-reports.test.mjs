import test from 'node:test';
import assert from 'node:assert/strict';
import {importReport} from '../lib/live-reports.mjs';
import {liveData} from '../lib/live-model.mjs';
test('daily report values keep seven-day attribution and missing total sales unknown',()=>{
 const data={...liveData(),stores:[{id:'1',currency:'USD'}]},job={storeId:'1',type:'campaigns',startDate:'2026-10-01',endDate:'2026-10-02'};
 const output=importReport(data,job,[{date:'2026-10-01',campaignId:'12',impressions:100,clicks:10,cost:5,purchases7d:2,sales7d:30,purchasesSameSku7d:1,attributedSalesSameSku7d:20}]);
 assert.equal(output.performance[0].sales,30);assert.equal(output.performance[0].totalSales,null);
 const repeated=importReport(output,job,[{date:'2026-10-01',campaignId:'12',cost:6}]);assert.equal(repeated.performance.length,1);assert.equal(repeated.performance[0].spend,6);
});
test('out-of-range and duplicate daily rows reject the whole report',()=>{
 const data={...liveData(),stores:[{id:'1',currency:'USD'}]},job={storeId:'1',type:'campaigns',startDate:'2026-10-01',endDate:'2026-10-02'};
 assert.throws(()=>importReport(data,job,[{date:'2026-09-30',campaignId:'12'}]),/INVALID_REPORT_DATE/);
 const row={date:'2026-10-01',campaignId:'12'};assert.throws(()=>importReport(data,job,[row,row]),/DUPLICATE_REPORT_ROW/);assert.equal(data.performance.length,0);
});
