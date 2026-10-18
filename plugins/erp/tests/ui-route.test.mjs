import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {importDependency,requireDependency as require} from '../scripts/dependencies.mjs';
const {build}=await importDependency('esbuild');

test('overseas cannot address hidden location or movement pages even by direct navigation', async()=>{
  const {normalizeRoute}=await import('../src/client/routes.mjs');
  for(const route of ['locations','location-detail','movement-home','outbound','inbound-detail','stocktake','receipts-detail']) {
    assert.deepEqual(normalizeRoute({module:'warehouse',route,scope:'overseas',entity:'SECRET'}),{module:'warehouse',route:'warehouses',scope:'overseas'});
  }
  assert.equal(normalizeRoute({module:'warehouse',route:'outbound',scope:'local'}).route,'outbound');
});

test('tabs preserve independent draft identities across modules and warehouse scope', async()=>{
  const {routeKey}=await import('../src/client/routes.mjs');
  const keys=['local','overseas'].map(scope=>routeKey({module:'inventory',route:'sku-detail',scope,entity:'SKU-A'}));
  assert.notEqual(keys[0],keys[1]);
  assert.notEqual(routeKey({module:'warehouse',route:'warehouse-detail',entity:'W1'}),routeKey({module:'inventory',route:'warehouse-detail',entity:'W1'}));
});

test('store data sources remain isolated while local edits do not replace upstream identity', async()=>{
  const {platformRows,pairFor}=await import('../src/client/routes.mjs');
  const cache={stores:{S1:{id:'S1',name:'店铺一',marketplace:'US',orders:[{id:'O',total:7}]},S2:{id:'S2',name:'店铺二',marketplace:'US',orders:[{id:'O',total:9}]}}};
  assert.equal(platformRows(cache,'orders','S1')[0].total,7);
  assert.equal(platformRows(cache,'orders','S2')[0].storeId,'S2');
  assert.deepEqual(pairFor([{storeId:'S1',platformId:'M',sku:'A'},{storeId:'S2',platformId:'M',sku:'B'}],{storeId:'S2',id:'M'}).sku,'B');
});

test('home metrics only use selected real records and never turn unknown sales into zero', async()=>{
  const {homeMetrics}=await import('../src/client/routes.mjs');
  const business={warehouses:[{id:'W',scope:'local'}],stocks:[{warehouseId:'W',storeId:'S',sku:'A',quantity:10,locked:2}],products:[{sku:'A',owner:'王',cost:2}],purchases:[],reminders:[],transits:[]};
  const cache={stores:{S:{id:'S',name:'S',marketplace:'US',orders:[{id:'1',ordered:'2026-10-14',total:20,currency:'USD',items:[{sku:'A',quantity:2}]},{id:'2',ordered:'2026-10-01',total:5,currency:'USD',items:[{sku:'A',quantity:1}]}]}}};
  const m=homeMetrics(business,cache,{storeId:'S',from:'2026-10-14',to:'2026-10-14',owner:'王',warehouseId:'W',currency:'USD'});
  assert.equal(m.orderCount,1);assert.equal(m.sales,20);assert.equal(m.available,8);
  assert.equal(homeMetrics(business,{stores:{}},{}).sales,null);
});

test('saved overseas type does not leak overseas stock into the local scope', async()=>{
 const {warehouseRows,stockRows}=await import('../src/client/routes.mjs');
 const b={warehouses:[{id:'L',type:'local'},{id:'O',type:'overseas'}],stocks:[{warehouseId:'L',sku:'A',quantity:3},{warehouseId:'O',sku:'A',quantity:9}]};
 assert.deepEqual(warehouseRows(b,'overseas').map(w=>w.id),['O']);
 assert.deepEqual(stockRows(b,'local').map(s=>s.quantity),[3]);
});

test('order items and FBA rows resolve local SKU through store-scoped platform product identities',async()=>{
 const {pairFor}=await import('../src/client/routes.mjs');
 const pairs=[{storeId:'S',platformId:'S:products:US-SKU',sku:'LOCAL-A',sellerSku:'US-SKU'},{storeId:'T',platformId:'T:products:US-SKU',sku:'LOCAL-B',sellerSku:'US-SKU'}];
 assert.equal(pairFor(pairs,{storeId:'S',sku:'US-SKU'})?.sku,'LOCAL-A');
 assert.equal(pairFor(pairs,{storeId:'T',id:'T:fba:US-SKU:FNSKU',sku:'US-SKU'})?.sku,'LOCAL-B');
});

test('locale preserves persisted status values and unknown source text',async()=>{
 const bundle=await build({entryPoints:[fileURLToPath(new URL('../src/client/react-localized.jsx',import.meta.url))],bundle:true,write:false,format:'cjs',platform:'node',external:['react'],logLevel:'silent'});
 const module={exports:{}};new Function('require','module','exports',bundle.outputFiles[0].text)(require,module,module.exports);
 const {default:R,TranslationContext}=module.exports,React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
 const html=renderToStaticMarkup(React.createElement(TranslationContext.Provider,{value:label=>label==='在售'?'For sale':undefined},R.createElement('div',null,R.createElement('select',null,R.createElement('option',null,'在售')),R.createElement('p',null,'真实产品名称'))));
 assert.match(html,/value="在售">For sale/);
 assert.match(html,/真实产品名称/);
});
