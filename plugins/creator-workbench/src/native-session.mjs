import {randomUUID} from 'node:crypto';
import {recommendationRecords} from './recommendation-records.mjs';

const fail=(code,message)=>{throw Object.assign(Error(message),{code});};
/** Native Sessions own new conversations; legacy tasks and product IDs remain unchanged.
 * @param dependencies - Existing aggregate owner, serialized update and clock.
 * @returns Native task operations and the fixed local store selector for a verified caller.
 */
export function createNativeSessions({getState,update,clock,isMock=()=>getState().mode==='demo'}){
 const state=()=>getState(),db=()=>state().db;
 const owner=context=>{
  if(!context?.sessionId||!context.workspaceId)fail('SCOPE_REQUIRED','请先选择工作区和会话');
  context.signal?.throwIfAborted();
  return db().aiTasks.find(t=>t.nativeSessionId===context.sessionId&&t.nativeWorkspaceId===context.workspaceId);
 };
 const scope=t=>({platform:'tiktok',site:t.country,storeId:t.shopId});
 async function run(p,context){
  let task=owner(context);
  if(p.op==='bind'){
   if((p.shopId!==undefined&&typeof p.shopId!=='string')||(p.country!==undefined&&typeof p.country!=='string'))fail('INVALID_REQUEST','店铺和国家格式无效');
   if(task){
    if(task.shopId!==(p.shopId||'')||task.country!==(p.country||''))fail('SCOPE_CHANGED','当前对话的店铺和国家已固定，请新建对话后切换');
    return {task:structuredClone(task)};
   }
   const shop=db().shops.find(s=>s.id===p.shopId);
   if(p.shopId&&!shop)fail('INVALID_REQUEST','请选择有效店铺');
   if(shop&&p.country&&shop.market!==p.country)fail('INVALID_REQUEST','国家与店铺不一致');
   const id=randomUUID(),at=clock().toISOString();
   await update({op:'native-bind',requestId:randomUUID()},s=>{
    // The aggregate transaction may follow another browser binding the same Session.
    if(s.db.aiTasks.some(t=>t.nativeSessionId===context.sessionId&&t.nativeWorkspaceId===context.workspaceId))return;
    s.db.aiTasks.push({id,nativeSessionId:context.sessionId,nativeWorkspaceId:context.workspaceId,
     shopId:shop?.id||'',country:shop?.market||p.country||'',name:'原生选达人对话',revision:1,
     createdAt:at,updatedAt:at,status:'idle',example:false,productIds:[],selectedIds:[],results:[],messages:[],
     conditions:{},tags:[],draft:'',page:1,tab:'all',sort:'recommended',evidenceId:'',scroll:{},model:null,runId:''});
   });
   task=owner(context);
   if(task.shopId!==(p.shopId||'')||task.country!==(shop?.market||p.country||''))fail('SCOPE_CHANGED','会话已绑定其他店铺，请新建对话');
   return {task:structuredClone(task)};
  }
  if(!task)fail('SCOPE_REQUIRED','请先在达人合作页面打开此对话');
  if(p.op==='state')return {task:structuredClone(task)};
  if(p.op==='save-recommendations'){
   if(!task.shopId)fail('SCOPE_REQUIRED','请先选择店铺并新建对话');
   if(typeof p.requestId!=='string'||!p.requestId.trim()||p.requestId.length>128||!Number.isInteger(p.expectedRevision)||p.expectedRevision<1)fail('INVALID_REQUEST','先读取当前任务 revision，保存时提供 expectedRevision 和唯一 requestId');
   const rows=recommendationRecords(p.records,task.country);
   await update({op:'native-results-save',taskId:task.id,requestId:p.requestId,expectedRevision:p.expectedRevision,records:rows},s=>{
    context.signal?.throwIfAborted();
    const target=s.db.aiTasks.find(t=>t.id===task.id);
    if(target.revision!==p.expectedRevision)fail('REVISION_CONFLICT','推荐结果已变化，请重新读取当前任务后确认保存');
    const retained=s.db.aiRetained.filter(r=>r.shopId===target.shopId).map(r=>r.creator.id);
    Object.assign(target,{results:rows,selectedIds:target.selectedIds.filter(id=>rows.some(r=>r.id===id)||retained.includes(id)),
     evidenceId:rows[0]?.id||'',page:1,status:'completed',tags:[target.country,'外部研究结果'],
     updatedAt:clock().toISOString(),revision:target.revision+1});
   });
   task=owner(context);
   return {scope:scope(task),revision:task.revision,count:task.results.length,records:structuredClone(task.results),
    note:'已保存到本次会话推荐区；未修改全局达人目录、商品或邀请。'};
  }
  if(p.op==='recommend'){
   if(!task.shopId)fail('SCOPE_REQUIRED','请先选择店铺并新建对话');
   const c=p.conditions||{},limit=p.limit??20;
   if(typeof c!=='object'||Array.isArray(c))fail('INVALID_REQUEST','筛选格式无效');
   for(const key of ['query','category'])if(c[key]!==undefined&&(typeof c[key]!=='string'||c[key].length>500))fail('INVALID_REQUEST','筛选文字无效');
   if(c.excludeCooperated!==undefined&&typeof c.excludeCooperated!=='boolean')fail('INVALID_REQUEST','历史合作筛选无效');
   if(!Number.isInteger(limit)||limit<1||limit>100)fail('INVALID_REQUEST','每次查询1至100位达人');
   if(Object.keys(c).some(k=>!['query','category','minFollowers','maxFollowers','excludeCooperated'].includes(k)))fail('INVALID_REQUEST','筛选字段无效');
   for(const key of ['minFollowers','maxFollowers'])if(c[key]!==undefined&&(!Number.isFinite(c[key])||c[key]<0))fail('INVALID_REQUEST','粉丝数范围无效');
   if(c.minFollowers!==undefined&&c.maxFollowers!==undefined&&c.minFollowers>c.maxFollowers)fail('INVALID_REQUEST','粉丝数范围倒置');
   const rows=db().creators.filter(r=>r.country===task.country)
    .filter(r=>!c.query||`${r.handle} ${r.name} ${r.category}`.toLowerCase().includes(String(c.query).toLowerCase()))
    .filter(r=>!c.category||String(r.category||'').includes(c.category))
    .filter(r=>c.minFollowers===undefined||r.followers!=null&&r.followers>=c.minFollowers)
    .filter(r=>c.maxFollowers===undefined||r.followers!=null&&r.followers<=c.maxFollowers)
    .map(r=>{
     const deals=db().deals.filter(d=>d.shopId===task.shopId&&d.creatorId===r.id&&d.everCooperated);
     return {id:r.id,handle:r.handle,name:r.name,country:r.country,category:r.category,avatar:r.avatar,
      followers:r.followers??null,gmv:r.periodDays===30?r.gmv??null:null,currency:r.currency||null,engagement:r.engagement??null,
      periodDays:r.periodDays??null,capturedAt:r.capturedAt??null,source:isMock()?'【模拟】共享测试资料':'本地已保存资料',
      sample:isMock(),history:deals.length?'有历史合作':'未合作',historyEvidenceIds:deals.map(d=>d.id),
      reason:'符合当前筛选条件',evidenceIds:r.evidenceIds||[],gap:'仅依据已保存资料；未提供的指标、周期和报价待核实'};
    }).filter(r=>!c.excludeCooperated||r.history!=='有历史合作').slice(0,limit);
   context.signal?.throwIfAborted();
   await update({op:'native-results',requestId:randomUUID()},s=>{
    const target=s.db.aiTasks.find(t=>t.id===task.id);
    Object.assign(target,{results:rows,selectedIds:[],evidenceId:rows[0]?.id||'',page:1,status:'completed',
     conditions:structuredClone(c),tags:[task.country,'已保存资料'],updatedAt:clock().toISOString(),revision:target.revision+1});
   });
   return {scope:scope(task),sample:isMock(),records:structuredClone(rows),
    note:'这是已保存资料筛选，不触发外部采集；未知指标为 null，不等于零。推荐结果不写入公共商品事实。'};
  }
  fail('INVALID_REQUEST','未知原生会话操作');
 }
 return {run,scope(context){const t=owner(context);if(!t)fail('SCOPE_REQUIRED','请先打开达人合作对话');return scope(t);}};
}

/** Resolve direct membership from Host state; Client claims and parent Sessions grant no access.
 * @param sessionId - Actual Agent Session or authenticated browser Session to verify.
 * @param registry - Host workspace owner.
 * @param signal - Call cancellation forwarded to data owners.
 * @returns Verified Session/workspace context; rejects missing direct membership.
 */
export function nativeContext(sessionId,registry,signal){
 const workspace=registry.list().find(w=>w.sessionIds.includes(sessionId));
 if(!workspace)fail('SCOPE_REQUIRED','会话不属于当前工作区');
 return {sessionId,workspaceId:workspace.id,signal};
}

/** Forward selected fields to their existing owner without changing states or evidence.
 * @param service - Optional common query owner; absence fails visibly.
 * @param request - Selected-field query parsed by that owner.
 * @param context - Host-verified identity and cancellation.
 * @param taskScope - Fixed public selectors; request selectors cannot expand them.
 * @returns The common service result, including its revisions and structured failures.
 */
export async function readSharedData(service,request,context,taskScope){
 context.signal?.throwIfAborted();
 if(!service)fail('UNAVAILABLE','公共商品数据服务尚未启用，请接入数据源后重试');
 if(!request||!['discover','search','get'].includes(request.action))fail('INVALID_REQUEST','请选择查询方式');
 if(request.scope&&Object.entries(request.scope).some(([key,value])=>taskScope[key]!==value))fail('FORBIDDEN','查询范围超出本次会话');
 return service.query(request,context);
}

/** Read explicit platform-to-product pairs without guessing from SKU, labels or legacy IDs.
 * @param service - Common query owner, never a private product database.
 * @param context - Host-verified identity and cancellation.
 * @param scope - Explicit configured public store mapping; not an authorization grant.
 * @param query - User-provided product search, required to avoid an unrestricted read.
 * @returns Current product fields and pairing references; no collection or persistent writes.
 */
export async function readPairedProducts(service,context,scope,query){
 if(!service)fail('UNAVAILABLE','公共商品数据服务尚未启用，请接入数据源后重试');
 if(!scope)fail('PAIRING_REQUIRED','当前店铺尚未关联公共数据店铺，请配置店铺映射');
 if(typeof query!=='string'||!query.trim())fail('INVALID_REQUEST','请先输入商品名称或 SKU，再读取商品');
 const result=await readSharedData(service,{action:'search',dataset:'product',purpose:'查找推广商品的基础资料',query:query.trim(),fields:['name','sku','brand','category','description'],page:{limit:50}},context,scope);
 if(result.status==='error')fail(result.error.code,result.error.message);
 const records=[];let unpaired=0;
 for(const product of result.records){
  const listings=await readSharedData(service,{action:'search',dataset:'platform_listing',purpose:'核对推广商品与当前店铺的显式关联',fields:['productId','platformId'],scope,filters:{productId:product.ref.id},page:{limit:50}},context,scope);
  if(listings.status==='error')fail(listings.error.code,listings.error.message);
  const listing=listings.records.find(row=>row.fields.productId?.state==='present'&&row.fields.productId.value===product.ref.id);
  if(!listing){unpaired++;continue;}
  records.push({...product,listingRef:listing.ref,evidence:result.evidence,listingEvidence:listings.evidence});
 }
 return {records,unpaired,page:result.page};
}
