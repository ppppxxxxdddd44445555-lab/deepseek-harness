import {validateProductExtras,splitTags} from '../shared/products.mjs';
import {availableStock,stockBucketKey} from '../shared/inventory.mjs';
import {movementWasConfirmed,movementConfig,movementStockRows,checkInboundLocation,warehouseOperationTypes,applyWarehouseOperation} from './warehouse-ops.mjs';
import {applyCalendarEvent} from '../shared/calendar.mjs';
export const collections=['products','brands','pairs','suppliers','purchases','warehouses','locations','movements','stocks','ledger','transits','carriers','channels','quotes','reminders','notes'];
export const productStatuses=['在售','开发中','不可售','停用'];
export function emptyBusiness(){return {schemaVersion:1,revision:0,...Object.fromEntries(collections.map(k=>[k,[]])),processedRequests:[]};}
export class BusinessError extends Error {constructor(code,message,details={}){super(message);this.code=code;this.details=details;}}
const fail=(message,code='validation',details)=>{throw new BusinessError(code,message,details);};
const num=(v,label,{positive=false}={})=>{const n=Number(v);if(v==null||v===''||!Number.isFinite(n)||n<0||(positive&&n===0))fail(`${label}必须为${positive?'正':'非负'}数`);return n;};
const required=(v,label)=>{if(typeof v!=='string'||!v.trim()||v.length>256)fail(`${label}不能为空且不能超过256字符`);return v.trim();};
const overseas=w=>w?.scope==='overseas'||['overseas','海外仓'].includes(w?.type);
const find=(s,c,id)=>s[c].find(r=>r.id===id);
const reference=(s,c,id,label)=>{if(id&&!find(s,c,id))fail(`${label}不存在`);};
const productReferenced=(s,p)=>!!p&&(s.stocks.some(x=>x.sku===p.sku)||s.movements.some(x=>x.sku===p.sku)||s.ledger.some(x=>x.sku===p.sku)||s.pairs.some(x=>x.productId===p.id)||s.purchases.some(x=>x.items?.some(i=>i.sku===p.sku))||s.transits.some(x=>x.sku===p.sku)||s.reminders.some(x=>x.sku===p.sku));
const warehouseReferenced=(s,id)=>['stocks','locations','movements','ledger','purchases','transits','reminders'].some(c=>s[c].some(x=>x.warehouseId===id));
const locationReferenced=(s,id)=>['stocks','movements','ledger'].some(c=>s[c].some(x=>x.locationId===id));
const purchaseReferenced=(s,p)=>!!p&&(Number(p.arrived)>0||Number(p.paid)>0||p.receipts?.length||p.payments?.length||s.movements.some(x=>x.purchaseId===p.id));
const purchaseStatuses=['待提交','待下单','待到货','已完成','已作废'];
export function validateBusiness(value){if(!value||value.schemaVersion!==1||!Number.isSafeInteger(value.revision)||value.revision<0||collections.some(k=>!Array.isArray(value[k]))||!Array.isArray(value.processedRequests)||(value.calendarEvents!=null&&!Array.isArray(value.calendarEvents)))fail('业务存储结构无效','invalid-record');return value;}
function validateRecord(s,collection,input,now,{stockSnapshot=false}={}){
 if(!input||typeof input!=='object'||Array.isArray(input))fail('记录格式无效');
 const r=structuredClone(input);r.id=required(r.id||crypto.randomUUID(),'ID');
 const old=find(s,collection,r.id);
 if(old&&input.updated!=null&&input.updated!==''&&input.updated!==old.updated)fail('记录已被其他页面修改，请刷新后重试','revision-conflict',{collection,id:r.id,updated:old.updated});
 r.created=old?.created||r.created||now;r.updated=now;
 if(['products','brands','suppliers','warehouses','locations','carriers','channels','quotes'].includes(collection))r.name=required(r.name,'名称');
 if(['brands','suppliers'].includes(collection)){r.status=r.status||'启用';if(!(['启用','停用',...(collection==='brands'?['不可用']:[])].includes(r.status)))fail('状态无效');}
 if(collection==='products'){
  try{validateProductExtras(r);}catch(e){fail(e.message);}
  r.sku=required(r.sku,'SKU');if(s.products.some(p=>p.sku===r.sku&&p.id!==r.id))fail('SKU 已存在');
  if(old&&old.sku!==r.sku&&productReferenced(s,old))fail('SKU 已关联库存或单据，不能修改编码');
  r.status=r.status||'在售';if(!productStatuses.includes(r.status))fail('产品状态无效');
  for(const k of ['netWeight','grossWeight','cost','quote','freight','safetyStock'])if(r[k]!=null&&r[k]!=='')r[k]=num(r[k],k);
  if(r.netWeight!=null&&r.grossWeight!=null&&r.netWeight!==''&&r.grossWeight!==''&&r.netWeight>r.grossWeight)fail('单品净重不能大于毛重');
  for(const k of ['productDimensions','packageDimensions'])if(r[k]!=null){if(typeof r[k]!=='object')fail('尺寸格式无效');for(const d of ['length','width','height'])r[k][d]=num(r[k][d],'尺寸',{positive:true});}
  reference(s,'brands',r.brandId,'品牌');reference(s,'suppliers',r.supplierId,'供应商');r.events=[...(old?.events||[]),{id:crypto.randomUUID(),time:now,action:old?'编辑产品':'创建产品',operator:'本地用户'}];if(r.brandId&&r.brandId!==old?.brandId&&find(s,'brands',r.brandId)?.status!=='启用')fail('品牌已停用或不可用，不能新关联');
 }
 if(collection==='warehouses'){
  r.type=r.type|| (r.scope==='overseas'?'overseas':'local');
  if(!['local','overseas','自营仓','本地仓','海外仓'].includes(r.type))fail('仓库类型无效');
  if(r.scope!=null&&(!['local','overseas'].includes(r.scope)||(r.scope==='overseas')!==['overseas','海外仓'].includes(r.type)))fail('仓库范围与类型不一致');
  if(old&&overseas(old)!==overseas(r)&&warehouseReferenced(s,old.id))fail('仓库已关联库存或单据，不能修改类型或范围');
 }
 if(collection==='pairs'){required(r.storeId,'店铺');required(r.platformId||r.sellerSku||r.sku,'平台商品标识');reference(s,'products',r.productId,'本地产品');if(!r.productId)fail('请选择本地产品');if(!old&&find(s,'products',r.productId)?.archivedAt)fail('产品已归档，不能新增配对');if(s.pairs.some(p=>p.id!==r.id&&p.storeId===r.storeId&&(p.platformId||p.sellerSku||p.sku)===(r.platformId||r.sellerSku||r.sku)))fail('该店铺商品已配对');}
 if(collection==='locations'){if(r.code!=null&&typeof r.code!=='string')fail('仓位编码必须为文本');r.code=String(r.code||'').trim();if(r.code.length>128)fail('仓位编码不能超过128个字符');if(['停用','锁定'].includes(r.status)&&!String(r.reason||'').trim())fail('停用或锁定仓位必须填写原因');if(r.mixedSku!=null&&typeof r.mixedSku!=='boolean'||r.mixedBatch!=null&&typeof r.mixedBatch!=='boolean')fail('仓位混放规则无效');reference(s,'warehouses',r.warehouseId,'仓库');if(!r.warehouseId)fail('请选择仓库');if(overseas(find(s,'warehouses',r.warehouseId)))fail('海外仓不提供仓位管理');if(old&&old.warehouseId!==r.warehouseId&&locationReferenced(s,old.id))fail('仓位已关联库存或单据，不能修改所属仓库');if(r.capacity!=null&&r.capacity!=='')r.capacity=num(r.capacity,'最大容量');if(r.code&&s.locations.some(l=>l.id!==r.id&&l.warehouseId===r.warehouseId&&String(l.code||'').trim()===r.code))fail('该仓库仓位编码已存在');}
 if(collection==='channels'){if(r.billingMode&&!['weight','volume'].includes(r.billingMode))fail('渠道计费方式无效');reference(s,'carriers',r.carrierId,'物流商');if(!r.carrierId)fail('请选择物流商');for(const k of ['divisor','weightStep'])if(r[k]!=null&&r[k]!=='')r[k]=num(r[k],k,{positive:true});for(const k of ['minimumWeight','baseFee','perKgRate','perCbmRate'])if(r[k]!=null&&r[k]!=='')r[k]=num(r[k],k);}
 if(collection==='purchases'){
  if(!old&&r.status&&r.status!=='待提交')fail('新建采购单必须为待提交');
  if(old&&r.status&&r.status!==old.status)fail('采购状态请通过提交流程操作');
  if(old&&['已完成','已作废'].includes(old.status))fail('已完成或已作废采购单不能编辑');
  if(r.number&&s.purchases.some(p=>p.id!==r.id&&p.number===r.number))fail('采购单号已存在');
  if(r.currency&&!['CNY','USD'].includes(r.currency))fail('采购币种无效');
  if(r.expected&&(!/^\d{4}-\d{2}-\d{2}$/.test(r.expected)||!Number.isFinite(Date.parse(r.expected))||new Date(r.expected+'T00:00:00Z').toISOString().slice(0,10)!==r.expected))fail('预计到货日期无效');
  reference(s,'suppliers',r.supplierId,'供应商');reference(s,'warehouses',r.warehouseId,'仓库');
  if(!r.supplierId||!r.warehouseId)fail('采购单需要供应商和仓库');if(find(s,'suppliers',r.supplierId)?.status==='停用')fail('供应商已停用');
  if(!Array.isArray(r.items)||!r.items.length)fail('采购单需要产品明细');for(const i of r.items){if(!s.products.some(p=>p.sku===i.sku))fail('采购 SKU 不存在');if((!old||!old.items.some(v=>v.sku===i.sku))&&s.products.find(p=>p.sku===i.sku)?.archivedAt)fail('产品已归档，不能新增采购');i.quantity=num(i.quantity??i.qty,'采购数量',{positive:true});i.price=num(i.price??0,'采购单价');}
  for(const k of ['freight','tax','discount'])if(r[k]!=null&&r[k]!=='')r[k]=num(r[k],k);
  r.number=r.number||`PO-${r.id.slice(0,8)}`;r.arrived=old?.arrived||0;r.paid=old?.paid||0;r.receipts=old?.receipts||[];r.payments=old?.payments||[];r.status=r.status||'待提交';if(!purchaseStatuses.includes(r.status))fail('采购状态无效');if(!Number.isFinite(total(r))||!Number.isFinite(r.items.reduce((n,i)=>n+i.quantity,0)))fail('采购数量或金额超过支持范围');if(total(r)<0)fail('采购优惠不能超过总金额');if(total(r)<r.paid)fail('采购总额不能低于已付款金额');
  if(old&&purchaseReferenced(s,old)&&(old.supplierId!==r.supplierId||old.warehouseId!==r.warehouseId))fail('采购单已关联到货、付款或作业记录，不能修改供应商和仓库');
  if(old&&(old.arrived||old.paid||s.movements.some(m=>m.purchaseId===old.id))&&JSON.stringify(old.items)!==JSON.stringify(r.items))fail('已有到货、付款或单据记录，不能修改采购商品明细');
 }
 if(collection==='stocks'){if(r.receivedAt&&(!Number.isFinite(Date.parse(r.receivedAt))))fail('入库日期无效');
  if(old&&stockBucketKey(old)!==stockBucketKey(r))fail('库存身份不能修改，请保留 SKU、仓库、仓位、店铺与批次');
  reference(s,'warehouses',r.warehouseId,'仓库');if(!r.warehouseId||!s.products.some(p=>p.sku===r.sku))fail('库存需要有效仓库和本地 SKU');
  reference(s,'locations',r.locationId,'仓位');if(r.locationId&&find(s,'locations',r.locationId).warehouseId!==r.warehouseId)fail('仓位不属于该仓库');if(r.locationId&&overseas(find(s,'warehouses',r.warehouseId)))fail('海外仓不提供仓位库存');
  r.quantity=num(r.quantity,'库存数量');r.locked=num(r.locked??0,'锁定数量');for(const k of ['defective','pendingQuality'])if(r[k]!=null)r[k]=num(r[k],k);if(availableStock(r)<0)fail('锁定数量与不可用数量不能大于库存');
  if(s.stocks.some(p=>p.id!==r.id&&stockBucketKey(p)===stockBucketKey(r)))fail('同仓库仓位、店铺和批次的 SKU 库存已经存在');
  if(!stockSnapshot&&old&&s.ledger.some(l=>l.sku===r.sku&&l.warehouseId===r.warehouseId)&&r.quantity!==old.quantity)fail('已有流水的库存数量请通过入库、出库或盘点调整');
  if(r.quantity>(old?.quantity||0))checkInboundLocation(s,r,r.quantity-(old?.quantity||0),fail);
 }
 if(['reminders','transits'].includes(collection)){
  reference(s,'warehouses',r.warehouseId,'仓库');if(!r.warehouseId||!s.products.some(p=>p.sku===r.sku))fail('记录需要有效仓库和本地 SKU');
  if(collection==='reminders'){if(r.reviewDays!=null&&(!Number.isInteger(Number(r.reviewDays))||Number(r.reviewDays)<1||Number(r.reviewDays)>365))fail('检查周期必须为1至365天');r.safetyStock=num(r.safetyStock??r.minimum,'安全库存数量');if(s.reminders.some(x=>x.id!==r.id&&x.warehouseId===r.warehouseId&&x.sku===r.sku&&(x.storeId||'')===(r.storeId||'')))fail('该仓库 SKU 店铺的安全库存设置已存在');}
  else{r.quantity=num(r.quantity,'在途数量',{positive:true});if(r.expected&&(!/^\d{4}-\d{2}-\d{2}$/.test(r.expected)||!Number.isFinite(Date.parse(r.expected))||new Date(r.expected+'T00:00:00Z').toISOString().slice(0,10)!==r.expected))fail('在途预计到达日期无效');}
 }
 if(collection==='notes'){
  r.storeId=required(r.storeId,'备注店铺');r.sourceId=required(r.sourceId,'备注来源');if(!['orders','fba'].includes(r.resource))fail('备注来源类型无效');
  if(old&&(old.storeId!==r.storeId||old.sourceId!==r.sourceId||old.resource!==r.resource))fail('备注来源身份不能修改');
  if(s.notes.some(n=>n.id!==r.id&&n.storeId===r.storeId&&n.resource===r.resource&&n.sourceId===r.sourceId))fail('该来源的本地备注已经存在');
  if(r.unitCost!=null&&r.unitCost!=='')r.unitCost=num(r.unitCost,'本地单位成本');
  for(const k of ['safetyStock','taxCollected','refund'])if(r[k]!=null&&r[k]!=='')r[k]=num(r[k],k);
  if(r.costCurrency&&!['CNY','USD'].includes(r.costCurrency))fail('本地成本币种无效');
  if(r.note!=null&&(typeof r.note!=='string'||r.note.length>2000))fail('本地备注最多2000字符');
  if(r.fees!=null){if(typeof r.fees!=='object'||Array.isArray(r.fees))fail('本地费用格式无效');for(const k of Object.keys(r.fees))if(r.fees[k]!=null&&r.fees[k]!=='')r.fees[k]=num(r.fees[k],'本地费用');}
 }
 if(collection==='movements'){
  const w=find(s,'warehouses',r.warehouseId);if(!w)fail('请选择仓库');if(overseas(w))fail('海外仓不提供出入库作业');
  if(!['inbound','outbound','stocktake','receipts'].includes(r.kind))fail('单据类型无效');
  if(!s.products.some(p=>p.sku===r.sku))fail('单据 SKU 不存在');if(!old&&s.products.find(p=>p.sku===r.sku)?.archivedAt)fail('产品已归档，不能新增作业');reference(s,'locations',r.locationId,'仓位');reference(s,'purchases',r.purchaseId,'采购单');
  if(r.purchaseId){const po=find(s,'purchases',r.purchaseId);if(!po.items.some(i=>i.sku===r.sku))fail('采购单中没有该 SKU');if(po.warehouseId!==r.warehouseId)fail('单据仓库与采购单不一致');}
  if(r.locationId&&find(s,'locations',r.locationId).warehouseId!==r.warehouseId)fail('仓位不属于该仓库');
  if(r.kind==='stocktake')r.actual=num(r.actual,'实盘数量');else r.quantity=num(r.quantity,'单据数量',{positive:true});
  if(['已完成','已盘点','已撤销','已作废','已驳回'].includes(old?.status))fail('已完成或已结束单据不能编辑');
  r.workflowVersion=old?.workflowVersion||r.workflowVersion;
  if(r.workflowVersion===1){if(old&&r.status&&r.status!==old.status)fail('单据状态请通过流程操作');r.status=old?.status||movementConfig[r.kind].initial;if(old?.book!=null)r.book=old.book;for(const k of ['defective','pendingQuality'])if(r[k]!=null)r[k]=num(r[k],k);if(r.kind!=='stocktake'&&Number(r.defective||0)+Number(r.pendingQuality||0)>r.quantity)fail('次品和待检数量不能超过作业数量');}else r.status='待提交';
 }
 if(['ledger','orders','fba'].includes(collection))fail('此数据不允许直接编辑');
 return r;
}
function total(po){return Math.round((po.items.reduce((s,i)=>s+i.quantity*i.price,0)+Number(po.freight||0)+Number(po.tax||0)-Number(po.discount||0))*100)/100;}
function receive(s,id,quantity,now,operator='本地用户'){const p=find(s,'purchases',id);if(!p)fail('采购单不存在');if(p.status==='已作废')fail('已作废采购单不能登记到货');if(p.status!=='待到货')fail('请先下单，只有待到货采购单可登记到货');const q=num(quantity,'到货数量',{positive:true}),ordered=p.items.reduce((n,i)=>n+i.quantity,0);if(q>ordered-p.arrived)fail('到货数量超过待收数量');p.arrived+=q;p.receipts=[...(p.receipts||[]),{id:crypto.randomUUID(),quantity:q,time:now,operator}];p.status=p.arrived===ordered?'已完成':'待到货';p.updated=now;}
function confirm(s,id,now){
 const d=find(s,'movements',id);if(!d)fail('单据不存在');if(['已完成','已盘点'].includes(d.status))return false;
 if(['已撤销','已作废','已驳回'].includes(d.status))fail('当前单据状态不能确认');
 if(d.workflowVersion===1&&d.status!==movementConfig[d.kind].ready)fail('请先提交，当前单据状态不能确认');
 const w=find(s,'warehouses',d.warehouseId);if(overseas(w))fail('海外仓不提供出入库作业');
 if(w.status==='停用')fail('仓库已停用');
 if(d.kind==='receipts'){if(d.purchaseId)receive(s,d.purchaseId,d.quantity,now,d.operator);d.status='已完成';d.confirmedAt=now;d.updated=now;return true;}
 const rows=movementStockRows(s,d);
 const before=rows.reduce((n,r)=>n+r.quantity,0),locked=rows.reduce((n,r)=>n+r.locked,0),delta=d.kind==='inbound'?d.quantity:d.kind==='outbound'?-d.quantity:d.actual-before;
 if(!Number.isFinite(before)||!Number.isFinite(locked)||!Number.isFinite(delta)||!Number.isFinite(before+delta))fail('库存数量超过支持范围');
 if(d.kind==='stocktake'&&d.workflowVersion===1&&d.book!==before)fail('账面数量已变化，请重新复核盘点范围');
 if(before+delta<locked)fail('库存不足，不能扣减锁定库存');
 if(d.kind==='outbound'){const bad=Number(d.defective||0);if(d.quantity-bad>rows.reduce((n,r)=>n+availableStock(r),0)||bad>rows.reduce((n,r)=>n+Number(r.defective||0),0))fail('库存不足，可用或次品数量不足');}
 if(d.kind==='stocktake'&&delta<0&&-delta>rows.reduce((n,r)=>n+availableStock(r),0))fail('库存不足，不能扣减锁定或不可用库存');
 if(d.kind==='inbound')checkInboundLocation(s,d,d.quantity,fail);
 if(d.kind==='outbound'&&rows.some(r=>['停用','锁定'].includes(find(s,'locations',r.locationId)?.status)))fail('仓位已停用或锁定，不能出库');
 if(d.kind==='inbound'&&d.purchaseId){const p=find(s,'purchases',d.purchaseId);if(!p)fail('关联采购单不存在');if(p.status==='已作废')fail('已作废采购单不能确认入库');const completed=s.movements.filter(x=>x.kind==='inbound'&&x.purchaseId===d.purchaseId&&movementWasConfirmed(x)),already=completed.reduce((n,x)=>n+x.quantity,0),skuOrdered=p.items.filter(i=>i.sku===d.sku).reduce((n,i)=>n+i.quantity,0),skuInbounded=completed.filter(x=>x.sku===d.sku).reduce((n,x)=>n+x.quantity,0);if(d.quantity>skuOrdered-skuInbounded)fail('该 SKU 入库量超过采购量');if(d.quantity>p.arrived-already)fail('入库量超过已到货待入库数量');}
 const changes=[];
 if(delta>0){let r=rows.find(r=>(r.locationId||'')===(d.locationId||'')&&(r.storeId||'')===(d.storeId||'')&&(r.batch||'')===(d.batch||''));if(!r){r={id:crypto.randomUUID(),warehouseId:d.warehouseId,locationId:d.locationId||'',storeId:d.storeId||'',batch:d.batch||'',sku:d.sku,quantity:0,locked:0};s.stocks.push(r);}const prior=r.quantity;r.quantity+=delta;if(d.kind==='inbound'){r.defective=Number(r.defective||0)+Number(d.defective||0);r.pendingQuality=Number(r.pendingQuality||0)+Number(d.pendingQuality||0);r.receivedAt=now;}r.updated=now;changes.push({r,before:prior,delta,after:r.quantity});}
 if(delta<0){let badRemaining=d.kind==='outbound'?Number(d.defective||0):0,remaining=-delta-badRemaining;for(const r of rows.sort((a,b)=>a.id.localeCompare(b.id))){const prior=r.quantity,n=Math.min(remaining,availableStock(r)),bad=Math.min(badRemaining,Number(r.defective||0));r.quantity-=n+bad;if(bad)r.defective-=bad;if(n+bad>0){r.updated=now;changes.push({r,before:prior,delta:-(n+bad),after:r.quantity});}remaining-=n;badRemaining-=bad;}if(remaining+badRemaining>1e-8)fail('库存不足');}
 if(!changes.length)changes.push({r:{locationId:d.locationId,storeId:d.storeId,batch:d.batch},before,delta:0,after:before});
 for(const c of changes)s.ledger.push({id:crypto.randomUUID(),movementId:d.id,stockId:c.r.id,warehouseId:d.warehouseId,locationId:c.r.locationId||'',storeId:c.r.storeId||'',batch:c.r.batch||'',sku:d.sku,kind:d.kind,delta:c.delta,before:c.before,after:c.after,operator:d.operator||'本地用户',reason:d.note||'',created:now,time:now});d.status=d.workflowVersion===1?movementConfig[d.kind].done:'已完成';d.confirmedAt=now;d.updated=now;return true;
}
export function applyOperation(current,request,{now=new Date().toISOString()}={}){
 validateBusiness(current);const {expectedRevision,operation:op,requestId}=request||{};
 if(requestId&&current.processedRequests.includes(requestId))return structuredClone(current);
 if(expectedRevision!==current.revision)fail('数据版本已变化，请刷新后重试','revision-conflict',{revision:current.revision});
 if(!op||typeof op.type!=='string')fail('操作格式无效');const s=structuredClone(current);
 if(op.type==='batch'){if(!Array.isArray(op.operations)||!op.operations.length||op.operations.length>1000||op.operations.some(o=>o.type!=='upsert'))fail('批量导入仅支持1至1000条新增或编辑');let next=s;for(const operation of op.operations)next=applyOperation(next,{expectedRevision:next.revision,operation},{now});for(const k of collections)s[k]=next[k];}
 else if(op.type==='upsert'){if(!collections.includes(op.collection)||op.collection==='ledger')fail('数据类型不可编辑');const r=validateRecord(s,op.collection,op.record,now);const i=s[op.collection].findIndex(x=>x.id===r.id);if(i<0)s[op.collection].push(r);else s[op.collection][i]=r;}
 else if(op.type==='delete'){
  if(!collections.includes(op.collection)||['stocks','ledger','movements'].includes(op.collection))fail('此数据不允许删除');
  if(op.collection==='carriers'&&s.channels.some(c=>c.carrierId===op.id))fail('物流商有关联渠道，不能删除');
  if(op.collection==='channels'&&s.quotes.some(c=>c.channelId===op.id))fail('渠道有关联测算方案，不能删除');
  if(op.collection==='locations'&&locationReferenced(s,op.id))fail('仓位有关联库存或单据，不能删除');
  if(op.collection==='products'&&productReferenced(s,find(s,'products',op.id)))fail('产品已关联库存、采购或作业单据，请停用');
  if(op.collection==='brands'&&s.products.some(c=>c.brandId===op.id))fail('品牌有关联产品');
  if(op.collection==='suppliers'&&s.purchases.some(c=>c.supplierId===op.id))fail('供应商已有采购单，请停用');
  if(op.collection==='warehouses'&&warehouseReferenced(s,op.id))fail('仓库有关联库存或单据，不能删除');
  if(op.collection==='purchases'&&purchaseReferenced(s,find(s,'purchases',op.id)))fail('采购单已关联到货、付款或作业记录，不能删除');
  s[op.collection]=s[op.collection].filter(r=>r.id!==op.id);
 }
 else if(op.type==='masterBulk'){
  if(!['brands','suppliers'].includes(op.collection)||!Array.isArray(op.ids)||!op.ids.length||op.ids.length>1000||!['启用','停用','不可用','delete','restore'].includes(op.action)||op.collection==='suppliers'&&op.action==='不可用')fail('请选择有效批量操作');
  const selected=[...new Set(op.ids)].map(id=>{const r=find(s,op.collection,id);if(!r)fail('所选记录不存在');return r;});
  for(const r of selected){if(op.action==='delete'){const linked=op.collection==='brands'?s.products.some(p=>p.brandId===r.id):s.purchases.some(p=>p.supplierId===r.id)||s.products.some(p=>p.supplierId===r.id);if(linked){r.archivedAt=now;r.status='停用';}else s[op.collection]=s[op.collection].filter(v=>v.id!==r.id);}else if(op.action==='restore'){r.archivedAt=null;r.status='停用';}else {r.status=op.action;r.archivedAt=null;}r.updated=now;}
 }
 else if(op.type==='batchProducts'){if(!Array.isArray(op.ids)||!op.ids.length)fail('请选择产品');if(op.patch?.status&&!productStatuses.includes(op.patch.status))fail('产品状态无效');s.products=s.products.map(p=>op.ids.includes(p.id)?{...p,...(op.patch.status?{status:op.patch.status}:{}),...(op.patch.owner?{owner:required(op.patch.owner,'负责人')}:{}),updated:now}:p);}
 else if(op.type==='productBulk'){
  if(!Array.isArray(op.ids)||!op.ids.length||op.ids.length>1000||!['edit','enable','disable','addTags','removeTags','delete','archive','restore','removeImages','link1688'].includes(op.action))fail('请选择产品和有效批量操作');
  const chosen=[...new Set(op.ids)].map(id=>{const p=find(s,'products',id);if(!p)fail('所选产品不存在');return p;});
  if(op.action==='delete'){if(chosen.some(p=>productReferenced(s,p)))fail('所选产品已关联库存、采购或作业记录，请停用');s.products=s.products.filter(p=>!op.ids.includes(p.id));}
  else for(const p of chosen){let record={...p};
   if(op.action==='archive'){record.archivedAt=now;record.previousStatus=p.status;record.status='停用';}
   if(op.action==='restore'){record.archivedAt=null;record.status='停用';}
   if(op.action==='disable'){if(p.status!=='停用')record.previousStatus=p.status;record.status='停用';}
   if(op.action==='enable')record.status=p.status==='停用'?(productStatuses.includes(p.previousStatus)&&p.previousStatus!=='停用'?p.previousStatus:'在售'):p.status;
   if(op.action==='addTags'||op.action==='removeTags'){const tags=splitTags(op.tags);if(!tags.length)fail('请填写产品标签');record.tags=op.action==='addTags'?[...new Set([...splitTags(p.tags),...tags])]:splitTags(p.tags).filter(t=>!tags.includes(t));}
   if(op.action==='removeImages'){record.images=[];record.imageUrl=null;record.image=null;}
   if(op.action==='link1688')record.sourcing1688Url=required(op.url,'1688采购链接');
   if(op.action==='edit'){const allowed=['status','owner','category','attribute','material','unit','brandId','supplierId','developmentStatus','cost','quote','leadTime','cartonQuantity'];if(!op.patch||!Object.keys(op.patch).length||Object.keys(op.patch).some(k=>!allowed.includes(k)))fail('批量编辑字段无效');record={...p,...op.patch};}
   const saved=validateRecord(s,'products',record,now);s.products[s.products.findIndex(v=>v.id===p.id)]=saved;
  }
 }
 else if(op.type==='purchaseAction'){
  if(!Array.isArray(op.ids)||!op.ids.length||op.ids.length>1000||!['submit','place','receive','void','urgent'].includes(op.action))fail('请选择采购单及有效操作');
  const chosen=[...new Set(op.ids)].map(id=>{const p=find(s,'purchases',id);if(!p)fail('所选采购单不存在');if(op.expectedUpdated&&op.expectedUpdated[id]!==p.updated)fail('采购单已被其他页面修改，请刷新后重试','revision-conflict',{id,updated:p.updated});return p;});
  for(const p of chosen){const from=p.status;if(op.action==='submit'){if(from!=='待提交')fail('只有待提交采购单可提交');p.status='待下单';p.submittedAt=now;}
   else if(op.action==='place'){if(from!=='待下单')fail('只有待下单采购单可下单');if(find(s,'suppliers',p.supplierId)?.status==='停用'||find(s,'warehouses',p.warehouseId)?.status==='停用')fail('供应商或仓库已停用，不能下单');p.status='待到货';p.orderedAt=now;}
   else if(op.action==='receive'){if(from!=='待到货')fail('只有待到货采购单可标记已收货');receive(s,p.id,p.items.reduce((n,i)=>n+i.quantity,0)-Number(p.arrived||0),now,op.operator);}
   else if(op.action==='void'){if(!['待提交','待下单','待到货','已完成'].includes(from))fail('当前采购状态不能作废');p.status='已作废';p.voidedAt=now;}
   else{if(['已完成','已作废'].includes(from))fail('已完成或已作废采购单不能加急');p.urgent=op.urgent!==false;}
   p.updated=now;p.actions=[...(p.actions||[]),{id:crypto.randomUUID(),action:op.action,from,to:p.status,time:now,operator:op.operator||'本地用户'}];
  }
 }
 else if(op.type==='calendarEvent')applyCalendarEvent(s,op,{now,fail});
 else if(warehouseOperationTypes.has(op.type))applyWarehouseOperation(s,op,{now,fail,validate:(collection,record,options)=>validateRecord(s,collection,record,now,options),confirm});
 else if(op.type==='confirmMovement'){if(!confirm(s,op.id,now))return s;}
 else if(op.type==='receivePurchase')receive(s,op.id,op.quantity,now,op.operator);
 else if(op.type==='payPurchase'){const p=find(s,'purchases',op.id);if(!p)fail('采购单不存在');if(p.status==='已作废')fail('已作废采购单不能登记付款');const amount=num(op.amount,'付款金额',{positive:true});if(amount>total(p)-p.paid+.00001)fail('付款金额超过未付金额');p.paid=Math.round((p.paid+amount)*100)/100;p.payments=[...(p.payments||[]),{id:crypto.randomUUID(),amount,time:now,operator:op.operator||'本地用户'}];p.updated=now;}
 else fail(`当前ERP服务不支持操作 ${op.type}，请核对已加载插件版本`,'unsupported-operation',{type:op.type});
 s.revision++;if(requestId)s.processedRequests=[...s.processedRequests,requestId].slice(-200);return validateBusiness(s);
}
