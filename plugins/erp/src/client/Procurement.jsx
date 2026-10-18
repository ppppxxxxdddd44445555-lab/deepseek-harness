import {MasterList} from './MasterList.jsx';
import React from './react-localized.jsx';
import {Button,Field,Input,Select,Card,Empty,Kpis,Badge,Table,Details,DownloadButton,uid,number,money,fmt,value,dateNow,Tabs} from './components.jsx';
import {purchaseTotal as total} from '../shared/purchases.mjs';
import {PurchaseList} from './PurchaseList.jsx';
import {PurchaseEditor} from './PurchaseEditor.jsx';
import {PurchaseDetail} from './PurchaseDetail.jsx';
export function ProcurementPage({route,entity,business,mutate,go,draft,setDraft,cache}){
 const suppliers=business.suppliers||[],purchases=business.purchases||[],products=business.products||[],warehouses=business.warehouses||[],set=(k,v)=>setDraft({...draft,[k]:v});
 const purchase=purchases.find(p=>p.id===entity),supplier=suppliers.find(s=>s.id===entity),lookup=(rows,id)=>rows.find(r=>r.id===id)?.name||'—';
 const tableProps={query:draft.query||'',onQuery:v=>set('query',v),page:draft.page||1,onPage:v=>set('page',v)};
 if(route==='suppliers')return <MasterList collection="suppliers" {...{business,draft,setDraft,mutate,go}}/>;
 if(['supplier-new','supplier-edit','supplier-detail'].includes(route)){
  if(route!=='supplier-new'&&!supplier)return <Empty action={<Button onClick={()=>go('suppliers')}>返回供应商列表</Button>}>未找到供应商</Empty>;
  if(route==='supplier-detail')return <><Card title="供应商详情" actions={<div className="derp-toolbar"><Button onClick={()=>go('suppliers')}>返回列表</Button><Button primary onClick={()=>go('supplier-edit',supplier.id)}>编辑资料</Button><Button onClick={async()=>{await mutate({type:'upsert',collection:'suppliers',record:{...supplier,status:supplier.status==='启用'?'停用':'启用'}});}}>{supplier.status==='启用'?'停用':'启用'}</Button></div>}><Details rows={[["供应商名称",supplier.name],['代码',supplier.code],['仓库',supplier.warehouse],['规模',supplier.scale],['级别',supplier.level],['跟进人',supplier.follow],['联系人',supplier.contact],['电话',supplier.phone],['邮箱',supplier.email],['地址',supplier.address],['结算方式',supplier.settlement],['结算描述',supplier.settlementDescription],['支付方式',supplier.paymentMethod],['状态',supplier.status],['备注',supplier.note]]}/></Card><Card title="采购记录"><Table label="供应商采购记录" rows={purchases.filter(p=>p.supplierId===supplier.id)} columns={[{key:'number',label:'采购单号',render:p=><Button onClick={()=>go('purchase-detail',p.id)}>{p.number||p.id}</Button>},{key:'status',label:'采购状态'},{key:'total',label:'采购金额',render:p=>money(total(p),p.currency)},{key:'createdAt',label:'创建时间'}]}/></Card></>;
  const form=draft.form||supplier||{name:'',status:'启用',settlement:'现结'},update=(k,v)=>set('form',{...form,[k]:v});
  return <Card title={supplier?'编辑供应商':'新增供应商'} actions={<Button onClick={()=>go('suppliers')}>返回供应商列表</Button>}><form className="derp-form" onSubmit={async e=>{e.preventDefault();const saved={...form,id:supplier?.id||uid('SUP'),createdAt:supplier?.createdAt||new Date().toISOString()};if(!await mutate({type:'upsert',collection:'suppliers',record:saved}))return;setDraft({});go('supplier-detail',saved.id);}}>{[['name','供应商名称',true],['code','供应商代码'],['warehouse','供应商仓库'],['contact','联系人'],['phone','联系电话'],['email','邮箱'],['address','地址'],['scale','规模'],['level','级别'],['follow','跟进人'],['settlement','结算方式'],['settlementDescription','结算描述'],['paymentMethod','支付方式'],['bank','开户银行'],['account','银行账号'],['accountName','账户名称']].map(([k,l,required])=><Input key={k} label={l} required={required} value={form[k]} onChange={v=>update(k,v)}/>)}<Select label="供应商状态" value={form.status} options={['启用','停用']} onChange={v=>update('status',v)}/><Field label="备注" wide><textarea value={form.note||''} onChange={e=>update('note',e.target.value)}/></Field><div className="derp-form-footer"><Button primary type="submit">保存供应商</Button><Button onClick={()=>setDraft({})}>撤销未保存修改</Button></div></form></Card>;
 }
 if(route==='purchases')return <PurchaseList {...{entity,business,cache,draft,setDraft,mutate,go}}/>;
 if(route==='purchase-new')return <PurchaseEditor {...{entity,business,cache,draft,setDraft,mutate,go}}/>;
 if(['purchase-detail','purchase-receipt','purchase-payment'].includes(route))return <PurchaseDetail {...{route,entity,business,draft,setDraft,mutate,go}}/>;
 return <Empty>页面未找到</Empty>;
}
