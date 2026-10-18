export function filterPurchaseProducts(products,{supplierId='',query='',category='',brandId='',supplierFilter=''}={}){
 const q=query.trim().toLowerCase();return products.filter(p=>!p.archivedAt&&p.status!=='停用'&&(!p.supplierId||p.supplierId===supplierId)&&(!supplierFilter||(supplierFilter==='unassigned'?!p.supplierId:p.supplierId===supplierFilter))&&(!category||p.category===category)&&(!brandId||p.brandId===brandId)&&(!q||[p.name,p.sku,p.barcode].some(v=>String(v||'').toLowerCase().includes(q))));
}
export function mergePurchaseItems(items,products,selectedIds,quantity=1,supplierId=''){
 const n=Number(quantity);if(!Number.isFinite(n)||n<=0)throw Error('批量采购数量必须为正数');
 const allowed=new Set(filterPurchaseProducts(products,{supplierId}).map(p=>p.id)),ids=new Set(selectedIds),seen=new Set(items.map(i=>i.sku)),next=[...items];
 for(const p of products)if(allowed.has(p.id)&&ids.has(p.id)&&!seen.has(p.sku)){next.push({sku:p.sku,quantity:n,price:p.quote??p.cost??0});seen.add(p.sku);}return next;
}
