import {escapeHtml as e} from './collaboration-ui.mjs';
/** Render actual, deduplicated images with an inline thumbnail selector. */
export function renderProductGallery(product,selected,assets,key){
 const images=[...new Set([product.image,...(Array.isArray(product.images)?product.images:[])].filter(image=>typeof image==='string'&&image))];
 const active=images.includes(selected)?selected:images[0];
 return `<div class="card card-body product-gallery" data-product-gallery><div class="product-thumbnails" role="group" aria-label="商品图片">${images.map((image,index)=>`<button type="button" data-action="gallery" data-key="${e(key)}" data-image="${e(image)}" aria-label="商品图片 ${index+1}" aria-pressed="${image===active}"><img src="${e(assets[image]||'')}" alt="" loading="lazy"></button>`).join('')}</div><div class="product-main-stage">${active?`<img data-product-main src="${e(assets[active]||'')}" alt="${e(product.name)}">`:'<span class="muted">暂无商品图片</span>'}</div></div>`;
}
/** Keep the rating beside the name and wrap it below long titles. */
export function renderProductHeading(product){return `<div class="product-title-row"><h2 class="detail-hero-title">${e(product.name)} · Thoughtfully designed for your everyday life</h2><span class="product-rating" ${Number.isFinite(product.rating)?`aria-label="商品评分 ${e(product.rating)}，满分5分"`:''}>${Number.isFinite(product.rating)?`<span class="stars" aria-hidden="true">★★★★★</span><span>${e(product.rating)} / 5</span>`:'暂无评分'}</span></div>`;}
