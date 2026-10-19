import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoData } from '../core/demo.mjs';
import { rowsForRange } from '../core/index.mjs';
import { tableColumns, projectTableRow, metricValue, tableExportRows } from '../core/table-model.mjs';

test('every entity table has unique columns and its own entity heading', () => {
  for (const [view, name] of Object.entries({ campaigns:'广告活动',adGroups:'广告组',ads:'推广商品',keywords:'关键词',targets:'投放对象',negatives:'否定对象',searchTerms:'搜索词',placements:'广告位',products:'商品' })) {
    const columns=tableColumns(view);
    assert.equal(new Set(columns.map(column=>column.key)).size,columns.length);
    assert.equal(columns.find(column=>column.key==='name').label,name);
  }
  assert.ok(tableColumns('placements').some(column=>column.label==='广告活动竞价策略'));
  assert.ok(tableColumns('targets').some(column=>column.key==='targetImage'));
  assert.ok(tableColumns('targets').some(column=>column.key==='ownImages'));
});
test('ASIN target image belongs to target while owned images follow the advertising group', () => {
  const data=createDemoData(), target=data.targets.find(row=>row.id==='pt1');
  const result=projectTableRow(data,target,'targets');
  assert.equal(result.targetProduct.asin,'B0D7BX1R42');
  assert.ok(result.ownProducts.length>0);
  assert.notEqual(result.targetProduct.asin,result.ownProducts[0].asin);
  assert.equal(result.targetProduct.imageKey,'bottle-blue');
  assert.equal(result.ownProducts[0].imageKey,'bottle-black');
});
test('automatic and category targets do not invent a single target ASIN', () => {
  const data=createDemoData();
  for(const id of ['auto0','pt2'])assert.equal(projectTableRow(data,data.targets.find(row=>row.id===id),'targets').targetProduct,null);
});
test('share columns use the filtered currency-normalized totals', () => {
  const row={currency:'GBP',spend:10,sales:40,clicks:20};
  const context={currency:'USD',rates:{USD:1,GBP:1.25},totals:{spend:50,sales:100,clicks:100}};
  assert.equal(metricValue(row,'spendShare',context),25);
  assert.equal(metricValue(row,'salesShare',context),50);
  assert.equal(metricValue(row,'clickShare',context),20);
  assert.equal(metricValue(row,'ctr',context),null);
});
test('sample data covers archived branches, portfolios and every product thumbnail', () => {
  const data=createDemoData();
  assert.ok(data.campaigns.some(row=>row.status==='archived'));
  assert.ok(data.adGroups.some(row=>row.status==='archived'));
  assert.ok(data.portfolios.length>0);
  for(const row of data.ads)assert.ok(projectTableRow(data,row,'ads').ownProducts.every(product=>product.imageKey));
  for(const view of ['campaigns','adGroups','ads','keywords','targets','placements']) {
    const row=rowsForRange(data,{storeId:'us'},view,data.range)[0];
    assert.equal(typeof row.directSales,'number');assert.equal(typeof row.directOrders,'number');
  }
});
test('CSV columns match displayed table headings and preserve target versus promoted product',()=>{
  const data=createDemoData(),rows=data.targets.filter(row=>row.id==='pt1');
  const result=tableExportRows(data,rows,'targets',{currency:'USD',rates:data.rates,totals:{clicks:110,spend:90,sales:370}});
  assert.equal(result.headers.length,result.records[0].length);
  assert.deepEqual(result.headers,['店铺','币种',...tableColumns('targets').filter(column=>column.key!=='actions').map(column=>column.label)]);
  assert.equal(result.records[0][result.headers.indexOf('定投目标商品（图片）')],'B0D7BX1R42');
  assert.ok(result.records[0][result.headers.indexOf('我的推广商品（图片）')].includes('B0C8N4P2K7'));
});
