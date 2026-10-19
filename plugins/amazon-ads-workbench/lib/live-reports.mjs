import {randomUUID} from 'node:crypto';
import {versionOf} from './live-model.mjs';
const metrics=['date','impressions','clicks','cost','purchases7d','sales7d','purchasesSameSku7d','attributedSalesSameSku7d'];
export const reportTypes={
 campaigns:{reportTypeId:'spCampaigns',groupBy:['campaign'],columns:['campaignId',...metrics]},
 adGroups:{reportTypeId:'spCampaigns',groupBy:['adGroup'],columns:['campaignId','adGroupId',...metrics]},
 placements:{reportTypeId:'spCampaigns',groupBy:['campaignPlacement'],columns:['campaignId','placementClassification',...metrics]},
 targeting:{reportTypeId:'spTargeting',groupBy:['targeting'],columns:['campaignId','adGroupId','keywordId','targeting','matchType',...metrics]},
 ads:{reportTypeId:'spAdvertisedProduct',groupBy:['advertiser'],columns:['campaignId','adGroupId','adId','advertisedSku','advertisedAsin',...metrics]},
 searchTerms:{reportTypeId:'spSearchTerm',groupBy:['searchTerm'],columns:['campaignId','adGroupId','keywordId','searchTerm','matchType',...metrics]},
};
const bad=code=>{throw Error(code);};
function date(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;}
/** Normalize DAILY report records. Missing columns remain unknown; totals are never estimated. */
export function importReport(data,job,records){
 if(!Array.isArray(records)||records.length>1000000)bad('INVALID_REPORT');const store=data.stores.find(s=>s.id===job.storeId);if(!store)bad('INVALID_PROFILE');
 const next=structuredClone(data),facts=[],search=new Map(),views=job.type==='targeting'?['keywords','targets']:[job.type];
 const numeric=(row,key)=>typeof row[key]==='number'&&Number.isFinite(row[key])&&row[key]>=0?row[key]:null;
 for(const row of records){
  if(!date(row.date)||row.date<job.startDate||row.date>job.endDate)bad('INVALID_REPORT_DATE');
  let view=job.type,entityId;
  if(view==='campaigns')entityId=String(row.campaignId);
  if(view==='adGroups')entityId=String(row.adGroupId);
  if(view==='ads')entityId=String(row.adId);
  if(view==='placements'){const placement={'Top of Search on-Amazon':'PLACEMENT_TOP','Other on-Amazon':'PLACEMENT_REST_OF_SEARCH','Detail Page on-Amazon':'PLACEMENT_PRODUCT_PAGE',PLACEMENT_TOP:'PLACEMENT_TOP',PLACEMENT_REST_OF_SEARCH:'PLACEMENT_REST_OF_SEARCH',PLACEMENT_PRODUCT_PAGE:'PLACEMENT_PRODUCT_PAGE'}[row.placementClassification];if(!placement)continue;entityId=String(row.campaignId)+'/'+placement;}
  if(view==='targeting'){entityId=String(row.keywordId);view=data.keywords.some(k=>k.id===entityId&&k.storeId===job.storeId)?'keywords':'targets';}
  if(view==='searchTerms'){if(typeof row.searchTerm!=='string')bad('INVALID_REPORT');entityId=versionOf([job.storeId,row.campaignId,row.adGroupId,row.keywordId,row.searchTerm]);search.set(entityId,{id:entityId,storeId:job.storeId,adType:'SP',campaignId:String(row.campaignId),adGroupId:String(row.adGroupId),currency:store.currency,text:row.searchTerm,matchType:row.matchType?.toLowerCase(),matchedTarget:data.keywords.find(k=>k.id===String(row.keywordId)&&k.storeId===job.storeId)?.text});}
  if(!entityId||entityId==='undefined')bad('INVALID_REPORT');
  facts.push({view,entityId,storeId:job.storeId,campaignId:String(row.campaignId),...(row.adGroupId?{adGroupId:String(row.adGroupId)}:{}),adType:'SP',currency:store.currency,date:row.date,impressions:numeric(row,'impressions'),clicks:numeric(row,'clicks'),spend:numeric(row,'cost'),orders:numeric(row,'purchases7d'),sales:numeric(row,'sales7d'),directOrders:numeric(row,'purchasesSameSku7d'),directSales:numeric(row,'attributedSalesSameSku7d'),totalSales:null});
 }
 const unique=new Set();for(const fact of facts){const key=[fact.view,fact.entityId,fact.date].join('/');if(unique.has(key))bad('DUPLICATE_REPORT_ROW');unique.add(key);}
 next.performance=[...next.performance.filter(f=>!(f.storeId===job.storeId&&views.includes(f.view)&&f.date>=job.startDate&&f.date<=job.endDate)),...facts];
 if(job.type==='searchTerms')next.searchTerms=[...next.searchTerms.filter(s=>s.storeId!==job.storeId),...search.values()];
 if(job.type==='ads')for(const row of records){const ad=next.ads.find(a=>a.storeId===job.storeId&&a.id===String(row.adId));if(ad){ad.asin=row.advertisedAsin||ad.asin;ad.sku=row.advertisedSku||ad.sku;}}
 next.range={start:job.startDate,end:job.endDate};return next;
}
/** Reporting tasks and external history share the same durable service record. */
export class LiveReports {
 constructor(service){this.service=service;}
 async create(args){
  const s=this.service,definition=reportTypes[args.type];if(!definition||!s.data.stores.some(p=>p.id===args.storeId)||!date(args.startDate)||!date(args.endDate)||args.endDate<args.startDate||(Date.parse(args.endDate)-Date.parse(args.startDate))/86400000>30)bad('INVALID_REPORT_REQUEST');
  if(typeof args.requestId!=='string')bad('INVALID_REQUEST');const previous=s.record.reportJobs.find(j=>j.requestId===args.requestId);if(previous)return previous;
  const next=structuredClone(s.record),job={id:randomUUID(),requestId:args.requestId,storeId:args.storeId,type:args.type,startDate:args.startDate,endDate:args.endDate,status:'requesting',createdAt:new Date(s.now()).toISOString()};next.reportJobs.push(job);await s.save(next);
  try{const response=await s.api.request('/reporting/reports',{method:'POST',profileId:args.storeId,nonAdvertising:true,media:'application/vnd.createasyncreportrequest.v3+json',accept:'application/vnd.createasyncreportresponse.v3+json',body:{name:'DSH '+args.type+' '+args.startDate,startDate:args.startDate,endDate:args.endDate,configuration:{adProduct:'SPONSORED_PRODUCTS',...definition,timeUnit:'DAILY',format:'GZIP_JSON'}}});
   if(typeof response.reportId!=='string')bad('INVALID_API_RESPONSE');job.reportId=response.reportId;job.status=response.status||'PENDING';
  }catch(err){job.status=err.message==='OUTCOME_UNKNOWN'?'unknown':'failed';job.code=/^[A-Z_]+$/.test(err.message)?err.message:'REPORT_CREATE_FAILED';}
  await s.save(next);return structuredClone(job);
 }
 async poll(jobId){
  const s=this.service,next=structuredClone(s.record),job=next.reportJobs.find(j=>j.id===jobId);if(!job||!job.reportId)bad('INVALID_REPORT_JOB');if(job.status==='imported')return job;
  try{const response=await s.api.request('/reporting/reports/'+encodeURIComponent(job.reportId),{profileId:job.storeId,media:'application/vnd.getasyncreportresponse.v3+json'});job.status=response.status;job.updatedAt=new Date(s.now()).toISOString();
   if(response.status==='COMPLETED'){const records=await s.api.downloadReport(response.url);next.data=importReport(next.data,job,records);job.status='imported';job.rows=records.length;delete job.code;}
   else if(response.status==='FAILED')job.code='REPORT_GENERATION_FAILED';
  }catch(err){job.code=/^[A-Z_]+$/.test(err.message)?err.message:'REPORT_POLL_FAILED';await s.save(next);throw err;}
  await s.save(next);return structuredClone(job);
 }
 async history(args){
  const s=this.service;if(!s.data.stores.some(store=>store.id===args.storeId)||!date(args.startDate)||!date(args.endDate)||args.endDate<args.startDate)bad('INVALID_HISTORY_REQUEST');
  const events=[],seen=new Set();let nextToken;
  for(let page=0;page<s.api.config.maxPages;page++){
   const eventTypes=Object.fromEntries(['CAMPAIGN','AD_GROUP','AD','KEYWORD','PRODUCT_TARGETING','NEGATIVE_KEYWORD'].map(key=>[key,{parents:[{useProfileIdAdvertiser:true}]}]));
   const response=await s.api.request('/history',{method:'POST',profileId:args.storeId,read:true,body:{eventTypes,fromDate:Date.parse(args.startDate),toDate:Date.parse(args.endDate)+86399999,count:100,...(nextToken?{nextToken}:{})}});
   if(!Array.isArray(response.events))bad('INVALID_API_RESPONSE');events.push(...response.events);if(!response.nextToken)break;if(seen.has(response.nextToken))bad('PAGINATION_LOOP');seen.add(response.nextToken);nextToken=response.nextToken;if(page===s.api.config.maxPages-1)bad('PAGINATION_LIMIT');
  }
  const next=structuredClone(s.record),existing=new Set(next.data.logs.map(l=>l.id));
  for(const event of events){const identity='amazon-'+versionOf([args.storeId,event]),entityType={CAMPAIGN:'campaigns',AD_GROUP:'adGroups',AD:'ads',KEYWORD:'keywords',PRODUCT_TARGETING:'targets',NEGATIVE_KEYWORD:'negatives'}[event.entityType];if(existing.has(identity))continue;
   const field={BUDGET_AMOUNT:'budget',BID_AMOUNT:'bid',DEFAULT_BID_AMOUNT:'defaultBid',STATUS:'status',NAME:'name',START_DATE:'startDate',END_DATE:'endDate',SMART_BIDDING_STRATEGY:'biddingStrategy',PLACEMENT_GROUP:'adjustment'}[event.changeType]||event.changeType;
   const value=v=>['budget','bid','defaultBid','adjustment'].includes(field)?Number.isFinite(Number(v))?Number(v):v:field==='status'?v?.toLowerCase():v;
   next.data.logs.push({id:identity,sourceEventId:identity,source:'amazon',simulated:false,origin:'external_unknown',storeId:args.storeId,entityId:event.entityId,entityType,entityName:next.data[entityType]?.find(r=>r.id===event.entityId&&r.storeId===args.storeId)?.name||event.entityId,adType:'SP / SB',campaignId:event.entityType==='CAMPAIGN'?event.entityId:event.metadata?.campaignId,adGroupId:event.metadata?.adGroupId,field,before:value(event.previousValue),after:value(event.newValue),occurredAt:new Date(event.timestamp).toISOString(),actor:null,method:'unknown',status:'success',currency:next.data.stores.find(p=>p.id===args.storeId)?.currency});existing.add(identity);
  }
  await s.save(next);return{count:events.length};
 }
}
