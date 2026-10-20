import {escapeHtml as e} from './collaboration-ui.mjs';

/** Bind detail-entry cooperation to its creator; products remain scoped to the selected store. */
export function renderNewCooperation(db,{shopId='',creatorId='',productId=''}={}){
 const creator=db.creators.find(c=>c.id===creatorId),shop=db.shops.find(s=>s.id===shopId);
 if(creator&&!shop)throw Error('请先在主页面选择店铺');
 const select=(name,label,rows,value)=>`<label class="field"><span>${label}</span><select name="${name}">${rows.map(r=>`<option value="${e(r.id)}" ${r.id===value?'selected':''}>${e(r.handle||r.name)}</option>`).join('')}</select></label>`;
 const fixed=(name,value,label)=>`<input type="hidden" name="${name}" value="${e(value)}"><p>${e(label)}</p>`;
 return `<div class="notice">同一店铺的达人与商品对应一条合作记录。</div><div class="form-grid" data-new-cooperation>${creator?fixed('managedShop',shopId,shop.name)+fixed('creator',creator.id,creator.handle):select('managedShop','所属店铺',[{id:'',name:'请选择店铺'},...db.shops],shopId)+select('creator','选择达人',db.creators,'')}${select('product','合作商品',db.products.filter(p=>p.managedShopIds?.includes(shopId)),productId)}</div>`;
}
