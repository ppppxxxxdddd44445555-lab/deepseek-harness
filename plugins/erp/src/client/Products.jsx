import {MasterList} from './MasterList.jsx';
import {ProductList} from './ProductList.jsx';
import {ProductEditor} from './ProductEditor.jsx';
import React from './react-localized.jsx';
import {Button,Field,Input,Select,Card,Empty,Kpis,Badge,Table,Details,DownloadButton,uid,number,fmt,money,value} from './components.jsx';
import {platformRows,pairFor} from './routes.mjs';
const statuses=['在售','开发中','不可售','停用'];
const dimensions=d=>d?`${value(d.length)} × ${value(d.width)} × ${value(d.height)} cm`:'—';
export function ProductsPage({route,entity,business,cache,mutate,go,draft,setDraft,call}){
 const products=business.products||[],brands=business.brands||[],pairs=business.pairs||[],suppliers=business.suppliers||[],set=(k,v)=>setDraft({...draft,[k]:v});
 const record=products.find(p=>p.id===entity),brand=brands.find(p=>p.id===entity),pair=pairs.find(p=>p.id===entity),sources=platformRows(cache,'products');
 const lookup=(rows,id)=>rows.find(r=>r.id===id)?.name||'—';
 const tableProps={query:draft.query||'',onQuery:v=>set('query',v),page:draft.page||1,onPage:v=>set('page',v)};
 function createPair(){go('pair-new');}
 if(route==='products')return <ProductList {...{business,cache,mutate,go,draft,setDraft,call}}/>;
 if(['product-new','product-variants','product-detail'].includes(route))return <ProductEditor {...{route,entity,business,cache,mutate,go,draft,setDraft}}/>;
 if(route==='brands')return <MasterList collection="brands" {...{business,draft,setDraft,mutate,go}}/>;
 if(['brand-new','brand-detail'].includes(route)){
  if(route==='brand-detail'&&!brand)return <Empty action={<Button onClick={()=>go('brands')}>返回品牌列表</Button>}>未找到该品牌</Empty>;
  const form=draft.form||brand||{name:'',owner:'',status:'启用'},update=(k,v)=>set('form',{...form,[k]:v});
  return <><Card title={brand?'品牌详情':'新增品牌'} actions={<Button onClick={()=>go('brands')}>返回品牌列表</Button>}>{brand&&<Details rows={[["品牌名称",brand.name],['品牌所有者',brand.owner],['状态',brand.status],['创建时间',brand.createdAt||brand.created]]}/>}<form className="derp-form" onSubmit={async e=>{e.preventDefault();const saved={...form,id:brand?.id||uid('BR'),createdAt:brand?.createdAt||new Date().toISOString()};if(!await mutate({type:'upsert',collection:'brands',record:saved}))return;setDraft({});go('brand-detail',saved.id);}}><Input label="品牌名称" required value={form.name} onChange={v=>update('name',v)}/><Input label="品牌所有者" value={form.owner} onChange={v=>update('owner',v)}/><Select label="品牌状态" value={form.status} onChange={v=>update('status',v)} options={['启用','停用','不可用']}/><Field label="品牌说明" wide><textarea value={form.description||''} onChange={e=>update('description',e.target.value)}/></Field><div className="derp-form-footer"><Button primary type="submit">保存品牌</Button></div></form></Card>{brand&&<Card title="品牌产品"><Table label="品牌关联产品" rows={products.filter(p=>p.brandId===brand.id)} columns={[{key:'name',label:'产品名称'},{key:'sku',label:'SKU',render:p=><Button onClick={()=>go('product-detail',p.id)}>{p.sku}</Button>},{key:'owner',label:'负责人'},{key:'status',label:'状态'}]}/></Card>}</>;
 }
 if(route==='pairing'){
  const rows=sources.map(s=>({...s,id:`${s.storeId}|${s.id||s.msku||s.asin}`,platformId:s.id||s.msku||s.asin,pair:pairFor(pairs,s)})).filter(s=>!draft.pairStatus||(draft.pairStatus==='已配对'?s.pair:!s.pair));
  return <Card title="产品配对" actions={<Button primary onClick={createPair}>新增配对</Button>}><p className="derp-hint">美国站平台商品为只读缓存。本地 SKU 配对按店铺和平台商品标识分别保存。</p><div className="derp-filterbar"><Select label="配对状态" value={draft.pairStatus} onChange={v=>set('pairStatus',v)} options={['未配对','已配对']}/></div><Table label="平台产品配对" rows={rows} {...tableProps} emptyAction={<Button onClick={()=>go({module:'settings',route:'connection'})}>连接或导入平台商品</Button>} columns={[{key:'store',label:'店铺'},{key:'name',label:'平台商品'},{key:'msku',label:'MSKU'},{key:'asin',label:'ASIN'},{key:'status',label:'状态',render:s=><Badge>{s.pair?'已配对':'未配对'}</Badge>},{key:'sku',label:'本地 SKU',render:s=>s.pair?.sku||'—'},{key:'action',label:'操作',render:s=><Button onClick={()=>s.pair?go('pair-detail',s.pair.id):go('pair-new',{storeId:s.storeId,platformId:s.platformId,msku:s.msku,asin:s.asin})}>{s.pair?'详情':'配对'}</Button>}]}/><h3>已保存配对</h3><Table label="已保存配对" rows={pairs} columns={[{key:'storeId',label:'店铺'},{key:'platformId',label:'平台标识'},{key:'sku',label:'本地 SKU'},{key:'actions',label:'操作',render:p=><Button onClick={()=>go('pair-detail',p.id)}>详情 / 编辑</Button>}]}/></Card>;
 }
 if(['pair-new','pair-detail'].includes(route)){
  if(route==='pair-detail'&&!pair)return <Empty action={<Button onClick={()=>go('pairing')}>返回配对列表</Button>}>未找到配对记录</Empty>;
  const form=draft.form||pair||(typeof entity==='object'?entity:{storeId:'',platformId:'',sku:''});const update=(k,v)=>set('form',{...form,[k]:v});
  return <Card title="配对档案" actions={<Button onClick={()=>go('pairing')}>返回配对列表</Button>}><form className="derp-form" onSubmit={async e=>{e.preventDefault();const saved={...form,productId:products.find(p=>p.sku===form.sku)?.id,sellerSku:sources.find(p=>p.storeId===form.storeId&&p.id===form.platformId)?.sellerSku||sources.find(p=>p.storeId===form.storeId&&p.id===form.platformId)?.sku||form.sellerSku,id:pair?.id||uid('PAIR'),updatedAt:new Date().toISOString()};if(!await mutate({type:'upsert',collection:'pairs',record:saved}))return;setDraft({});go('pair-detail',saved.id);}}><Select label="店铺" value={form.storeId} options={Object.values(cache.stores||{}).map(s=>({value:s.id,label:s.name||s.id}))} empty="请选择店铺" required onChange={v=>update('storeId',v)}/><Select label="平台商品标识" value={form.platformId} options={sources.filter(s=>s.storeId===form.storeId).map(s=>({value:s.id||s.msku||s.asin,label:`${s.name||s.msku||s.asin} · ${s.id||s.msku||s.asin}`}))} empty="请选择平台商品" required onChange={v=>update('platformId',v)}/><Select label="本地 SKU" value={form.sku} options={products.filter(p=>!p.archivedAt||p.sku===form.sku).map(p=>({value:p.sku,label:`${p.sku} · ${p.name}`}))} empty="请选择 SKU" required onChange={v=>update('sku',v)}/><Input label="配对负责人" value={form.owner} onChange={v=>update('owner',v)}/><div className="derp-form-footer"><Button primary type="submit">保存配对</Button>{pair&&<Button danger onClick={async()=>{if(!await mutate({type:'delete',collection:'pairs',id:pair.id}))return;go('pairing');}}>解除配对</Button>}</div></form></Card>;
 }
 return <Empty>页面未找到</Empty>;
}
