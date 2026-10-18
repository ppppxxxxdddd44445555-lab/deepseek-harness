import test from 'node:test';import assert from 'node:assert/strict';import {emptyBusiness,applyOperation} from '../src/host/business.mjs';
const op=(s,operation)=>applyOperation(s,{expectedRevision:s.revision,operation});
function base(){let s=emptyBusiness();for(const sku of ['A','B'])s=op(s,{type:'upsert',collection:'products',record:{id:sku,sku,name:sku}});s=op(s,{type:'upsert',collection:'warehouses',record:{id:'w',name:'W',type:'local'}});s=op(s,{type:'upsert',collection:'locations',record:{id:'l',name:'L',warehouseId:'w'}});s=op(s,{type:'upsert',collection:'stocks',record:{id:'s',sku:'A',warehouseId:'w',locationId:'l',quantity:10,locked:0}});return s;}
test('a product SKU cannot be renamed away from existing inventory and documents',()=>{const s=base();assert.throws(()=>op(s,{type:'upsert',collection:'products',record:{...s.products[0],sku:'NEW'}}),/SKU.*关联/);});
test('a position with inventory cannot be deleted',()=>{const s=base();assert.throws(()=>op(s,{type:'delete',collection:'locations',id:'l'}),/仓位.*库存/);});
test('linked inbound SKU must appear in its purchase and use the purchase warehouse',()=>{let s=base();s=op(s,{type:'upsert',collection:'suppliers',record:{id:'su',name:'S'}});s=op(s,{type:'upsert',collection:'purchases',record:{id:'po',supplierId:'su',warehouseId:'w',items:[{sku:'A',quantity:5,price:1}]}});s=op(op(s,{type:'purchaseAction',action:'submit',ids:['po']}),{type:'purchaseAction',action:'place',ids:['po']});s=op(s,{type:'receivePurchase',id:'po',quantity:2});assert.throws(()=>op(s,{type:'upsert',collection:'movements',record:{id:'m',kind:'inbound',sku:'B',warehouseId:'w',quantity:2,purchaseId:'po'}}),/采购单.*SKU/);});
test('confirmation rejects numeric overflow instead of persisting a null inventory quantity',()=>{let s=emptyBusiness();s=op(s,{type:'upsert',collection:'products',record:{id:'p',sku:'A',name:'A'}});s=op(s,{type:'upsert',collection:'warehouses',record:{id:'w',name:'W',type:'local'}});s=op(s,{type:'upsert',collection:'stocks',record:{id:'s',sku:'A',warehouseId:'w',quantity:1e308,locked:0}});s=op(s,{type:'upsert',collection:'movements',record:{id:'m',kind:'inbound',warehouseId:'w',sku:'A',quantity:1e308}});assert.throws(()=>op(s,{type:'confirmMovement',id:'m'}),/数量.*范围/);});
test('a channel referenced by saved estimates is retained',()=>{let s=emptyBusiness();s=op(s,{type:'upsert',collection:'carriers',record:{id:'c',name:'C'}});s=op(s,{type:'upsert',collection:'channels',record:{id:'ch',name:'CH',carrierId:'c'}});s=op(s,{type:'upsert',collection:'quotes',record:{id:'q',name:'Q',channelId:'ch'}});assert.throws(()=>op(s,{type:'delete',collection:'channels',id:'ch'}),/测算/);});

function purchaseBase(items=[{sku:'B',quantity:5,price:2}]){let s=base();s=op(s,{type:'upsert',collection:'suppliers',record:{id:'su',name:'Supplier'}});s=op(s,{type:'upsert',collection:'purchases',record:{id:'po',supplierId:'su',warehouseId:'w',items}});return op(op(s,{type:'purchaseAction',action:'submit',ids:['po']}),{type:'purchaseAction',action:'place',ids:['po']});}
test('unstocked products referenced by pending documents or purchases cannot be deleted',()=>{
 let s=purchaseBase();assert.throws(()=>op(s,{type:'delete',collection:'products',id:'B'}),/产品.*单据|产品.*采购/);
 s=base();s=op(s,{type:'upsert',collection:'movements',record:{id:'m',kind:'inbound',warehouseId:'w',sku:'B',quantity:1}});assert.throws(()=>op(s,{type:'delete',collection:'products',id:'B'}),/产品.*单据/);
});
test('product delete and SKU rename retain in-transit and warning references',()=>{
 for(const [collection,record] of [['transits',{id:'tr',sku:'B',warehouseId:'w',quantity:1}],['reminders',{id:'re',sku:'B',warehouseId:'w',safetyStock:2}]]){
  const s=op(base(),{type:'upsert',collection,record});assert.throws(()=>op(s,{type:'delete',collection:'products',id:'B'}),/产品.*关联/);assert.throws(()=>op(s,{type:'upsert',collection:'products',record:{...s.products.find(p=>p.id==='B'),sku:'NEW'}}),/SKU.*关联/);
 }
});
test('warehouse deletion retains purchase, transit and warning records without inventory',()=>{
 for(const collection of ['purchases','transits','reminders']){
  let s=base();s=op(s,{type:'upsert',collection:'warehouses',record:{id:'w2',name:'Other',type:'local'}});s=op(s,{type:'upsert',collection:'suppliers',record:{id:'su',name:'Supplier'}});
  const record=collection==='purchases'?{id:'ref',supplierId:'su',warehouseId:'w2',items:[{sku:'B',quantity:2,price:1}]}:collection==='transits'?{id:'ref',sku:'B',warehouseId:'w2',quantity:2}:{id:'ref',sku:'B',warehouseId:'w2',safetyStock:2};
  s=op(s,{type:'upsert',collection,record});assert.throws(()=>op(s,{type:'delete',collection:'warehouses',id:'w2'}),/仓库.*关联/);
 }
});
test('local warehouse cannot be changed to overseas while positions or documents exist',()=>{
 const s=base();assert.throws(()=>op(s,{type:'upsert',collection:'warehouses',record:{...s.warehouses[0],type:'overseas'}}),/仓库.*类型|仓库.*范围/);
 assert.throws(()=>op(s,{type:'upsert',collection:'warehouses',record:{...s.warehouses[0],scope:'overseas'}}),/仓库.*范围|仓库.*类型/);
});
test('overseas scope cannot create local positions or movements through an alternate type field',()=>{
 let s=base();s=op(s,{type:'upsert',collection:'warehouses',record:{id:'o',name:'Overseas',scope:'overseas'}});
 assert.throws(()=>op(s,{type:'upsert',collection:'locations',record:{id:'ol',name:'Hidden',warehouseId:'o'}}),/海外仓/);
 assert.throws(()=>op(s,{type:'upsert',collection:'movements',record:{id:'om',kind:'inbound',warehouseId:'o',sku:'A',quantity:1}}),/海外仓/);
});
test('stock identity and used position warehouse cannot be moved away from historical references',()=>{
 let s=base();s=op(s,{type:'upsert',collection:'warehouses',record:{id:'w2',name:'Other',type:'local'}});
 for(const patch of [{sku:'B'},{warehouseId:'w2',locationId:''},{locationId:''}])assert.throws(()=>op(s,{type:'upsert',collection:'stocks',record:{...s.stocks[0],...patch}}),/库存.*身份|库存.*编码|库存.*位置/);
 assert.throws(()=>op(s,{type:'upsert',collection:'locations',record:{...s.locations[0],warehouseId:'w2'}}),/仓位.*关联|仓位.*仓库/);
});
test('transit and warning records require valid warehouse, SKU and nonnegative quantities',()=>{
 const s=base();for(const collection of ['transits','reminders']){
  const valid=collection==='transits'?{id:'t',warehouseId:'w',sku:'B',quantity:2}:{id:'r',warehouseId:'w',sku:'B',safetyStock:2};
  for(const patch of [{warehouseId:'missing'},{sku:'missing'},collection==='transits'?{quantity:-2}:{safetyStock:-2}])assert.throws(()=>op(s,{type:'upsert',collection,record:{...valid,...patch}}),/仓库|SKU|数量|安全库存/);
 }
});
test('purchases with receipts, payments or linked documents cannot be deleted',()=>{
 for(const action of ['receive','pay','movement']){
  let s=purchaseBase();if(action==='receive')s=op(s,{type:'receivePurchase',id:'po',quantity:1});if(action==='pay')s=op(s,{type:'payPurchase',id:'po',amount:1});if(action==='movement')s=op(s,{type:'upsert',collection:'movements',record:{id:'m',kind:'inbound',warehouseId:'w',sku:'B',quantity:1,purchaseId:'po'}});
  assert.throws(()=>op(s,{type:'delete',collection:'purchases',id:'po'}),/采购单.*记录|采购单.*关联/);
 }
});
test('cancelled purchases cannot receive goods or payments and edited totals cannot fall below payments',()=>{
 let s=purchaseBase();s=op(s,{type:'purchaseAction',action:'void',ids:['po']});
 assert.throws(()=>op(s,{type:'receivePurchase',id:'po',quantity:1}),/作废/);assert.throws(()=>op(s,{type:'payPurchase',id:'po',amount:1}),/作废/);
 s=purchaseBase();s=op(s,{type:'payPurchase',id:'po',amount:8});assert.throws(()=>op(s,{type:'upsert',collection:'purchases',record:{...s.purchases[0],discount:5}}),/已付款|已付/);
 assert.throws(()=>op(s,{type:'upsert',collection:'purchases',record:{...s.purchases[0],status:'made-up'}}),/采购状态/);
});
test('linked inbound cannot exceed the ordered quantity of its individual SKU',()=>{
 let s=purchaseBase([{sku:'A',quantity:5,price:1},{sku:'B',quantity:95,price:1}]);s=op(s,{type:'receivePurchase',id:'po',quantity:100});
 s=op(s,{type:'upsert',collection:'movements',record:{id:'a',kind:'inbound',warehouseId:'w',sku:'A',quantity:6,purchaseId:'po'}});
 assert.throws(()=>op(s,{type:'confirmMovement',id:'a'}),/SKU.*采购量|采购.*SKU.*数量/);
 assert.equal(s.stocks[0].quantity,10);assert.equal(s.ledger.length,0);
});
test('local platform notes have an immutable store-scoped source identity and valid resource',()=>{
 let s=base();const record={id:'n1',storeId:'S',resource:'orders',sourceId:'S:orders:O',note:'local'};s=op(s,{type:'upsert',collection:'notes',record});
 assert.throws(()=>op(s,{type:'upsert',collection:'notes',record:{...record,id:'n2'}}),/备注.*存在|备注.*重复/);
 assert.throws(()=>op(s,{type:'upsert',collection:'notes',record:{...record,storeId:'Other'}}),/备注.*来源|备注.*身份/);
 assert.throws(()=>op(s,{type:'upsert',collection:'notes',record:{...record,id:'bad',resource:'products'}}),/备注.*类型|备注.*来源/);
 const other=op(s,{type:'upsert',collection:'notes',record:{...record,id:'n3',storeId:'Other'}});assert.equal(other.notes.length,2);
});
