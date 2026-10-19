/** Theme native form controls without replacing their values, validation or change handlers.
 * @param {HTMLElement} root Plugin element containing dynamic forms and modal dialogs.
 * @returns {{dispose: function(): void}} Releases popovers, observers and form adapters.
 */
export function mountControls(root){
 const doc=root.ownerDocument,view=doc.defaultView,abort=new view.AbortController(),items=new Map();
 let disposed=false,serial=0;
 const make=(tag,cls,text)=>{const node=doc.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const button=(cls,text)=>{const node=make('button',cls,text);node.type='button';return node;};
 const label=n=>n.getAttribute('aria-label')||n.closest('label')?.querySelector(':scope>span:not(.cw-control)')?.textContent.trim()||[...n.closest('label')?.childNodes||[]].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||n.name||'选择';
 const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:abort.signal});
 function enhance(native){
  const date=native.type==='date',original={tabindex:native.getAttribute('tabindex'),hidden:native.getAttribute('aria-hidden')};
  const wrap=make('span','cw-control'),trigger=button('cw-control-trigger'),caption=make('span','cw-control-value');
  const arrow=make('span','cw-control-icon'),menu=make('div',`cw-popover ${date?'cw-calendar':'cw-select-menu'}`);
  arrow.innerHTML=`<svg viewBox="0 0 24 24"><path d="${date?'M5 5h14v15H5zM8 3v4M16 3v4M5 10h14':'m7 10 5 5 5-5'}"/></svg>`;
  menu.id=`cw-picker-${++serial}`;menu.setAttribute('popover','auto');menu.setAttribute('role',date?'dialog':'listbox');
  menu.setAttribute('aria-label',label(native));trigger.setAttribute('aria-label',label(native));
  trigger.setAttribute('aria-haspopup',date?'dialog':'listbox');trigger.setAttribute('aria-controls',menu.id);
  if(!date)trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-expanded','false');arrow.setAttribute('aria-hidden','true');trigger.append(caption,arrow);
  native.before(wrap);wrap.append(native,trigger,menu);native.classList.add('cw-native-control');
  native.setAttribute('tabindex','-1');native.setAttribute('aria-hidden','true');
  let opened=false,month,chosen,activeIndex=0,query='';
  function sync(){
   const text=date?native.value.replaceAll('-','/')||'年 / 月 / 日':native.selectedOptions[0]?.textContent||'请选择';
   if(caption.textContent!==text)caption.textContent=text;
   if(trigger.disabled!==native.disabled)trigger.disabled=native.disabled;
   const invalid=native.getAttribute('aria-invalid')||'false';
   if(trigger.getAttribute('aria-invalid')!==invalid)trigger.setAttribute('aria-invalid',invalid);
  }
  function close(focus=false){
   if(opened){opened=false;menu.hidePopover();trigger.setAttribute('aria-expanded','false');}
   if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});
  }
  function position(){
   const rect=trigger.getBoundingClientRect(),width=view.innerWidth,height=view.innerHeight;
   const available=Math.max(rect.top,height-rect.bottom)-16;
   menu.style.minWidth=date?'':`${Math.min(rect.width,width-16)}px`;
   menu.style.maxHeight=`${Math.max(80,available)}px`;
   const box=menu.getBoundingClientRect();
   menu.style.left=`${Math.max(8,Math.min(rect.left,width-box.width-8))}px`;
   menu.style.top=`${rect.bottom+box.height+12<=height?rect.bottom+6:Math.max(8,rect.top-box.height-6)}px`;
  }
  function commit(value){
   native.value=value;sync();close(true);
   native.dispatchEvent(new view.Event('input',{bubbles:true}));
   native.dispatchEvent(new view.Event('change',{bubbles:true}));
  }
  function selectList(){
   menu.replaceChildren();query='';
   if(native.options.length>10){
    const search=make('input','cw-option-search');search.type='search';search.placeholder='搜索选项';search.setAttribute('aria-label','搜索选项');
    menu.append(search);search.addEventListener('input',()=>{query=search.value.toLocaleLowerCase();for(const node of menu.querySelectorAll('[role=option]'))node.hidden=!node.textContent.toLocaleLowerCase().includes(query);});
   }
   for(const option of native.options){
    if(option.hidden)continue;
    const row=button('cw-option'),text=make('span','',option.textContent),check=make('span','cw-option-check',option.selected?'✓':'');
    row.setAttribute('role','option');row.setAttribute('aria-selected',String(option.selected));row.tabIndex=-1;
    row.disabled=option.disabled||option.parentElement.disabled===true;check.setAttribute('aria-hidden','true');row.append(text,check);
    row.addEventListener('click',()=>commit(option.value));menu.append(row);
   }
   activeIndex=Math.max(0,[...menu.querySelectorAll('[role=option]:not(:disabled)')].findIndex(n=>n.getAttribute('aria-selected')==='true'));
  }
  function calendar(){
   menu.replaceChildren();
   const head=make('div','cw-calendar-head'),prev=button('cw-month-arrow','‹'),next=button('cw-month-arrow','›');
   prev.setAttribute('aria-label','上个月');next.setAttribute('aria-label','下个月');
   const title=make('span','',`${month.getUTCFullYear()}年${month.getUTCMonth()+1}月`);
   head.append(prev,title,next);menu.append(head);
   const weekdays=make('div','cw-calendar-week');for(const day of ['日','一','二','三','四','五','六'])weekdays.append(make('span','',day));menu.append(weekdays);
   const grid=make('div','cw-calendar-grid'),year=month.getUTCFullYear(),index=month.getUTCMonth();
   const first=new Date(Date.UTC(year,index,1)),start=1-first.getUTCDay();
   const count=Math.ceil((first.getUTCDay()+new Date(Date.UTC(year,index+1,0)).getUTCDate())/7)*7;
   for(let day=start;day<start+count;day++){
    const current=new Date(Date.UTC(year,index,day)),value=current.toISOString().slice(0,10),cell=button('cw-day',String(current.getUTCDate()));
    cell.dataset.date=value;cell.setAttribute('aria-label',value);cell.setAttribute('aria-pressed',String(chosen===value));
    if(current.getUTCMonth()!==index)cell.classList.add('cw-other-month');
    cell.disabled=!!(native.min&&value<native.min||native.max&&value>native.max);
    cell.addEventListener('click',()=>{chosen=value;for(const node of grid.children)node.setAttribute('aria-pressed',String(node===cell));});grid.append(cell);
   }
   menu.append(grid);
   const foot=make('div','cw-calendar-footer'),reset=button('btn','重置'),confirm=button('btn primary','确定');
   reset.addEventListener('click',()=>commit(''));confirm.addEventListener('click',()=>{if(chosen)commit(chosen);});foot.append(reset,confirm);menu.append(foot);
   prev.addEventListener('click',()=>{month=new Date(Date.UTC(year,index-1,1));calendar();position();});
   next.addEventListener('click',()=>{month=new Date(Date.UTC(year,index+1,1));calendar();position();});
  }
  function open(){
   if(trigger.disabled)return;
   for(const item of items.values())if(item.native!==native)item.close();
   if(date){chosen=native.value;const now=chosen?new Date(chosen+'T00:00:00Z'):new Date();month=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1));calendar();}else selectList();
   menu.showPopover();opened=true;trigger.setAttribute('aria-expanded','true');position();
  }
  listen(trigger,'click',event=>{event.preventDefault();opened?close():open();});
  listen(menu,'click',event=>event.stopPropagation());
  listen(menu,'toggle',event=>{if(event.newState==='closed'){opened=false;trigger.setAttribute('aria-expanded','false');}});
  listen(native,'change',sync);
  listen(native,'focus',()=>trigger.focus({preventScroll:true}));
  listen(native,'invalid',event=>{event.preventDefault();trigger.setAttribute('aria-invalid','true');trigger.focus();});
  function keyboard(event){
   if(event.key==='Escape'&&opened){event.preventDefault();event.stopPropagation();close(true);return;}
   if(event.key==='Tab'&&opened&&!date){close(true);return;}
   if(date&&event.key==='ArrowDown'&&event.target===trigger){event.preventDefault();if(!opened)open();menu.querySelector('[aria-pressed=true]')?.focus();return;}
   if(date&&event.target.matches('.cw-day')&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();const days=[...menu.querySelectorAll('.cw-day')],delta={ArrowDown:7,ArrowUp:-7,ArrowLeft:-1,ArrowRight:1}[event.key];
    const next=days[days.indexOf(event.target)+delta];if(next&&!next.disabled)next.focus();return;
   }
   if(!date&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
    event.preventDefault();event.stopPropagation();if(!opened)open();
    const rows=[...menu.querySelectorAll('[role=option]:not(:disabled)')].filter(n=>!n.hidden);
    const focused=rows.indexOf(doc.activeElement);
    activeIndex=event.key==='Home'?0:event.key==='End'?rows.length-1:Math.max(0,Math.min(rows.length-1,(focused<0?activeIndex:focused)+(event.key==='ArrowDown'?1:-1)));
    rows[activeIndex]?.focus({preventScroll:true});rows[activeIndex]?.scrollIntoView?.({block:'nearest'});
   }
  }
  listen(trigger,'keydown',keyboard);listen(menu,'keydown',keyboard);
  const adapter={native,wrap,trigger,menu,sync,close,isOpen:()=>opened,dispose(){
   close();menu.remove();trigger.remove();native.classList.remove('cw-native-control');
   for(const [name,value] of [['tabindex',original.tabindex],['aria-hidden',original.hidden]])value===null?native.removeAttribute(name):native.setAttribute(name,value);
   if(wrap.isConnected)wrap.replaceWith(native);
  }};items.set(native,adapter);sync();
 }
 function scan(){
  if(disposed)return;
  for(const [native,item] of items)if(!root.contains(native)){item.dispose();items.delete(native);}
  for(const native of root.querySelectorAll('select:not([multiple]),input[type=date]')){
   if(native.closest('.creator-native'))continue;
   if(!items.has(native))enhance(native);else items.get(native).sync();
  }
 }
 const observer=new view.MutationObserver(scan);scan();
 observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-invalid','selected','value']});
 const closeAll=()=>{for(const item of items.values())item.close();};
 root.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const active=[...items.values()].find(item=>item.isOpen());
  if(active){event.preventDefault();event.stopImmediatePropagation();active.close(true);}
 },{capture:true,signal:abort.signal});
 listen(view,'resize',closeAll);
 root.addEventListener('scroll',event=>{if(!event.target.closest?.('.cw-popover'))closeAll();},{capture:true,signal:abort.signal});
 return {dispose(){if(disposed)return;disposed=true;observer.disconnect();abort.abort();for(const item of items.values())item.dispose();items.clear();}};
}
