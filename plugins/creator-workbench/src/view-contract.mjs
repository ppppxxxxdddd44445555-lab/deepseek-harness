export function validateView(p){
 if(!p||typeof p!=='object')throw Error('界面请求无效');
 if(!/^(dashboard|store-products|ai-creators|co(?:\/(?:list|void))?|creators\/[0-5]|products\/[0-4]|creator-detail\/[\w-]+|product-detail\/[\w-]+)$/.test(p.route||'dashboard'))throw Error('页面不存在');
 const views=p.views||{};
 if(typeof views!=='object'||Array.isArray(views)||Object.keys(views).length>150)throw Error('筛选状态无效');
 for(const v of Object.values(views)){
  if(!v||typeof v!=='object')throw Error('筛选状态无效');
  if(v.size!==undefined&&(!Number.isInteger(v.size)||v.size<1||v.size>1000))throw Error('分页范围无效');
  if(v.page!==undefined&&(!Number.isInteger(v.page)||v.page<1))throw Error('页码无效');
  for(const [a,b] of [['dateFrom','dateTo'],['createdFrom','createdTo'],['publishedFrom','publishedTo']]){
   const f=v.filters||{};if(f[a]&&f[b]&&f[a]>f[b])throw Error('开始日期不能晚于结束日期');
  }
 }
 if(p.ui?.expanded&&(!Array.isArray(p.ui.expanded)||p.ui.expanded.length>1000))throw Error('展开记录状态无效');
 if(p.ui?.aiPane!==undefined&&!['chat','results'].includes(p.ui.aiPane))throw Error('工作区显示状态无效');
 if(p.ui?.canGoBack!==undefined&&typeof p.ui.canGoBack!=='boolean')throw Error('返回状态无效');
 const preview=p.ui?.aiPreview;
 if(preview!=null){
  if(typeof preview!=='object'||Array.isArray(preview)||typeof preview.shopId!=='string')throw Error('示例预览状态无效');
  if(preview.page!==undefined&&(!Number.isInteger(preview.page)||preview.page<1||preview.page>2))throw Error('示例页码无效');
  if(preview.tab!==undefined&&!['all','saved'].includes(preview.tab))throw Error('示例列表无效');
  if(preview.sort!==undefined&&!['recommended','followers','gmv','engagement'].includes(preview.sort))throw Error('示例排序无效');
  if(preview.selectedIds!==undefined&&(!Array.isArray(preview.selectedIds)||preview.selectedIds.length>12||preview.selectedIds.some(id=>typeof id!=='string'||!/^ai-example-(?:[1-9]|1[0-2])$/.test(id))))throw Error('示例选择无效');
  if(preview.evidenceId!==undefined&&(typeof preview.evidenceId!=='string'||!/^ai-example-(?:[1-9]|1[0-2])$/.test(preview.evidenceId)))throw Error('示例依据无效');
 }
}
