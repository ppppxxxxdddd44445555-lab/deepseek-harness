/** Pointer and keyboard resizing for one open AI workspace; never persists widths. */
export function mountAISplitter(root){
 const view=root.ownerDocument.defaultView,controller=new view.AbortController(),options={signal:controller.signal};
 let workspace,handle,ratio=null,drag=null;
 const observer=new view.ResizeObserver(()=>paint());
 function geometry(){
  if(!workspace||!handle||view.getComputedStyle(handle).display==='none')return null;
  const rect=workspace.getBoundingClientRect(),style=view.getComputedStyle(workspace);
  const available=rect.width-handle.getBoundingClientRect().width,min=Number.parseFloat(style.getPropertyValue('--ai-chat-min')),max=available-Number.parseFloat(style.getPropertyValue('--ai-results-min'));
  return max>=min?{left:rect.left,available,min,max}:null;
 }
 const clamp=(value,g)=>Math.min(g.max,Math.max(g.min,value));
 function paint(){
  const g=geometry();if(!g)return;
  if(ratio!==null)workspace.style.setProperty('--ai-chat-width',clamp(g.available*ratio,g)+'px');
  const width=workspace.querySelector('.chat-panel').getBoundingClientRect().width;
  handle.setAttribute('aria-valuemin',String(Math.round(g.min)));
  handle.setAttribute('aria-valuemax',String(Math.round(g.max)));
  handle.setAttribute('aria-valuenow',String(Math.round(width)));
  handle.setAttribute('aria-valuetext',`对话区 ${Math.round(width/g.available*100)}%`);
 }
 function setWidth(width,g){ratio=clamp(width,g)/g.available;paint();}
 function stop(){
  const previous=drag;drag=null;root.classList.remove('ai-split-dragging');
  if(previous){delete previous.handle.dataset.dragging;if(previous.handle.hasPointerCapture(previous.id))previous.handle.releasePointerCapture(previous.id);}
 }
 function reset(){stop();ratio=null;workspace?.style.removeProperty('--ai-chat-width');paint();}
 root.addEventListener('pointerdown',event=>{
  if(event.button!==0||!event.isPrimary||event.target.closest('[data-ai-splitter]')!==handle)return;
  const g=geometry();if(!g)return;
  stop();event.preventDefault();handle.focus({preventScroll:true});
  drag={id:event.pointerId,handle,offset:event.clientX-g.left-workspace.querySelector('.chat-panel').getBoundingClientRect().width};
  handle.setPointerCapture(event.pointerId);handle.dataset.dragging='true';root.classList.add('ai-split-dragging');
 },options);
 root.addEventListener('pointermove',event=>{if(drag?.id!==event.pointerId)return;const g=geometry();if(g){event.preventDefault();setWidth(event.clientX-g.left-drag.offset,g);}else stop();},options);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,event=>{if(drag?.id===event.pointerId)stop();},options);
 root.addEventListener('dblclick',event=>{if(event.target.closest('[data-ai-splitter]')===handle){event.preventDefault();reset();}},options);
 root.addEventListener('keydown',event=>{
  if(event.target!==handle)return;
  if(['Enter','Escape'].includes(event.key)){event.preventDefault();reset();return;}
  const g=geometry();if(!g)return;
  const width=workspace.querySelector('.chat-panel').getBoundingClientRect().width,step=event.shiftKey?48:16;
  const next={ArrowLeft:width-step,ArrowRight:width+step,Home:g.min,End:g.max}[event.key];
  if(next!==undefined){event.preventDefault();setWidth(next,g);}
 },options);
 view.addEventListener('blur',stop,options);
 return {
  refresh(){
   const next=root.querySelector('.ai-view .workspace');
   if(next!==workspace){stop();observer.disconnect();workspace=next;handle=workspace?.querySelector('[data-ai-splitter]');if(workspace)observer.observe(workspace);else ratio=null;}
   paint();
  },
  reset,
  dispose(){stop();observer.disconnect();controller.abort();},
 };
}
