export const movementWasConfirmed=d=>['已完成','已盘点'].includes(d.status)||!!d.confirmedAt||(d.events||[]).some(e=>e.action==='void'&&['已完成','已盘点'].includes(e.from));
import {availableStock,stockBucketKey} from '../shared/inventory.mjs';
export const movementConfig={outbound:{title:'出库单',initial:'待提交',ready:'待出库',done:'已完成',cancel:'已撤销'},inbound:{title:'入库单',initial:'待提交',ready:'待入库',done:'已完成',cancel:'已撤销'},stocktake:{title:'盘点单',initial:'待盘点',ready:'盘点中',done:'已盘点',cancel:'已作废'},receipts:{title:'收货单',initial:'待收货',ready:'待审批',done:'已完成',cancel:'已驳回'}};
export const movementStockRows=(s,d)=>s.stocks.filter(r=>r.warehouseId===d.warehouseId&&r.sku===d.sku&&(!d.locationId||r.locationId===d.locationId)&&(!d.storeId||(r.storeId||'')===d.storeId)&&(!d.batch||(r.batch||'')===d.batch));
export function checkInboundLocation(s,d,quantity,fail){const w=s.warehouses.find(w=>w.id===d.warehouseId),l=s.locations.find(l=>l.id===d.locationId);if(w?.status==='停用')fail('仓库已停用');if(l){if(['停用','锁定'].includes(l.status))fail('仓位已停用或锁定');const stored=s.stocks.filter(r=>r.locationId===l.id&&r.warehouseId===l.warehouseId&&r.quantity>0);if(l.capacity!=null&&stored.reduce((n,r)=>n+r.quantity,0)+quantity>l.capacity)fail('入库量超过仓位容量');if(l.mixedSku===false&&stored.some(r=>r.sku!==d.sku))fail('仓位不允许多SKU混放');if(l.mixedBatch===false&&stored.some(r=>(r.batch||'')!==(d.batch||'')))fail('仓位不允许不同批次混放');}}
export const warehouseOperationTypes=new Set(['movementAction','saveStockSnapshot','stockImport','stockQuality']);
export function availableMovementActions(docs){
 if(!docs.length)return [];
 return ['submit','start','confirm','cancel','reject','urgent','void'].filter(action=>docs.every(d=>{
  const cfg=movementConfig[d.kind];if(action==='void')return !!cfg&&['已完成','已盘点'].includes(d.status);if(!cfg||['已完成','已盘点','已撤销','已作废','已驳回'].includes(d.status))return false;
  if(action==='urgent')return true;
  if(action==='cancel')return d.kind!=='receipts';
  if(action==='reject')return d.kind==='receipts';
  if(action==='confirm')return !d.workflowVersion||d.status===cfg.ready;
  return (d.status===cfg.initial||d.status==='待提交')&&(d.kind==='stocktake'?action==='start':action==='submit');
 }));
}
export function applyWarehouseOperation(s,op,{now,fail,validate,confirm}){
 if(op.type==='stockQuality'){const old=s.stocks.find(r=>r.id===op.id);if(!old)fail('库存记录不存在');if(op.expectedUpdated!=null&&op.expectedUpdated!==old.updated)fail('库存已变化，请刷新后重试','revision-conflict');if(!String(op.reason||'').trim())fail('请填写质检调整原因');const updated=validate('stocks',{...old,defective:op.defective,pendingQuality:op.pendingQuality});s.stocks[s.stocks.findIndex(r=>r.id===old.id)]=updated;s.ledger.push({id:crypto.randomUUID(),stockId:old.id,warehouseId:old.warehouseId,locationId:old.locationId||'',storeId:old.storeId||'',batch:old.batch||'',sku:old.sku,kind:'quality',before:old.quantity,delta:0,after:old.quantity,qualityBefore:{defective:old.defective||0,pendingQuality:old.pendingQuality||0},qualityAfter:{defective:updated.defective||0,pendingQuality:updated.pendingQuality||0},reason:op.reason,operator:op.operator||'本地用户',time:now,created:now});return;}
 const snapshot=record=>{const w=s.warehouses.find(w=>w.id===record?.warehouseId);if(!w||!(w.scope==='overseas'||['overseas','海外仓'].includes(w.type)))fail('库存快照仅允许海外实体仓');if(w.status==='停用')fail('海外仓已停用');const old=s.stocks.find(r=>r.id===record.id),quantity=Number(record.quantity);if(record.quantity==null||record.quantity===''||!Number.isFinite(quantity)||quantity<0)fail('快照数量无效');const checked=validate('stocks',{...record,quantity},{stockSnapshot:true}),before=old?.quantity||0;checked.quantity=quantity;if(availableStock(checked)<0)fail('锁定量与不可用量超过库存');const index=s.stocks.findIndex(r=>r.id===checked.id);if(index<0)s.stocks.push(checked);else s.stocks[index]=checked;
  if(!old||quantity!==before)s.ledger.push({id:crypto.randomUUID(),warehouseId:checked.warehouseId,sku:checked.sku,storeId:checked.storeId||'',batch:checked.batch||'',kind:'snapshot',stockId:checked.id,before,delta:quantity-before,after:quantity,time:now,created:now,operator:op.operator||'本地用户',reason:record.reason||'海外仓库存快照'});
 };
 if(op.type==='saveStockSnapshot'){snapshot(op.record);return;}
 if(op.type==='stockImport'){if(!Array.isArray(op.records)||!op.records.length||op.records.length>1000)fail('库存导入需要1至1000条记录');const seen=new Set();for(const record of op.records){const key=stockBucketKey(record);if(seen.has(key))fail('库存导入存在重复仓库/店铺/批次');seen.add(key);const old=s.stocks.find(r=>stockBucketKey(r)===key),w=s.warehouses.find(w=>w.id===record.warehouseId);if(!w)fail('仓库不存在');const r={...record,id:old?.id||record.id||crypto.randomUUID()};if(w.scope==='overseas'||['海外仓','overseas'].includes(w.type))snapshot(r);else{if(s.ledger.some(l=>l.warehouseId===r.warehouseId&&l.sku===r.sku))fail('已有流水的本地库存请通过入库或盘点调整');const checked=validate('stocks',r),index=s.stocks.findIndex(v=>v.id===checked.id);if(index<0)s.stocks.push(checked);else s.stocks[index]=checked;}}return;}
 if(!Array.isArray(op.ids)||!op.ids.length||op.ids.length>1000||!['submit','start','confirm','cancel','reject','urgent','void'].includes(op.action))fail('请选择作业单及有效操作');
 const docs=[...new Set(op.ids)].map(id=>{const d=s.movements.find(d=>d.id===id);if(!d)fail('作业单不存在');if(op.expectedUpdated&&op.expectedUpdated[id]!==d.updated)fail('单据已被其他页面修改，请刷新后重试','revision-conflict');return d;});
 for(const d of docs){const cfg=movementConfig[d.kind],from=d.status;if(!cfg)fail('单据类型无效');const terminal=['已完成','已盘点'].includes(d.status);if(op.action==='void'){if(!terminal)fail('只有已完成或已盘点单据可以作废');d.status='已作废';d.voidedAt=now;d.updated=now;d.events=[...(d.events||[]),{id:crypto.randomUUID(),action:'void',from,to:d.status,time:now,operator:op.operator||d.operator||'本地用户'}];continue;}if(op.action==='confirm'&&terminal)continue;if(terminal||['已作废','已撤销','已驳回'].includes(d.status))fail('当前单据状态不能操作');
  if(op.action==='submit'||op.action==='start'){if(![cfg.initial,'待提交'].includes(d.status)||(d.kind==='stocktake'?op.action!=='start':op.action!=='submit'))fail('当前单据状态不能提交');d.status=cfg.ready;if(d.kind==='stocktake')d.book=movementStockRows(s,d).reduce((n,r)=>n+r.quantity,0);}
  else if(op.action==='confirm'){if(d.workflowVersion===1&&d.status!==cfg.ready)fail('请先提交，当前状态不能确认');confirm(s,d.id,now);}
  else if(op.action==='cancel'||op.action==='reject'){if(d.kind==='receipts'&&op.action!=='reject'||d.kind!=='receipts'&&op.action==='reject')fail('作废操作与单据类型不符');d.status=cfg.cancel;}
  else d.urgent=op.urgent!==false;
  d.updated=now;d.events=[...(d.events||[]),{id:crypto.randomUUID(),action:op.action,from,to:d.status,time:now,operator:op.operator||d.operator||'本地用户'}];
 }
}
