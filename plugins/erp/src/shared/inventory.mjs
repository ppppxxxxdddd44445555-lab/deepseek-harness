import {localDate} from './dates.mjs';
export const isOverseas=w=>w?.scope==='overseas'||['overseas','海外仓'].includes(w?.type);
export const availableStock=r=>Number(r.quantity||0)-Number(r.locked||0)-Number(r.defective||0)-Number(r.pendingQuality||0);
export const stockObjectKey=r=>JSON.stringify([r.sku,r.warehouseId,r.storeId||'']);
export const stockBucketKey=r=>JSON.stringify([r.sku,r.warehouseId,r.locationId||'',r.storeId||'',r.batch||'']);
export const transitActive=r=>['在途','运输中','已发运','待入库','已到达'].includes(r.status);
export function transitQuantity(rows,f={}){return (rows||[]).filter(r=>transitActive(r)&&(!f.sku||r.sku===f.sku)&&(!f.warehouseId||(r.warehouseId||r.targetWarehouseId)===f.warehouseId)&&(!f.storeId||r.storeId===f.storeId)).reduce((n,r)=>n+Number(r.quantity||0),0);}
export function stockWarning(r,rule){if(!rule||rule.enabled===false)return '未启用';return Number(r.quantity)===0?'缺货':Number(r.available)<Number(rule.safetyStock??rule.minimum??0)?'低库存':'正常';}
export function locationMetrics(l,stocks){const rows=stocks.filter(r=>r.warehouseId===l.warehouseId&&r.locationId===l.id),used=rows.reduce((n,r)=>n+Number(r.quantity||0),0),capacity=l.capacity==null?null:Number(l.capacity);return {used,capacity,remaining:capacity==null?null:Math.max(0,capacity-used),percent:capacity?Math.min(100,used/capacity*100):null,occupancy:used===0?'空闲':capacity!=null&&used>=capacity?'已满':'已占用',skus:new Set(rows.map(r=>r.sku)).size};}
function aggregate(members,id){
 const r={...members[0],id,_members:members};
 for(const key of ['quantity','available','locked','defective','pendingQuality'])r[key]=members.reduce((n,m)=>n+Number(m[key]||0),0);
 for(const key of ['sourceIds','batches','stores','warehouses'])r[key]=[...new Set(members.flatMap(m=>m[key]))];
 r.warehouseName=[...new Set(members.map(m=>m.warehouseName))].join(' / ');
 r.storeId=r.stores.length===1?r.stores[0]:'';
 r.receivedAt=members.map(m=>m.receivedAt).filter(Boolean).sort().at(-1)||'';
 const objects=[...new Map(members.map(m=>[stockObjectKey(m),m])).values()];
 r.inTransit=objects.reduce((n,m)=>n+m.inTransit,0);
 r.warning=objects.some(m=>m.warning==='缺货')?'缺货':objects.some(m=>m.warning==='低库存')?'低库存':objects.some(m=>m.warning==='正常')?'正常':'未启用';
 r.warnings=objects.filter(m=>['缺货','低库存'].includes(m.warning)).length;
 r.safetyStock=objects.length===1?objects[0].safetyStock:null;
 return r;
}
export function inventoryRows(b,scope='local',options={}){
 const warehouses=(b.warehouses||[]).filter(w=>isOverseas(w)===(scope==='overseas')),ids=new Set(warehouses.map(w=>w.id));
 const raw=(b.stocks||[]).filter(r=>ids.has(r.warehouseId)).map(r=>{const p=(b.products||[]).find(p=>p.sku===r.sku)||{},w=warehouses.find(w=>w.id===r.warehouseId);return {...p,...r,id:r.id,name:p.name||r.sku,category:p.category,attribute:p.attribute,owner:p.owner,warehouseName:w.name,country:w.country,warehouseType:isOverseas(w)?'海外仓':'本地仓',available:availableStock(r),defective:Number(r.defective||0),pendingQuality:Number(r.pendingQuality||0),locked:Number(r.locked||0),storeId:r.storeId||'',receivedAt:r.receivedAt||r.received||'',sourceIds:[r.id],batches:r.batch?[r.batch]:[],stores:[r.storeId||''],warehouses:[r.warehouseId]};});
 for(const r of raw){const related=raw.filter(m=>stockObjectKey(m)===stockObjectKey(r)),rule=(b.reminders||[]).find(v=>v.sku===r.sku&&v.warehouseId===r.warehouseId&&(v.storeId||'')===r.storeId)||(b.reminders||[]).find(v=>v.sku===r.sku&&v.warehouseId===r.warehouseId&&!v.storeId);r.warning=stockWarning({quantity:related.reduce((n,m)=>n+Number(m.quantity),0),available:related.reduce((n,m)=>n+m.available,0)},rule);r.safetyStock=rule?.safetyStock??rule?.minimum;r.warnings=['缺货','低库存'].includes(r.warning)?1:0;r.inTransit=(b.transits||[]).filter(t=>t.sku===r.sku&&(t.warehouseId||t.targetWarehouseId)===r.warehouseId&&(t.storeId||'')===r.storeId&&transitActive(t)).reduce((n,t)=>n+Number(t.quantity||0),0);}
 if(!options.merge&&options.mode!=='sku')return raw;
 const groups=new Map();for(const r of raw){const key=options.mode==='sku'?r.sku:stockObjectKey(r);groups.set(key,[...(groups.get(key)||[]),r]);}
 return [...groups].map(([id,members])=>aggregate(members,id));
}
export function filterInventory(rows,f={}){
 const q=String(f.query||'').trim().toLowerCase();
 const matches=r=>(!f.missingDates||!r.receivedAt)&&['sku','warehouseId','storeId','country','category','owner','attribute','warehouseType','warning'].every(k=>!f[k]||r[k]===f[k])&&(!f.hideZero||Number(r.quantity)!==0)&&(!f.from||localDate(r.receivedAt)>=f.from)&&(!f.to||(!!r.receivedAt&&localDate(r.receivedAt)<=f.to))&&(!q||(f.queryField==='batch'?[r.batch]:f.queryField?[r[f.queryField]]:[r.sku,r.name,r.msku,r.fnsku,r.batch]).some(v=>String(v||'').toLowerCase().includes(q)));
 return rows.flatMap(r=>{if(!r._members)return matches(r)?[r]:[];const members=r._members.filter(matches);return members.length?[aggregate(members,r.id)]:[];});
}
export function inventorySummary(rows){return {quantity:rows.reduce((n,r)=>n+Number(r.quantity||0),0),available:rows.reduce((n,r)=>n+Number(r.available||0),0),locked:rows.reduce((n,r)=>n+Number(r.locked||0),0),skus:new Set(rows.map(r=>r.sku)).size,warnings:rows.filter(r=>['低库存','缺货'].includes(r.warning)).length};}
