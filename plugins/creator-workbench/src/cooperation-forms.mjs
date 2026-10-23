import {escapeHtml as e} from './collaboration-ui.mjs';
import {httpLink} from './cooperation-validation.mjs';

/** Bind detail-entry cooperation to its creator; products remain scoped to the selected store. */
export function renderNewCooperation(db,{shopId='',creatorId='',productId=''}={}){
 const creator=db.creators.find(c=>c.id===creatorId),shop=db.shops.find(s=>s.id===shopId);
 if(creator&&!shop)throw Error('请先在主页面选择店铺');
 const select=(name,label,rows,value)=>`<label class="field"><span>${label}</span><select name="${name}">${rows.map(r=>`<option value="${e(r.id)}" ${r.id===value?'selected':''}>${e(r.handle||r.name)}</option>`).join('')}</select></label>`;
 const fixed=(name,value,label)=>`<input type="hidden" name="${name}" value="${e(value)}"><p>${e(label)}</p>`;
 return `<div class="notice">同一店铺的达人与商品对应一条合作记录。</div><div class="form-grid" data-new-cooperation>${creator?fixed('managedShop',shopId,shop.name)+fixed('creator',creator.id,creator.handle):select('managedShop','所属店铺',[{id:'',name:'请选择店铺'},...db.shops],shopId)+select('creator','选择达人',db.creators,'')}${select('product','合作商品',db.products.filter(p=>p.managedShopIds?.includes(shopId)),productId)}</div>`;
}

/** Draft invitation content from this cooperation's saved message and commercial terms. */
export function renderStartInvitation(db,d){
 const creator=db.creators.find(c=>c.id===d.creatorId),product=db.products.find(p=>p.id===d.productId),terms=d.invitationTerms;
 const form=d.invitationEvents?.at(-1)?.form||db.invitations?.find(b=>b.id===d.invitationBatchId)?.form;
 const lines=[d.draft||`Hi ${creator?.handle}! We'd love to collaborate with you.`, '商品：'+(product?.name||''),terms?`标准佣金：${terms.commission}%${terms.adEnabled?'；广告佣金：'+terms.adCommission+'%':''}`:d.terms||'',terms?.sample?`免费样品：${terms.sample.enabled?'提供':'不提供'}`:'',form?.expiresAt?'邀请有效期：'+form.expiresAt:'',...['line','facebook','whatsapp'].filter(key=>form?.[key]).map(key=>key+': '+form[key])];
 return `<div class="notice">模拟发送，不会联系真实达人。发送成功后才进入邀约阶段。</div><p>${e(creator?.handle)} · ${e(product?.name)}</p><label class="field"><span>邀约消息（必填，可修改）</span><textarea name="startInviteMessage" rows="9" maxlength="5000" required>${e(lines.filter(Boolean).join('\n'))}</textarea></label>`;
}

export function renderAdvanceFields(d){
 const field=(label,name,type='text',required=false)=>`<label class="field"><span>${label}${required?'（必填）':''}</span><input name="${name}" type="${type}" value="${e(d[name]||'')}" ${required?'required':''}></label>`;
 if(d.stage==='寄样')return field('收货地址','address','text',true)+field('物流公司','carrier','text',true)+field('物流单号','tracking','text',true);
 if(d.stage==='待发布')return field('已发布作品链接','videoUrl','url',true);
 if(d.stage==='已发布')return field('广告授权 Code','code')+field('授权范围与有效期','authorization');
 return '';
}

/** Display current cooperation facts alongside immutable invitation and edit history. */
export function renderCooperationDetails(db,d){
 const batches=(db.invitations||[]).filter(b=>b.recipients.some(r=>r.dealIds.includes(d.id))),events=d.invitationEvents?.length?d.invitationEvents:batches.map(b=>({batchId:b.id,at:b.updatedAt||b.createdAt,form:b.form})),form=events.at(-1)?.form||{},terms=d.invitationTerms||{},sample=terms.sample||form.sample;
 const labels={address:'收货地址',carrier:'物流公司',tracking:'物流单号',publishDate:'约定发布日期',videoUrl:'作品链接',code:'广告 Code',authorization:'授权范围与有效期',note:'合作备注',draft:'邀请草稿',language:'语言',terms:'合作条款'};
 const item=(label,value)=>`<div><span class="muted">${e(label)}</span><p>${value===undefined||value===''?'未填写':e(value)}</p></div>`;
 const field=(label,name,type='text')=>`<label class="field"><span>${label}</span>${type==='textarea'?`<textarea name="${name}" rows="3" ${d.stage==='已作废'?'readonly':''}>${e(d[name]||'')}</textarea>`:`<input type="${type}" name="${name}" value="${e(d[name]||'')}" placeholder="未填写" ${d.stage==='已作废'?'readonly':''}>`}</label>`;
 const inviteInfo=()=>`<div class="form-grid">${item('邀请名称',form.name)}${item('有效期',form.expiresAt)}${item('标准佣金',Number.isFinite(terms.commission)?terms.commission+'%':'')}${item('广告佣金',terms.adEnabled?terms.adCommission+'%':terms.adEnabled===false?'未设置':'')}${item('样品条件',sample?(sample.enabled?'免费样品，'+(sample.approval==='auto'?'自动批准':'人工审核'):'不提供免费样品'):'')}${item('内容形式',({'short-video':'短视频',live:'直播','video-and-live':'短视频和直播'})[form.contentFormat])}${item('Line',form.line)}${item('Facebook',form.facebook)}${item('WhatsApp',form.whatsapp)}${item('语言',d.language)}</div>`;
 const messages=(db.messages||[]).filter(m=>m.dealId===d.id&&m.direction==='out');
 const archives=(db.cooperationArchives||[]).filter(v=>v.id===d.id||d.mergedIds?.includes(v.id));
 return `<h3>邀请与佣金</h3>${inviteInfo()}<h3>寄样与物流</h3><div class="form-grid">${field(labels.address,'address')}${field(labels.carrier,'carrier')}${field(labels.tracking,'tracking')}${item('实际寄出时间',d.shippedAt)}</div><h3>作品发布</h3><div class="form-grid">${field(labels.publishDate,'publishDate','date')}${field(labels.videoUrl,'videoUrl','url')}${item('实际发布时间',d.publishedAt)}</div>${(d.videos||[]).slice(1).map(v=>`<p>${e(v.title)}：${httpLink(v.url)?`<a href="${e(v.url)}" target="_blank" rel="noopener noreferrer">${e(v.url)}</a>`:'未填写'} · Code ${e(v.code||'未填写')}</p>`).join('')}<h3>广告授权与备注</h3><div class="form-grid">${field(labels.code,'code')}${field(labels.authorization,'authorization','textarea')}${item('实际授权时间',d.authorizedAt)}${field(labels.note,'note','textarea')}</div><h3>邀请发送记录</h3>${events.map(event=>`<details><summary>${e(event.at)} · ${e(event.form.name||'邀请')}</summary><p>有效期：${e(event.form.expiresAt)} · Line：${e(event.form.line||'未填写')}</p><p>${e(event.form.message)}</p><ul>${(event.form.products||[]).map(p=>`<li>${e(db.products?.find(v=>v.id===p.id)?.name||p.id)} · 标准佣金 ${e(p.commission)}%${p.adEnabled?' · 广告佣金 '+e(p.adCommission)+'%':''}</li>`).join('')}</ul></details>`).join('')||'<p class="muted">暂无批次邀请记录</p>'}${messages.map(m=>`<details><summary>${e(m.at)} · ${m.provider==='simulated'?'模拟消息':'消息'}</summary><p class="message">${e(m.text)}</p></details>`).join('')}<h3>流程时间线</h3><div class="timeline">${(d.history||[]).map(h=>`<article><strong>${e(h.stage)}</strong><time>${e(h.at)}</time><p>${e(h.action||'进入该流程')}</p></article>`).join('')}</div><h3>信息修改记录</h3>${(d.fieldHistory||[]).map(h=>`<p>${e(h.at)} · ${e(labels[h.field]||h.field)}：${e(h.from||'未填写')} → ${e(h.to||'未填写')}</p>`).join('')||'<p class="muted">暂无修改记录</p>'}${archives.length?`<h3>合并前历史记录</h3><p class="muted">当前信息以主记录为准，以下保留合并前的原始值与流程。</p>${archives.map(old=>`<details><summary>${e(old.id)} · ${e(old.stage)}</summary><div class="form-grid">${Object.entries(labels).map(([key,label])=>item(label,old[key])).join('')}${item('标准佣金',old.invitationTerms?.commission===undefined?'':old.invitationTerms.commission+'%')}</div>${(old.history||[]).map(h=>`<p>${e(h.stage)} · ${e(h.at)} · ${e(h.action)}</p>`).join('')}</details>`).join('')}`:''}`;
}
