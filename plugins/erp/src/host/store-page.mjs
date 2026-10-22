/** Fixed Amazon page inspection and confirmed single-field edits inside the selected Ziniao store. */
function inspectAmazonPage(maxPageChars) {
  const url=new URL(location.href);
  const seller=url.protocol==='https:'&&url.hostname==='sellercentral.amazon.com';
  const ads=url.protocol==='https:'&&url.hostname==='advertising.amazon.com';
  if(!seller&&!ads)return {page:{status:'unsupported',url:location.href,title:document.title,text:'',fields:[]},choices:[]};
  if(/\/ap\/(?:signin|cvf)|captcha/i.test(url.pathname)||document.querySelector('#captchacharacters'))return {page:{status:'login',url:location.href,title:document.title,text:'',fields:[]},choices:[]};
  const visible=el=>el.getClientRects().length>0;
  const label=el=>[el.getAttribute('aria-label'),...(el.labels||[])].filter(Boolean).map(x=>typeof x==='string'?x:x.textContent).join(' ').trim()||el.getAttribute('placeholder')||'';
  const controls=[...document.querySelectorAll('input[type="text"],input[type="number"],input:not([type]),textarea,select')].filter(el=>visible(el)&&!el.disabled&&!el.readOnly);
  const choices=[];
  for(const [index,el] of controls.entries()) {
    const name=label(el);let kind;
    if(seller&&/^(?:item name|product title|title|商品名称|商品标题|标题)\s*[:：*]?$/i.test(name))kind='title';
    if(seller&&/^(?:your price|price|standard price|售价|您的价格|价格)\s*[:：*]?(?:\s*\(?\$\)?)?$/i.test(name))kind='price';
    if(ads&&/^(?:daily budget|budget|每日预算|日预算|预算)\s*[:：*]?(?:\s*\(?\$\)?)?$/i.test(name))kind='budget';
    if(ads&&/^(?:default bid|bid|默认竞价|竞价)\s*[:：*]?(?:\s*\(?\$\)?)?$/i.test(name))kind='bid';
    if(ads&&el.tagName==='SELECT'&&/^(?:status|state|状态)\s*[:：*]?$/i.test(name))kind='status';
    if(!kind)continue;
    const root=el.closest('form,[role="dialog"],[role="row"],tr')||document;
    const buttons=[...root.querySelectorAll('button,input[type="submit"],[role="button"]')].filter(b=>visible(b)&&/^(?:save|save changes|save and finish|apply|保存|保存更改|保存并完成|应用)$/i.test((b.innerText||b.value||b.getAttribute('aria-label')||'').trim()));
    if(buttons.length!==1)continue;
    const context=(root===document?document.querySelector('h1')?.textContent:root.innerText||root.textContent)?.trim().slice(0,500)||document.title;
    const options=kind==='status'?[...el.options].filter(o=>/^(?:enabled|paused|active|启用|暂停|已启用|已暂停)$/i.test(o.textContent.trim())).map(o=>({value:o.value,label:o.textContent.trim()})):undefined;
    if(kind==='status'&&(!options?.length||!options.some(o=>o.value===el.value)))continue;
    const save=buttons[0];
    const field={id:`${kind}:${index}`,kind,label:name,value:el.value,context,signature:JSON.stringify([el.tagName,el.type,el.name,el.id,name,context,save.innerText||save.value]),...(options?{options}:{})};
    choices.push({field,el,save,root});
  }
  return {page:{status:'ready',url:location.href,title:document.title,text:(document.body?.innerText||'').slice(0,maxPageChars),fields:choices.map(x=>x.field)},choices};
}

function applyAmazonChange(change,inspect,maxPageChars) {
    const {page,choices}=inspect(maxPageChars);
    // Recheck the frozen target in the same browser evaluation before any input or click.
    const selected=choices.find(x=>x.field.id===change.field.id);
    if(page.status!=='ready'||location.href!==change.url||document.title!==change.title||!selected||JSON.stringify(selected.field)!==JSON.stringify(change.field))return {status:'changed'};
    const {el,save,root}=selected;
    if(save.disabled||save.getAttribute('aria-disabled')==='true')return {status:'changed'};
    const other=[...root.querySelectorAll('input[type="text"],input[type="number"],input[type="checkbox"],input[type="radio"],input[type="date"],input[type="email"],input[type="url"],input[type="tel"],input[type="search"],input:not([type]),textarea,select')].filter(x=>x!==el);
    if(other.some(x=>x.tagName==='SELECT'?[...x.options].some(o=>o.selected!==o.defaultSelected):['checkbox','radio'].includes(x.type)?x.checked!==x.defaultChecked:x.value!==x.defaultValue))return {status:'dirty'};
    const setter=Object.getOwnPropertyDescriptor(el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value')?.set;
    if(!setter)return {status:'changed'};
    setter.call(el,change.value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();
    if(el.value!==change.value)return {status:'changed'};
    if(el.form&&!el.form.checkValidity())return {status:'invalid'};
    save.click();
    return {status:'submitted'};
}

/** Return a fixed inspection script, or an atomic recheck-and-submit script for a server-owned proposal.
 * @param change Optional frozen proposal; omitting it performs no business writes.
 * @param maxPageChars Maximum visible text admitted to a page query; defaults to 20000 for standalone callers.
 * @returns JavaScript for the selected store page.
 */
export function storePageScript(change,maxPageChars=20000) {
  if(change)return `/* OLDA_APPLY_CONFIRMED */ JSON.stringify((${applyAmazonChange.toString()})(${JSON.stringify(change)},${inspectAmazonPage.toString()},${JSON.stringify(maxPageChars)}))`;
  return `JSON.stringify((${inspectAmazonPage.toString()})(${JSON.stringify(maxPageChars)}).page)`;
}
