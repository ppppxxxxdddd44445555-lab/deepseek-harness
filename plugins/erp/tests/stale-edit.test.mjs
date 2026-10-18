import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyBusiness,applyOperation} from '../src/host/business.mjs';
const T1='2026-10-15T01:00:00.000Z',T2='2026-10-15T02:00:00.000Z',T3='2026-10-15T03:00:00.000Z';
const apply=(state,operation,now=T1)=>applyOperation(state,{expectedRevision:state.revision,operation},{now});
const conflict=error=>error.code==='revision-conflict';
function purchaseState(){let s=emptyBusiness();for(const [collection,record] of [['products',{id:'p',name:'Product',sku:'A'}],['suppliers',{id:'su',name:'Supplier',contact:'Original'}],['warehouses',{id:'w',name:'Warehouse',type:'local'}],['stocks',{id:'stock',warehouseId:'w',sku:'A',quantity:10,locked:0}],['purchases',{id:'po',supplierId:'su',warehouseId:'w',items:[{sku:'A',quantity:10,price:2}],note:'Original'}]])s=apply(s,{type:'upsert',collection,record});return apply(apply(s,{type:'purchaseAction',action:'submit',ids:['po']}),{type:'purchaseAction',action:'place',ids:['po']});}
test('an old form cannot overwrite the same record even when it sends the latest global revision',()=>{
 let s=purchaseState();const oldForm=structuredClone(s.suppliers[0]);s=apply(s,{type:'upsert',collection:'suppliers',record:{...s.suppliers[0],contact:'Saved in tab B'}},T2);const before=structuredClone(s);
 assert.throws(()=>apply(s,{type:'upsert',collection:'suppliers',record:{...oldForm,name:'Old form from tab A'}},T3),conflict);
 assert.deepEqual(s,before);assert.equal(s.suppliers[0].contact,'Saved in tab B');
});
test('a fresh full record stamp may save normally',()=>{
 let s=purchaseState();s=apply(s,{type:'upsert',collection:'suppliers',record:{...s.suppliers[0],contact:'Tab B'}},T2);s=apply(s,{type:'upsert',collection:'suppliers',record:{...s.suppliers[0],contact:'Fresh tab A'}},T3);
 assert.equal(s.suppliers[0].contact,'Fresh tab A');assert.equal(s.suppliers[0].updated,T3);
});
test('arrival and payment operations update the purchase stamp and reject old editor drafts',()=>{
 for(const operation of [{type:'receivePurchase',id:'po',quantity:1},{type:'payPurchase',id:'po',amount:1}]){
  let s=purchaseState();const oldForm=structuredClone(s.purchases[0]);s=apply(s,operation,T2);assert.equal(s.purchases[0].updated,T2);assert.throws(()=>apply(s,{type:'upsert',collection:'purchases',record:{...oldForm,note:'Stale metadata'}},T3),conflict);
 }
});
test('stock confirmation stamps the movement and only changed buckets, while retry remains idempotent',()=>{
 let s=purchaseState();s=apply(s,{type:'upsert',collection:'movements',record:{id:'m',kind:'inbound',warehouseId:'w',sku:'A',quantity:2}});s=apply(s,{type:'confirmMovement',id:'m'},T2);
 assert.equal(s.movements[0].updated,T2);assert.equal(s.stocks[0].updated,T2);assert.equal(s.stocks[0].quantity,12);assert.equal(s.ledger.length,1);
 const revision=s.revision;s=apply(s,{type:'confirmMovement',id:'m'},T3);assert.equal(s.revision,revision);assert.equal(s.movements[0].updated,T2);assert.equal(s.stocks[0].updated,T2);
});
test('receipt confirmation stamps its own document and purchase without changing inventory',()=>{
 let s=purchaseState();s=apply(s,{type:'upsert',collection:'movements',record:{id:'r',kind:'receipts',warehouseId:'w',sku:'A',quantity:1,purchaseId:'po'}});s=apply(s,{type:'confirmMovement',id:'r'},T2);
 assert.equal(s.movements[0].updated,T2);assert.equal(s.purchases[0].updated,T2);assert.equal(s.stocks[0].updated,T1);assert.equal(s.stocks[0].quantity,10);assert.equal(s.ledger.length,0);
});
