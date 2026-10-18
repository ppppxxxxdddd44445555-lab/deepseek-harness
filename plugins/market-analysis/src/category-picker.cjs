'use strict';

module.exports=function createCategoryPicker(React,Categories){
  const h=React.createElement;
  const directories={US:'https://www.amazon.com/Best-Sellers/zgbs',UK:'https://www.amazon.co.uk/Best-Sellers/zgbs',DE:'https://www.amazon.de/gp/bestsellers',JP:'https://www.amazon.co.jp/gp/bestsellers'};
  return function CategoryPicker({t,region='US',value,onConfirm,onClose}){
    const ref=React.useRef(null);
    const alive=React.useRef(false);
    const childRequest=React.useRef(0);
    const rootRequest=React.useRef(0);
    const [path,setPath]=React.useState(()=>value?.region===region?Categories.findPath(value.id,region):[]);
    const [search,setSearch]=React.useState('');
    const [load,setLoad]=React.useState(null);
    const [rootLoad,setRootLoad]=React.useState(null);
    const [retryAttempt,setRetryAttempt]=React.useState(0);
    const [rootRetryAttempt,setRootRetryAttempt]=React.useState(0);
    const roots=Categories.getCategories(region);
    const selected=path[path.length-1];
    const needsChildren=node=>node.childrenLoaded!==true&&(!Array.isArray(node.children)||node.childrenLoaded===false);
    const message=(key,fallback)=>{const text=t(key);return text&&text!==key?text:fallback;};

    React.useEffect(()=>{
      alive.current=true;
      if(ref.current&&!ref.current.open)ref.current.showModal();
      return()=>{alive.current=false;childRequest.current++;rootRequest.current++;};
    },[]);
    React.useEffect(()=>{
      const request=++rootRequest.current;
      if(roots.length){setRootLoad(null);return;}
      if(typeof Categories.ensureRoots!=='function'){setRootLoad({status:'unavailable'});return;}
      setRootLoad({status:'loading'});
      Promise.resolve().then(()=>Categories.ensureRoots(region)).then(()=>{
        if(alive.current&&request===rootRequest.current)setRootLoad({status:'ready'});
      },()=>{
        if(alive.current&&request===rootRequest.current)setRootLoad({status:'error'});
      });
      return()=>{rootRequest.current++;};
    },[region,rootRetryAttempt]);
    React.useEffect(()=>{
      const request=++childRequest.current;
      if(!selected||!needsChildren(selected)){setLoad(null);return;}
      if(typeof Categories.ensureChildren!=='function'){setLoad({node:selected,status:'unavailable'});return;}
      setLoad({node:selected,status:'loading'});
      Promise.resolve().then(()=>Categories.ensureChildren(selected,region)).then(()=>{
        if(alive.current&&request===childRequest.current)setLoad({node:selected,status:'ready'});
      },()=>{
        if(alive.current&&request===childRequest.current)setLoad({node:selected,status:'error'});
      });
      return()=>{childRequest.current++;};
    },[path,region,retryAttempt]);
    React.useLayoutEffect(()=>{
      if(search.trim())return;
      for(const item of ref.current?.querySelectorAll('.ma-category-nodes .is-selected') || []){
        const list=item.parentElement,a=item.getBoundingClientRect(),b=list.getBoundingClientRect();
        if(a.top<b.top)list.scrollTop+=a.top-b.top;
        else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;
      }
    },[path,search,load]);
    const columns=[roots];
    let nextColumn=null;
    for(const node of path){
      if(node.children?.length&&!needsChildren(node))columns.push(node.children);
      else {
        if(needsChildren(node))nextColumn={node,index:columns.length,status:load?.node===node?load.status:'loading'};
        break;
      }
    }
    const results=search.trim()?Categories.findCategory(search,region):[];
    function close(){alive.current=false;childRequest.current++;rootRequest.current++;ref.current?.close();onClose();}
    function choose(node,index){setPath([...path.slice(0,index),node]);setSearch('');}
    function chooseSearchResult(node){const next=Categories.findPath(node.id,region);setPath(next.length?next:[node]);setSearch('');}
    function label(node){return node.name+(node.zh&&node.zh!==node.name?'（'+node.zh+'）':'');}
    function statusContent(status,retry){
      if(status==='loading'||status==='ready')return h('p',{className:'ma-category-loading',role:'status'},message('categoryLoading','正在加载亚马逊类目…'));
      return h('div',{className:'ma-category-error',role:'alert'},h('p',null,status==='unavailable'?message('categoryUnavailable','暂时无法加载此类目的下级类目。'):message('categoryLoadFailed','类目加载失败，请重试。')),status!=='unavailable'&&h('button',{type:'button',className:'ma-secondary','data-testid':'category-retry',onClick:retry},message('categoryRetry','重试')));
    }
    function renderColumns(){
      const contents=columns.map((nodes,index)=>h('section',{className:'ma-category-column',key:index,'aria-label':t('categoryLevel').replace('{level}',index+1)},
        h('h3',null,t('categoryLevel').replace('{level}',index+1)),
        h('div',{className:'ma-category-nodes'},nodes.map(node=>{
          const expandable=needsChildren(node)||!!node.children?.length;
          const isSelected=path[index]?.id===node.id;
          return h('button',{key:node.id,type:'button','data-category-id':node.id,'aria-expanded':expandable?isSelected:undefined,'aria-pressed':isSelected,className:isSelected?'is-selected':'',onClick:()=>choose(node,index)},h('span',null,label(node)),expandable?rightArrow:null);
        })),index===path.length-1&&selected&&!needsChildren(selected)&&!selected.children?.length?h('p',{className:'ma-category-leaf',role:'status'},message('categoryLeaf','此类目没有下级类目，可以确认使用。')):null));
      if(nextColumn)contents.push(h('section',{className:'ma-category-column',key:'loading-'+nextColumn.index,'aria-label':t('categoryLevel').replace('{level}',nextColumn.index+1)},h('h3',null,t('categoryLevel').replace('{level}',nextColumn.index+1)),h('div',{className:'ma-category-load-state'},statusContent(nextColumn.status,()=>setRetryAttempt(attempt=>attempt+1)))));
      return h('div',{className:'ma-category-columns'},contents);
    }
    function confirm(){
      if(!selected && !value)return;
      onConfirm(selected?{id:selected.id,browseNodeId:selected.browseNodeId || null,name:selected.name,zh:selected.zh || '',region,url:selected.url,path:path.map(node=>node.name),ids:path.map(node=>node.id)}:null);
      close();
    }
    const rightArrow=h('svg',{viewBox:'0 0 20 20',width:16,height:16,fill:'none',stroke:'currentColor','aria-hidden':true},h('path',{d:'m7 4 6 6-6 6'}));
    return h('dialog',{ref,className:'ma-dialog ma-category-dialog','aria-labelledby':'ma-category-title',onCancel:onClose},
      h('header',{className:'ma-category-header'},h('div',null,h('h2',{id:'ma-category-title'},t('selectCategory')),h('p',null,t('region.'+region))),h('button',{type:'button',className:'ma-icon-button','aria-label':t('close'),onClick:close},'×')),
      h('div',{className:'ma-category-body'},
        h('label',{className:'ma-category-search'},h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','aria-hidden':true},h('path',{d:'m20 20-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'})),h('input',{value:search,onChange:event=>setSearch(event.target.value),placeholder:t('categorySearch'),'aria-label':t('categorySearch')})),
        h('div',{className:'ma-category-selection'},h('span',null,t('selectedCategory')+'： '+(path.length?path.map(label).join(' > '):t('categoryPlaceholder'))),h('button',{type:'button',onClick:()=>setPath([])},t('clear'))),
        roots.length===0 ? h('div',{className:'ma-category-unavailable'},typeof Categories.ensureRoots==='function'?statusContent(rootLoad?.status||'loading',()=>setRootRetryAttempt(attempt=>attempt+1)):h('p',null,t('categoryRegionUnavailable')),h('a',{href:directories[region],target:'_blank',rel:'noreferrer'},t('categorySource'))) : search.trim() ? h('div',{className:'ma-category-search-results'},results.length?results.map(node=>h('button',{key:node.id,type:'button',onClick:()=>chooseSearchResult(node)},h('strong',null,label(node)),h('span',null,Categories.findPath(node.id,region).map(item=>item.name).join(' > ')),node.browseNodeId && h('small',null,node.browseNodeId))):h('p',null,t('categoryNoMatch'))) : renderColumns()),
      h('footer',{className:'ma-category-footer'},h('a',{href:selected?.url || directories[region],target:'_blank',rel:'noreferrer'},t('categoryOfficial')),h('div',null,h('button',{type:'button',className:'ma-secondary',onClick:close},t('cancel')),h('button',{type:'button',className:'ma-primary',disabled:!selected&&!value,onClick:confirm,'data-testid':'confirm-category'},t('confirmCategory')))));
  };
};
