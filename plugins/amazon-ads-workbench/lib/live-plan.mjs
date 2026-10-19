import { z } from 'zod';
import { resources } from './api-resources.mjs';
import { placementNames,stateNames,strategyNames,resourceOf } from './live-model.mjs';
const money=z.number().finite().min(.01).max(1000000),id=z.string().min(1).max(200),title=z.string().trim().min(1).max(128);
const bad=code=>{throw Error(code);};
const parse=(schema,value)=>{const result=schema.safeParse(value);if(!result.success)bad('INVALID_INPUT');return result.data;};
const stamp=value=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)bad('INVALID_DATE');return value;};
/** Build a checked execution graph. No remote writes or optimistic state changes happen here. */
export function buildLivePlan(data,args){
 const steps=[],expected=[],local={};
 const storeFor=storeId=>data.stores.find(s=>s.id===storeId)||bad('INVALID_PROFILE');
 const entity=(type,key,storeId)=>{const row=data[type]?.find(r=>r.id===key&&r.storeId===storeId);if(!row||row.status==='archived')bad('INVALID_ENTITY');if(row.adType&&row.adType!=='SP')bad('UNSUPPORTED_AD_TYPE');return row;};
 const watch=(type,row)=>{if(!expected.some(e=>e.type===type&&e.id===row.id&&e.storeId===row.storeId))expected.push({type,id:row.id,storeId:row.storeId,version:row.version});};
 const step=(resource,storeId,action,items,label,meta={})=>{storeFor(storeId);if(!resources[resource])bad('UNSUPPORTED_ENTITY');steps.push({resource,storeId,action,items,label,...meta});};
 const campaign=idValue=>entity('campaigns',idValue,args.storeId);
 const group=idValue=>{const g=entity('adGroups',idValue,args.storeId);entity('campaigns',g.campaignId,args.storeId);return g;};
 function patch(type,row,field,value){
  watch(type,row);const resource=resourceOf(type,row),record={[resources[resource]?.idField]:row.id};
  if(field==='status'){if(value==='archived'){step(resource,row.storeId,'archive',[record],'归档 '+(row.name||row.text),{entityType:type,field,before:row.status,after:value});return;}record.state=stateNames[parse(z.enum(['enabled','paused']),value)];}
  else if(['budget','bid','defaultBid'].includes(field))record[field]=field==='budget'?{budget:parse(money,value),budgetType:row.raw.budget?.budgetType||'DAILY'}:parse(money,value);
  else if(field==='biddingStrategy')record.dynamicBidding={...row.raw.dynamicBidding,strategy:strategyNames[parse(z.enum(['fixed','down','upDown']),value)]};
  else bad('UNSUPPORTED_FIELD');
  const allowed={campaigns:['status','budget','biddingStrategy'],adGroups:['status','defaultBid'],keywords:['status','bid'],targets:['status','bid'],ads:['status'],negatives:['status']};if(!allowed[type]?.includes(field))bad('UNSUPPORTED_FIELD');
  step(resource,row.storeId,'update',[record],'修改 '+(row.name||row.text),{entityType:type,field,before:row[field],after:value});
 }
 function targets(kind,campaignId,groupId,lines,matchType,bid,negative=false,storeId=args.storeId){
  const values=parse(z.array(title).min(1).max(500),lines),product=kind==='product';if(!['keyword','product'].includes(kind))bad('INVALID_TARGET_TYPE');
  let resource=negative?(product?groupId?'negativeTargets':'campaignNegativeTargets':groupId?'negativeKeywords':'campaignNegativeKeywords'):product?'targets':'keywords';
  const rows=values.map(text=>({campaignId,...(groupId?{adGroupId:groupId}:{}),state:'ENABLED',...(product?{expression:[{type:'ASIN_SAME_AS',value:parse(z.string().regex(/^[A-Z0-9]{10}$/i),text).toUpperCase()}],...(!negative?{expressionType:'MANUAL'}:{})}:{keywordText:text,matchType:negative?matchType==='negativeExact'?'NEGATIVE_EXACT':matchType==='negativePhrase'?'NEGATIVE_PHRASE':bad('INVALID_MATCH'):parse(z.enum(['exact','phrase','broad']),matchType).toUpperCase()}),...(!negative?{bid:parse(money,bid)}:{})}));
  for(let i=0;i<rows.length;i+=100)step(resource,storeId,'create',rows.slice(i,i+100),'新增'+(negative?'否定投放':'投放对象'));
 }
 function negativeAt(destination){
  const c=entity('campaigns',destination.campaignId,destination.storeId),g=destination.groupId?entity('adGroups',destination.groupId,destination.storeId):null;
  if(g&&g.campaignId!==c.id)bad('INVALID_PARENT');if(!g&&args.targetKind==='product'&&c.targetingType!=='auto')bad('CAMPAIGN_NEGATIVE_ASIN_AUTO_ONLY');
  watch('campaigns',c);if(g)watch('adGroups',g);targets(args.targetKind,c.id,g?.id,args.lines,args.matchType,args.bid,true,c.storeId);
 }
 if(args.operation==='inline'){
  const row=entity(args.entityType,args.entityId,args.storeId);
  if(Object.hasOwn(args,'expectedValue')&&row[args.field]!==args.expectedValue)bad('STALE_DRAFT');
  if(args.entityType==='placements'){
   if(args.field!=='adjustment')bad('UNSUPPORTED_FIELD');
   const c=campaign(row.campaignId);watch('campaigns',c);const value=parse(z.number().int().min(0).max(900),args.value);
   const placements=[...(c.raw.dynamicBidding?.placementBidding||[])].filter(p=>p.placement!==row.placement);placements.push({placement:row.placement,percentage:value});
   step('campaigns',row.storeId,'update',[{campaignId:c.id,dynamicBidding:{...c.raw.dynamicBidding,placementBidding:placements}}],'修改广告位 '+row.name,{entityType:'placements',entityId:row.id,field:'adjustment',before:row.adjustment,after:value});
  }else patch(args.entityType,row,args.field,args.value);
 }else if(args.operation==='bulk'){
  parse(z.array(z.object({id,storeId:id,before:z.any()})).min(1).max(1000),args.rows);
  if(args.field!=='status'&&!['set','add','subtract','percentUp','percentDown'].includes(args.mode))bad('INVALID_MODE');
  const rows=args.rows.map(selected=>{const row=entity(args.entityType,selected.id,selected.storeId);if(row[args.field]!==selected.before)bad('STALE_DRAFT');return row;});
  if(args.field!=='status'&&!['percentUp','percentDown'].includes(args.mode)&&new Set(rows.map(r=>r.currency)).size>1)bad('INVALID_CURRENCY');
  for(const row of rows){let value=args.value;if(args.field!=='status'){parse(z.number().finite().min(0),value);value=Math.round((args.mode==='add'?row[args.field]+value:args.mode==='subtract'?row[args.field]-value:args.mode==='percentUp'?row[args.field]*(1+value/100):args.mode==='percentDown'?row[args.field]*(1-value/100):value)*100)/100;}patch(args.entityType,row,args.field,value);}
 }else if(args.operation==='settings'){
  if(!['campaigns','adGroups','portfolios'].includes(args.entityType))bad('INVALID_ENTITY');const values=args.values||{},name=parse(title,values.name),store=storeFor(args.storeId);
  let row=args.id?entity(args.entityType,args.id,args.storeId):null;if(row&&row.version!==args.version)bad('STALE_DRAFT');if(!row&&args.entityType!=='portfolios')bad('INVALID_ENTITY');if(row)watch(args.entityType,row);
  let record={name,...(row?{[resources[args.entityType].idField]:row.id}:{state:'ENABLED'})};
  if(args.entityType==='campaigns'){stamp(values.startDate);if(values.endDate){stamp(values.endDate);if(values.endDate<values.startDate)bad('INVALID_DATE');}if(values.portfolioId&&!data.portfolios.some(p=>p.id===values.portfolioId&&p.storeId===args.storeId))bad('INVALID_PORTFOLIO');record={...record,startDate:values.startDate,endDate:values.endDate||null,portfolioId:values.portfolioId||null};}
  if(args.entityType==='portfolios')record.budget={...(row?.raw.budget||{}),amount:parse(money,values.budget),currencyCode:store.currency,policy:row?.raw.budget?.policy||'MONTHLY_RECURRING'};
  step(args.entityType,args.storeId,row?'update':'create',[record],'保存 '+name,{entityType:args.entityType,field:'settings',before:row?{name:row.name,startDate:row.startDate,endDate:row.endDate,portfolioId:row.portfolioId,budget:row.budget}:null,after:values});
 }else if(args.operation==='group'){
  const c=campaign(args.campaignId);watch('campaigns',c);step('adGroups',args.storeId,'create',[{campaignId:c.id,name:parse(title,args.name),defaultBid:parse(money,args.bid),state:'PAUSED'}],'新建广告组');
 }else if(args.operation==='products'){
  const g=group(args.groupId),c=campaign(g.campaignId);watch('adGroups',g);watch('campaigns',c);
  const store=storeFor(args.storeId);const ids=parse(z.array(id).min(1).max(100),args.productIds);
  step('productAds',args.storeId,'create',ids.map(key=>{const p=data.ads.find(p=>p.id===key&&p.storeId===args.storeId)||data.catalog.find(p=>('catalog:'+p.storeId+':'+p.sku)===key);const rawSku=key.startsWith('sku:')?key.slice(4):null;if(!p&&!rawSku)bad('INVALID_PRODUCT');return {campaignId:c.id,adGroupId:g.id,state:'PAUSED',...(store.accountType==='vendor'?{asin:parse(z.string().regex(/^[A-Z0-9]{10}$/i),p?.asin||rawSku)}:{sku:parse(z.string().trim().min(1).max(200),p?.sku||rawSku)})};}),'添加推广商品');
 }else if(['keywords','targets'].includes(args.operation)){
  const g=group(args.groupId),c=campaign(g.campaignId);if(c.id!==args.campaignId||c.targetingType==='auto')bad('INVALID_PARENT');watch('campaigns',c);watch('adGroups',g);targets(args.operation==='keywords'?'keyword':'product',c.id,g.id,args.lines,args.matchType,args.bid);
 }else if(args.operation==='negatives'){negativeAt(args);}
 else if(args.operation==='multiNegatives'){
  const ds=parse(z.array(z.object({storeId:id,campaignId:id,groupId:id.optional()})).min(1).max(100),args.destinations);const seen=new Set();for(const d of ds){const key=d.storeId+'/'+d.campaignId+'/'+d.groupId;if(seen.has(key))bad('DUPLICATE_DESTINATION');seen.add(key);negativeAt(d);}
 }else if(args.operation==='category'){
  if(args.id)bad('CATEGORY_EXPRESSION_IMMUTABLE');const g=group(args.groupId),c=campaign(g.campaignId);if(c.targetingType!=='manual')bad('INVALID_PARENT');
  const category=data.categories.find(row=>row.storeId===args.storeId&&row.id===args.category);if(!category)bad('INVALID_CATEGORY');watch('adGroups',g);watch('campaigns',c);
  const expression=[{type:'ASIN_CATEGORY_SAME_AS',value:category.id}];
  if(Number(args.minPrice)>0)expression.push({type:'ASIN_PRICE_GREATER_THAN',value:String(parse(money,args.minPrice))});if(Number(args.maxPrice)>0)expression.push({type:'ASIN_PRICE_LESS_THAN',value:String(parse(money,args.maxPrice))});if(Number(args.minRating)>0)expression.push({type:'ASIN_REVIEW_RATING_GREATER_THAN',value:String(parse(z.number().min(0).max(5),args.minRating))});
  step('targets',args.storeId,'create',[{campaignId:c.id,adGroupId:g.id,expressionType:'MANUAL',expression,state:'PAUSED',bid:parse(money,args.bid)}],'新增类目 '+category.name);
 }else if(args.operation==='campaign'){
  storeFor(args.storeId);parse(title,args.name);parse(title,args.groupName);parse(money,args.budget);parse(money,args.bid);stamp(args.startDate);if(args.endDate){stamp(args.endDate);if(args.endDate<args.startDate)bad('INVALID_DATE');}
  parse(z.enum(['manual','auto']),args.targetingType);parse(z.enum(['enabled','paused']),args.status);
  const adjustments=parse(z.array(z.number().int().min(0).max(900)).length(3),args.adjustments);
  step('campaigns',args.storeId,'create',[{name:args.name,budget:{budget:args.budget,budgetType:'DAILY'},targetingType:args.targetingType.toUpperCase(),state:'PAUSED',startDate:args.startDate,...(args.endDate?{endDate:args.endDate}:{}),dynamicBidding:{strategy:strategyNames[parse(z.enum(['fixed','down','upDown']),args.biddingStrategy)],placementBidding:placementNames.map((placement,i)=>({placement,percentage:adjustments[i]}))}}],'新建活动（先暂停）',{saveAs:'campaignId'});
  step('adGroups',args.storeId,'create',[{campaignId:'$campaignId',name:args.groupName,defaultBid:args.bid,state:stateNames[args.status]}],'新建广告组',{saveAs:'groupId'});
  const productIds=parse(z.array(id).min(1).max(100),args.productIds),store=storeFor(args.storeId);
  step('productAds',args.storeId,'create',productIds.map(key=>{const p=data.ads.find(p=>p.id===key&&p.storeId===args.storeId)||data.catalog.find(p=>('catalog:'+p.storeId+':'+p.sku)===key);const sku=p?.sku||(key.startsWith('sku:')?key.slice(4):null);if(!sku)bad('INVALID_PRODUCT');return{campaignId:'$campaignId',adGroupId:'$groupId',state:stateNames[args.status],...(store.accountType==='vendor'?{asin:parse(z.string().regex(/^[A-Z0-9]{10}$/i),p?.asin||sku)}:{sku:parse(z.string().min(1).max(200),sku)})};}),'添加活动推广商品');
  if(args.targetingType==='manual')targets(args.targetKind,'$campaignId','$groupId',args.lines,args.matchType,args.bid); // Amazon creates the automatic target set for AUTO campaigns.
  if(args.status==='enabled')step('campaigns',args.storeId,'update',[{campaignId:'$campaignId',state:'ENABLED'}],'所有子步骤成功后启用活动');
 }else if(args.operation==='strategy'){local.strategy=args;}
 else if(args.operation==='rollback'){
  const log=data.logs.find(r=>r.id===args.logId&&r.source==='dsh'&&!r.simulated&&r.status==='success');if(!log||log.rollbackOf||log.after==='archived'||!['budget','bid','defaultBid','status','biddingStrategy','adjustment'].includes(log.field)||data.logs.some(r=>r.rollbackOf===log.id))bad('ROLLBACK_UNAVAILABLE');
  const row=entity(log.entityType,log.entityId,log.storeId);if(row.version!==log.versionAfter||row[log.field]!==log.after)bad('ROLLBACK_CONFLICT');
  if(log.entityType==='placements'){const c=entity('campaigns',row.campaignId,row.storeId);watch('campaigns',c);const placementBidding=(c.raw.dynamicBidding?.placementBidding||[]).map(p=>p.placement===row.placement?{...p,percentage:log.before}:p);step('campaigns',row.storeId,'update',[{campaignId:c.id,dynamicBidding:{...c.raw.dynamicBidding,placementBidding}}],'回退广告位',{entityType:'placements',entityId:row.id,field:log.field,before:log.after,after:log.before,rollbackOf:log.id});}
  else{patch(log.entityType,row,log.field,log.before);steps.at(-1).rollbackOf=log.id;}
 }else bad('UNSUPPORTED_OPERATION');
 if(!steps.length&&!local.strategy)bad('EMPTY_PLAN');return{steps,expected,local,description:args.operation,storeId:args.storeId};
}
