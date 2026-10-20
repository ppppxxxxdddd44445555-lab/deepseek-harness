/** Candidate transfers share ERP validation and its serialized durable transaction. */
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { BusinessError } from './business.mjs';

const text=z.string().trim().min(1).max(1000);
const request=z.object({action:z.enum(['lookup','create','associate']),workspaceId:text,
  sku:z.string().trim().max(256).default(''),name:z.string().trim().max(256).default(''),
  productId:text.optional(),expectedUpdated:z.string().optional(),
  candidate:z.object({id:text,title:text,platform:text,siteCode:text,itemId:z.string().optional(),url:z.string().optional(),
    image:z.string().optional(),brand:z.string().optional(),category:z.string().optional(),summary:z.string().optional(),notes:z.string().optional(),
    evidence:z.array(z.json()).optional()}).passthrough(),
}).strict();
const summary=p=>({id:p.id,name:p.name,sku:p.sku,status:p.status,updated:p.updated});

/**
 * Resolve a transfer against the current transaction without writing outside ERP.
 * @param business - Validated current ERP business record.
 * @param payload - UI-confirmed candidate, internal SKU and optional association target.
 * @returns A lookup, existing result or validated ERP upsert to commit atomically.
 */
export function selectionProductOperation(business,payload){
  const parsed=request.safeParse(payload);
  if(!parsed.success)throw new BusinessError('validation','请核对候选商品、内部SKU和产品名称。');
  const input=parsed.data,c=input.candidate;
  const key=createHash('sha256').update(JSON.stringify([input.workspaceId,...c.targetPlatform?[c.targetPlatform]:[],c.platform,c.siteCode,c.itemId||c.url||c.id])).digest('hex');
  const origins=p=>p.selectionOrigins||[];
  const linked=business.products.find(p=>origins(p).some(origin=>origin.key===key||!origin.targetPlatform&&origin.workspaceId===input.workspaceId&&origin.candidateId===c.id));
  const matches=business.products.filter(p=>p===linked||input.sku&&p.sku===input.sku||p.name===input.name).filter(p=>!p.archivedAt);
  if(input.action==='lookup')return {result:{products:matches.map(summary)}};
  if(linked){if(linked.archivedAt)throw new BusinessError('archived-product','已关联的产品已归档，请在ERP中核对后重试。');return {result:{product:structuredClone(linked),created:false}};}
  const origin={key,candidateId:c.id,workspaceId:input.workspaceId,platform:c.platform,site:c.siteCode,itemId:c.itemId||'',url:c.url||'',...c.targetPlatform?{targetPlatform:c.targetPlatform,targetSite:c.targetSiteCode??null}:{}};
  let product;
  if(input.action==='associate'){
    product=business.products.find(p=>p.id===input.productId&&!p.archivedAt);
    if(!product)throw new BusinessError('not-found','关联的产品不存在或已归档。');
    if(product.updated!==input.expectedUpdated)throw new BusinessError('revision-conflict','产品已变化，请重新检查重复商品后再关联。');
    product={...product,selectionOrigins:[...origins(product),origin]};
  }else{
    if(!input.sku||!input.name)throw new BusinessError('validation','请填写内部SKU和产品名称。');
    if(business.products.some(p=>p.sku===input.sku))throw new BusinessError('duplicate-product','内部SKU已存在，请检查重复商品并明确选择关联，原产品未被修改。');
    product={id:'selection-'+key,name:input.name,sku:input.sku,status:'开发中',developmentStatus:'开发中',type:'普通产品',
      category:c.category||'',brand:c.brand||'',images:c.image?[c.image]:[],selectionOrigins:[origin],
      selectionResearch:{title:c.title,summary:c.summary||'',notes:c.notes||'',evidence:c.evidence||[]}};
  }
  return {operation:{type:'upsert',collection:'products',record:product},productId:product.id,created:input.action==='create'};
}
