import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {renderProductGallery,renderProductHeading} from '../src/product-gallery.mjs';
test('gallery shows unique actual images and marks the selected thumbnail',()=>{
 const product={name:'水杯',image:'cup.png',images:['cup.png','side.png']};
 const d=new JSDOM(renderProductGallery(product,'side.png',{'cup.png':'cup-url','side.png':'side-url'},'pd-p1gallery')).window.document;
 assert.equal(d.querySelectorAll('[data-action="gallery"]').length,2);
 assert.equal(d.querySelector('[data-product-main]').getAttribute('src'),'side-url');
 assert.equal(d.querySelector('[aria-pressed="true"]').dataset.image,'side.png');
 assert.equal(d.querySelector('.stars'),null);
 const single=new JSDOM(renderProductGallery({name:'水杯',image:'cup.png'},'old.png',{'cup.png':'cup-url'},'gallery')).window.document;
 assert.equal(single.querySelectorAll('[data-action="gallery"]').length,1);assert.equal(single.querySelector('[data-product-main]').getAttribute('src'),'cup-url');
});
test('rating belongs beside the product heading and missing ratings remain explicit',()=>{
 const d=new JSDOM(renderProductHeading({name:'水杯',rating:4.5})).window.document;
 assert.match(d.querySelector('.product-title-row').textContent,/水杯.*4.5 \/ 5/);assert.equal(d.querySelectorAll('h2').length,1);
 assert.match(renderProductHeading({name:'新品'}),/暂无评分/);
});
