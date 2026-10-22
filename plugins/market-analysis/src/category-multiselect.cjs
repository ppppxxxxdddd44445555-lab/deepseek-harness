'use strict';

module.exports=function createCategoryMultiSelect(React,Categories,Selection){
  const h=React.createElement;
  const copy=value=>JSON.parse(JSON.stringify(value));
  return function CategoryMultiSelect({t,region='US',value=[],onConfirm,onClose}){
    const dialog=React.useRef(null),searchInput=React.useRef(null),previousFocus=React.useRef(null);
    const closed=React.useRef(false),backdropPress=React.useRef(false),previousRegion=React.useRef(region);
    const [draft,setDraft]=React.useState(()=>copy(Selection.normalize(Array.isArray(value)?value:[],region)));
    const [browseId,setBrowseId]=React.useState(()=>draft[0]?.id || null);
    const [query,setQuery]=React.useState('');
    const [offset,setOffset]=React.useState(0);
    const [error,setError]=React.useState('');
    const msg=(key,fallback)=>{const result=t?.(key);return result&&result!==key?result:fallback;};
    const label=node=>node.name+(node.nameZh&&node.nameZh!==node.name?'（'+node.nameZh+'）':'');
    const pathLabel=path=>(path || []).map(label).join(' > ');
    const metadata=Categories.metadata(region);
    const supported=metadata.availability==='snapshot';
    const roots=Categories.roots(region);
    const path=browseId?Categories.path(region,browseId):[];
    const browsed=browseId?Categories.find(region,browseId):null;
    const selectedIds=new Set(draft.map(item=>item.id));
    const page=query.trim()?Categories.searchPage(region,query,offset,50):null;
    const valid=Selection.validate(draft,region).length===0;
    const arrow=h('svg',{viewBox:'0 0 20 20',width:15,height:15,fill:'none',stroke:'currentColor','aria-hidden':true},h('path',{d:'m7 4 6 6-6 6'}));

    React.useEffect(()=>{
      previousFocus.current=document.activeElement;
      if(dialog.current&&!dialog.current.open)dialog.current.showModal();
      searchInput.current?.focus();
      return()=>{
        if(dialog.current?.open)dialog.current.close();
        if(previousFocus.current?.isConnected)previousFocus.current.focus({preventScroll:true});
      };
    },[]);
    React.useEffect(()=>{
      if(previousRegion.current===region)return;
      previousRegion.current=region;
      const next=copy(Selection.normalize(Array.isArray(value)?value:[],region));
      setDraft(next);setBrowseId(next[0]?.id || null);setQuery('');setOffset(0);setError('');
    },[region]);
    React.useLayoutEffect(()=>{
      if(query.trim())return;
      for(const item of dialog.current?.querySelectorAll('.ma-category-nodes button.is-selected') || []){
        const list=item.closest('.ma-category-nodes'),rect=item.getBoundingClientRect(),bounds=list.getBoundingClientRect();
        if(rect.top<bounds.top)list.scrollTop+=rect.top-bounds.top;
        else if(rect.bottom>bounds.bottom)list.scrollTop+=rect.bottom-bounds.bottom;
      }
      const browser=dialog.current?.querySelector('.ma-category-columns');
      if(browser)browser.scrollLeft=browser.scrollWidth;
    },[browseId,query]);
    React.useLayoutEffect(()=>{
      const results=dialog.current?.querySelector('.ma-category-search-results');
      if(results)results.scrollTop=0;
    },[query,offset]);

    function close(){
      if(closed.current)return;
      closed.current=true;
      if(dialog.current?.open)dialog.current.close();
      onClose();
    }
    function confirm(){
      if(!supported)return;
      const failures=Selection.validate(draft,region);
      if(failures.length){setError(failures.map(item=>item.message).join(' '));return;}
      onConfirm(copy(Selection.normalize(draft,region)));close();
    }
    function toggle(id,checked){
      setError('');
      setDraft(previous=>Selection.toggle(previous,id,checked,region));
    }
    function browse(id){setBrowseId(id);setQuery('');setOffset(0);}
    function outside(event){
      if(event.target!==event.currentTarget)return false;
      const rect=event.currentTarget.getBoundingClientRect();
      return event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom;
    }
    function row(node,searchResult=false){
      const covered=Selection.isCovered(draft,node.id,region);
      const checked=selectedIds.has(node.id)||covered;
      const partial=!checked&&draft.some(item=>item.path.slice(0,-1).some(part=>part.id===node.id));
      const title=searchResult?pathLabel(node.path || Categories.path(region,node.id)):label(node);
      const active=path.some(item=>item.id===node.id);
      return h('div',{key:node.id,className:'ma-category-choice'+(active?' is-browsed':'')},
        h('input',{type:'checkbox','data-placement-id':node.id,'aria-label':msg('categoryChoose','选择类目')+' '+title,'aria-checked':partial?'mixed':checked,checked,disabled:covered,title:covered?msg('categoryCovered','由已选上级覆盖，移除上级后可单独选择'):undefined,ref:control=>{if(control)control.indeterminate=partial;},onChange:event=>toggle(node.id,event.target.checked)}),
        h('button',{type:'button','data-placement-id':node.id,'data-category-id':node.categoryId,'aria-pressed':active,'aria-expanded':node.hasChildren?active:undefined,className:active?'is-selected':'',onClick:()=>browse(node.id)},
          h('span',null,h('span',null,title),h('small',null,/^\d+$/.test(node.categoryId)?'ID：'+node.categoryId:msg('categoryDirectory','目录入口')+'：'+node.categoryId)),node.hasChildren?arrow:null));
    }
    function columns(){
      const groups=[roots];
      for(const entry of path){const children=Categories.children(region,entry.id);if(children.length)groups.push(children);else break;}
      const missing=browsed?.hasChildren&&!Categories.children(region,browsed.id).length;
      if(missing)groups.push([]);
      return h('div',{className:'ma-category-columns'},groups.map((nodes,index)=>h('section',{className:'ma-category-column',key:index,'aria-label':msg('categoryLevel','第 {level} 级').replace('{level}',index+1)},
        h('h3',null,msg('categoryLevel','第 {level} 级').replace('{level}',index+1)),
        h('div',{className:'ma-category-nodes'},nodes.length?nodes.map(node=>row(node)):h('div',{className:'ma-category-empty-branch'},h('strong',null,label(browsed)),h('p',null,msg('categoryChildrenMissing','暂无已加载的下级类目数据。')),h('p',null,msg('categoryChooseCurrent','可勾选当前类目作为分析范围。')))),
        !missing&&browsed&&!browsed.hasChildren&&index===groups.length-1&&h('p',{className:'ma-category-leaf',role:'status'},msg('categoryLeaf','此类目没有下级类目，可以勾选使用。')))));
    }
    function searchResults(){
      return h('div',{className:'ma-category-multi-search'},
        h('div',{className:'ma-category-search-results'},page.items.length?page.items.map(node=>row(node,true)):h('p',{className:'ma-category-search-empty'},msg('categoryNoMatch','没有匹配的类目。'))),
        h('nav',{className:'ma-category-search-nav','aria-label':msg('categorySearchPages','类目搜索分页')},
          h('span',{role:'status'},page.total?(offset+1)+'–'+(offset+page.items.length)+' / '+page.total:msg('categoryNoMatch','没有匹配的类目。')),
          h('div',null,h('button',{type:'button',className:'ma-secondary','data-testid':'category-search-prev',disabled:offset===0,onClick:()=>setOffset(previous=>Math.max(0,previous-50))},msg('categoryPrevious','上一页')),h('button',{type:'button',className:'ma-secondary','data-testid':'category-search-next',disabled:offset+50>=page.total,onClick:()=>setOffset(previous=>previous+50)},msg('categoryNext','下一页')))));
    }
    function sourceLink(){try{const url=new URL(metadata.source);return ['http:','https:'].includes(url.protocol)?url.href:null;}catch{return null;}}
    const sourceUrl=sourceLink();
    return h('dialog',{ref:dialog,className:'ma-dialog ma-category-dialog ma-category-multi','aria-labelledby':'ma-category-multi-title',onCancel:event=>{event.preventDefault();close();},onPointerDown:event=>{backdropPress.current=outside(event);},onClick:event=>{if(backdropPress.current&&outside(event))close();}},
      h('header',{className:'ma-category-header'},h('div',null,h('h2',{id:'ma-category-multi-title'},msg('selectCategory','选择类目')),h('p',null,msg('region.'+region,region)+' · '+msg('categorySnapshot','本地类目目录'))),h('button',{type:'button',className:'ma-icon-button','aria-label':msg('close','关闭'),onClick:close},'×')),
      h('div',{className:'ma-category-body'},
        h('label',{className:'ma-category-search'},h('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','aria-hidden':true},h('path',{d:'m20 20-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'})),h('input',{ref:searchInput,type:'search',value:query,disabled:!roots.length,autoComplete:'off',onChange:event=>{setQuery(event.target.value);setOffset(0);},placeholder:msg('categorySearch','搜索类目名称或 ID'),'aria-label':msg('categorySearch','搜索类目名称或 ID')})),
        h('div',{className:'ma-category-multi-guide'},h('p',null,msg('categoryMultiGuide','勾选框用于多选，点击类目名称展开下级。')),h('span',null,path.length?msg('categoryBrowsing','当前浏览')+'：'+pathLabel(path):msg('categoryCrossBranch','支持跨分支选择父类或子类。'))),
        h('div',{className:'ma-category-multi-workspace'},
          h('div',{className:'ma-category-multi-browser'},roots.length?(page?searchResults():columns()):h('div',{className:'ma-category-unavailable',role:'status'},h('p',null,!supported?msg('categoryUnavailable','该站点类目数据尚未接入，可暂不限定类目。'):metadata.limitations?.[0] || msg('categorySnapshotMissing','本地类目目录尚未加载，可暂不限定类目。')))),
          h('aside',{className:'ma-category-multi-selected','aria-label':msg('selectedCategory','已选类目')},
            h('div',{className:'ma-category-multi-selected-heading'},h('h3',null,msg('selectedCategory','已选类目')+'（'+draft.length+'）'),h('button',{type:'button','data-testid':'category-clear-all',onClick:()=>{setDraft([]);setError('');}},msg('clear','清空'))),
            h('div',{className:'ma-category-multi-selected-list','data-testid':'category-selected-list'},draft.length?draft.map(item=>h('div',{key:item.id,className:'ma-category-multi-selected-item','data-selected-placement':item.id},h('span',null,pathLabel(item.path)),h('button',{type:'button','data-remove-placement':item.id,'aria-label':msg('categoryRemove','移除')+' '+pathLabel(item.path),onClick:()=>toggle(item.id,false)},'×'))):h('p',null,msg('categoryNoneSelected','尚未选择类目'))))),
        error&&h('p',{className:'ma-category-multi-error',role:'alert'},error),
        h('p',{className:'ma-category-data-note'},metadata.stats?.complete===false&&msg('categoryPartial','当前站点公开快照 · 部分类目数据不完整')+' · ',metadata.limitations?.[0] || msg('categorySnapshotNote','本地类目快照，未提供实时商品数量。'),sourceUrl&&h('a',{href:sourceUrl,target:'_blank',rel:'noreferrer'},msg('categorySource','目录来源')),metadata.sourceUpdatedAt&&h('span',null,msg('categoryUpdatedAt','资料更新')+'：'+metadata.sourceUpdatedAt))),
      h('footer',{className:'ma-category-footer'},h('span',null,msg('categorySelectedCount','已选')+' '+draft.length),h('div',null,h('button',{type:'button',className:'ma-secondary','data-testid':'category-cancel',onClick:close},msg('cancel','取消')),h('button',{type:'button',className:'ma-primary','data-testid':'confirm-category',disabled:!supported||!valid,onClick:confirm},draft.length?msg('confirmCategory','确认选择')+'（'+draft.length+'）':msg('categoryConfirmEmpty','确认不限定类目')))));
  };
};
