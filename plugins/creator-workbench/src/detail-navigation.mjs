/** Keeps detail navigation aligned with the plugin's own scrolling content.
 * @param {HTMLElement} root Plugin scrolling element.
 * @param {object} options Receives the current section id for subsequent renders.
 * @returns {object} Navigation refresh and disposal methods.
 */
export function mountDetailNavigation(root,{onActive=()=>{}}={}){
 const view=root.ownerDocument.defaultView,controller=new view.AbortController(),options={signal:controller.signal};
 let nav,items=[],frame=0,current='';
 const observer=new view.ResizeObserver(()=>update());
 const inset=()=>nav.getBoundingClientRect().height+(root.querySelector('.site-header')?.getBoundingClientRect().height||0)+(root.querySelector('.detail-actions')?.getBoundingClientRect().height||0)+12;
 function select(id){
  for(const {link} of items){const active=link.dataset.scroll===id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
  if(current!==id){current=id;onActive(id);const link=items.find(item=>item.link.dataset.scroll===id)?.link;
   if(link&&link.offsetLeft<nav.scrollLeft)nav.scrollLeft=link.offsetLeft;
   else if(link&&link.offsetLeft+link.offsetWidth>nav.scrollLeft+nav.clientWidth)nav.scrollLeft=link.offsetLeft+link.offsetWidth-nav.clientWidth;
  }
 }
 function update(){
  root.style.setProperty('--cw-header-height',(root.querySelector('.site-header')?.getBoundingClientRect().height||0)+'px');
  root.style.setProperty('--cw-actions-height',(root.querySelector('.detail-actions')?.getBoundingClientRect().height||0)+'px');
  if(!nav||!items.length)return;
  const offset=inset();nav.parentElement.style.setProperty('--detail-anchor-offset',offset+'px');
  const threshold=root.getBoundingClientRect().top+offset+1;
  let active=items[0];for(const item of items)if(item.section.getBoundingClientRect().top<=threshold)active=item;
  if(root.scrollTop>0&&root.scrollTop+root.clientHeight>=root.scrollHeight-2)active=items.at(-1);
  select(active.link.dataset.scroll);
 }
 root.addEventListener('scroll',()=>{if(nav&&!frame)frame=view.requestAnimationFrame(()=>{frame=0;update();});},options);
 root.addEventListener('click',event=>{
  const link=event.target.closest('.detail-nav [data-scroll]'),item=items.find(item=>item.link===link);if(!item)return;
  event.preventDefault();select(link.dataset.scroll);
  const top=root.scrollTop+item.section.getBoundingClientRect().top-root.getBoundingClientRect().top-inset();
  root.scrollTo({top:Math.max(0,top),behavior:view.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 },options);
 return {
  refresh(){
   const next=root.querySelector('.detail-nav');
   if(next!==nav){nav=next;current='';}observer.disconnect();for(const el of [nav,root.querySelector('.site-header'),root.querySelector('.detail-actions')])if(el)observer.observe(el);
   const sections=[...root.querySelectorAll('.detail-section[id]')];
   items=nav?[...nav.querySelectorAll('[data-scroll]')].map(link=>({link,section:sections.find(section=>section.id===link.dataset.scroll)})).filter(item=>item.section):[];
   update();
  },
  dispose(){controller.abort();observer.disconnect();if(frame)view.cancelAnimationFrame(frame);},
 };
}
