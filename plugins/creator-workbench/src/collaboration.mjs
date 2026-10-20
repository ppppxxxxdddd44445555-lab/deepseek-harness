import {randomUUID,createHash} from 'node:crypto';
import {newDeal,advance} from './model.mjs';

export const INVITE_RULES=Object.freeze({maxProducts:5,maxCreators:5,nameMax:30,messageMax:500,lineRequired:true,contentFormats:['short-video','live','video-and-live']});
const copy=v=>structuredClone(v);
export function businessError(message,code='invalid-input',details={}){return Object.assign(Error(message),{code,details});}
const requireValue=(ok,message,code,details)=>{if(!ok)throw businessError(message,code,details);};
const trim=(v,max=10000)=>{requireValue(typeof v==='string'&&v.length<=max,'字段格式或长度无效');return v.trim();};
const active=b=>['queued','sending','processing','unknown'].includes(b.status);
const pair=(c,p)=>c+':'+p;
export function conversationFor(db,shopId,creatorId,platformConversationId=''){
 let c=db.conversations.find(c=>c.shopId===shopId&&c.creatorId===creatorId&&(!platformConversationId||c.platformConversationId===platformConversationId));
 if(!c){c={id:'CHAT-'+randomUUID(),shopId,creatorId,platformConversationId,provider:'simulated',localOnly:!platformConversationId};db.conversations.push(c);}return c;
}
export function newCandidate(db,creatorId,productId,shopId,at){
 if(productId){const existing=db.deals.find(d=>d.shopId===shopId&&d.creatorId===creatorId&&d.productId===productId&&d.stage!=='已作废');if(existing)return existing;}
 const d={...newDeal(creatorId,productId,at,{allowUnassigned:true}),id:'CO-'+randomUUID().toUpperCase(),shopId,revision:1,source:'manual',videos:[{title:'本次合作作品',url:'',code:''}],conversationId:conversationFor(db,shopId,creatorId).id};db.deals.unshift(d);return d;
}
export function migrateCollaboration(state){
 const next=copy(state);next.db.conversations??=[];next.db.inviteDrafts??=[];next.db.invitations??=[];
 if(next.schemaVersion===1){
  for(const d of next.db.deals)d.conversationId=conversationFor(next.db,d.shopId,d.creatorId).id;
  for(const m of next.db.messages){const d=next.db.deals.find(d=>d.id===m.dealId);if(d){m.conversationId=d.conversationId;m.shopId=d.shopId;m.creatorId=d.creatorId;}m.provider='simulated';}
  next.schemaVersion=2;
 }
 // Seed/mock catalog membership is explicit; third-party seller names are never used as shop identity.
 if(next.mode==='demo')for(const s of next.db.shops)s.timeZone??=({'shop-us':'America/Los_Angeles','shop-uk':'Europe/London','shop-sea':'Asia/Bangkok'})[s.id]||'Asia/Shanghai';
 if(next.mode==='demo')for(const p of next.db.products)p.managedShopIds??=next.db.shops.map(s=>s.id);
 for(const b of next.db.invitations)if(b.status==='sending'){b.status='unknown';for(const r of b.recipients)if(r.status==='sending')r.status='unknown';}
 return next;
}
function validateForm(db,form,shopId,today,rules){
 requireValue(form&&typeof form==='object'&&!Array.isArray(form),'邀请表单无效');
 requireValue(db.shops.some(s=>s.id===shopId)&&form.shopId===shopId,'请选择所属店铺','invalid-input',{field:'managedShop'});
 requireValue(trim(form.name,rules.nameMax),'请填写邀请名称','invalid-input',{field:'inviteName'});
 requireValue(/^\d{4}-\d{2}-\d{2}$/.test(form.expiresAt||'')&&Number.isFinite(Date.parse(form.expiresAt))&&new Date(form.expiresAt).toISOString().slice(0,10)===form.expiresAt&&form.expiresAt>=today,'邀请有效期不能早于今天','invalid-input',{field:'expiresAt'});
 requireValue(!rules.lineRequired||trim(form.line||'',100),'请填写Line账号','invalid-input',{field:'line'});
 requireValue(trim(form.message,rules.messageMax),'请填写邀请消息','invalid-input',{field:'inviteMessage'});
 requireValue(rules.contentFormats.includes(form.contentFormat),'请选择内容形式');
 requireValue(Array.isArray(form.creatorIds)&&form.creatorIds.length>=1&&form.creatorIds.length<=rules.maxCreators,'每批请选择1至5位达人');
 requireValue(new Set(form.creatorIds).size===form.creatorIds.length&&form.creatorIds.every(id=>db.creators.some(c=>c.id===id)),'达人重复或不存在');
 requireValue(Array.isArray(form.products)&&form.products.length>=1&&form.products.length<=rules.maxProducts,'每批请选择1至5个商品');
 requireValue(new Set(form.products.map(p=>p.id)).size===form.products.length,'商品不能重复');
 for(const item of form.products){const p=db.products.find(p=>p.id===item.id);requireValue(p?.managedShopIds?.includes(shopId),'商品不属于该店铺或尚未配置可邀请商品');requireValue(!p.inviteStatuses?.[shopId]||p.inviteStatuses[shopId]==='active','商品已下架或暂不可邀请');requireValue(Number.isFinite(item.commission)&&item.commission>=0&&item.commission<=100,'佣金比例须为0至100');if(item.adEnabled)requireValue(Number.isFinite(item.adCommission)&&item.adCommission>=0&&item.adCommission<=100,'广告佣金须为0至100');}
 requireValue(form.sample&&typeof form.sample.enabled==='boolean'&&(!form.sample.enabled||['auto','manual'].includes(form.sample.approval)),'请选择样品审核方式');
 const clean=copy(form);delete clean.owner;return clean;
}
function plannedReuse(db,form){
 const reuse={};for(const creatorId of form.creatorIds){let unassigned=db.deals.find(d=>d.shopId===form.shopId&&d.creatorId===creatorId&&!d.productId&&d.stage==='候选');
  for(const product of form.products){const record=db.deals.find(d=>d.shopId===form.shopId&&d.creatorId===creatorId&&d.productId===product.id&&d.stage!=='已作废');
   if(record)reuse[pair(creatorId,product.id)]=record.id;else if(unassigned){reuse[pair(creatorId,product.id)]=unassigned.id;unassigned=null;}
  }
 }return reuse;
}
export function simulatedPlatform(){
 const receipts=(batch,ids,query=false)=>ids.map((creatorId,i)=>({creatorId,status:!query&&batch.form.scenario==='failed'?'failed':!query&&batch.form.scenario==='partial'&&batch.attempt===1&&i>0?'failed':!query&&batch.form.scenario==='processing'?'processing':'success',platformInvitationId:'SIM-'+createHash('sha256').update(batch.id+creatorId).digest('hex').slice(0,16),error:!query&&['partial','failed'].includes(batch.form.scenario)?'模拟平台拒绝，可重试':''}));
 return {mode:'simulated',capabilities:{invite:true,query:true,messages:true,selectiveRetry:true},rules:INVITE_RULES,
  async invite({batch,creatorIds}){await new Promise(r=>setTimeout(r,30));if(batch.form.scenario==='unknown'&&batch.attempt===1)throw businessError('模拟发送结果丢失，请核对结果','transport-unknown');return receipts(batch,creatorIds);},
  async query({batch,creatorIds}){return receipts(batch,creatorIds,true);},
  async sendMessage(){return {status:'success',provider:'simulated'};}
 };
}

export function collaborationService({transact,getState,read,clock,provider=simulatedPlatform()}){
 const inFlight=new Set();
 const at=()=>clock().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replace(' ','T');
 const rules=provider.rules||INVITE_RULES;
 const shopToday=shopId=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:getState().db.shops.find(s=>s.id===shopId)?.timeZone||'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(clock()),value=key=>parts.find(p=>p.type===key)?.value;return value('year')+'-'+value('month')+'-'+value('day');};
 async function run(p){
  requireValue(p&&typeof p==='object','请求无效');requireValue(provider.mode==='simulated','平台接口尚未接入','provider-inactive');
  if(['send','retry','reconcile'].includes(p.op)){requireValue(!inFlight.has(p.batchId),'该批次正在处理，请稍后核对','batch-busy');inFlight.add(p.batchId);try{return await dispatchBatch(p);}finally{inFlight.delete(p.batchId);}}
  return transact(p,async(state)=>{
   const db=state.db,shopId=p.shopId;
   if(p.op==='start-invite'){
    const d=db.deals.find(d=>d.id===p.id);requireValue(d&&d.shopId===shopId,'合作不属于当前店铺');requireValue(d.revision===p.expectedRevision,'合作已更新，请刷新后重试','revision-conflict');requireValue(d.stage==='候选','当前阶段不能开始邀约');
    const body=trim(p.text||'',5000);requireValue(body,'请填写邀约消息');requireValue(d.productId,'请先关联商品');
    const receipt=await provider.sendMessage({requestId:p.requestId,shopId,creatorId:d.creatorId,dealId:d.id,conversationId:d.conversationId,text:body});requireValue(receipt?.status==='success',receipt?.error||'邀约消息发送失败','send-failed');
    const when=at();Object.assign(d,advance(d,when),{draft:body,sent:true,sentAt:when,updated:when,revision:d.revision+1});d.history.at(-1).action='发送邀约（模拟）';
    db.messages.push({id:randomUUID(),dealId:d.id,conversationId:d.conversationId,shopId,creatorId:d.creatorId,direction:'out',unread:false,text:body,at:when,provider:'simulated',status:'success',kind:'invitation'});
   }else if(p.op==='draft-save'){
    requireValue(db.shops.some(s=>s.id===shopId),'请选择所属店铺','invalid-input',{field:'managedShop'});
    requireValue(p.form&&typeof p.form==='object'&&JSON.stringify(p.form).length<50000,'草稿格式无效');
    let draft=db.inviteDrafts.find(d=>d.shopId===shopId);requireValue((draft?.revision||0)===p.expectedRevision,'草稿已更新，请重新加载','revision-conflict');
    if(!draft){draft={shopId,revision:0};db.inviteDrafts.push(draft);}Object.assign(draft,{form:{...copy(p.form),shopId},revision:draft.revision+1,updatedAt:at()});
   }else if(p.op==='draft-delete'){
    const draft=db.inviteDrafts.find(d=>d.shopId===shopId);requireValue(!draft||draft.revision===p.expectedRevision,'草稿版本已更新','revision-conflict');db.inviteDrafts=db.inviteDrafts.filter(d=>d.shopId!==shopId);
   }else if(p.op==='prepare'){
    requireValue(!db.invitations.some(active),'已有邀请批次正在处理，请先完成或核对','batch-busy');
    const draft=db.inviteDrafts.find(d=>d.shopId===shopId);requireValue(draft&&draft.revision===p.draftRevision,'草稿已更新，请重新加载','revision-conflict');
    const form=validateForm(db,draft.form,shopId,shopToday(shopId),rules),reuse=plannedReuse(db,form);
    db.invitations.push({id:'INV-'+randomUUID(),shopId,provider:'simulated',status:'queued',form,reuse,draftRevision:draft.revision,attempt:0,createdAt:at(),recipients:form.creatorIds.map(creatorId=>({creatorId,status:'queued',dealIds:[]}))});
   }else if(p.op==='cancel'){
    const b=db.invitations.find(b=>b.id===p.batchId);requireValue(b?.status==='queued','只能取消尚未派发的批次');b.status='cancelled';b.recipients.forEach(r=>r.status='cancelled');
   }else if(p.op==='inbound'){
    requireValue(db.shops.some(s=>s.id===shopId),'请选择所属店铺');
    let creator=db.creators.find(c=>c.id===p.creatorId);
    if(!creator){requireValue(p.handle&&/^@?[-.\p{L}\p{N}_]{2,60}$/u.test(p.handle),'请填写有效达人账号');const id=p.creatorId||'c-'+randomUUID();creator={...copy(db.creators[0]||{}),id,name:p.handle.replace(/^@/,''),handle:'@'+p.handle.replace(/^@/,''),country:db.shops.find(s=>s.id===shopId).market,followers:0,sales:0,gmv:0,category:'其他',nickname:p.handle};db.creators.push(creator);}
    const convo=conversationFor(db,shopId,creator.id,p.platformConversationId||''),messageId=trim(p.platformMessageId||'',200);requireValue(messageId,'缺少平台消息编号');
    if(db.messages.some(m=>m.conversationId===convo.id&&m.platformMessageId===messageId))return;
    let deals=db.deals.filter(d=>d.conversationId===convo.id&&d.stage!=='已作废');let d=p.dealId?deals.find(d=>d.id===p.dealId):deals.length===1?deals[0]:null;
    if(!deals.length){d=newCandidate(db,creator.id,'',shopId,at());d.source='inbound';d.conversationId=convo.id;deals=[d];}
    db.messages.push({id:randomUUID(),conversationId:convo.id,dealId:d?.id||'',shopId,creatorId:creator.id,platformMessageId:messageId,direction:'in',unread:true,text:trim(p.text),at:at(),provider:'simulated',status:'success'});
   }else if(p.op==='associate'){
    const d=db.deals.find(d=>d.id===p.id);requireValue(d?.stage==='候选'&&!d.productId,'请选择待关联商品候选');requireValue(d.revision===p.expectedRevision,'合作已更新，请刷新','revision-conflict');
    requireValue(Array.isArray(p.productIds)&&p.productIds.length>=1&&p.productIds.length<=5&&new Set(p.productIds).size===p.productIds.length,'请选择1至5个不重复商品');
    for(const id of p.productIds){requireValue(db.products.some(v=>v.id===id&&v.managedShopIds?.includes(d.shopId)),'商品不属于该店铺');requireValue(!db.deals.some(v=>v.id!==d.id&&v.shopId===d.shopId&&v.creatorId===d.creatorId&&v.productId===id&&v.stage!=='已作废'),'已有该商品合作，请选择已有记录');}
    d.productId=p.productIds[0];d.revision++;d.updated=at();for(const id of p.productIds.slice(1)){const added=newCandidate(db,d.creatorId,id,d.shopId,at(),d.owner);added.source='inbound';added.sourceCandidateId=d.id;added.conversationId=d.conversationId;}
   }else if(p.op==='read-chat'){
    const c=db.conversations.find(c=>c.id===p.conversationId);requireValue(c,'会话不存在');requireValue(Array.isArray(p.messageIds)&&p.messageIds.length<=1000&&p.messageIds.every(id=>typeof id==='string'),'请指定已展示的消息');db.messages.filter(m=>m.conversationId===c.id&&p.messageIds.includes(m.id)).forEach(m=>m.unread=false);
   }else throw businessError('未知合作操作','unknown-command');
  });
 }
 async function dispatchBatch(p){
  let outgoing;
  await transact({...p,requestId:p.requestId+':reserve'},state=>{
   const db=state.db,b=db.invitations.find(b=>b.id===p.batchId);requireValue(b,'邀请批次不存在');
   if(b.status==='success')return;
   const reconcile=p.op==='reconcile';
   if(reconcile){requireValue(['unknown','processing','sending'].includes(b.status),'当前批次无需核对');requireValue(typeof provider.query==='function','平台暂不支持结果查询，请人工核对');}
   else{requireValue((p.op==='retry'?['failed','partial']:['queued']).includes(b.status),'该批次已派发，请查看或核对结果');requireValue(!db.invitations.some(v=>v.id!==b.id&&active(v)),'已有其他批次正在处理');validateForm(db,b.form,b.shopId,shopToday(b.shopId),rules);}
   const ids=b.recipients.filter(r=>reconcile?['unknown','processing','sending'].includes(r.status):p.op==='retry'?r.status==='failed':r.status==='queued').map(r=>r.creatorId);requireValue(ids.length,'没有可处理的达人');
   if(!reconcile){b.attempt++;b.status='sending';b.recipients.filter(r=>ids.includes(r.creatorId)).forEach(r=>r.status='sending');}
   outgoing={batch:copy(b),creatorIds:ids};
  });
  if(!outgoing)return read();
  let receipts;
  try{receipts=await (p.op==='reconcile'?provider.query(outgoing):provider.invite(outgoing));}
  catch(e){receipts=outgoing.creatorIds.map(creatorId=>({creatorId,status:'unknown',error:e.message}));}
  return transact({...p,requestId:p.requestId+':result'},state=>{
   const db=state.db,b=db.invitations.find(b=>b.id===p.batchId);
   for(const creatorId of outgoing.creatorIds){const r=b.recipients.find(r=>r.creatorId===creatorId);if(r.status==='success')continue;
    const receipt=Array.isArray(receipts)?receipts.find(r=>r.creatorId===creatorId):null;
    r.status=['success','failed','unknown','processing'].includes(receipt?.status)?receipt.status:'unknown';r.error=typeof receipt?.error==='string'?receipt.error:'';r.updatedAt=at();
    if(r.status==='success'){
     requireValue(typeof receipt.platformInvitationId==='string'&&receipt.platformInvitationId,'平台成功回执缺少邀请编号');r.platformInvitationId=receipt.platformInvitationId;
     for(const product of b.form.products){let d=r.dealIds.map(id=>db.deals.find(d=>d.id===id)).find(d=>d?.productId===product.id);if(d)continue;
      const reused=b.reuse[pair(creatorId,product.id)];d=reused?db.deals.find(d=>d.id===reused):null;
      requireValue(!reused||d&&d.stage!=='已作废','原合作已改变，请核对后修复本地关联','local-link-conflict');
      if(!d)d=newCandidate(db,creatorId,product.id,b.shopId,at(),b.form.owner||'Olivia');
      Object.assign(d,{productId:product.id,invitationBatchId:b.id,platformInvitationId:r.platformInvitationId,invitationTerms:copy({...product,sample:b.form.sample}),sent:true,sentAt:at(),draft:b.form.message,terms:`佣金比例 ${product.commission}%\n${b.form.sample.enabled?'提供免费样品，'+(b.form.sample.approval==='auto'?'自动批准申请':'人工审核申请'):'不提供免费样品'}`,revision:d.revision+1,updated:at()});r.dealIds.push(d.id);
      d.invitationEvents??=[];d.invitationEvents.push({batchId:b.id,at:at(),form:copy(b.form),platformInvitationId:r.platformInvitationId});
      db.messages.push({id:randomUUID(),dealId:d.id,conversationId:d.conversationId,shopId:d.shopId,creatorId:d.creatorId,direction:'out',unread:false,text:b.form.message+'\n商品：'+(db.products.find(p=>p.id===product.id)?.name||product.id)+'\n标准佣金：'+product.commission+'%'+(product.adEnabled?'；广告佣金：'+product.adCommission+'%':''),at:at(),provider:'simulated',status:'success',kind:'invitation',invitationBatchId:b.id,invitationTerms:copy({...product,sample:b.form.sample})});
     }
    }
   }
   const statuses=b.recipients.map(r=>r.status);b.status=statuses.includes('unknown')?'unknown':statuses.includes('processing')?'processing':statuses.every(s=>s==='success')?'success':statuses.every(s=>s==='failed')?'failed':'partial';b.updatedAt=at();
   if(b.status==='success')db.inviteDrafts=db.inviteDrafts.filter(d=>!(d.shopId===b.shopId&&d.revision===b.draftRevision));
  });
 }
 return {run,rules,capabilities:{...provider.capabilities,mode:provider.mode,realConnected:false}};
}
