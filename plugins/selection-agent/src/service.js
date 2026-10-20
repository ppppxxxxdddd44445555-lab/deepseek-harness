import { randomUUID } from 'node:crypto';
import markets from '../vendor/methods-core.cjs';

export class SelectionError extends Error { constructor(code,message){super(message);this.code=code;} }
const fail=(condition,message,code='VALIDATION')=>{if(!condition)throw new SelectionError(code,message);};
const clone=value=>structuredClone(value);
const statuses=['待评估','值得跟进','暂缓','放弃'];
const textKeys={title:1000,itemId:100,category:2000,size:300,fulfillment:100,brand:300,model:300,variant:500,summary:8000,notes:16000,task:500,metricsNote:1000,weightScope:300};
const numbers=['price','bsr','sales','revenue','weight'];
const editable=new Set([...Object.keys(textKeys),...numbers,'platform','site','currency','keywords','url','productUrl','productId','image','imageUrl','cover_url','category_name','evidence','custom','status']);
const emptyState=()=>({version:1,revision:0,candidates:[],preferences:[]});
function string(value,label,max=300,required=false){fail(value===undefined||value===null||typeof value==='string',`${label}必须是文本`);const s=(value??'').normalize('NFKC').trim();fail(s.length<=max&&(!required||s.length>0),`${label}不能为空或超过${max}字符`);return s;}
function record(value,label){fail(value&&typeof value==='object'&&!Array.isArray(value),`${label}格式无效`);return value;}
function safeJson(value,maxBytes=262144){
  let count=0;const walk=(v,depth=0)=>{fail(depth<=20&&++count<=20000,'JSON内容过深或过大');if(v===null||typeof v==='string'||typeof v==='boolean')return;
    if(typeof v==='number'){fail(Number.isFinite(v),'数字必须有限');return;}fail(v&&typeof v==='object'&&(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null),'只能保存JSON数据');
    for(const [key,item]of Object.entries(v)){fail(!['__proto__','prototype','constructor'].includes(key),'不支持的字段名');walk(item,depth+1);}};
  walk(value);fail(Buffer.byteLength(JSON.stringify(value))<=maxBytes,'保存内容超过大小上限');return clone(value);
}
function url(value,label='链接',canonicalize=true){
  const raw=string(value,label,4000);if(!raw)return '';let parsed;try{parsed=new URL(raw);}catch{throw new SelectionError('VALIDATION',`${label}格式无效`);}
  fail(['http:','https:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password,`${label}只接受无凭证的HTTP/HTTPS地址`);if(!canonicalize)return parsed.href;parsed.hash='';
  for(const key of [...parsed.searchParams.keys()])if(/^utm_|^(?:ref|ref_|tag|spm|fbclid|gclid)$/i.test(key))parsed.searchParams.delete(key);
  parsed.searchParams.sort();if(parsed.pathname!=='/')parsed.pathname=parsed.pathname.replace(/\/+$/,'');return parsed.href;
}
function evidence(value=[]){
  fail(Array.isArray(value)&&value.length<=200,'证据最多200条');const result=[];
  for(const raw of value){const row=typeof raw==='string'?{url:raw}:record(raw,'证据');const next={url:url(row.url,'证据链接',false)};fail(next.url,'证据必须包含链接');
    for(const key of ['note','title','source','observedAt'])if(row[key]!==undefined)next[key]=string(row[key],`证据${key}`,key==='note'?4000:500);
    if(next.observedAt)fail(Number.isFinite(Date.parse(next.observedAt)),'证据观测日期无效');
    if(!result.some(r=>JSON.stringify(r)===JSON.stringify(next)))result.push(next);
  }return result;
}
function mergeEvidence(previous,next){const all=[...previous,...next];return all.filter((v,i)=>all.findIndex(x=>JSON.stringify(x)===JSON.stringify(v))===i);}
function scopeOf(value={}){record(value,'来源范围');return{workspaceId:string(value.workspaceId,'工作区ID',300),sessionId:string(value.sessionId,'会话ID',300),...(value.workspacePath?{workspacePath:string(value.workspacePath,'工作目录',4000)}:{}),...(value.parentSessionId?{parentSessionId:string(value.parentSessionId,'父会话ID',300)}:{})};}
function normalizeCandidate(input,base){
  record(input,'候选产品');for(const key of Object.keys(input))fail(editable.has(key),`不支持修改字段：${key}`);
  input={...input,...input.category===undefined&&input.category_name!==undefined?{category:input.category_name}:{}};
  const next={...base};for(const[key,max]of Object.entries(textKeys))next[key]=string(Object.hasOwn(input,key)?input[key]:next[key],key,max,key==='title');
  const platform=markets.normalizePlatform(input.platform??next.platform);fail(platform,'请选择Amazon或TikTok Shop平台');
  const market=markets.marketInfo(platform,input.site??next.siteCode??next.site);fail(market,'该平台站点尚未核对或不支持');
  next.platform=platform==='TikTok'?'TikTok Shop':'Amazon';next.site=market.name;next.siteCode=market.code;
  if(input.productId!==undefined)next.itemId=string(input.productId,'商品编号',100);
  if(platform==='Amazon')next.itemId=next.itemId.toUpperCase();
  if(next.itemId)fail(platform==='Amazon'?/^[A-Z0-9]{10}$/.test(next.itemId):/^\d{5,32}$/.test(next.itemId),'商品编号格式无效');
  next.url=url(input.url??input.productUrl??next.url);
  const matched=platform==='Amazon'?/\/(?:dp|gp\/product)\/([a-z0-9]{10})(?:[/?]|$)/i.exec(next.url):/\/(?:view\/)?product\/(\d+)(?:[/?]|$)/i.exec(next.url);
  if(matched){const fromUrl=platform==='Amazon'?matched[1].toUpperCase():matched[1];fail(!next.itemId||next.itemId===fromUrl,'商品编号与链接中的商品不一致');next.itemId=fromUrl;}
  next.image=url(input.image??input.imageUrl??input.cover_url??next.image,'图片链接',false);
  for(const key of numbers){const value=Object.hasOwn(input,key)?input[key]:next[key];if(value===undefined||value===null||value==='')next[key]=null;else{fail((typeof value==='number'||typeof value==='string')&&Number.isFinite(Number(value))&&Number(value)>=0,`${key}请填写不小于0的有限数字`);next[key]=Number(value);}}
  const currency=Object.hasOwn(input,'currency')?input.currency:(next.currency??market.currency);next.currency=currency?string(currency,'币种',3).toUpperCase():null;
  fail(!next.currency||/^[A-Z]{3}$/.test(next.currency),'币种应为三位ISO代码');fail((next.price===null&&next.revenue===null)||next.currency,'保存价格或销售额时必须明确原币种');
  if(input.keywords!==undefined){const values=typeof input.keywords==='string'?input.keywords.split(/[,，\n\r]+/):input.keywords;fail(Array.isArray(values)&&values.length<=200,'关键词最多200个');next.keywords=[...new Set(values.map(v=>string(v,'关键词',300,true)))];}else next.keywords=next.keywords??[];
  if(input.evidence!==undefined)next.evidence=evidence(input.evidence);else next.evidence=next.evidence??[];
  if(input.custom!==undefined)next.custom=safeJson(record(input.custom,'自定义字段'),65536);else next.custom=next.custom??{};
  next.status=input.status??next.status??'待评估';fail(statuses.includes(next.status),'候选状态无效');return next;
}
function sameIdentity(a,b){if(a.platform!==b.platform||a.siteCode!==b.siteCode)return false;if(a.itemId&&b.itemId)return a.itemId===b.itemId;return!!(a.url&&b.url&&a.url===b.url);}
function inScope(candidate,scope){return candidate.contexts.some(c=>(!scope.workspaceId||c.workspaceId===scope.workspaceId)&&(!scope.sessionId||c.sessionId===scope.sessionId));}

export class SelectionService {
  constructor({read=()=>undefined,write=async()=>{},maxCandidates=10000,id=randomUUID,now=Date.now,library=()=>undefined}={}){
    this.write=write;this.id=id;this.now=now;this.maxCandidates=maxCandidates;this.queue=Promise.resolve();this.closed=false;this.library=library;
    this.state=clone(read()??emptyState());fail(this.state.version===1&&Number.isInteger(this.state.revision)&&Array.isArray(this.state.candidates)&&Array.isArray(this.state.preferences),'保存的候选库格式无效','INVALID_STATE');
    for(const row of this.state.candidates)fail(row.id&&row.title&&Array.isArray(row.contexts),'保存的候选来源格式无效','INVALID_STATE');
  }
  stamp(){return new Date(this.now()).toISOString();}
  async callLibrary(input,signal){
    const target=this.library();fail(target,'产品库未连接，请启用跨境ERP后重试。','LIBRARY_UNAVAILABLE');
    try{return await target.transfer(input,signal);}catch(error){if(['validation','duplicate-product','revision-conflict','not-found','archived-product'].includes(error.code))throw new SelectionError(error.code,error.message);throw error;}
  }
  async dispatch(action,args={},context={}){
    fail(!this.closed,'插件正在关闭','CLOSED');record(args,'参数');context.signal?.throwIfAborted();
    if(action==='snapshot')return this.snapshot(args);
    if(action==='getProduct'){
      const row=this.get(this.state,string(args.id,'候选ID',300,true),context);
      fail(row.libraryId,'此候选尚未加入预开发。','NOT_TRANSFERRED');
      const target=this.library();fail(target,'产品库未连接，请启用跨境ERP后重试。','LIBRARY_UNAVAILABLE');
      const product=await target.get(row.libraryId,context.signal);fail(product,'已关联的产品不存在，请到ERP核对。','PRODUCT_NOT_FOUND');
      return{product};
    }
    if(action==='checkTransfer')return this.queue.then(async()=>{
      const row=this.get(this.state,string(args.id,'候选ID',300,true),context);
      return this.callLibrary({action:'lookup',workspaceId:args.scope?.workspaceId||row.workspaceId,sku:args.sku||'',name:args.name||row.title,candidate:row},context.signal);
    });
    const operation=this.queue.then(async()=>{
      context.signal?.throwIfAborted();const next=clone(this.state);const result=await this.change(next,action,args,context);
      fail(next.candidates.length<=this.maxCandidates,'候选库已达到数量上限','QUOTA');next.revision++;
      fail(Buffer.byteLength(JSON.stringify(next))<=32*1024*1024,'候选库已达到32MiB存储上限','QUOTA');if(action!=='transferCandidate')context.signal?.throwIfAborted();
      try{await this.write(next);}catch(error){if(action==='transferCandidate')throw new SelectionError('LINK_PENDING','产品已保存，候选关联未完成；请重试加入预开发，已有产品会自动找回。');throw error;}
      this.state=next;return clone({...result,revision:next.revision});
    });this.queue=operation.catch(()=>{});return operation;
  }
  snapshot(args={}){
    const scope=scopeOf(args),preferences={};
    for(const workspaceId of ['',scope.workspaceId].filter((v,i,a)=>a.indexOf(v)===i))for(const pref of this.state.preferences)if(pref.workspaceId===workspaceId)preferences[pref.key]=pref.value;
    return clone({candidates:this.state.candidates.filter(c=>inScope(c,scope)),preferences,library:{connected:!!this.library()},revision:this.state.revision});
  }
  authorized(row,context){if(context.kind==='agent'){const scope=scopeOf(context.scope??{});fail(scope.sessionId,'缺少真实Agent会话来源','NO_SESSION');fail(row.contexts.some(c=>scope.workspaceId?c.workspaceId===scope.workspaceId:c.sessionId===scope.sessionId),'不能修改其他工作区候选','FORBIDDEN');}}
  get(state,id,context){const row=state.candidates.find(c=>c.id===id);fail(row,'候选不存在或已移除','NOT_FOUND');this.authorized(row,context);return row;}
  async change(state,action,args,context){
    if(action==='transferCandidate'){
      fail(context.kind==='ui','请在候选界面确认内部SKU后加入预开发。','UI_CONFIRMATION_REQUIRED');
      const row=this.get(state,string(args.id,'候选ID',300,true),context),scope=scopeOf(args.scope||{});
      fail(scope.workspaceId&&row.contexts.some(c=>c.workspaceId===scope.workspaceId),'当前工作区不能转入此候选。','FORBIDDEN');
      const result=await this.callLibrary({action:args.productId?'associate':'create',workspaceId:scope.workspaceId,sku:args.sku||'',name:args.name||row.title,candidate:row,
        ...(args.productId?{productId:args.productId,expectedUpdated:args.expectedUpdated}:{})},context.signal);
      row.libraryId=result.product.id;row.transferStatus='已入库';row.updatedAt=this.stamp();
      return{candidate:row,product:{id:result.product.id,name:result.product.name,sku:result.product.sku},created:result.created};
    }
    if(action==='saveCandidate'){
      const scope=scopeOf(context.kind==='agent'?context.scope??{}:args.scope??{});if(context.kind==='agent')fail(scope.sessionId,'缺少真实Agent会话来源','NO_SESSION');
      const supplied=args.id?this.get(state,string(args.id,'候选ID',300),context):undefined;
      let product=normalizeCandidate(args.candidate,supplied??{});
      if(context.kind==='agent')fail(product.itemId||product.url,'Agent候选需提供商品编号或原始链接');
      const collisions=state.candidates.filter(c=>c.id!==supplied?.id&&sameIdentity(c,product));fail(collisions.length<=1,'商品标识对应多条候选，请先核对','IDENTITY_CONFLICT');
      const existing=supplied??collisions[0];if(supplied&&collisions.length)throw new SelectionError('DUPLICATE','其他候选已使用该商品编号或链接');
      const created=!existing;const time=this.stamp();if(existing){this.authorized(existing,context);const incoming=product;product=normalizeCandidate(args.candidate,existing);product.evidence=mergeEvidence(existing.evidence,incoming.evidence);product.keywords=[...new Set([...existing.keywords,...incoming.keywords])];}
      const origin={...scope,source:context.kind==='agent'?'Agent 调研':'手动添加',recordedAt:time};const contexts=clone(existing?.contexts??[]);
      if(!contexts.some(c=>c.workspaceId===scope.workspaceId&&c.sessionId===scope.sessionId&&c.source===origin.source))contexts.push(origin);
      const row={...product,id:existing?.id??this.id(),contexts,source:existing?.source??origin.source,workspaceId:existing?.workspaceId??scope.workspaceId,sessionId:existing?.sessionId??scope.sessionId,
        addedAt:existing?.addedAt??time,updatedAt:time,transferStatus:existing?.transferStatus??'未入库',libraryId:existing?.libraryId??null};
      if(existing)state.candidates[state.candidates.findIndex(c=>c.id===existing.id)]=row;else state.candidates.push(row);return{candidate:row,created};
    }
    if(action==='updateCandidate'){
      const row=this.get(state,string(args.id,'候选ID',300,true),context);const next={...normalizeCandidate(record(args.patch,'修改内容'),row),updatedAt:this.stamp()};
      fail(!state.candidates.some(c=>c.id!==row.id&&sameIdentity(c,next)),'其他候选已使用该商品编号或链接','DUPLICATE');state.candidates[state.candidates.indexOf(row)]=next;return{candidate:next};
    }
    if(action==='deleteCandidates'||action==='updateStatus'){
      fail(Array.isArray(args.ids)&&args.ids.length<=10000,'候选ID列表无效');const ids=[...new Set(args.ids.map(v=>string(v,'候选ID',300,true)))];
      if(action==='updateStatus'){fail(statuses.includes(args.status),'候选状态无效');const rows=ids.map(id=>this.get(state,id,context));for(const row of rows){row.status=args.status;row.updatedAt=this.stamp();}}
      else{for(const row of state.candidates.filter(c=>ids.includes(c.id)))this.authorized(row,context);state.candidates=state.candidates.filter(c=>!ids.includes(c.id));}return{ids};
    }
    if(action==='savePreferences'){
      const key=string(args.key,'偏好键',80,true);fail(/^[A-Za-z][A-Za-z0-9_.-]*$/.test(key)&&!['constructor','prototype'].includes(key),'偏好键无效');const workspaceId=string(args.workspaceId,'工作区ID',300);const value=safeJson(args.value);
      const index=state.preferences.findIndex(p=>p.key===key&&p.workspaceId===workspaceId);const pref={key,value,workspaceId,updatedAt:this.stamp()};if(index<0){fail(state.preferences.length<500,'偏好条目过多','QUOTA');state.preferences.push(pref);}else state.preferences[index]=pref;return{key,value};
    }
    throw new SelectionError('UNKNOWN_ACTION','不支持的操作');
  }
  async close(){this.closed=true;await this.queue;}
}
