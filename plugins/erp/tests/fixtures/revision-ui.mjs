// Test-only fixture. Never imported by src/ or included in the installed package.
import {emptyBusiness} from '../../src/host/business.mjs';
import {defaultSettings} from '../../src/host/service.mjs';
export function createRevisionFixture(){
 const business=emptyBusiness();
 business.products=Array.from({length:30},(_,i)=>({id:'TEST-P-'+(i+1),sku:'TEST-SKU-'+String(i+1).padStart(3,'0'),name:'测试商品 '+(i+1),supplierId:'TEST-SUP-1',category:'测试分类',brandId:'TEST-BRAND',status:'在售',quote:15,unit:'pcs',cartonQuantity:20}));
 business.suppliers=[{id:'TEST-SUP-1',name:'测试供应商',status:'启用'}];business.brands=[{id:'TEST-BRAND',name:'测试品牌',status:'启用'}];
 business.warehouses=[{id:'TEST-LOCAL',name:'测试仓库',type:'local',status:'启用'}];business.locations=[{id:'TEST-LOC',name:'测试仓位',warehouseId:'TEST-LOCAL',code:'A-01',status:'启用'}];
 business.stocks=[{id:'TEST-ST',warehouseId:'TEST-LOCAL',sku:'TEST-SKU-001',quantity:1000,locked:0}];
 business.purchases=Array.from({length:7},(_,i)=>({id:'TEST-PO-'+(i+1),number:'TEST-PO-'+(i+1),supplierId:'TEST-SUP-1',warehouseId:'TEST-LOCAL',status:['待提交','待下单','待到货','待到货','已完成','已完成','已作废'][i],items:[{sku:'TEST-SKU-001',quantity:100,price:15}],arrived:i>=4&&i<=5?100:0,paid:i===5?1500:0,payments:i===5?[{id:'test-payment',amount:1500}]:[],receipts:[],currency:'CNY',expected:'2026-10-20'}));
 for(const kind of ['outbound','inbound','stocktake','receipts'])for(let i=1;i<=3;i++)business.movements.push({id:`TEST-${kind.toUpperCase()}-${i}`,kind,workflowVersion:1,warehouseId:'TEST-LOCAL',sku:'TEST-SKU-001',quantity:10,actual:1000,status:({outbound:['待提交','待出库','已完成'],inbound:['待提交','待入库','已完成'],stocktake:['待盘点','盘点中','已盘点'],receipts:['待收货','待审批','已完成']})[kind][i-1],...(i===3?{confirmedAt:'2026-10-15T03:00:00Z'}:{}),...(kind==='receipts'?{purchaseId:'TEST-PO-3'}:{})});
 business.carriers=[{id:'TEST-CAR',code:'TEST-CARRIER',name:'测试物流商',status:'启用'}];
 business.channels=['weight','volume'].map(billingMode=>({id:'TEST-CH-'+billingMode,code:'TEST-CH-'+billingMode,name:'测试渠道 '+billingMode,carrierId:'TEST-CAR',method:'卡派',country:'美国',status:'启用',currency:'CNY',billingMode,divisor:6000,weightStep:0.5,minimumWeight:0,baseFee:50,perKgRate:32,perCbmRate:900}));
 business.calendarEvents=[{id:'TEST-EVENT',title:'今日跟进采购',date:'2026-10-15',remindDate:'2026-10-15',completed:false,content:'测试事项'}];
 return {business,cache:{schemaVersion:1,revision:0,stores:{}},settings:{...defaultSettings}};
}
