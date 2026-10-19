/**
 * Retain image/video form scroll positions across committed same-page renders.
 * @param source - Pinned Content Studio client source.
 * @returns Client source that restores existing scrollers after the DOM and controls mount.
 */
export function patchImageScroll(source) {
  const replace=(from,to)=>{
    if(source.split(from).length!==2)throw new Error('Image scroll integration anchor differs: '+from);
    source=source.replace(from,to);
  };
  replace('const route=routes.find(r=>r.id===id)||routes[0];Studio.route=route.id;',`const route=routes.find(r=>r.id===id)||routes[0];
    const formScroll=Studio.route===route.id&&['images','video'].includes(route.id)
      ? ['.oldaai-root','.is-config-scroll','.is-results-scroll','[data-info-field] textarea','.v-settings textarea'].map(selector=>{
          const element=document.querySelector(selector);
          return {selector,top:element?.scrollTop||0,left:element?.scrollLeft||0};
        }) : [];
    Studio.route=route.id;`);
  replace('  bridge.afterRender();}',`  bridge.afterRender();
    for(const saved of formScroll){
      const element=document.querySelector(saved.selector);
      if(element){element.scrollTop=saved.top;element.scrollLeft=saved.left;}
    }
  }`);
  return source;
}
