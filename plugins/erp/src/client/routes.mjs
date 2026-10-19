import {localDate} from '../shared/dates.mjs';
import {availableStock} from '../shared/inventory.mjs';
const specs={
 products:[['products','产品列表',2],['brands','品牌列表',2],['pairing','产品配对',2],['product-detail','产品详情',3,'products'],['product-new','新增产品',3,'products'],['product-variants','新增多属性产品',3,'products'],['brand-detail','品牌详情',3,'brands'],['brand-new','新增品牌',3,'brands'],['pair-detail','配对详情',3,'pairing'],['pair-new','新增配对',3,'pairing']],
 procurement:[['purchases','采购单',2],['suppliers','供应商管理',2],['purchase-detail','采购单详情',3,'purchases'],['purchase-new','新建采购单',3,'purchases'],['purchase-receipt','到货登记',3,'purchases'],['purchase-payment','付款记录',3,'purchases'],['supplier-detail','供应商详情',3,'suppliers'],['supplier-new','新增供应商',3,'suppliers'],['supplier-edit','编辑供应商',3,'suppliers']],
 orders:[['orders','销售订单',2],['order-detail','订单详情',3,'orders'],['order-fees','订单费用',3,'orders'],['order-shipping','收货与物流',3,'orders'],['order-notes','备注与标记',3,'orders']],
 warehouse:[['warehouse-home','仓库管理',1],['locations','仓位管理',2],['warehouses','仓库列表',2],['location-detail','仓位详情',3,'locations'],['warehouse-detail','仓库明细',3,'warehouses'],['warehouse-ledger','仓库流水',3,'warehouses'],['movement-home','出入库工作台',2],['outbound','出库单',3,'movement-home'],['inbound','入库单',3,'movement-home'],['stocktake','盘点单',3,'movement-home'],['receipts','收货单',3,'movement-home'],['outbound-detail','出库单详情',3,'outbound'],['inbound-detail','入库单详情',3,'inbound'],['stocktake-detail','盘点单详情',3,'stocktake'],['receipts-detail','收货单详情',3,'receipts']],
 inventory:[['inventory-overview','库存概览',2],['inventory','库存明细',2],['sku-detail','SKU 库存详情',3,'inventory'],['warehouse-detail','仓库库存详情',3,'inventory'],['inventory-ledger','库存流水',3,'inventory'],['inventory-transit','在途明细',3,'inventory'],['inventory-alerts','库存预警设置',3,'inventory']],
 fba:[['fba-inventory','FBA 库存明细',2],['fba-detail','FBA 商品详情',3,'fba-inventory']],
 logistics:[['carriers','物流商管理',2],['carrier-detail','物流商详情',3,'carriers'],['channels','物流渠道',2],['channel-detail','渠道详情',3,'channels'],['estimate','头程运费测算',2]],
 settings:[['connection','连接与同步',2]],
};
export const routes=[{module:'home',id:'home',title:'首页',level:1},...Object.entries(specs).flatMap(([module,rows])=>rows.map(([id,title,level,parent])=>({module,id,title,level,parent})))];
export const menus=[{id:'products',title:'产品管理',module:'products',items:['products','brands','pairing']},{id:'procurement',title:'采购',module:'procurement',items:['purchases','suppliers']},{id:'orders',title:'订单',module:'orders',items:['orders']},{id:'local',title:'本地仓库',scope:'local',items:[['inventory','inventory-overview'],['inventory','inventory'],['warehouse','warehouses'],['warehouse','locations'],['warehouse','movement-home']]},{id:'overseas',title:'海外仓库',scope:'overseas',items:[['inventory','inventory-overview'],['inventory','inventory'],['warehouse','warehouses'],['inventory','inventory-transit'],['fba','fba-inventory']]},{id:'logistics',title:'物流',module:'logistics',items:['carriers','channels','estimate']}];
export const movements=['outbound','inbound','stocktake','receipts'];
/**
 * Return the business menu routes, including local movement pages and explicit warehouse scopes.
 * @returns Business groups with their navigable routes and warehouse scopes.
 */
export function businessNavigation(){
 return menus.map(menu=>({id:menu.id,title:menu.title,items:menu.items.flatMap(item=>{
  const [module,route]=Array.isArray(item)?item:[menu.module,item];
  const target={module,route,...(menu.scope?{scope:menu.scope}:module==='fba'?{scope:'overseas'}:{})};
  const entry={id:routeKey(target),title:routes.find(row=>row.module===module&&row.id===route).title,target};
  return [entry,...(route==='movement-home'?movements.map(kind=>{
   const target={module:'warehouse',route:kind,scope:'local'};
   return {id:routeKey(target),title:routes.find(row=>row.module==='warehouse'&&row.id===kind).title,target};
  }):[])];
 })}));
}
export const routeInfo=t=>routes.find(r=>r.module===t.module&&r.id===t.route)||routes[0];
export function normalizeRoute(t={}){
 if(t.module==='warehouse'&&t.scope==='overseas'&&!['warehouse-home','warehouses','warehouse-detail','warehouse-ledger'].includes(t.route))return {module:'warehouse',route:'warehouses',scope:'overseas'};
 if(!routes.some(r=>r.module===t.module&&r.id===t.route))return {module:'home',route:'home'};
 return {...t,...(['inventory','warehouse'].includes(t.module)?{scope:['local','overseas'].includes(t.scope)?t.scope:'local'}:t.module==='fba'?{scope:'overseas'}:{})};
}
export function routeKey(t){return [t.module,t.route,t.scope||'',typeof t.entity==='object'?JSON.stringify(t.entity):t.entity||''].join('|');}
export const isOverseas=w=>w?.scope==='overseas'||['overseas','海外仓'].includes(w?.type);
export function warehouseRows(business,scope){return (business.warehouses||[]).filter(w=>scope==='overseas'?isOverseas(w):!isOverseas(w));}
export function stockRows(business,scope){const ids=new Set(warehouseRows(business,scope).map(w=>w.id));return (business.stocks||[]).filter(s=>ids.has(s.warehouseId));}
export function platformRows(cache,resource,storeId){return Object.values(cache?.stores||{}).filter(s=>!storeId||s.id===storeId).flatMap(s=>(s[resource]||[]).map(r=>({...r,storeId:s.id,store:s.name||s.id,marketplace:s.marketplace||'US'})));}
export function pairFor(pairs,row){const platformId=row.platformId||row.id||row.msku||row.asin,sku=row.sellerSku||row.sku||row.msku;return (pairs||[]).find(p=>p.storeId===row.storeId&&(p.platformId===platformId||(sku&&(p.sellerSku===sku||p.platformId===`${row.storeId}:products:${sku}`))));}
export function homeMetrics(b={},cache={},filter={}){
 const products=(b.products||[]).filter(p=>!filter.owner||p.owner===filter.owner);
 const skus=new Set(products.map(p=>p.sku));
 const orders=platformRows(cache,'orders',filter.storeId).filter(o=>{
  const date=localDate(o.ordered||o.date||o.purchaseDate||o.createdAt);
  return (!filter.from||date>=filter.from)&&(!filter.to||date<=filter.to)&&(!filter.currency||o.currency===filter.currency)&&(!filter.owner||(o.items||[]).some(i=>skus.has(i.sku)||skus.has(pairFor(b.pairs,{...i,storeId:o.storeId})?.sku)));
 });
 const salesRows=orders.filter(o=>Number.isFinite(Number(o.total??o.amount??o.orderTotal))&&(o.total??o.amount??o.orderTotal)!=null);
 const stocks=(b.stocks||[]).filter(s=>(!filter.warehouseId||s.warehouseId===filter.warehouseId)&&(!filter.storeId||s.storeId===filter.storeId)&&(!filter.owner||skus.has(s.sku)));
 const sales=salesRows.length?salesRows.reduce((s,o)=>s+Number(o.total??o.amount??o.orderTotal),0):null;
 const byDay={};for(const o of salesRows){const d=localDate(o.ordered||o.date||o.purchaseDate||o.createdAt);byDay[d]=(byDay[d]||0)+Number(o.total??o.amount??o.orderTotal);}
 const rank={};for(const o of orders)for(const i of o.items||[]){const sku=pairFor(b.pairs,{...i,storeId:o.storeId})?.sku||i.sku||i.msku||i.asin||'未配对';rank[sku]=(rank[sku]||0)+Number(i.quantity??i.qty??0);}
 const purchases=(b.purchases||[]).filter(p=>!['已完成','已作废'].includes(p.status)&&(!filter.warehouseId||p.warehouseId===filter.warehouseId)&&(!filter.owner||p.owner===filter.owner||p.buyer===filter.owner)&&(!filter.storeId||p.storeId===filter.storeId));
 return {orders,orderCount:orders.length||null,sales,available:stocks.length?stocks.reduce((s,r)=>s+availableStock(r),0):null,stocks,purchases,trend:Object.entries(byDay).sort().map(([date,value])=>({date,value})),rank:Object.entries(rank).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([sku,quantity])=>({sku,quantity})),reminders:(b.reminders||[]).filter(r=>r.enabled!==false&&(!filter.storeId||!r.storeId||r.storeId===filter.storeId)&&(!filter.warehouseId||r.warehouseId===filter.warehouseId)&&(!filter.owner||skus.has(r.sku))),transits:(b.transits||[]).filter(r=>(!filter.warehouseId||r.warehouseId===filter.warehouseId)&&(!filter.storeId||r.storeId===filter.storeId))};
}
