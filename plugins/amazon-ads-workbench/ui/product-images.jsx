import React from 'react';
import atlas from '../assets/demo-products.png';
import { money } from './components.jsx';
const positions={'bottle-black':'0% 0%','bottle-blue':'100% 0%','bin-gray':'0% 100%','bottle-white':'100% 100%'};
export function ProductImage({product,large=false,t}) {
  const position=positions[product.imageKey];
  return position?<span role="img" aria-label={product.name || product.asin} className={'ads-product-photo'+(large?' ads-product-photo-large':'')}
    style={{backgroundImage:`url("${atlas}")`,backgroundPosition:position}}/>:<span className="ads-photo-missing">{product.asin || t("图片待补充")}</span>;
}
export function ProductImages({products,role,t,onInspect}) {
  return <div className="ads-image-gallery">{products.length?products.map(product=><button type="button" key={(product.storeId || '')+'/'+product.asin+'/'+product.sku} className="ads-image-button" aria-label={t('查看图片')+' · '+t(role)+' · '+product.asin}
    onClick={()=>onInspect({...product,productRole:role})}><ProductImage product={product} t={t}/><span>{product.asin}</span><small>{product.sku || t('定投目标')}</small></button>):<span className="ads-cell-sub">{t('尚未添加推广商品')}</span>}</div>;
}
export function ProductDetails({product,t}) {
  return <div className="ads-product-detail"><ProductImage product={product} large t={t}/><div><span className="ads-tag">{t(product.productRole)}</span><h2>{product.name || product.asin}</h2>
    <dl><dt>ASIN</dt><dd>{product.asin}</dd><dt>SKU</dt><dd>{product.sku || t('目标商品，无本店SKU')}</dd><dt>{product.live?t("售价"):t('示例售价')}</dt><dd>{product.price?money(product.price,product.currency || 'USD'):t('未提供')}</dd><dt>{product.live?t("评分"):t('示例评分')}</dt><dd>{product.rating?`${product.rating} / 5 · ${product.reviews} ${t('条评价')}`:t('未提供')}</dd></dl>
    <p className="ads-small ads-muted">{product.live?t("商品图片、售价与库存需接入商品资料来源，当前未提供。"):t('演示商品图和商品资料，不代表真实ASIN信息。')}</p></div></div>;
}
