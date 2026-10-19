// External capabilities deliberately have a deterministic, offline provider.
export function trendRows(product,view={},cumulative=false){
 const end=Date.parse(view.filters?.dateTo||view.dateTo||'2026-10-17');
 const from=view.filters?.dateFrom?Date.parse(view.filters.dateFrom):end-((Number(view.period)||28)-1)*864e5;
 if(!Number.isFinite(end)||!Number.isFinite(from)||from>end)throw Error('统计日期无效');
 const days=Math.min(366,Math.round((end-from)/864e5)+1);let total=0;
 return Array.from({length:days},(_,i)=>{
  const time=from+i*864e5,day=Math.round(time/864e5),base=product.sales/28;
  const sales=Math.max(0,Math.round(base*(.4+Math.abs(Math.sin((day+Number(product.id.replace(/\D/g,'')))*.73))*1.2)));
  total+=sales;return {日期:new Date(time).toISOString().slice(0,10),销量:cumulative?total:sales,销售额:Math.round((cumulative?total:sales)*product.price*100)/100};
 });
}
export function simulate(db,p){
 if(p.kind==='translation')return {keyword:({'portable water bottle':'补水杯','pet water fountain':'饮水机','mini cooking pot':'电煮锅'})[String(p.keyword||'').toLowerCase()]||p.keyword||'portable water bottle',provider:'simulated'};
 if(p.kind==='image-search')return {products:db.products.slice(0,6).map((p,i)=>({...p,similarity:98-i*3})),provider:'simulated'};
 if(p.kind==='review-translation')return {text:'产品品质符合预期，适合日常使用，整体体验良好。（预设翻译示例）',provider:'simulated'};
 throw Error('未知模拟能力');
}
