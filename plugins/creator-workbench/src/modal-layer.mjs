/** Opens dialogs in the browser top layer and owns background scrolling while open.
 * @param {HTMLElement} root Plugin scrolling element containing its modal holder.
 * @returns {object} Disposal method that closes the dialog and releases scrolling.
 */
export function mountModalLayer(root){
 const view=root.ownerDocument.defaultView,holder=root.querySelector('#modal-root'),controller=new view.AbortController();
 let current=null,saved=null;
 function restore(focus=true){
  if(!saved)return;const previous=saved;saved=null;root.classList.remove('modal-active');root.scrollTop=previous.scroll;
  if(focus&&previous.focus?.isConnected)previous.focus.focus({preventScroll:true});
 }
 function sync(){
  const next=holder.querySelector('dialog.modal-overlay');
  if(!next){current=null;restore();return;}
  if(next===current)return;
  if(!saved){saved={scroll:root.scrollTop,focus:root.ownerDocument.activeElement};root.classList.add('modal-active');}
  current=next;if(next.open)next.close();next.showModal();
 }
 const observer=new view.MutationObserver(sync);observer.observe(holder,{childList:true});
 holder.addEventListener('cancel',event=>{event.preventDefault();event.target.querySelector('[data-action="close"]')?.click();},{capture:true,signal:controller.signal});
 sync();
 return {dispose(){observer.disconnect();controller.abort();if(current?.open)current.close();current=null;restore(false);}};
}
