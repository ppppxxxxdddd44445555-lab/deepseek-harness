import {escapeHtml as e,INVITE_STATUS} from './collaboration-ui.mjs';
const btn=(label,action,attrs='',kind='')=>`<button type="button" class="btn ${kind}" data-action="${action}" ${attrs}>${label}</button>`;
const field=(label,name,value='',type='text',extra='')=>`<label class="field" data-field="${name}"><span>${label}</span>${type==='textarea'?`<textarea name="${name}" ${extra}>${e(value)}</textarea>`:`<input name="${name}" type="${type}" value="${e(value)}" ${extra}>`}</label>`;
export function mountFeatures(root,{api,getDb,setDb,ui,views,render,go,modal,closeModal,toast,mutate,flushDrafts,getRoute=()=> 'co'}){
 const abort=new AbortController(),timers=new Set(),pending=new Map(),dateDrafts=new Map(),chatDrafts=new Map(),chatPositions=new Map();let saveTimer,saveChain=Promise.resolve(),invite=null,busy=false,disposed=false;
 const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(!disposed)fn();},ms);timers.add(t);return t;};
 const db=()=>getDb(),node=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],val=name=>node(`.modal [name="${name}"]`)?.value?.trim()||'';
 async function call(op,p={}){
  const key=JSON.stringify({op,...p}),request=pending.get(key)||{op,requestId:crypto.randomUUID(),...p};pending.set(key,request);
  try{const result=await api('collaboration',request);pending.delete(key);setDb(result);return result;}catch(err){if(err.backend)pending.delete(key);throw err;}
 }
 function errorAt(name,message){const input=node(`.modal [name="${name}"]`)||node(`[name="${name}"]`);if(!input){toast(message,'error');return;}input.setAttribute('aria-invalid','true');const holder=input.closest('[data-field],.field')||input.parentElement;holder.querySelector('.field-error')?.remove();const err=root.ownerDocument.createElement('p');err.className='field-error';err.setAttribute('role','alert');err.textContent=message;holder.append(err);input.focus();input.scrollIntoView({block:'nearest'});}
 const inviteToday=()=>{const zone=db().shops.find(s=>s.id===invite?.form.shopId)?.timeZone||'Asia/Shanghai';return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());};
 const validExpiry=()=>{if(invite.form.expiresAt&&invite.form.expiresAt<inviteToday()){invite.step=1;drawInvite();errorAt('expiresAt','有效期不能早于今天，请重新选择');return false;}return true;};
 const requireShop=()=>{if(!val('managedShop')){errorAt('managedShop','请选择所属店铺');return false;}return true;};
 function defaultForm(shopId=''){return {shopId,name:'',expiresAt:'',line:'',facebook:'',whatsapp:'',message:'',contentFormat:'short-video',sample:{enabled:true,approval:'manual'},products:[],creatorIds:[],scenario:'success',newRound:false,reuse:{}};}
 async function openInvite(prefill){
  if(!db().shops.some(s=>s.id===ui.shopId))throw Error('请先在主页面选择店铺');
  if(prefill?.creatorId&&prefill.shopId!==ui.shopId)throw Error('当前合作不属于主页面所选店铺');
  const unfinished=db().invitations.find(b=>['queued','sending','unknown','processing'].includes(b.status))||[...db().invitations].reverse().find(b=>(!ui.shopId||b.shopId===ui.shopId)&&['partial','failed'].includes(b.status));
  if(!prefill?.forceNew&&unfinished&&['queued','sending','unknown','processing'].includes(unfinished.status)){showResults(unfinished.id);return;}
  await flushDrafts();if(invite)await saveDraft();const shopId=ui.shopId,stored=db().inviteDrafts.find(d=>d.shopId===shopId);
  invite={form:defaultForm(shopId),baseline:JSON.stringify(defaultForm(shopId)),revision:stored?.revision||0,step:1,view:'form',search:'',filter:'',conflicts:[]};
  if(prefill?.creatorIds){invite.form.creatorIds=[...prefill.creatorIds];invite.form.products=(prefill.productIds||[]).map(id=>({id,commission:db().products.find(p=>p.id===id)?.commission??15,adEnabled:false,adCommission:0}));}
  else if(prefill?.creatorId){invite.form.creatorIds=[prefill.creatorId];invite.form.products=[{id:prefill.productId,commission:prefill.invitationTerms?.commission||15,adEnabled:false,adCommission:0}];}
  drawInvite();
 }
 function shopField(shopId){return `<label class="field" data-field="managedShop"><span>所属店铺（必选）</span><select name="managedShop"><option value="">请选择所属店铺</option>${db().shops.map(s=>`<option value="${e(s.id)}" ${shopId===s.id?'selected':''}>${e(s.name)}</option>`).join('')}</select></label>`;}
 function captureForm(){if(!invite||invite.view!=='form')return;const f=invite.form;f.step=invite.step;
  const map={inviteName:'name',expiresAt:'expiresAt',line:'line',facebook:'facebook',whatsapp:'whatsapp',inviteMessage:'message',contentFormat:'contentFormat',inviteOwner:'owner',scenario:'scenario'};
  for(const [name,key] of Object.entries(map)){const input=node(`.modal [name="${name}"]`);if(input)f[key]=input.value;}
  const sample=node('[name="sampleEnabled"]');if(sample)f.sample.enabled=sample.checked;
  const approval=node('[name="sampleApproval"]:checked');if(approval)f.sample.approval=approval.value;
  const round=node('[name="newRound"]');if(round)f.newRound=round.checked;
  for(const p of f.products){const c=node(`[data-commission="${CSS.escape(p.id)}"]`),ad=node(`[data-ad-rate="${CSS.escape(p.id)}"]`),enabled=node(`[data-ad-enabled="${CSS.escape(p.id)}"]`);if(c)p.commission=Number(c.value);if(ad)p.adCommission=Number(ad.value);if(enabled)p.adEnabled=enabled.checked;}
 }
 function setSaveStatus(text,error=false){const status=node('[data-invite-save]');if(status){status.textContent=text;status.classList.toggle('field-error',error);}}
 function saveDraft(){
  clearTimeout(saveTimer);captureForm();if(!invite?.form.shopId)return saveChain;
  const current=invite,form=structuredClone(current.form);saveChain=saveChain.catch(()=>{}).then(async()=>{
   setSaveStatus('保存中…');try{const s=await call('draft-save',{shopId:form.shopId,expectedRevision:current.revision,form});current.revision=s.inviteDrafts.find(d=>d.shopId===form.shopId).revision;setSaveStatus('草稿已保存');}catch(err){setSaveStatus('保存失败：'+err.message,true);throw err;}
  });return saveChain;
 }
 function queueSave(){captureForm();}
 function hasEdits(){if(!invite)return false;const form={...invite.form};delete form.step;return JSON.stringify(form)!==invite.baseline;}
 function continueInvite(){const previous=invite?.exitParent;if(!previous)return;delete invite.exitParent;node('#modal-root').replaceChildren(previous.node);previous.node.querySelector('.modal-body').scrollTop=previous.scroll;previous.focus?.focus({preventScroll:true});}
 async function discardInvite(){
  if(invite?.batchId&&db().invitations.find(b=>b.id===invite.batchId)?.status==='queued')await call('cancel',{batchId:invite.batchId});
  const draft=db().inviteDrafts.find(d=>d.shopId===invite?.form.shopId);if(draft)await call('draft-delete',{shopId:draft.shopId,expectedRevision:draft.revision});
  invite=null;closeModal();
 }
 async function requestExit(){
  if(invite?.exitParent){continueInvite();return;}captureForm();
  if(!hasEdits()&&invite?.view==='form'){invite=null;closeModal();return;}
  invite.exitParent={node:node('#modal-root').firstElementChild,scroll:node('.modal-body').scrollTop,focus:root.ownerDocument.activeElement};
  modal('退出邀请', '<p>邀请尚未提交，退出后将丢弃本次填写的内容，是否退出？</p>',btn('继续编辑','invite-continue')+btn('丢弃并退出','invite-discard','','danger'));
 }
 root.ownerDocument.defaultView.addEventListener('beforeunload',event=>{if(invite&&(captureForm(),hasEdits())){event.preventDefault();event.returnValue='';}},{signal:abort.signal});
 function updateSelection(){
  const f=invite.form;
  for(const [kind,ids,key,label] of [['products',f.products.map(p=>p.id),'inviteProduct','个商品'],['creators',f.creatorIds,'inviteCreator','位达人']]){
   const count=node('[data-invite-count="'+kind+'"]');if(count)count.textContent='已选择 '+ids.length+'/5 '+label;
   for(const input of all(kind==='products'?'[data-invite-product]':'[data-invite-creator]')){const selected=ids.includes(input.dataset[key]);input.checked=selected;input.disabled=!selected&&ids.length>=5;
    if(kind==='products'){const row=input.closest('.invite-product'),settings=f.products.find(p=>p.id===input.dataset[key]);row.classList.toggle('is-chosen',selected);row.querySelector('.selects').style.visibility=selected?'visible':'hidden';row.querySelector('[data-commission]').disabled=!selected;row.querySelector('[data-ad-enabled]').disabled=!selected;row.querySelector('[data-ad-rate]').disabled=!settings?.adEnabled;}
   }
  }
 }
 function drawInvite(){
  const f=invite.form,products=db().products.filter(p=>p.managedShopIds?.includes(f.shopId)),chosen=f.products.map(p=>db().products.find(v=>v.id===p.id)).filter(Boolean);
  const steps=['创建邀请','选择商品','免费样品','选择达人'];let body=`<div class="notice">模拟邀请 · 已预留平台接口。</div><input type="hidden" name="managedShop" data-invite-shop value="${e(f.shopId)}"><div class="invite-steps">${steps.map((label,i)=>btn((i+1)+'. '+label,'invite-step',`data-step="${i+1}"`,invite.step===i+1?'active':'')).join('')}</div>`;
  if(invite.step===1)body+=`<div class="form-grid">${field('邀请名称（最多30字）','inviteName',f.name,'text','maxlength="30"')}${field('有效期截止（按店铺时区）','expiresAt',f.expiresAt,'date',`min="${inviteToday()}" required`)}${field('Line账号（必填，含区号）','line',f.line)}${field('Facebook账号（可选）','facebook',f.facebook)}${field('WhatsApp账号（可选，含区号）','whatsapp',f.whatsapp)}<label class="field">内容形式<select name="contentFormat">${[['short-video','短视频'],['live','直播'],['video-and-live','短视频和直播']].map(([v,t])=>`<option value="${v}" ${f.contentFormat===v?'selected':''}>${t}</option>`).join('')}</select></label></div>${field('邀请消息（最多500字）','inviteMessage',f.message,'textarea','rows="5" maxlength="500"')}<p class="muted">当前使用截图对应的演示字段规则，后续可由平台适配器替换。</p>`;
  if(invite.step===2)body+=`<p data-invite-count="products">已选择 ${f.products.length}/5 个商品</p>${!f.shopId?'<p class="notice">请先选择所属店铺</p>':''}<div class="invite-product-list">${products.map(p=>{const selected=f.products.find(v=>v.id===p.id);return `<div class="invite-product ${selected?'is-chosen':''}"><label><input type="checkbox" data-invite-product="${p.id}" ${selected?'checked':''} ${!selected&&f.products.length>=5?'disabled':''}>${e(p.name)} · $${e(p.price)}</label>${`<div class="selects" style="visibility:${selected?'visible':'hidden'}"><label>标准佣金 %<input type="number" data-commission="${p.id}" value="${selected?.commission??15}" ${!selected?'disabled':''} min="0" max="100" step="0.01"></label><label><input type="checkbox" data-ad-enabled="${p.id}" ${selected?.adEnabled?'checked':''} ${!selected?'disabled':''}>设置广告佣金</label><label>广告佣金 %<input type="number" data-ad-rate="${p.id}" value="${selected?.adCommission??0}" min="0" max="100" step="0.01" ${!selected?.adEnabled?'disabled':''}></label></div>`}</div>`;}).join('')||'<p class="muted">该店暂无可邀请商品</p>'}</div>`;
  if(invite.step===3)body+=`<label class="check-option"><input type="checkbox" name="sampleEnabled" ${f.sample.enabled?'checked':''}>提供免费样品</label><div class="sample-options">${[['auto','自动批准样品申请'],['manual','人工审核样品申请']].map(([v,t])=>`<label class="check-option"><input type="radio" name="sampleApproval" value="${v}" ${f.sample.approval===v?'checked':''} ${!f.sample.enabled?'disabled':''}>${t}</label>`).join('')}</div><p class="muted">样品设置随邀请发送，物流信息仍按各次商品合作独立跟进。</p>`;
  if(invite.step===4){const query=invite.search.toLowerCase(),rows=[...db().creators].sort((a,b)=>b.potential-a.potential).filter(c=>!query||(c.handle+' '+c.name+' '+c.id).toLowerCase().includes(query));
   body+=`<div class="toolbar"><strong data-invite-count="creators">已选择 ${f.creatorIds.length}/5 位达人</strong><div class="flex">${field('搜索达人昵称或ID','inviteSearch',invite.search)}${btn('搜索','invite-search','','small')}${btn('添加已有达人','invite-search','','small')}${btn('推荐达人','invite-recommend','','small')}</div></div><div class="invite-creators">${rows.map(c=>`<label class="matching"><input type="checkbox" data-invite-creator="${c.id}" ${f.creatorIds.includes(c.id)?'checked':''} ${!f.creatorIds.includes(c.id)&&f.creatorIds.length>=5?'disabled':''}><strong>${e(c.handle)}</strong><span>${e(c.country)}</span></label>`).join('')}</div>${field('手动添加或批量粘贴账号（每行一个）','inviteHandles','','textarea','rows="3"')}<label class="field">上传CSV账号名单<input type="file" name="inviteCsv" accept=".csv,text/csv" data-invite-csv></label>${btn('添加账号到本批次','invite-add-handles','','soft')}<p class="muted">总选择上限5位，超出会提示；不会静默丢弃账号。</p>`;
  }
  if(invite.conflicts?.length)body+=`<div class="notice conflict-list"><strong>请先处理重复合作</strong>${invite.conflicts.map(c=>`<p>${e(db().creators.find(v=>v.id===c.creatorId)?.handle)} · ${e(db().products.find(v=>v.id===c.productId)?.name||'待关联商品')}：${e(c.message)}</p>${c.ids?`<label class="field">选择复用候选<select data-invite-reuse="${e(c.creatorId+':'+c.productId)}"><option value="">请选择</option>${c.ids.map(id=>`<option value="${e(id)}" ${f.reuse?.[c.creatorId+':'+c.productId]===id?'selected':''}>${e(id)}</option>`).join('')}</select></label>`:''}`).join('')}</div>`;
  body+=`<div class="form-grid"><label class="field">模拟测试场景<select name="scenario">${[['success','全部成功'],['partial','部分失败'],['failed','全部失败'],['unknown','响应丢失，需核对'],['processing','异步处理中']].map(([v,t])=>`<option value="${v}" ${f.scenario===v?'selected':''}>${t}</option>`).join('')}</select></label></div><p class="tiny">退出未提交的邀请会丢弃本次填写内容。</p>`;
  modal('邀请达人',body,btn('关闭','close')+(invite.step>1?btn('上一步','invite-step',`data-step="${invite.step-1}"`):'')+(invite.step<4?btn('下一步','invite-step',`data-step="${invite.step+1}"`,'primary'):btn('核对邀请','invite-preview','','primary')),true);
 }
 async function preview(){
  if(!requireShop())return;captureForm();if(!validExpiry())return;const f=invite.form;
  for(const [key,name,label] of [['name','inviteName','请填写邀请名称'],['expiresAt','expiresAt','请选择有效期'],['line','line','请填写Line账号'],['message','inviteMessage','请填写邀请消息']])if(!f[key]?.trim()){invite.step=1;drawInvite();errorAt(name,label);return;}
  if(!f.products.length){invite.step=2;drawInvite();throw Error('请选择1至5个商品');}if(!f.creatorIds.length){invite.step=4;drawInvite();throw Error('请选择1至5位达人');}
  await saveDraft();try{const s=await call('prepare',{shopId:f.shopId,draftRevision:invite.revision}),b=s.invitations.at(-1);invite.batchId=b.id;invite.view='preview';
   modal('核对邀请',`<div class="notice">本次为模拟发送，不会联系真实达人。发送后仍进入候选。</div><p>店铺：${e(s.shops.find(v=>v.id===f.shopId).name)}</p><p>${f.products.length}个商品 × ${f.creatorIds.length}位达人；每位收到以下全部商品。</p><ul>${f.products.map(p=>`<li>${e(db().products.find(v=>v.id===p.id).name)} · 佣金${p.commission}%${p.adEnabled?' · 广告佣金'+p.adCommission+'%':''}</li>`).join('')}</ul><p>达人：${f.creatorIds.map(id=>e(db().creators.find(v=>v.id===id).handle)).join('、')}</p><p>有效期：${e(f.expiresAt)}</p><p>样品：${f.sample.enabled?'提供，'+(f.sample.approval==='auto'?'自动批准':'人工审核'):'不提供'}</p><div class="message">${e(f.message)}</div>`,btn('返回修改','invite-edit')+btn('确认模拟发送','invite-send',`data-batch="${b.id}"`,'primary'),true);
  }catch(err){invite.conflicts=err.details?.conflicts||[];drawInvite();if(err.details?.field){invite.step=1;drawInvite();errorAt(err.details.field,err.message);}throw err;}
 }
 function showResults(id){
  const b=db().invitations.find(b=>b.id===id);if(!b)throw Error('找不到邀请记录');invite=null;
  modal('邀请结果 · '+INVITE_STATUS[b.status],`<div class="notice">模拟平台记录 · ${e(b.id)}<br>${e(db().shops.find(s=>s.id===b.shopId)?.name)} · ${e(b.form.name)}</div><table><thead><tr><th>达人</th><th>结果</th><th>合作记录</th></tr></thead><tbody>${b.recipients.map(r=>`<tr><td>${e(db().creators.find(c=>c.id===r.creatorId)?.handle)}</td><td>${e(INVITE_STATUS[r.status]||r.status)}<p class="field-error">${e(r.error)}</p></td><td>${r.dealIds.length}条</td></tr>`).join('')}</tbody></table><p class="muted">成功项不重发；结果未知先核对；失败项保留，可单独重试。</p>`,btn('关闭','close')+(!['queued','sending','unknown','processing'].includes(b.status)?btn('新建邀请','invite-fresh'):'')+(b.status==='queued'?btn('取消未发送批次','invite-cancel',`data-batch="${b.id}"`)+btn('继续模拟发送','invite-send',`data-batch="${b.id}"`,'primary'):'')+(['unknown','processing','sending'].includes(b.status)?btn('核对发送结果','invite-reconcile',`data-batch="${b.id}"`,'primary'):'')+(['partial','failed'].includes(b.status)?btn('仅重试失败达人','invite-retry',`data-batch="${b.id}"`,'primary'):''),true);
 }
 function history(){invite=null;const rows=db().invitations.filter(b=>!ui.shopId||b.shopId===ui.shopId);modal('邀请记录',rows.length?rows.slice().reverse().map(b=>`<div class="follow-item"><div><strong>${e(b.form.name)}</strong><p>${e(db().shops.find(s=>s.id===b.shopId)?.name)} · ${b.form.products.length}个商品 · ${b.recipients.length}位达人</p><p>${e(INVITE_STATUS[b.status])}</p></div>${btn('查看结果','invite-result',`data-batch="${b.id}"`,'small')}</div>`).join(''):'<p>暂无邀请记录</p>',btn('关闭','close'),true);}
 async function openChat(conversationId,messageId='',dealId=''){
  await flushDrafts();const c=db().conversations.find(v=>v.id===conversationId);if(!c)throw Error('会话不存在');const normal=db().deals.filter(d=>d.conversationId===c.id&&d.stage!=='已作废');if(!normal.length)throw Error('作废合作仅显示详情');
  const keepView=['co','co/list'].includes(getRoute())&&ui.shopId===c.shopId,scroll=root.scrollTop;if(dealId&&normal.some(d=>d.id===dealId))ui.selected=dealId;
  ui.shopId=c.shopId;ui.conversationId=c.id;ui.panelTab='chat';ui.targetMessage=messageId;
  if(!normal.some(d=>d.id===ui.selected))ui.selected=normal[0].id;
  if(keepView){closeModal();await render();root.scrollTop=scroll;return;}
  views.co??={filters:{},page:1,size:8};views.co.filters={stage:normal.find(d=>d.id===ui.selected)?.stage||'全部'};const ordered=[...db().deals.filter(d=>d.shopId===c.shopId&&d.stage!=='已作废')].sort((a,b)=>b.updated.localeCompare(a.updated));views.co.page=Math.max(1,Math.floor(ordered.findIndex(d=>d.id===ui.selected)/(views.co.size||8))+1);
  closeModal();go('co',{preserveScroll:true});
 }
 async function action(el){
  const a=el.dataset.action,id=el.dataset.id;
  if(a==='invite-continue'){continueInvite();return;}if(a==='invite-discard')return discardInvite();
  if(a==='start-invite-send'){
   await flushDrafts();const d=db().deals.find(d=>d.id===id),text=val('startInviteMessage');if(!text){errorAt('startInviteMessage','请填写邀约消息');return;}
   await call('start-invite',{id,shopId:d.shopId,expectedRevision:d.revision,text});closeModal();ui.selected=id;ui.panelTab='chat';ui.conversationId=d.conversationId;render();toast('邀约已模拟发送');return;
  }
  if(a==='panel-tab'){await flushDrafts();const d=db().deals.find(v=>v.id===id);if(el.dataset.tab==='chat'){if(d.stage==='已作废')throw Error('作废合作仅显示详情');return openChat(d.conversationId,'',d.id);}ui.panelTab='details';ui.conversationId='';render();return;}
  if(a==='open-chat')return openChat(el.dataset.conversation,el.dataset.message);
  if(a==='select-deal'){ui.panelTab='details';ui.conversationId='';return false;}
  if(a==='row-select'){await flushDrafts();ui.panelTab='details';ui.conversationId='';return false;}
  if(a==='invite-existing')return openInvite(db().deals.find(d=>d.id===id));
  if(a==='invite-fresh')return openInvite({forceNew:true,shopId:ui.shopId});
  if(a==='chat-send'){
   const convo=el.dataset.conversation,text=node('[data-chat-compose]')?.value.trim();if(!text)throw Error('请输入消息');const rows=db().deals.filter(d=>d.conversationId===convo&&d.stage!=='已作废');if(!rows.length)throw Error('作废合作不能发送');const selected=node('[data-chat-deal]')?.value;const d=selected?rows.find(d=>d.id===selected):rows[0];
   await mutate('reply',{id:d.id,text,...(!selected&&rows.length>1?{unassignedMessage:true}:{})});chatDrafts.delete(convo);render();return;
  }
  if(a==='chat-incoming'){const c=db().conversations.find(v=>v.id===el.dataset.conversation);await call('inbound',{shopId:c.shopId,creatorId:c.creatorId,platformMessageId:'SIM-IN-'+crypto.randomUUID(),text:'Thanks! Could you share more details?'});render();return;}
  if(a==='simulate-proactive'){modal('模拟达人主动来信',shopField(ui.shopId)+`<label class="field">选择达人<select name="inboundCreator">${db().creators.map(c=>`<option value="${c.id}">${e(c.handle)}</option>`).join('')}</select></label>`+field('新达人账号（可选，填写后使用新账号）','inboundHandle')+field('来信内容','inboundText','Hello! I would like to collaborate.','textarea'),btn('取消','close')+btn('模拟收到来信','proactive-submit','','primary'));return;}
  if(a==='proactive-submit'){if(!requireShop())return;const handle=val('inboundHandle'),shopId=val('managedShop');await call('inbound',{shopId,...(handle?{handle}:{creatorId:val('inboundCreator')}),text:val('inboundText'),platformMessageId:'SIM-IN-'+crypto.randomUUID()});closeModal();ui.shopId=shopId;ui.panelTab='details';render();toast('已收到模拟来信，无商品时进入待关联候选');return;}
  if(a==='associate'){const d=db().deals.find(v=>v.id===id);modal('关联合作商品',`<p>最多选择5个商品；原候选和聊天会保留。</p>${db().products.filter(p=>p.managedShopIds?.includes(d.shopId)).map(p=>`<label class="check-option"><input type="checkbox" data-associate-product="${p.id}">${e(p.name)}</label>`).join('')}`,btn('取消','close')+btn('确认关联','associate-save',`data-id="${id}"`,'primary'),true);return;}
  if(a==='associate-save'){const d=db().deals.find(v=>v.id===id);await call('associate',{id,expectedRevision:d.revision,productIds:all('[data-associate-product]:checked').map(n=>n.dataset.associateProduct)});closeModal();render();return;}
  if(a==='invite-step'){captureForm();if(Number(el.dataset.step)>invite.step&&!validExpiry())return;invite.step=Number(el.dataset.step);drawInvite();queueSave();return;}
  if(a==='invite-preview')return preview();
  if(a==='invite-edit'){await call('cancel',{batchId:invite.batchId});invite.view='form';drawInvite();return;}
  if(['invite-send','invite-retry','invite-reconcile','invite-cancel'].includes(a)){
   const op={'invite-send':'send','invite-retry':'retry','invite-reconcile':'reconcile','invite-cancel':'cancel'}[a],s=await call(op,{batchId:el.dataset.batch}),b=s.invitations.find(b=>b.id===el.dataset.batch);ui.shopId=b.shopId;ui.selected=b.recipients.flatMap(r=>r.dealIds)[0]||ui.selected;ui.panelTab='details';views.co??={filters:{}};views.co.filters={stage:'候选'};views.co.page=1;go('co');showResults(b.id);return;
  }
  if(a==='invite-history'){setDb(await api('read',{}));return history();}if(a==='invite-result')return showResults(el.dataset.batch);
  if(a==='invite-search'){captureForm();invite.search=val('inviteSearch');drawInvite();return;}
  if(a==='invite-recommend'){captureForm();invite.form.creatorIds=[...db().creators].sort((a,b)=>b.potential-a.potential).slice(0,5).map(c=>c.id);drawInvite();queueSave();return;}
  if(a==='invite-add-handles'){
   captureForm();const handles=[...new Set(val('inviteHandles').split(/[\n,，;；]+/).map(v=>v.trim().replace(/^@/,'')).filter(Boolean))];if(!handles.length)throw Error('请填写账号');
   const ids=new Set(invite.form.creatorIds),unknown=handles.filter(h=>!db().creators.some(c=>c.name.toLowerCase()===h.toLowerCase()));for(const h of handles){const c=db().creators.find(c=>c.name.toLowerCase()===h.toLowerCase());if(c)ids.add(c.id);}
   if(ids.size+unknown.length>5)throw Error('本批次最多5位达人，请减少账号');if(handles.some(h=>!/^[-.\p{L}\p{N}_]{2,60}$/u.test(h)))throw Error('账号格式无效');
   for(const handle of unknown){await mutate('collect',{handle,country:'美国'});ids.add(db().creators.find(c=>c.name.toLowerCase()===handle.toLowerCase()).id);}invite.form.creatorIds=[...ids];drawInvite();queueSave();return;
  }
  return false;
 }
 const names=new Set(['start-invite-send','panel-tab','open-chat','chat-send','chat-incoming','simulate-proactive','proactive-submit','associate','associate-save','invite-existing']);
 async function click(ev){
  const el=ev.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;
  if(['clear','period','remove-filter','publish-period'].includes(a)&&el.dataset.key)dateDrafts.delete(el.dataset.key);
  const shopWrites=['create-deal','do-import','match-add','match-bulk'];if(shopWrites.includes(a)&&!requireShop()){ev.preventDefault();ev.stopImmediatePropagation();return;}
  if(a==='close'&&invite){ev.preventDefault();ev.stopImmediatePropagation();try{await requestExit();}catch(err){toast(err.message,'error');}return;}
  if(a==='row-select'||a==='select-deal'){ui.panelTab='details';ui.conversationId='';return;}
  if(!names.has(a)&&!a.startsWith('invite-'))return;
  ev.preventDefault();ev.stopImmediatePropagation();if(busy)return;busy=true;el.disabled=true;
  try{await action(el);}catch(err){toast(err.message,'error');}finally{busy=false;if(el.isConnected)el.disabled=false;}
 }
 root.addEventListener('click',click,{capture:true,signal:abort.signal});
 root.addEventListener('input',ev=>{
  const el=ev.target;if(el.hasAttribute('data-chat-compose'))chatDrafts.set(el.dataset.conversation,el.value);
  if(el.closest('.modal')&&invite?.view==='form'&&!el.matches('[name="inviteSearch"],[name="inviteHandles"]'))queueSave();
  if(el.getAttribute('aria-invalid')==='true'){el.removeAttribute('aria-invalid');el.closest('.field,[data-field]')?.querySelector('.field-error')?.remove();}
 },{signal:abort.signal});
 root.addEventListener('change',async ev=>{
  const el=ev.target;
  if(el.name==='managedShop'&&el.closest('[data-new-cooperation]')){const select=node('.modal [name="product"]');select.innerHTML=db().products.filter(p=>p.managedShopIds?.includes(el.value)).map(p=>`<option value="${e(p.id)}">${e(p.name)}</option>`).join('');return;}
  if(el.matches('input[type="date"][data-key]')){
   ev.stopImmediatePropagation();const key=el.dataset.key,v=views[key];if(!v)return;
   const selectors=all(`input[type="date"][data-key="${CSS.escape(key)}"]`),staged={...(dateDrafts.get(key)||{})};for(const input of selectors)staged[input.dataset.filter||input.dataset.detailDate||'dateTo']=input.value;
   const merged={...v.filters,...staged},invalid=[['dateFrom','dateTo'],['createdFrom','createdTo'],['publishedFrom','publishedTo']].some(([a,b])=>merged[a]&&merged[b]&&merged[a]>merged[b]);
   if(invalid){dateDrafts.set(key,staged);for(const input of selectors)input.setAttribute('aria-invalid','true');let warning=el.parentElement.querySelector('.date-error');if(!warning){warning=root.ownerDocument.createElement('p');warning.className='date-error field-error';warning.setAttribute('role','alert');el.parentElement.append(warning);}warning.textContent='结束日期不能早于开始日期，请重新选择。当前条件尚未应用。';return;}
   dateDrafts.delete(key);for(const [field,value] of Object.entries(staged)){if(value)v.filters[field]=value;else delete v.filters[field];if(field==='dateTo'&&value)v.dateTo=value;}if(key.endsWith('core')){const other=views[key.replace(/core$/,'commerce')];if(other){other.filters={...v.filters};other.dateTo=v.dateTo;}}v.page=1;render();return;
  }
  if(!invite||invite.view!=='form'||!el.closest('.modal'))return;
  ev.stopImmediatePropagation();try{
   if(el.name==='managedShop'){
    const target=el.value;await saveDraft();const saved=db().inviteDrafts.find(d=>d.shopId===target);invite={form:structuredClone(saved?.form||defaultForm(target)),revision:saved?.revision||0,step:saved?.form.step||invite.step,view:'form',search:'',conflicts:[]};drawInvite();return;
   }
   captureForm();const f=invite.form;
   if(el.dataset.inviteProduct){const id=el.dataset.inviteProduct;if(el.checked){if(f.products.length>=5)throw Error('最多选择5个商品');f.products.push({id,commission:15,adEnabled:false,adCommission:0});}else f.products=f.products.filter(p=>p.id!==id);updateSelection();}
   if(el.dataset.inviteCreator){const id=el.dataset.inviteCreator;if(el.checked){if(f.creatorIds.length>=5)throw Error('最多选择5位达人');f.creatorIds.push(id);}else f.creatorIds=f.creatorIds.filter(v=>v!==id);updateSelection();}
   if(el.dataset.inviteReuse){f.reuse??={};f.reuse[el.dataset.inviteReuse]=el.value;}
   if(el.hasAttribute('data-invite-csv')){const file=el.files?.[0];if(file){if(file.size>100000)throw Error('CSV文件过大');const lines=(await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/).map(l=>l.split(',')[0].replace(/^"|"$/g,'').trim()).filter(Boolean);if(/^(name|handle|账号|达人账号)$/i.test(lines[0]||''))lines.shift();node('[name="inviteHandles"]').value=lines.join('\n');}return;}
   if(el.name==='sampleEnabled')for(const radio of all('[name="sampleApproval"]'))radio.disabled=!f.sample.enabled;if(el.dataset.adEnabled)updateSelection();queueSave();
  }catch(err){toast(err.message,'error');}
 },{capture:true,signal:abort.signal});
 root.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&invite){ev.preventDefault();ev.stopImmediatePropagation();void (async()=>{try{await requestExit();}catch(err){toast(err.message,'error');}})();}
 },{capture:true,signal:abort.signal});
 const cidFor=()=>node('[data-chat-compose]')?.dataset.conversation;
 root.addEventListener('scroll',ev=>{if(ev.target.matches?.('[data-chat-history]')){const h=ev.target;chatPositions.set(cidFor(),{top:h.scrollTop,reading:h.scrollHeight-h.clientHeight-h.scrollTop>30});}},{capture:true,signal:abort.signal});
 function afterRender(){
  for(const [key,fields] of dateDrafts)for(const input of all(`input[type="date"][data-key="${CSS.escape(key)}"]`)){input.value=fields[input.dataset.filter||input.dataset.detailDate||'dateTo']??input.value;input.setAttribute('aria-invalid','true');let warning=input.parentElement.querySelector('.date-error');if(!warning){warning=root.ownerDocument.createElement('p');warning.className='date-error field-error';warning.setAttribute('role','alert');warning.textContent='结束日期不能早于开始日期，请重新选择。当前条件尚未应用。';input.parentElement.append(warning);}}
  const compose=node('[data-chat-compose]');if(compose)compose.value=chatDrafts.get(compose.dataset.conversation)||'';
  const history=node('[data-chat-history]');if(history){const target=ui.targetMessage?node(`[data-message-id="${CSS.escape(ui.targetMessage)}"]`):null;if(target)history.scrollTop=target.offsetTop-history.offsetTop;else{const previous=chatPositions.get(cidFor(history));history.scrollTop=previous?.reading?previous.top:history.scrollHeight;}
   const cid=compose?.dataset.conversation;if(cid&&db().messages.some(m=>m.conversationId===cid&&m.unread)){const messageIds=all('[data-message-id]').map(n=>n.dataset.messageId);void call('read-chat',{conversationId:cid,messageIds}).then(()=>{if(!disposed)render();}).catch(err=>toast(err.message,'error'));}ui.targetMessage='';}
 }
 return {openInvite,afterRender,dispose(){disposed=true;abort.abort();for(const t of timers)clearTimeout(t);timers.clear();}};
}
