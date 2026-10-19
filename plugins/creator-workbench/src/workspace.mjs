import {randomUUID,createHash} from 'node:crypto';
import {businessError} from './collaboration.mjs';
import {exampleCreators,samplePrompt,sampleAnswer} from './ai-samples.mjs';
const clone=v=>structuredClone(v);
const need=(ok,message,code='invalid-input')=>{if(!ok)throw businessError(message,code);};
const active=t=>t.status==='running';
const parse=text=>{try{const clean=String(text).trim().replace(/^```(?:json)?\s*|\s*```$/g,'');return JSON.parse(clean);}catch{throw businessError('模型未返回可核验的结构化结果，请重试','invalid-model-result');}};
export function migrateWorkspace(state){
 const v=clone(state);v.db.aiTasks??=[];v.db.aiRetained??=[];v.db.shopCatalog??=[];v.db.catalogSync??=[];
  for(const t of v.db.aiTasks)if(active(t)){if(t.partialText)t.messages.push({role:'assistant',text:t.partialText,unfinished:true,at:t.updatedAt});t.partialText='';t.status='interrupted';t.runId='';t.error='上次任务已中断，可重新发送';}
 v.schemaVersion=3;return v;
}

export function workspaceService({getState,update,read,clock,modelProvider,catalogProvider,dataProvider,maxRunMs=180000,cacheMs=900000}){
 const jobs=new Map(),cache=new Map(),syncing=new Set();let closed=false;
 const at=()=>clock().toISOString();
 const db=()=>getState().db;
 const task=id=>{const t=db().aiTasks.find(t=>t.id===id);need(t,'分析任务不存在','not-found');return t;};
 const shop=(id,optional=false)=>need(optional&&!id||db().shops.some(s=>s.id===id),'请选择有效店铺');
 const result=(p={})=>({snapshot:read(),...p});
 async function commit(p,fn){await update(p,fn);return result();}
 const stamp=t=>{t.revision++;t.updatedAt=at();};
 async function amend(id,runId,fn){if(closed)return;await update({op:'ai-job',requestId:randomUUID()},s=>{const t=s.db.aiTasks.find(t=>t.id===id);if(!t||t.runId!==runId||t.status!=='running')return;fn(t);stamp(t);});}
 function catalogue(shopId){return db().shopCatalog.filter(p=>!shopId||p.shopId===shopId).map(p=>({...db().products.find(x=>x.id===p.productId),...p}));}
 async function run(p){
  need(!closed,'插件已停止');need(p&&typeof p.op==='string','请求无效');
  if(p.op==='models'){let models=[];try{models=await modelProvider?.models?.()||[];}catch{}return {models};}
  if(p.op==='preferences'){const patch=p.patch||{};need(Object.keys(patch).every(k=>['country','shopId','aiTaskId'].includes(k)),'界面范围无效');if(patch.shopId)shop(patch.shopId);await commit(p,s=>{s.db.uiPreferences={...s.db.uiPreferences,...clone(patch)};});return result();}
  if(p.op==='catalog'){shop(p.shopId,true);return result({catalog:catalogue(p.shopId),sync:db().catalogSync.find(s=>s.shopId===p.shopId)||{status:'idle'}});}
  if(p.op==='catalog-sync')return syncCatalog(p);
  if(p.op==='tasks'){shop(p.shopId,true);return result({tasks:clone(db().aiTasks.filter(t=>(!p.shopId||t.shopId===p.shopId)&&(!p.country||t.country===p.country)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)))});}
  if(p.op==='retained'){shop(p.shopId,true);return result({rows:clone(db().aiRetained.filter(r=>r.shopId===(p.shopId||'')))});}
  if(p.op==='task')return result({task:clone(task(p.id))});
  if(p.op==='task-new'||p.op==='example'){
   shop(p.shopId,true);need(p.op!=='example'||getState().mode==='demo','正式模式不能载入示例');need(!p.productIds||Array.isArray(p.productIds)&&p.productIds.length<=5&&p.productIds.every(id=>db().products.some(r=>r.id===id&&r.managedShopIds?.includes(p.shopId))),'商品不属于当前店铺');const id=randomUUID();
   await commit(p,s=>{const when=at(),example=p.op==='example',rows=example?exampleCreators():[];
    if(example)for(const r of rows)if(!s.db.creators.some(c=>c.id===r.id))s.db.creators.push(clone(r));
    s.db.aiTasks.push({id,shopId:p.shopId||'',country:p.country||'',name:example?'宠物饮水机推广':'新建任务',revision:1,createdAt:when,updatedAt:when,status:example?'completed':'idle',example,productIds:p.productIds||[],selectedIds:example?rows.slice(0,2).map(r=>r.id):[],results:rows,messages:example?[{role:'user',text:samplePrompt,at:'10:30'},{role:'assistant',text:sampleAnswer,at:'10:30',sample:true}]:[],conditions:example?{country:'英国',minFollowers:10000,maxFollowers:200000,periodDays:30}:{},tags:example?['宠物饮水机推广','英国创作者','粉丝 1万–20万','近30天表现']:[],draft:'',page:1,tab:'all',sort:'recommended',evidenceId:rows[0]?.id||'',scroll:{},model:null,runId:''});});return result({task:clone(task(id))});
  }
  const current=task(p.id);
  if(p.shopId!==undefined)need(p.shopId===current.shopId,'任务不属于当前店铺');
  if(p.op==='task-save'){
   await commit(p,s=>{const t=s.db.aiTasks.find(t=>t.id===p.id);need(t.revision===p.expectedRevision,'任务已更新，请重新加载','revision-conflict');const allowed=['draft','selectedIds','page','tab','sort','evidenceId','scroll','name','model','productIds'];need(p.patch&&Object.keys(p.patch).every(k=>allowed.includes(k)),'任务字段无效');need(JSON.stringify(p.patch).length<30000,'任务内容过长');
    if(p.patch.selectedIds)need(Array.isArray(p.patch.selectedIds)&&p.patch.selectedIds.every(id=>t.results.some(r=>r.id===id)||s.db.aiRetained.some(r=>r.shopId===t.shopId&&r.creator.id===id)),'请选择有效达人');
    if(p.patch.productIds)need(Array.isArray(p.patch.productIds)&&p.patch.productIds.length<=5&&p.patch.productIds.every(id=>s.db.products.some(r=>r.id===id&&r.managedShopIds?.includes(t.shopId))),'商品不属于当前店铺');
    if(p.patch.page!==undefined)need(Number.isInteger(p.patch.page)&&p.patch.page>=1,'页码无效');
    Object.assign(t,clone(p.patch));stamp(t);});return result({task:clone(task(p.id))});
  }
  if(p.op==='retain'){
   const creator=current.results.find(r=>r.id===p.creatorId)||db().aiRetained.find(r=>r.shopId===current.shopId&&r.creator.id===p.creatorId)?.creator;need(creator,'达人不在已核验结果中');
   await commit(p,s=>{s.db.aiRetained=s.db.aiRetained.filter(r=>r.shopId!==current.shopId||r.creator.id!==p.creatorId);if(p.keep)s.db.aiRetained.push({shopId:current.shopId,creator:clone(creator),at:at(),taskId:p.id});});return result({task:clone(task(p.id))});
  }
  if(p.op==='task-stop'){jobs.get(p.id)?.abort();await commit(p,s=>{const t=s.db.aiTasks.find(t=>t.id===p.id);if(t.status!=='running')return;if(t.partialText)t.messages.push({role:'assistant',text:t.partialText,unfinished:true,at:at()});t.partialText='';t.status='stopped';t.runId='';t.progress='已停止';stamp(t);});return result({task:clone(task(p.id))});}
  if(p.op==='task-start'){need(!current.nativeSessionId,'请通过原生聊天框发送需求','native-session-required');return start(p);}
  throw businessError('未知工作区操作');
 }
 async function syncCatalog(p){
  shop(p.shopId);need(!syncing.has(p.shopId),'该店铺正在同步');syncing.add(p.shopId);
  const stateChange=async(status,extra={})=>commit({op:'catalog-state',requestId:randomUUID()},s=>{let row=s.db.catalogSync.find(r=>r.shopId===p.shopId);if(!row){row={shopId:p.shopId};s.db.catalogSync.push(row);}Object.assign(row,{status,...extra});});
  try{
   await stateChange('syncing');let response;
   if(catalogProvider)response=await catalogProvider.list({shopId:p.shopId});else{need(getState().mode==='demo','店铺商品接口尚未接通');response={complete:true,mode:'simulated',items:db().products.filter(r=>r.managedShopIds?.includes(p.shopId)).map(r=>({productId:r.id,platformProductId:r.platformProductId||r.id,name:r.name,image:r.image,price:r.price,currency:r.currency||'USD',commission:r.commission??null,status:'active'}))};}
   need(response&&Array.isArray(response.items)&&response.items.length<=10000,'商品响应格式无效');
   const seen=new Set();for(const row of response.items){need(typeof row.platformProductId==='string'&&row.platformProductId&&typeof row.name==='string'&&!seen.has(row.platformProductId),'商品标识缺失或重复');seen.add(row.platformProductId);}
   await commit({op:'catalog-commit',requestId:randomUUID()},s=>{for(const item of response.items){let row=s.db.shopCatalog.find(r=>r.shopId===p.shopId&&r.platformProductId===item.platformProductId);const productId=row?.productId||item.productId||'store-'+createHash('sha256').update(p.shopId+':'+item.platformProductId).digest('hex').slice(0,20);
     const mode=response.mode||catalogProvider?.mode||'simulated';const safe={shopId:p.shopId,productId,platformProductId:item.platformProductId,name:item.name,image:item.image||'',price:Number.isFinite(item.price)?item.price:null,currency:item.currency||'',commission:Number.isFinite(item.commission)?item.commission:null,status:item.status||'unknown',source:mode==='simulated'?'店铺商品示例':'店铺同步',sample:mode==='simulated',syncedAt:at()};
     if(!row)s.db.shopCatalog.push(safe);else Object.assign(row,safe);
     let product=s.db.products.find(r=>r.id===productId);if(!product){product={id:productId,...safe,sales:null,gmv:null,category:'暂无分类',managedShopIds:[]};s.db.products.push(product);}product.managedShopIds??=[];if(!product.managedShopIds.includes(p.shopId))product.managedShopIds.push(p.shopId);
     if(!safe.sample){Object.assign(product,{name:safe.name,price:safe.price,currency:safe.currency});}product.inviteStatuses??={};product.inviteStatuses[p.shopId]=safe.status;
    }
    if(response.complete===true)for(const row of s.db.shopCatalog.filter(r=>r.shopId===p.shopId&&!seen.has(r.platformProductId))){row.status='inactive';const product=s.db.products.find(r=>r.id===row.productId);if(product){product.inviteStatuses??={};product.inviteStatuses[p.shopId]='inactive';}}
   });await stateChange('success',{lastSuccessAt:at(),error:'',mode:response.mode||catalogProvider?.mode||'simulated'});return result({catalog:catalogue(p.shopId),sync:clone(db().catalogSync.find(s=>s.shopId===p.shopId))});
  }catch(e){await stateChange('failed',{error:e.message});throw e;}finally{syncing.delete(p.shopId);}
 }
 async function start(p){
  const current=task(p.id);need(!active(current),'分析正在运行，请先停止');need(typeof p.prompt==='string'&&p.prompt.trim()&&p.prompt.length<=12000,'请输入需求（最多12000字）');
  const models=await modelProvider?.models?.()||[];need(models.length,'DSH 尚未配置可用模型，请先在宿主模型设置中配置','model-unavailable');
  const model=current.model?models.find(m=>m.provider===current.model.provider&&m.id===current.model.id):models.find(m=>m.default)||models[0];need(model,'所选模型不可用');
  const runId=randomUUID(),controller=new AbortController();jobs.set(p.id,controller);
  await commit(p,s=>{const t=s.db.aiTasks.find(t=>t.id===p.id);t.messages.push({role:'user',text:p.prompt.trim(),at:at()});t.request={model:clone(model),prompt:p.prompt,at:at()};Object.assign(t,{runId,status:'running',draft:'',progress:'正在理解需求…',error:'',example:false});stamp(t);});
  const snapshot=clone(task(p.id));const promise=execute(snapshot,p,model,controller).finally(()=>{if(jobs.get(p.id)===controller)jobs.delete(p.id);});controller.promise=promise;void promise.catch(()=>{});
  return result({task:clone(task(p.id))});
 }
 async function execute(t,p,model,controller){
  const timer=setTimeout(()=>controller.abort('timeout'),maxRunMs);timer.unref?.();
  const ensure=()=>{need(!controller.signal.aborted,'分析已停止','aborted');need(!closed,'插件已停止');};
  try{
   const context={country:t.country,shopId:t.shopId,products:db().products.filter(r=>t.productIds.includes(r.id)).map(r=>({id:r.id,name:r.name,commission:r.commission})),previousConditions:t.conditions,selectedIds:t.selectedIds};
   await amend(t.id,t.runId,x=>{x.request.context=clone(context);x.request.history=clone(t.messages.slice(-8));x.request.promptVersion=1;});
   const extracted=parse(await modelProvider.complete({phase:'conditions',model,signal:controller.signal,prompt:p.prompt,context}));ensure();
   if(extracted.intent==='clarify'){need(typeof extracted.question==='string'&&extracted.question.trim(),'模型没有提供需要确认的问题');await amend(t.id,t.runId,x=>{x.status='needs-input';x.messages.push({role:'assistant',text:extracted.question,at:at(),clarification:true});x.progress='等待补充需求';x.runId='';});return;}
   const conditions={...t.conditions,...extracted};delete conditions.recommendations;conditions.country=extracted.country||t.country||'';conditions.periodDays=30;
   for(const k of ['minFollowers','maxFollowers'])if(conditions[k]!=null)need(Number.isFinite(conditions[k])&&conditions[k]>=0,'模型粉丝范围无效');
   if(conditions.minFollowers!=null&&conditions.maxFollowers!=null)need(conditions.minFollowers<=conditions.maxFollowers,'粉丝范围倒置');
   await amend(t.id,t.runId,x=>{x.progress='正在查询并核对达人资料…';x.conditions=conditions;x.request.conditions=clone(conditions);});
   const intent=conditions.intent||'search',comparing=['compare','plan'].includes(intent),key=JSON.stringify({shopId:t.shopId,country:t.country,conditions,provider:dataProvider?.version||'example-1'}),cached=cache.get(key);
   let records;if(comparing)records=[...t.results,...db().aiRetained.filter(r=>r.shopId===t.shopId).map(r=>r.creator)].filter(r=>t.selectedIds.includes(r.id));else if(!p.refresh&&cached&&Date.now()-cached.cachedAt<cacheMs)records=clone(cached.records);else{
    records=dataProvider?await dataProvider.query({shopId:t.shopId,conditions,signal:controller.signal}):(getState().mode==='demo'?exampleCreators():[]);
    need(Array.isArray(records)&&records.length<=500,'达人查询响应格式无效');cache.set(key,{cachedAt:Date.now(),records:clone(records)});
   }
   ensure();const originalIds=new Set();records=records.filter(r=>typeof r.id==='string'&&!originalIds.has(r.id)&&originalIds.add(r.id)).map(r=>{if(r.sample)return r;const history=db().deals.filter(d=>d.shopId===t.shopId&&d.creatorId===r.id&&(d.everCooperated||d.history.some(h=>['寄样','待发布','已发布','已授权'].includes(h.stage))));return {...r,history:t.shopId?(history.length?'有历史合作':'未合作'):'请选择店铺',historySource:'本店合作记录',historyEvidenceIds:history.map(d=>d.id)};}).filter(r=>comparing||(!conditions.country||conditions.country==='全部国家'||r.country===conditions.country)&&(conditions.minFollowers==null||r.followers!=null&&r.followers>=conditions.minFollowers)&&(conditions.maxFollowers==null||r.followers!=null&&r.followers<=conditions.maxFollowers));
   if(!comparing&&conditions.excludeCooperated)records=records.filter(r=>r.history!=='有历史合作'&&!db().deals.some(d=>d.shopId===t.shopId&&d.creatorId===r.id&&d.everCooperated));
   if(!comparing&&conditions.category)records=records.filter(r=>String(r.category||'').includes(conditions.category));
   if(!comparing&&conditions.requireSales)records=records.filter(r=>Number.isFinite(r.gmv)&&r.gmv>0&&r.periodDays===30);
   if(comparing)need(records.length,'请先选择要分析的达人');
   records=records.slice(0,100);await amend(t.id,t.runId,x=>{x.progress='正在分析匹配依据…';x.request.records=clone(records);});
   let output;if(!records.length)output={answer:'没有找到可验证符合当前条件的达人。可以补充需求或调整条件后重试。',recommendations:[]};else output=parse(await modelProvider.complete({phase:'analysis',model,signal:controller.signal,prompt:p.prompt,context,conditions,records,messages:t.messages.slice(-8),onProgress:async text=>{if(!controller.signal.aborted)await amend(t.id,t.runId,x=>{x.partialText=text.slice(0,16000);});}}));
   ensure();need(typeof output.answer==='string'&&output.answer.length<=30000&&Array.isArray(output.recommendations),'模型结果缺少回答或推荐列表');
   const selected=new Set(),results=[];for(const item of output.recommendations){const source=records.find(r=>r.id===(item.id||item.creatorId));if(!source||selected.has(source.id))continue;selected.add(source.id);results.push({...source,reason:String(item.reason||source.reason||'').slice(0,500)});}
   await amend(t.id,t.runId,x=>{x.status='completed';x.progress='本次分析已完成';x.partialText='';x.messages.push({role:'assistant',text:output.answer,at:at()});if(!['compare','plan'].includes(intent)){x.results=results;x.selectedIds=x.selectedIds.filter(id=>results.some(r=>r.id===id));x.page=1;x.evidenceId=results[0]?.id||'';}x.tags=[conditions.country?conditions.country+'创作者':'跨市场研究',conditions.minFollowers!=null||conditions.maxFollowers!=null?'粉丝 '+(conditions.minFollowers??0)+'–'+(conditions.maxFollowers??'不限'):'', '近30天表现'].filter(Boolean);x.runId='';x.lastResultAt=at();});
   // Sample identities only enter the local directory after verified results; no cooperation is created.
   await update({op:'ai-directory',requestId:randomUUID()},s=>{for(const r of results)if(!s.db.creators.some(c=>c.id===r.id))s.db.creators.push(clone(r));});
  }catch(e){await amend(t.id,t.runId,x=>{x.status=controller.signal.aborted?'stopped':'failed';x.error=controller.signal.reason==='timeout'?'分析超时，请重试':e.message;x.progress=x.error;x.runId='';});}finally{clearTimeout(timer);}
 }
 return {run,async close(){closed=true;for(const c of jobs.values())c.abort();await Promise.allSettled([...jobs.values()].map(c=>c.promise));}};
}
