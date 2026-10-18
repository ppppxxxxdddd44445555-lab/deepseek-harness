import {parseDelimited} from '../host/import.mjs';
export const supplierFields=['id','code','name','warehouse','contact','phone','email','address','scale','level','follow','settlement','settlementDescription','paymentMethod','bank','account','accountName','status','note'];
export function parseSupplierImport(text,business){
 const matrix=parseDelimited(text);if(matrix.length<2||matrix.length>1001)throw Error('请导入1至1000条供应商');
 const keys=matrix[0].map(k=>k.trim());if(keys.some(k=>!supplierFields.includes(k))||new Set(keys).size!==keys.length||!keys.includes('name'))throw Error('请使用供应商导入模板，必须包含name');
 const seen=new Set();return matrix.slice(1).map(cells=>{if(cells.length!==keys.length)throw Error('导入列数不一致');const input=Object.fromEntries(keys.map((k,i)=>[k,cells[i].trim()]));if(!input.name)throw Error('供应商名称不能为空');const old=(business.suppliers||[]).find(s=>input.id?s.id===input.id:input.code&&s.code===input.code),id=old?.id||input.id||crypto.randomUUID();if(seen.has(id)||input.code&&seen.has('code:'+input.code))throw Error('导入供应商重复');seen.add(id);if(input.code)seen.add('code:'+input.code);if(input.status&&!['启用','停用'].includes(input.status))throw Error('供应商状态无效');return {type:'upsert',collection:'suppliers',record:{...old,...input,id,status:input.status||old?.status||'启用'}};});
}
