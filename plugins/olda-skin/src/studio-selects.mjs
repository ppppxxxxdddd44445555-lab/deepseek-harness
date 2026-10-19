import {readFile} from 'node:fs/promises';

/** Localized secondary labels for Content Studio dropdowns. */
export const studioSelectCopy={zh:{configured:'已配置',missing:'需配置密钥'},en:{configured:'Configured',missing:'API key required'}};

/**
 * Own enhanced selects and one top-layer menu for a mounted Content Studio.
 * @param root - Studio shadow root.
 * @param view - Owning browser window.
 * @param models - Read the current model directory.
 * @param copy - Localized model-status labels.
 * @param css - Theme-based dropdown stylesheet.
 * @returns Mount refresh and complete listener/menu cleanup.
 */
export function createStudioSelects(root,view,models,copy,css){
  const document=root.ownerDocument,style=document.createElement('style');style.textContent=css;root.append(style);
  let opened;
  const nativeByKey=new Map();
  const close=(focus=false)=>{
    if(!opened)return;
    const {popup,trigger}=opened;opened=undefined;
    if(popup.matches(':popover-open'))popup.hidePopover();popup.remove();trigger.setAttribute('aria-expanded','false');
    if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});
  };
  const label=select=>select.getAttribute('aria-label')||select.name||select.closest('label')?.querySelector('span')?.textContent||select.options[0]?.textContent||'';
  const title=(select,option)=>models().find(m=>m.id===option?.value)?.name||option?.textContent||label(select);
  const summary=(select,trigger)=>{const value=title(select,select.selectedOptions[0]);trigger.querySelector('.studio-select-label').textContent=value;trigger.title=value;trigger.disabled=select.disabled;};
  const position=()=>{
    if(!opened)return;
    const {popup,trigger}=opened;
    const rect=trigger.getBoundingClientRect(),width=Math.min(Math.max(rect.width,280),view.innerWidth-16);
    if(!trigger.isConnected||rect.bottom<8||rect.top>view.innerHeight-8||rect.right<8||rect.left>view.innerWidth-8){close();return;}
    const below=view.innerHeight-rect.bottom-16,above=rect.top-16,down=below>=Math.min(popup.scrollHeight,320)||below>=above;
    popup.style.width=width+'px';popup.style.maxHeight=Math.max(40,Math.min(380,down?below:above))+'px';
    popup.style.left=Math.max(8,Math.min(rect.left,view.innerWidth-width-8))+'px';
    popup.style.top=(down?rect.bottom+6:Math.max(8,rect.top-popup.getBoundingClientRect().height-6))+'px';
  };
  const open=trigger=>{
    if(root.querySelector('.oldaai-root')?.dataset.busy==='true')return;
    if(opened?.trigger===trigger){close(true);return;}
    close();
    const select=nativeByKey.get(trigger.dataset.studioSelectKey);if(!select||select.disabled)return;
    const popup=document.createElement('div');popup.className='studio-select-popup';popup.popover='manual';popup.id='studio-select-list';popup.setAttribute('role','listbox');popup.setAttribute('aria-label',label(select));
    const heading=document.createElement('p');heading.className='studio-select-title';heading.textContent=label(select);popup.append(heading);
    for(const option of select.options){
      if(!option.value&&['package-image-model','package-video-model'].includes(select.dataset.input))continue;
      const item=document.createElement('button');item.type='button';item.className='studio-select-option';item.setAttribute('role','option');item.setAttribute('aria-selected',String(option.selected));item.tabIndex=-1;item.dataset.value=option.value;item.disabled=option.disabled||option.parentElement?.disabled===true;
      const name=document.createElement('span');name.textContent=title(select,option);item.append(name);
      const model=models().find(m=>m.id===option.value);
      if(model){const detail=document.createElement('small');detail.textContent=(model.connectionName||model.provider)+' · '+(model.configured?copy.configured:copy.missing);item.append(detail);}
      popup.append(item);
    }
    root.querySelector('.oldaai-root').append(popup);popup.showPopover();
    opened={popup,trigger,select,query:'',typedAt:0};trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',popup.id);
    position();
    (popup.querySelector('[aria-selected="true"]:not(:disabled)')||popup.querySelector('[role="option"]:not(:disabled)'))?.focus({preventScroll:true});
  };
  const choose=item=>{
    if(!opened||item.disabled||root.querySelector('.oldaai-root')?.dataset.busy==='true')return;
    const {select,trigger}=opened;const value=item.dataset.value;close(true);
    if(select.value===value)return;
    select.value=value;summary(select,trigger);
    select.dispatchEvent(new view.Event('change',{bubbles:true}));
  };
  const click=event=>{
    const trigger=event.target.closest('[data-studio-select-key]'),option=event.target.closest('.studio-select-option');
    if(!trigger&&!option)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(trigger)open(trigger);else choose(option);
  };
  const keydown=event=>{
    const trigger=event.target.closest('[data-studio-select-key]');
    if(!opened){if(trigger&&['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();open(trigger);}return;}
    if(!opened.popup.contains(event.target)&&!trigger)return;
    event.stopImmediatePropagation();
    if(event.key==='Escape'){event.preventDefault();close(true);return;}
    if(event.key==='Tab'){close(true);return;}
    const choices=[...opened.popup.querySelectorAll('[role="option"]:not(:disabled)')],at=choices.indexOf(root.activeElement);
    if(['Enter',' '].includes(event.key)){event.preventDefault();if(at>=0)choose(choices[at]);return;}
    let next;
    if(event.key==='ArrowDown')next=choices[(at+1)%choices.length];
    else if(event.key==='ArrowUp')next=choices[(at-1+choices.length)%choices.length];
    else if(event.key==='Home')next=choices[0];else if(event.key==='End')next=choices.at(-1);
    else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){const now=view.performance.now();opened.query=(now-opened.typedAt>700?'':opened.query)+event.key.toLocaleLowerCase();opened.typedAt=now;next=choices.find(c=>c.textContent.toLocaleLowerCase().startsWith(opened.query));}
    if(next){event.preventDefault();next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});}
  };
  const outside=event=>{if(opened&&!event.composedPath().includes(opened.popup)&&!event.composedPath().includes(opened.trigger))close();};
  const scrolled=event=>{if(opened&&!opened.popup.contains(event.target))position();};
  const resized=()=>close();
  root.addEventListener('click',click);root.addEventListener('keydown',keydown);root.addEventListener('scroll',scrolled,true);document.addEventListener('pointerdown',outside,true);view.addEventListener('resize',resized);
  return {
    enhance(){
      close();nativeByKey.clear();
      for(const [index,select]of [...root.querySelectorAll('select')].entries()){
        const key='studio-select-'+index;nativeByKey.set(key,select);
        let trigger=select.nextElementSibling;
        if(!trigger?.matches('.studio-select-trigger')){
          trigger=document.createElement('button');trigger.type='button';trigger.className='studio-select-trigger';trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
          const text=document.createElement('span');text.className='studio-select-label';trigger.append(text);
          const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');arrow.setAttribute('viewBox','0 0 24 24');arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<path d="m5 9 7 7 7-7"/>';trigger.append(arrow);select.after(trigger);
        }
        trigger.dataset.studioSelectKey=key;trigger.setAttribute('aria-label',label(select));trigger.classList.toggle('studio-select-model',select.dataset.input==='package-image-model'||select.dataset.input==='package-video-model');
        trigger.querySelector('.studio-select-label').id=key+'-value';trigger.setAttribute('aria-describedby',key+'-value');
        select.hidden=true;select.tabIndex=-1;select.setAttribute('aria-hidden','true');summary(select,trigger);
      }
    },
    dispose(){close();nativeByKey.clear();root.removeEventListener('click',click);root.removeEventListener('keydown',keydown);root.removeEventListener('scroll',scrolled,true);document.removeEventListener('pointerdown',outside,true);view.removeEventListener('resize',resized);style.remove();},
  };
}

/**
 * Enhance the pinned client’s selects after existing controls mount.
 * @param source - Content Studio client after its other adapters.
 * @returns Client source with instance-owned dropdown lifecycle and focus retention.
 */
export async function patchStudioSelects(source){
  const css=await readFile(new URL('./studio-selects.css',import.meta.url),'utf8');
  const replace=(from,to)=>{if(source.split(from).length!==2)throw new Error('Studio dropdown anchor differs: '+from);source=source.replace(from,to);};
  replace('async function mountStudio(host,',`const createStudioSelects=${createStudioSelects.toString()};\nasync function mountStudio(host,`);
  replace('signal: parentSignal } = {})','signal: parentSignal, selectCopy = '+JSON.stringify(studioSelectCopy.zh)+' } = {})');
  replace('  const actions = createActions(',`  const dropdowns=createStudioSelects(shadow,realWindow,()=>controller.capabilities.models||[],selectCopy,${JSON.stringify(css)});\n  cleanups.push(()=>dropdowns.dispose());\n  const actions = createActions(`);
  replace('    ...actions,','    ...actions,\n    enhanceSelects:()=>dropdowns.enhance(),');
  replace('  function render(){if(bridge.deferRender())return;','  function render(){if(bridge.deferRender())return;\n    const dropdownFocus=document.activeElement?.dataset.studioSelectKey;');
  replace('  bridge.afterRender();','  bridge.afterRender();bridge.enhanceSelects();\n    if(dropdownFocus)document.querySelector(\'[data-studio-select-key="\'+dropdownFocus+\'"]\')?.focus({preventScroll:true});');
  replace(";setTimeout(()=>document.querySelector('.modal input,.modal button,.modal select')?.focus(),20);",";bridge.enhanceSelects();setTimeout(()=>document.querySelector('.modal input,.modal button,.modal select')?.focus(),20);");
  replace("document.getElementById('modal-root').innerHTML='';modalFocus?.focus?.();","document.getElementById('modal-root').innerHTML='';bridge.enhanceSelects();modalFocus?.focus?.();");
  replace("      const panelId = 'oldaai-content-studio';",`      const panelId = 'oldaai-content-studio';\n      ctx.effect(()=>ctx.locale.register('oldaai.selects',${JSON.stringify(studioSelectCopy)}),'oldaai.selects.locale');`);
  replace('mountStudio(ref.current, { call, signal: abort.signal,',"mountStudio(ref.current, { call, signal: abort.signal, selectCopy:{configured:ctx.locale.bind('oldaai.selects')('configured'),missing:ctx.locale.bind('oldaai.selects')('missing')},");
  return source;
}
