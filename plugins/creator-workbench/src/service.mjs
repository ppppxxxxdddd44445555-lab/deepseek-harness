import {randomUUID,createHash} from 'node:crypto';
import {STAGES,COUNTRIES,migrateShopData,seed,now,advance,voidDeal,newDeal,shopScope,shopCounts,creatorHistory,queryRows} from './model.mjs';
import {trendRows,simulate} from './mock-provider.mjs';
import {migrateCollaboration,collaborationService,conversationFor,newCandidate} from './collaboration.mjs';
import {migrateWorkspace,workspaceService} from './workspace.mjs';
import {createNativeSessions} from './native-session.mjs';
import {withoutSharedCatalog} from './shared-catalog.mjs';
import {migrateCooperations} from './cooperation-records.mjs';
import {detailIssue,transitionIssue} from './cooperation-validation.mjs';

export const RPC_NAMESPACE='olda-creator';
const copy=x=>structuredClone(x);
const error=(code,message)=>Object.assign(new Error(message),{code});
const fail=(condition,message,code='invalid-input')=>{if(condition)throw error(code,message);};
const text=(v,max=10000)=>{fail(typeof v!=='string'||v.length>max,'字段格式或长度无效');return v.trim();};
const validateHandle=v=>{const h=text(v,61).replace(/^@/,'');fail(!/^[-.\p{L}\p{N}_]{2,60}$/u.test(h),'账号格式不正确：'+h);return h;};
const stamp=clock=>clock().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replace(' ','T');
export function normalizedVideos(d){return (d.videos?.length?d.videos:[{title:'本次合作作品',url:d.videoUrl||'',code:d.code||''}]).map(v=>({title:v.title||'合作作品',url:v.url||'',code:v.code||''}));}
function syncVideos(d){d.videos=normalizedVideos(d);d.videoUrl=d.videos[0].url;d.code=d.videos[0].code;}
export function followupsFor(deals){return deals.filter(d=>d.stage!=='已作废').flatMap(d=>{
 let tasks=[];
 if(d.stage==='候选')tasks=[!d.productId?'关联合作商品':d.sent?'邀请已发送，跟进合作意向':'筛选资料并开始邀约'];
 if(d.stage==='邀约')tasks=[d.sent?'等待达人回复并确认合作':'编辑并发送邀约'];
 if(['寄样','待发布','已发布','已授权'].includes(d.stage)){if(!d.address)tasks.push('确认寄样地址');if(!d.tracking)tasks.push('录入样品物流单号');}
 if(d.stage==='寄样')tasks.push('确认样品寄出');
 if(['待发布','已发布','已授权'].includes(d.stage)){if(!d.publishDate)tasks.push('确认视频发布时间');if(!normalizedVideos(d).some(v=>v.url))tasks.push('补充发布作品链接');}
 if(['已发布','已授权'].includes(d.stage)&&!normalizedVideos(d).every(v=>v.code.trim()))tasks.push('收集广告 Code');
 if(d.stage==='已发布')tasks.push('确认授权信息');
 return tasks.map(text=>({dealId:d.id,text,updated:d.updated}));
 });}
function project(state,shopId=''){
 fail(shopId&&!state.db.shops.some(s=>s.id===shopId),'请选择有效的所属店铺');
 const db=copy(state.db);db.deals=shopScope(db.deals,shopId);db.messages=db.messages.filter(m=>!shopId||m.shopId===shopId);db.conversations=db.conversations.filter(c=>!shopId||c.shopId===shopId);db.inviteDrafts=db.inviteDrafts.filter(d=>!shopId||d.shopId===shopId);db.invitations=db.invitations.filter(b=>!shopId||b.shopId===shopId);
 return {...db,revision:state.revision,mode:state.mode,demoDate:state.demoDate,counts:shopCounts(db.deals),followups:followupsFor(db.deals),audit:copy(state.audit.filter(a=>!shopId||a.shopId===shopId)),provider:{mode:'simulated',label:'外部数据与 AI 使用模拟适配器'}};
}
function initial(demo,clock,shared=false){
 const db=shared?{version:4,shops:[],products:[],creators:[],deals:[],messages:[]}:migrateShopData(seed());
 if(!demo){db.deals=[];db.messages=[];db.creators=[];db.products=[];}
 db.deals.forEach(d=>{d.revision=1;syncVideos(d);});
 return {schemaVersion:1,revision:1,mode:demo?'demo':'formal',demoDate:'2026-10-17',createdAt:stamp(clock),db,audit:[],requests:[]};
}
export async function createService(repository,{demo=true,clock=()=>new Date(),presentation=null,platformProvider,modelProvider,catalogProvider,dataProvider,sharedCatalog}={}){
 const persist=value=>repository.write(sharedCatalog?withoutSharedCatalog(value):copy(value));
 let state=await repository.read();
 if(!state){state=initial(demo,clock,!!sharedCatalog);await persist(state);}
 fail(![1,2,3].includes(state.schemaVersion),'数据版本不兼容，请使用匹配版本或先迁移备份','schema-mismatch');
 fail(state.mode!==(demo?'demo':'formal'),'数据域模式不一致','mode-mismatch');
 const migrated=migrateCooperations(migrateWorkspace(migrateCollaboration(state)));if(JSON.stringify(migrated)!==JSON.stringify(state)){if((state.schemaVersion<3||!state.db.cooperationVersion)&&repository.backup)await repository.backup(copy(state));await persist(migrated);state=migrated;}
 const hydrate=()=>{if(sharedCatalog)state={...state,db:{...state.db,...sharedCatalog()}};};
 let queue=Promise.resolve(),closed=false;
 const read=scope=>{hydrate();return {...project(state,scope),capabilities:collaboration?.capabilities,inviteRules:collaboration?.rules,
  ...(sharedCatalog?{testData:true,dataSource:'shared-mock',provider:{mode:'shared-mock',label:'共享模拟数据 · 仅供联调，不代表真实业务'}}:{})};};
 const serialize=fn=>{const next=queue.then(()=>{hydrate();return fn();});queue=next.catch(()=>{});return next;};
 let collaboration;
 const transact=(p,fn)=>serialize(async()=>{
  fail(closed,'插件已停止','closed');const requestId=text(p.requestId,180);fail(!requestId,'缺少请求编号');const fingerprint=createHash('sha256').update(JSON.stringify({...p,requestId:undefined})).digest('hex');const prior=state.requests.find(r=>r.id===requestId);if(prior){fail(prior.fingerprint!==fingerprint,'重复请求编号对应不同操作','request-conflict');return read();}
  const draft=copy(state);await fn(draft);draft.revision++;draft.requests.push({id:requestId,fingerprint});draft.audit.push({id:randomUUID(),command:'collaboration/'+p.op,shopId:p.shopId||draft.db.invitations.find(b=>b.id===p.batchId)?.shopId||'',at:stamp(clock),outcome:'ok'});await persist(draft);state=draft;return read();
 });
 collaboration=collaborationService({transact,getState:()=>state,read,clock,...(platformProvider?{provider:platformProvider}:{})});
 const workspace=workspaceService({update:transact,getState:()=>state,read,clock,modelProvider,catalogProvider,dataProvider});
 async function action(p){return serialize(async()=>{
 fail(closed,'插件已停止','closed');
 const requestId=text(p.requestId,128);fail(!requestId,'操作缺少请求编号');
 const fingerprint=createHash('sha256').update(JSON.stringify({...p,requestId:undefined})).digest('hex');
 const prior=state.requests.find(r=>r.id===requestId);
 if(prior){fail(prior.fingerprint!==fingerprint,'重复请求编号对应不同操作','request-conflict');return read(p.scope||'');}
 const draft=copy(state),db=draft.db,at=stamp(clock),command=p.command;
 fail(sharedCatalog&&['collect','import'].includes(command),'共享模拟目录由数据层维护，不能在达人合作内生成独立达人资料','shared-catalog-readonly');
 fail(p.scope&&!db.shops.some(s=>s.id===p.scope),'请选择有效的所属店铺');
 let d=p.id?db.deals.find(d=>d.id===p.id):null;
 if(p.id){fail(!d,'合作记录不存在','not-found');fail(p.scope&&d.shopId!==p.scope,'当前记录不属于所选店铺','scope-denied');fail(!Number.isInteger(p.expectedRevision)||p.expectedRevision!==d.revision,'合作已更新，请刷新后重试','revision-conflict');}
 const editable=()=>{fail(!d,'请选择合作记录');fail(d.stage==='已作废','已作废合作不能修改');};
 const create=(creatorId,productId,shopId)=>{
 fail(!db.shops.some(s=>s.id===shopId),'请选择有效的所属店铺');fail(p.scope&&p.scope!==shopId,'新合作所属店铺与当前店铺范围不一致');
 fail(!db.creators.some(c=>c.id===creatorId),'达人不存在');const product=db.products.find(v=>v.id===productId);fail(!product,'商品不存在');
 fail(product.managedShopIds&&!product.managedShopIds.includes(shopId),'商品不属于所选店铺');
 const existing=db.deals.find(d=>d.shopId===shopId&&d.creatorId===creatorId&&d.productId===productId&&d.stage!=='已作废');if(existing)return existing;
 const c=db.creators.find(c=>c.id===creatorId),record=newCandidate(db,creatorId,productId,shopId,at);
 record.draft=`Hi ${c.nickname}! We'd love to collaborate on our ${product.name}. Would you be interested?`;return record;
 };
 const collect=(raw,country='美国')=>{const handle=validateHandle(raw);fail(!COUNTRIES.includes(country),'国家/地区无效');let c=db.creators.find(v=>v.name.toLowerCase()===handle.toLowerCase());if(!c){const template=seed().creators[0];c={...template,id:'c-'+randomUUID(),name:handle,nickname:handle,handle:'@'+handle,country,created:at.slice(0,10),followers:12800,sales:0,gmv:0,growth:0,videos:3,potential:72};db.creators.push(c);}return c;};
 const applyFields=fields=>{editable();fail(!fields||typeof fields!=='object'||Array.isArray(fields),'字段格式无效');const allowed=['address','carrier','tracking','publishDate','videoUrl','code','note','draft','language','terms','authorization'];for(const [key,value] of Object.entries(fields)){fail(!allowed.includes(key),'不允许修改字段：'+key);const clean=text(value);if(d[key]!==clean){d.fieldHistory??=[];d.fieldHistory.push({field:key,from:d[key]||'',to:clean,at});}d[key]=clean;if(key==='videoUrl'||key==='code'){d.videos=normalizedVideos(d);d.videos[0][key==='code'?'code':'url']=d[key];}}syncVideos(d);};
 switch(command){
 case 'create':create(p.creatorId,p.productId,p.shopId,p.owner);break;
 case 'import':{
  fail(!Array.isArray(p.handles)||p.handles.length<1||p.handles.length>100,'单次导入1至100个账号');p.handles.forEach(validateHandle);
  fail(!db.shops.some(s=>s.id===p.shopId),'请选择有效的所属店铺');fail(!db.products.some(v=>v.id===p.productId),'商品不存在');
  p.handles.forEach(h=>{const c=collect(h);const r=create(c.id,p.productId,p.shopId,p.owner);r.note=text(p.note||'');});break;
 }
 case 'collect':{const c=collect(p.handle,p.country);if(p.country)c.country=p.country;break;}
 case 'bulk':fail(!Array.isArray(p.creatorIds)||!p.creatorIds.length||p.creatorIds.length>100,'请选择1至100位达人');p.creatorIds.forEach(id=>create(id,p.productId,p.shopId,p.owner));break;
 case 'advance':{
  editable();fail(!d.productId,'请先关联商品');fail(d.stage==='候选','请先编辑并发送邀约消息');fail(db.invitations.some(b=>['queued','sending','unknown','processing'].includes(b.status)&&Object.values(b.reuse).includes(d.id)),'该候选正在发送或核对邀请，请稍后再推进');const when=p.at||at;fail(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(when)||!Number.isFinite(Date.parse(when)),'操作时间无效');fail(Date.parse(when)<Date.parse(d.history.at(-1).at),'操作时间不能早于上一阶段：'+d.history.at(-1).at.replace('T',' '));
  const issue=transitionIssue(d,p.fields);if(issue)throw Object.assign(error('invalid-input',issue.message),{details:{field:issue.field}});
  if(p.fields)applyFields(p.fields);const prev=d.stage;const next=advance(d,when);Object.assign(d,next);d.stageEvents??=[];d.stageEvents.push({stage:d.stage,at:when,fields:copy(p.fields||{})});d.updated=at;
  if(prev==='寄样')d.shippedAt=when;if(prev==='待发布')d.publishedAt=when;if(prev==='已发布')d.authorizedAt=when;syncVideos(d);break;
 }
 case 'void':editable();fail(db.invitations.some(b=>['queued','sending','unknown','processing'].includes(b.status)&&Object.values(b.reuse).includes(d.id)),'候选邀请正在处理，请先完成或取消未派发批次');Object.assign(d,voidDeal(d,text(p.reason||''),at));break;
 case 'edit':{const issue=detailIssue(d,p.fields||{});if(issue)throw Object.assign(error('invalid-input',issue.message),{details:{field:issue.field}});applyFields(p.fields);break;}
 case 'codes':editable();fail(!Array.isArray(p.videos)||!p.videos.length||p.videos.length>30,'作品数量须为1至30');d.videos=p.videos.map(v=>({title:text(v.title||'合作作品',200),url:text(v.url||'',2000),code:text(v.code||'',2000)}));syncVideos(d);break;
 case 'send':case 'reply':case 'send-fail':case 'incoming':{
  editable();
  if(command!=='send-fail'){const body=command==='incoming'?'Thanks for reaching out! I would love to collaborate. Could you share the sample delivery details and campaign timeline?':text(command==='reply'?p.text:d.draft);fail(!body,'请先填写消息内容');d.conversationId??=conversationFor(db,d.shopId,d.creatorId).id;db.messages.push({id:randomUUID(),dealId:p.unassignedMessage?'':d.id,conversationId:d.conversationId,shopId:d.shopId,creatorId:d.creatorId,unread:command==='incoming',direction:command==='incoming'?'in':'out',text:body,at,provider:'simulated',status:'success'});}
  break;
 }
 case 'read-messages':fail(!d,'合作记录不存在');db.messages.filter(m=>m.conversationId===d.conversationId).forEach(m=>m.unread=false);break;
 case 'reset':fail(!demo,'仅演示模式可重置');draft.db=migrateCooperations(migrateWorkspace(migrateCollaboration(initial(true,clock)))).db;break;
 default:throw error('unknown-command','未知业务操作');
 }
 if(d){d.revision++;if(command!=='read-messages')d.updated=at;}
 draft.revision++;draft.audit.push({id:randomUUID(),command,dealId:d?.id||'',shopId:d?.shopId||p.shopId||'',at,outcome:command==='send-fail'?'simulated-failure':'ok'});
 // Single aggregate commit: records, messages, audit and request receipt succeed or fail together.
 draft.requests.push({id:requestId,fingerprint});
 await persist(draft);state=draft;return read(p.scope||'');
 });}
 async function query(p={}){
 const s=read(p.shopId||'');fail(p.filters&&(typeof p.filters!=='object'||Array.isArray(p.filters)),'筛选格式无效');const f={...p.filters};delete f.owner;
 for(const [from,to] of [['createdFrom','createdTo'],['publishedFrom','publishedTo'],['dateFrom','dateTo']]){if(f[from]&&f[to])fail(f[from]>f[to],'开始日期不能晚于结束日期');}
 const page=p.page??1,size=p.size??8;fail(!Number.isInteger(page)||page<1||!Number.isInteger(size)||size<1||size>1000,'分页范围无效');
 let rows;
 if(p.kind==='deals'){rows=s.deals.map(d=>({...d,name:s.creators.find(c=>c.id===d.creatorId)?.name,handle:s.creators.find(c=>c.id===d.creatorId)?.handle,productName:s.products.find(v=>v.id===d.productId)?.name,stageAt:d.history.at(-1)?.at}));if(p.excludeVoid)rows=rows.filter(d=>d.stage!=='已作废');}
 else if(p.kind==='creators')rows=s.creators;
 else if(p.kind==='products')rows=s.products;
 else if(p.kind==='people')rows=creatorHistory(s.deals);
 else throw error('invalid-query','查询类型无效');
 return queryRows(rows,f,p.sort||'',p.direction||'desc',page,size);
 }
 const native=createNativeSessions({getState:()=>state,update:transact,clock,isMock:()=>!!sharedCatalog||state.mode==='demo'});
 return {native:(p,context)=>{hydrate();return native.run(p,context);},nativeScope:context=>{hydrate();return native.scope(context);},async dispatch(method,p={}){
  fail(closed,'插件已停止','closed');if(method==='action')return action(p);if(method==='collaboration')return collaboration.run(p);await queue;
  hydrate();
  if(method==='workspace'&&sharedCatalog&&p.op==='catalog-sync')return {snapshot:read(),catalog:state.db.shopCatalog.filter(row=>row.shopId===p.shopId),sync:{status:'success',mode:'shared-mock'}};
  if(method==='workspace')return workspace.run(p);
  if(method==='read')return read(p.shopId||'');if(method==='query')return query(p);
  if(method==='view'||method==='export'){fail(!presentation,'界面服务未启动');if(p.ui?.shopId)read(p.ui.shopId);return presentation(method,read(),p);}
  if(method==='trend'){const product=state.db.products.find(v=>v.id===p.id);fail(!product,'商品不存在');return {rows:trendRows(product,p.view,p.cumulative),...(sharedCatalog?{testData:true}: {})};}
  if(method==='simulate')return simulate(state.db,p);
  if(method==='backup')return {...copy(state),...(sharedCatalog?{testData:true,dataSource:'shared-mock'}: {})};throw error('not-found','接口不存在');
 },async close(){await workspace.close();await queue;closed=true;}};
}
