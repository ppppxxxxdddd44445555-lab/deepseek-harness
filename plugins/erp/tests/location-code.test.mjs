import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyBusiness,applyOperation} from '../src/host/business.mjs';
const save=(s,collection,record)=>applyOperation(s,{expectedRevision:s.revision,operation:{type:'upsert',collection,record}});
test('custom warehouse codes ignore surrounding whitespace and remain unique within their warehouse',()=>{
 let s=save(emptyBusiness(),'warehouses',{id:'w',name:'仓库',type:'local'});
 s=save(s,'locations',{id:'one',name:'一号位',warehouseId:'w',code:' A-01 '});
 assert.equal(s.locations[0].code,'A-01');
 assert.throws(()=>save(s,'locations',{id:'two',name:'二号位',warehouseId:'w',code:'A-01'}),/编码已存在/);
});
test('changing a business code preserves the internal identity used by inventory and documents',()=>{
 let s=save(emptyBusiness(),'warehouses',{id:'w',name:'仓库',type:'local'});
 s=save(s,'products',{id:'p',name:'商品',sku:'SKU'});
 s=save(s,'locations',{id:'loc',name:'仓位',warehouseId:'w',code:'A-01'});
 s=save(s,'stocks',{id:'stock',warehouseId:'w',locationId:'loc',sku:'SKU',quantity:5,locked:0});
 s=save(s,'movements',{id:'movement',kind:'inbound',warehouseId:'w',locationId:'loc',sku:'SKU',quantity:1});
 s=save(s,'locations',{...s.locations[0],code:'B-02'});
 assert.equal(s.locations[0].id,'loc');assert.equal(s.stocks[0].locationId,'loc');assert.equal(s.movements[0].locationId,'loc');
});
