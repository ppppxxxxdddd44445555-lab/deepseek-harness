import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {aggregateMetrics,rowsForRange,mergeLogs,buildAiContext} from '../core/index.mjs';
import {buildLivePlan} from './live-plan.mjs';
import {liveData,normalizeEntities,resourceOf,versionOf} from './live-model.mjs';
import {resources} from './api-resources.mjs';
import {LiveReports} from './live-reports.mjs';
const error=code=>{throw Error(code);};
const clone=structuredClone;
const clean=value=>JSON.parse(JSON.stringify(value));
const resolveRefs=(value,refs)=>typeof value==='string'&&value.startsWith('$')?(refs[value.slice(1)]??error('MISSING_PARENT_RESULT')):Array.isArray(value)?value.map(v=>resolveRefs(v,refs)):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,resolveRefs(v,refs)])):value;

/** Persisted execution journals isolate remote writes from local retries and process restarts. */
export class LiveAdsService {
 constructor({api,config,record,persist=async()=>{},now=Date.now,operator='本机操作者'}){
  this.api=api;this.config=config;this.persist=persist;this.now=now;this.operator=operator;this.queue=Promise.resolve();this.closed=false;
  if(record&&!z.object({data:z.object({stores:z.array(z.object({id:z.string(),currency:z.string()}).passthrough()),campaigns:z.array(z.object({id:z.string()}).passthrough())}).passthrough(),operations:z.array(z.object({id:z.string(),status:z.string()}).passthrough()),reportJobs:z.array(z.object({id:z.string(),status:z.string()}).passthrough())}).safeParse(record).success)error('INVALID_SAVED_STATE');
  this.record=clone(record||{data:liveData(),operations:[],reportJobs:[]});this.record.data={...liveData(),...this.record.data,rates:config.exchangeRates||{USD:1}};
  this.record.operations??=[];this.record.reportJobs??=[];
  let recovered=false;for(const op of this.record.operations)if(op.status==='executing'){op.status='unknown';op.reason='PROCESS_INTERRUPTED';recovered=true;}
  for(const job of this.record.reportJobs)if(job.status==='requesting'){job.status='unknown';job.code='PROCESS_INTERRUPTED';recovered=true;}
  this.ready=recovered?this.persist(clean(this.record)):Promise.resolve();this.reportHandler=new LiveReports(this);
 }
 get data(){return this.record.data;}
 close(){this.closed=true;this.api.close();return this.queue;}
 status(){return {...this.api.status(),mode:'live',sync:this.data.sync,reportJobs:this.record.reportJobs.map(({downloadUrl,...job})=>job),scheduleEnabled:!!this.config.scheduleEnabled,operations:this.record.operations.slice(-50).map(op=>this.publicPlan(op))};}
 publicPlan(op){return clone({id:op.id,status:op.status,description:op.description,createdAt:op.createdAt,reason:op.reason,refs:op.refs,local:op.local,receipts:op.receipts||[],steps:(op.steps||[]).map(s=>({label:s.label,resource:s.resource,action:s.action,storeId:s.storeId,count:s.items.length,items:s.items})),result:op.result});}
 async save(next){await this.persist(clean(next));this.record=next;}
 enqueue(fn){const job=this.queue.then(async()=>{await this.ready;if(this.closed)error('DISPOSED');return fn();});this.queue=job.catch(()=>{});return job;}
 async dispatch(action,args={},caller='ui'){
  await this.ready;if(this.closed)error('DISPOSED');
  if(action==='snapshot')return{data:clone(this.data),mode:'live',operator:this.operator,connected:this.data.stores.length>0,connection:this.status()};
  if(action==='connection')return this.status();
  if(action==='query'){const view=args.view||'campaigns',rows=rowsForRange(this.data,args.scope||{},view,args.range);return{mode:'live',source:'amazon_ads_api',rows:clone(view==='logs'?mergeLogs(rows):rows),total:rows.length,range:args.range||this.data.range,metrics:aggregateMetrics(['logs','negatives'].includes(view)?rowsForRange(this.data,args.scope||{},'campaigns',args.range):rows,{currency:args.currency||this.data.stores.find(s=>s.id===args.scope?.storeId)?.currency||'USD',rates:this.data.rates})};}
  if(action==='context')return buildAiContext({data:this.data,...args,mode:'live'});
  if(action==='plan'){const op=this.record.operations.find(p=>p.id===args.planId);if(!op)error('INVALID_DRAFT');return this.publicPlan(op);}
  if(action==='draft')return this.enqueue(()=>this.prepare({...args,operation:'inline',entityType:args.entityType||'campaigns',entityId:args.entityId||args.campaignId},caller));
  if(action==='prepare')return this.enqueue(()=>this.prepare(args,caller));
  if(['execute','manage','simulate'].includes(action)&&caller!=='ui')error('USER_ONLY');
  if(action==='execute')return this.enqueue(()=>this.execute(args.planId));
  if(action==='manage'||action==='simulate')error('CONFIRMATION_REQUIRED');
  if(action==='sync')return this.enqueue(()=>this.sync());
  if(action==='categories')return this.enqueue(()=>this.loadCategories(args.storeId));
  if(action==='reportCreate')return this.enqueue(()=>this.createReport(args));
  if(action==='reportPoll')return this.enqueue(()=>this.pollReport(args.jobId));
  if(action==='history')return this.enqueue(()=>this.history(args));
  error('UNKNOWN_ACTION');
 }
 async sync(profileIds){
  const previous=this.record;let next=clone(previous);
  try{
   const profiles=await this.api.profiles();next.data.stores=profiles.filter(p=>['seller','vendor'].includes(p.accountInfo?.type)&&(!(this.config.profileIds||[]).length||this.config.profileIds.includes(String(p.profileId)))).map(p=>({id:String(p.profileId),name:p.accountInfo?.name||p.countryCode+' · '+p.profileId,site:p.countryCode,currency:p.currencyCode,timeZone:p.timezone,accountType:p.accountInfo.type}));
   if(!next.data.stores.length)error('NO_ADVERTISER_PROFILES');
   for(const store of next.data.stores.filter(s=>!profileIds||profileIds.includes(s.id))){const collections={};for(const key of Object.keys(resources))collections[key]=await this.api.list(key,store.id);next.data=normalizeEntities(next.data,store,collections);}
   const ids=new Set(next.data.stores.map(s=>s.id));for(const key of ['campaigns','adGroups','ads','keywords','targets','negatives','placements','portfolios','catalog'])next.data[key]=next.data[key].filter(row=>ids.has(row.storeId));
   next.data.sync={status:'success',at:new Date(this.now()).toISOString()};await this.save(next);return{stores:next.data.stores.length,syncedAt:next.data.sync.at};
  }catch(err){next=clone(previous);next.data.sync={status:'failed',code:/^[A-Z_]+$/.test(err.message)?err.message:'SYNC_FAILED',at:new Date(this.now()).toISOString()};await this.save(next);throw err;}
 }
 async prepare(args,caller){
  if(args.requestId!==undefined&&!z.string().min(1).max(200).safeParse(args.requestId).success)error('INVALID_REQUEST');
  const fingerprint=versionOf(args),requestId=args.requestId;
  if(requestId){const existing=this.record.operations.find(op=>op.requestId===requestId);if(existing){if(existing.fingerprint!==fingerprint)error('REQUEST_CONFLICT');return this.publicPlan(existing);}}
  const plan=buildLivePlan(this.data,args);
  if(plan.local.strategy)this.validateStrategy(plan.local.strategy);
  const op={...plan,id:randomUUID(),requestId,fingerprint,createdAt:new Date(this.now()).toISOString(),expiresAt:this.now()+this.config.planTtlMs,createdBy:caller,status:'draft',receipts:[],refs:{}};
  const next=clone(this.record);next.operations.push(op);await this.save(next);return this.publicPlan(op);
 }
 async execute(planId){
  let op=this.record.operations.find(op=>op.id===planId);if(!op)error('INVALID_DRAFT');
  if(op.status!=='draft')return this.publicPlan(op);if(this.now()>op.expiresAt)error('DRAFT_EXPIRED');
  if(op.steps.length&&!this.config.allowWrites)error('WRITES_DISABLED');
  if(op.steps.length){await this.sync([...new Set(op.expected.map(e=>e.storeId).concat(op.steps.map(s=>s.storeId)))]);op=this.record.operations.find(op=>op.id===planId);
   for(const expected of op.expected){const row=this.data[expected.type]?.find(row=>row.id===expected.id&&row.storeId===expected.storeId);if(!row||row.version!==expected.version)error('STALE_DRAFT');}}
  let next=clone(this.record),current=next.operations.find(p=>p.id===planId);current.status='executing';await this.save(next);
  if(current.local?.strategy){try{await this.saveStrategy(current.local.strategy);next=clone(this.record);current=next.operations.find(p=>p.id===planId);current.status='success';}catch(err){next=clone(this.record);current=next.operations.find(p=>p.id===planId);current.status='failed';current.reason=/^[A-Z_]+$/.test(err.message)?err.message:'STRATEGY_SAVE_FAILED';}await this.save(next);return this.publicPlan(current);}
  for(let index=0;index<current.steps.length;index++){
   const step=current.steps[index];let items;try{items=resolveRefs(step.items,current.refs);}catch(err){current.status='partial';current.reason='MISSING_PARENT_RESULT';break;}
   current.inFlight={index,items};await this.save(next);
   let receipts;
   try{receipts=await this.api.mutate(step.resource,step.storeId,step.action,items);}
   catch(err){current.status=err.message==='OUTCOME_UNKNOWN'?'unknown':current.receipts.some(r=>r.status==='success')?'partial':'failed';current.reason=/^[A-Z_]+$/.test(err.message)?err.message:'UPSTREAM_FAILED';current.receipts.push(...items.map((item,itemIndex)=>({step:index,index:itemIndex,status:current.status==='unknown'?'unknown':'failed',code:current.reason})));delete current.inFlight;break;}
   current.receipts.push(...receipts.map(r=>({...r,step:index})));delete current.inFlight;
   if(step.saveAs&&receipts.length===1&&receipts[0].status==='success')current.refs[step.saveAs]=receipts[0].id;
   try{await this.save(next);}catch(err){current.status='unknown';current.reason='JOURNAL_SAVE_FAILED';this.record=next;error('JOURNAL_SAVE_FAILED');}
   if(receipts.some(r=>r.status!=='success')){current.status=current.receipts.some(r=>r.status==='success')?'partial':'failed';current.reason='ENTITY_REJECTED';break;}
  }
  if(current.status==='executing')current.status='success';current.finishedAt=new Date(this.now()).toISOString();
  for(const receipt of current.receipts){const step=current.steps[receipt.step],expected=step.entityType&&current.expected.find(e=>e.type===step.entityType&&e.storeId===step.storeId),entityId=step.entityId||receipt.id;
   next.data.logs.push(clean({id:randomUUID(),source:'dsh',simulated:false,origin:'DSH',storeId:step.storeId,adType:'SP',entityType:step.entityType||({productAds:'ads'}[step.resource]||step.resource),entityId,entityName:step.label,field:step.field||'create',before:step.before??'—',after:step.after??receipt.id??'—',status:receipt.status,code:receipt.code,actor:this.operator,method:current.createdBy==='rule'?'rule':'manual',occurredAt:current.finishedAt,operationId:current.id,rollbackOf:step.rollbackOf,currency:next.data.stores.find(s=>s.id===step.storeId)?.currency,campaignId:step.resource==='campaigns'?entityId:resolveRefs(step.items[receipt.index]?.campaignId,current.refs),adGroupId:step.resource==='adGroups'?entityId:resolveRefs(step.items[receipt.index]?.adGroupId,current.refs)}));
  }
  await this.save(next);const finishedStatus=current.status;
  try{await this.sync([...new Set(current.steps.map(s=>s.storeId))]);next=clone(this.record);current=next.operations.find(p=>p.id===planId);for(const log of next.data.logs.filter(log=>log.operationId===planId&&log.status==='success'))log.versionAfter=next.data[log.entityType]?.find(r=>r.id===log.entityId&&r.storeId===log.storeId)?.version;await this.save(next);}
  catch(err){current=this.record.operations.find(p=>p.id===planId);current.reason=current.reason||'APPLIED_SYNC_PENDING';}
  current=this.record.operations.find(p=>p.id===planId);current.status=finishedStatus;current.result={...current.refs,campaignId:current.refs.campaignId,storeId:current.steps[0]?.storeId,groupId:current.refs.groupId,count:current.receipts.filter(r=>r.status==='success').length};
  await this.save(clone(this.record));return this.publicPlan(current);
 }
 validateStrategy(args){
  const schema=z.object({name:z.string().trim().min(1).max(128),storeId:z.string(),campaignIds:z.array(z.string()).min(1),weekdays:z.array(z.number().int().min(0).max(6)).min(1),start:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),end:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),timeZone:z.string(),field:z.enum(['budget','bid']),percent:z.number().finite().min(-99).max(900),enabled:z.boolean()});
  if(!schema.safeParse(args).success||args.start===args.end)error('INVALID_STRATEGY');try{new Intl.DateTimeFormat('en',{timeZone:args.timeZone});}catch(err){error('INVALID_TIMEZONE');}
  if(!args.campaignIds.every(id=>this.data.campaigns.some(c=>c.id===id&&c.storeId===args.storeId&&c.status!=='archived')))error('INVALID_CAMPAIGN');
 }
 async saveStrategy(args){
  this.validateStrategy(args);const next=clone(this.record),previous=next.data.strategies.find(s=>s.id===args.id);
  if(args.id&&(!previous||previous.version!==args.version))error('STALE_DRAFT');if(previous?.activeBaseline?.length)error('STRATEGY_ACTIVE_RESTORE_FIRST');
  const strategy={id:args.id||randomUUID(),version:(previous?.version||0)+1,name:args.name,storeId:args.storeId,campaignIds:args.campaignIds,weekdays:args.weekdays,start:args.start,end:args.end,timeZone:args.timeZone,field:args.field,percent:args.percent,enabled:args.enabled};
  if(previous)Object.assign(previous,strategy);else next.data.strategies.push(strategy);next.data.logs.push({id:randomUUID(),source:'dsh',simulated:false,origin:'DSH',storeId:args.storeId,entityId:strategy.id,entityType:'strategies',entityName:strategy.name,field:'strategy',before:previous?'修改配置':'—',after:strategy.enabled?'已保存启用配置':'已关闭配置',status:'success',actor:this.operator,method:'manual',occurredAt:new Date(this.now()).toISOString()});await this.save(next);
 }
 async loadCategories(storeId){
  if(!this.data.stores.some(s=>s.id===storeId))error('INVALID_PROFILE');const response=await this.api.categories(storeId);let tree;try{tree=typeof response.categoryTree==='string'?JSON.parse(response.categoryTree):response.categoryTree;}catch(err){error('INVALID_API_RESPONSE');}
  const rows=[];const walk=(node,parent='')=>{if(Array.isArray(node)){node.forEach(n=>walk(n,parent));return;}if(!node||typeof node!=='object')return;const key=node.categoryId||node.id,name=node.categoryName||node.name;if(key&&name){rows.push({id:String(key),name:parent?parent+' / '+name:name,storeId});parent=name;}for(const [k,v]of Object.entries(node))if(['children','childCategories','categories','categoryTree'].includes(k))walk(v,parent);};walk(tree);
  const next=clone(this.record);next.data.categories=[...next.data.categories.filter(c=>c.storeId!==storeId),...rows];await this.save(next);return{count:rows.length};
 }
 async createReport(args){return this.reportHandler.create(args);}
 async pollReport(jobId){return this.reportHandler.poll(jobId);}
 async history(args){return this.reportHandler.history(args);}
}
