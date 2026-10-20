/** Extend the retained Client renderer without changing its native composer or model controls. */
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
/**
 * Apply the existing shared-product renderer integration.
 * @param source Built native renderer before shared-product controls.
 * @returns Renderer with shared-product labels and creation controls.
 */
export function patchSharedProductsClient(source) {
if(!source.includes('oldaai.sharedProducts')){
 const replace=(before,after)=>{if(source.split(before).length!==2)throw Error('Studio Client anchor differs: '+before.slice(0,70));source=source.replace(before,after);};
 replace('async function mountStudio(host, { call, fetcher =','async function mountStudio(host, { call, sharedCopy = {}, fetcher =');
 replace('const bridge = {\n    contentModels:', 'const bridge = {\n    sharedCopy,\n    contentModels:');
 replace("${btn('产品库 · 待接入','',false,'disabled title=\"产品库接入后，可同步产品与素材\"')}","${btn(state.options?.sharedMock?bridge.sharedCopy.catalog:'产品库 · 待接入','',false,state.options?.sharedMock?'disabled title=\"'+esc(bridge.sharedCopy.notice)+'\"':'disabled title=\"产品库接入后，可同步产品与素材\"')}");
 replace("${btn(ico('plus')+' 新建产品分组','product-assets-new-group')}","${state.options?.sharedMock?'':btn(ico('plus')+' 新建产品分组','product-assets-new-group')}");
 replace('<p class="product-assets-note">上传与创作素材可在产品内统一整理；未关联产品的素材保留在“未归类”中。</p>', '<p class="product-assets-note">${state.options?.sharedMock?esc(bridge.sharedCopy.notice):\'上传与创作素材可在产品内统一整理；未关联产品的素材保留在“未归类”中。\'}</p>');
 replace("ctx.effect(() => ctx.locale.register('oldaai.studio',", "ctx.effect(()=>ctx.locale.register('oldaai.sharedProducts',{zh:{catalog:'共享模拟商品库',notice:'模拟数据 · 商品基础资料由 ERP 维护，素材文件单独保存'},en:{catalog:'Shared mock product catalog',notice:'MOCK DATA · Maintain product basics in ERP; asset files are stored separately'}}),'oldaai.sharedProducts.locale');\n      ctx.effect(() => ctx.locale.register('oldaai.studio',");
 replace('mountStudio(ref.current, { call, signal:', "mountStudio(ref.current, { call, sharedCopy:{catalog:ctx.locale.bind('oldaai.sharedProducts')('catalog'),notice:ctx.locale.bind('oldaai.sharedProducts')('notice')}, signal:");
}
if(source.includes("${btn('产品库 · 待接入'"))throw Error('Shared product label patch missing');
return source;
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
 const path = new URL('../client.js', import.meta.url);
 await writeFile(path, patchSharedProductsClient(await readFile(path, 'utf8')));
 console.log('Studio Client shared-catalog labels and read-only creation controls verified.');
}
