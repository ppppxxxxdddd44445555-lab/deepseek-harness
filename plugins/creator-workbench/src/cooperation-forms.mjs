import {escapeHtml as e} from './collaboration-ui.mjs';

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
