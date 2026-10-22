// Candidate UI is a native slot component. ERP owns confirmed product writes; this component retains candidate drafts.
export function createCandidatesPanel(React,api){
  const h=React.createElement,D=api.domain,M=api.methodsCore;
  const t=(key,params={})=>String(api.translate(key)).replace(/\{(\w+)\}/g,(all,k)=>Object.hasOwn(params,k)?String(params[k]):all);
  const states=['待评估','值得跟进','暂缓','放弃'];
  const emptyForm=()=>({title:'',platform:'Amazon',site:'美国',targetSite:'',itemId:'',url:'',image:'',price:'',revenue:'',sales:'',bsr:'',weight:'',category:'',keywords:'',brand:'',model:'',variant:'',fulfillment:'',size:'',summary:'',notes:'',custom:{}});
  const normalizePlatform=p=>M.normalizePlatform(p)||'Amazon';
  const validURL=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}};
  const icon=(name)=>h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
    h('path',{d:({search:'m21 21-4.4-4.4M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0',filter:'M3 5h18M6 12h12M9 19h6M8 3v4M16 10v4M12 17v4',plus:'M12 5v14M5 12h14',columns:'M9 4v16M15 4v16M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1',refresh:'M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12 0l2 5M4 12l2 5a7 7 0 0 0 12 0',expand:'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',collapse:'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7',box:'M4 8h16v12H4zM3 4h18v4H3zM9 12h6',up:'m7 14 5-5 5 5',down:'m7 10 5 5 5-5'})[name]||'M4 12h16'}));
  function Modal({title,subtitle,children,footer,onClose,className=''}){
    const ref=React.useRef(null);
    React.useEffect(()=>{
      const previous=typeof document==='object'?document.activeElement:null;
      ref.current?.querySelector('input,select,textarea,button')?.focus();
      return()=>{if(previous?.isConnected)previous.focus();};
    },[]);
    const nodes=Array.isArray(children)?children.flat(Infinity):[children];
    const footerNode=footer||nodes.find(node=>node?.type==='footer');
    return h('div',{className:'dsa-modal-layer',onPointerDown:e=>{if(e.target===e.currentTarget)onClose();}},
      h('section',{className:'dsa-modal '+className,ref,role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:e=>{
        if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();}
        if(e.key==='Tab'&&ref.current){const a=[...ref.current.querySelectorAll('input,select,textarea,button:not(:disabled),a[href]')];if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus();}}
      }},h('header',null,h('div',null,h('h3',null,title),subtitle&&h('p',null,subtitle)),h('button',{type:'button',className:'dsa-icon-btn',onClick:onClose,'aria-label':t('关闭')},'×')),h('div',{className:'dsa-modal-body'},nodes.filter(node=>node?.type!=='footer')),footerNode));
  }
  return function CandidatesPanel(props){
    const [data,setData]=React.useState(null),[error,setError]=React.useState(''),[busy,setBusy]=React.useState(false);
    const [search,setSearch]=React.useState(''),[platform,setPlatform]=React.useState(''),[status,setStatus]=React.useState(''),[quickDate,setQuickDate]=React.useState('');
    const [filter,setFilter]=React.useState({}),[selected,setSelected]=React.useState([]),[,refreshRange]=React.useState(0);
    const identity=props.workspaceId&&props.sessionId&&props.targetPlatform&&props.sessionReady!==false?[props.workspaceId,props.sessionId,props.targetPlatform]:null;
    const identityKey=JSON.stringify(identity),defaults={view:props.sessionBlank?'unassigned':'active',onlySession:false};
    const {view,onlySession}=api.viewMemory.read('candidates',identity,defaults);
    React.useEffect(()=>api.viewMemory.initialize('candidates',identity,defaults),[identityKey]);
    function setView(value){api.viewMemory.update('candidates',identity,{view:value},defaults);refreshRange(n=>n+1);}
    function setOnlySession(value){const latest=api.viewMemory.read('candidates',identity,defaults);api.viewMemory.update('candidates',identity,{onlySession:typeof value==='function'?value(latest.onlySession):value},defaults);refreshRange(n=>n+1);}
    const [modal,setModal]=React.useState(null),[form,setForm]=React.useState(emptyForm),[modalError,setModalError]=React.useState('');
    const [columns,setColumns]=React.useState(null),[columnDraft,setColumnDraft]=React.useState(null),[advanced,setAdvanced]=React.useState({});
    const [failedImages,setFailedImages]=React.useState([]);
    const [matches,setMatches]=React.useState([]);
    const [sort,setSort]=React.useState({key:'addedAt',direction:'desc'});
    const [customLabel,setCustomLabel]=React.useState(''),[customType,setCustomType]=React.useState('text');
    const scope=React.useRef(null),epoch=React.useRef(0),sequence=React.useRef(0),mounted=React.useRef(true);
    scope.current={workspaceId:props.workspaceId,sessionId:props.sessionId,targetPlatform:props.targetPlatform,view};
    const scopeKey=String(props.workspaceId||'')+'\0'+String(props.sessionId||'')+'\0'+String(props.targetPlatform||'')+'\0'+view;
    const currentKey=React.useRef(scopeKey);currentKey.current=scopeKey;
    const loading=React.useRef(false);
    function defaultColumns(){return {columnOrder:D.COLUMNS.map(c=>c.id),visibleColumns:D.COLUMNS.filter(c=>c.defaultVisible).map(c=>c.id),customFields:[]};}
    function cleanColumns(value){
      const defaults=defaultColumns(),fields=Array.isArray(value?.customFields)?value.customFields.filter(f=>f&&/^custom-[\w-]+$/.test(f.id)&&typeof f.label==='string'&&['text','number','date'].includes(f.type)):[];
      const all=[...defaults.columnOrder,...fields.map(f=>f.id)];
      return {columnOrder:[...new Set([...(value?.columnOrder||[]),...all])].filter(id=>all.includes(id)),visibleColumns:Array.isArray(value?.visibleColumns)?value.visibleColumns.filter(id=>all.includes(id)):defaults.visibleColumns,customFields:fields};
    }
    async function reload(){
      const generation=epoch.current,ticket=++sequence.current,key=currentKey.current,args={workspaceId:scope.current.workspaceId,targetPlatform:scope.current.targetPlatform,view,...onlySession&&scope.current.sessionId?{sessionId:scope.current.sessionId}:{}};
      loading.current=true;
      try{const next=await api.rpc('snapshot',args);if(mounted.current&&generation===epoch.current&&ticket===sequence.current&&key===currentKey.current){setData(next);setColumns(cleanColumns(next.preferences?.columns));setError('');}}
      catch(e){if(mounted.current&&generation===epoch.current&&ticket===sequence.current&&key===currentKey.current)setError(e.message||t('候选库加载失败，请重试。'));}
      finally{if(ticket===sequence.current)loading.current=false;}
    }
    React.useEffect(()=>{mounted.current=true;epoch.current++;setData(null);setError('');setSelected([]);setModal(null);setModalError('');setBusy(false);reload();
      return()=>{epoch.current++;mounted.current=false;};
    },[props.workspaceId,props.sessionId,props.targetPlatform,view,onlySession]);
    React.useEffect(()=>{
      if(typeof document!=='object'||props.visible===false)return;
      const timer=setInterval(()=>{if(document.visibilityState==='visible'&&!loading.current&&!modal&&!busy)reload();},5000);
      return()=>clearInterval(timer);
    },[props.visible,props.workspaceId,props.sessionId,props.targetPlatform,view,onlySession,modal,busy]);
    async function mutate(action,args,close=true){
      if(busy)return false;const key=currentKey.current;setBusy(true);setModalError('');
      try{await api.rpc(action,{...args,scope:{...scope.current}});if(key!==currentKey.current||!mounted.current)return false;if(close)setModal(null);setSelected([]);await reload();return true;}
      catch(e){if(key===currentKey.current&&mounted.current)setModalError(e.message||t('操作失败，请重试。'));return false;}
      finally{if(key===currentKey.current&&mounted.current)setBusy(false);}
    }
    function open(kind,row){setModalError('');setModal({kind,row});setMatches([]);if(kind==='transfer')setForm({title:row.title,sku:''});if(kind==='edit')setForm(row?{...emptyForm(),...row,platform:normalizePlatform(row.platform),keywords:(row.keywords||[]).join(', '),...Object.fromEntries(['price','revenue','sales','bsr','weight'].map(k=>[k,row[k]??'']))}:emptyForm());if(kind==='advanced')setAdvanced({...filter});if(kind==='columns'){setColumnDraft(structuredClone(columns||defaultColumns()));setCustomLabel('');}}
    async function showProduct(row){const key=currentKey.current;setBusy(true);try{const result=await api.rpc('getProduct',{id:row.id,scope:scope.current});if(key===currentKey.current&&mounted.current)setModal({kind:'product',row,product:result.product});}catch(e){if(key===currentKey.current&&mounted.current)setModalError(e.message);}finally{if(key===currentKey.current&&mounted.current)setBusy(false);}}
    async function checkTransfer(){const key=currentKey.current;setBusy(true);setModalError('');try{const result=await api.rpc('checkTransfer',{id:modal.row.id,sku:form.sku,name:form.title,scope:scope.current});if(key===currentKey.current&&mounted.current)setMatches(result.products);}catch(e){if(key===currentKey.current&&mounted.current)setModalError(e.message);}finally{if(key===currentKey.current&&mounted.current)setBusy(false);}}
    function transfer(product){if(!product&&!form.sku.trim()){setModalError(t('请填写内部SKU'));return;}if(!form.title.trim()){setModalError(t('请填写产品标题'));return;}return mutate('transferCandidate',{id:modal.row.id,scope:scope.current,sku:form.sku,name:form.title,...product?{productId:product.id,expectedUpdated:product.updated}:{}});}
    const btn=(label,onClick,attrs={})=>h('button',{type:'button',onClick,disabled:busy||!!error,...attrs},t(label));
    function field(label,name,value,onChange,attrs={}){return h('div',{className:'dsa-field',key:name},h('label',{htmlFor:'dsa-'+name},t(label)),h('input',{id:'dsa-'+name,name,value:value??'',onChange:e=>onChange(e.target.value),...attrs}));}
    function select(label,name,value,options,onChange,attrs={}){return h('div',{className:'dsa-field',key:name},h('label',{htmlFor:'dsa-'+name},t(label)),h('select',{id:'dsa-'+name,name,value,onChange:e=>onChange(e.target.value),...attrs},options.map(option=>{const item=typeof option==='string'?{value:option,label:t(option)}:option;return h('option',{key:item.value,value:item.value},item.label);})));}
    function patchForm(key,value){setForm(previous=>({...previous,[key]:value}));}
    function changeMarket(key,value){setForm(previous=>{const platform=key==='platform'?value:previous.platform;const site=key==='site'?value:M.marketInfo(platform,previous.site)?.name||'美国';return {...previous,platform,site,currency:M.currencyFor(platform,site),price:'',revenue:''};});}
    async function saveCandidate(){
      if(!form.title.trim()){setModalError(t('请填写产品标题'));return false;}
      if(!modal.row&&!validURL(form.image)){setModalError(t('新增候选必须提供真实商品图片链接'));return false;}
      const currency=form.currency??M.currencyFor(form.platform,form.site);
      const candidate={...form,currency,keywords:M.parseSeeds(form.keywords)};
      for(const k of ['id','contexts','source','workspaceId','sessionId','addedAt','updatedAt','siteCode','transferStatus','libraryId','targetPlatform','targetSiteCode'])delete candidate[k];
      for(const k of ['price','revenue','sales','bsr','weight']){
        if(form[k]===''||form[k]==null)candidate[k]=null;
        else if(!Number.isFinite(Number(form[k]))||Number(form[k])<0){setModalError(t('数值必须不小于 0'));return false;}else candidate[k]=Number(form[k]);
      }
      if(!currency&&(candidate.price!==null||candidate.revenue!==null)){setModalError(t('币种待核对'));return false;}
      return mutate('saveCandidate',{candidate,scope:{workspaceId:props.workspaceId,sessionId:props.sessionId},...(modal.row?{id:modal.row.id}:{})});
    }
    const rows=data?.candidates||[],currency=form.currency??M.currencyFor(form.platform,form.site);
    const hasUnassigned=view==='active'&&rows.length===0&&(data?.unassignedCount??0)>0;
    const filterCount=Object.keys(filter).length+(search?1:0)+(platform?1:0)+(status?1:0);
    function clearFilters(){setFilter({});setSearch('');setPlatform('');setStatus('');setQuickDate('');}
    function changeDate(value){
      setQuickDate(value);
      setFilter(previous=>{
        const next={...previous};delete next.dateFrom;delete next.dateTo;
        if(value){const today=new Date();const localDay=new Date(today.getTime()+8*3600000);localDay.setUTCHours(0,0,0,0);next.dateTo=localDay.toISOString().slice(0,10);localDay.setUTCDate(localDay.getUTCDate()-Number(value)+1);next.dateFrom=localDay.toISOString().slice(0,10);}
        return next;
      });
    }
    let visible=[];
    try{visible=D.filterCandidates(rows.map(c=>({...c,platform:normalizePlatform(c.platform)})),{...filter,search,platform,status});}catch{}
    const allColumns=[...D.COLUMNS,...(columns?.customFields||[])],visibleIds=columns?.visibleColumns||[],ordered=(columns?.columnOrder||[]).filter(id=>visibleIds.includes(id));
    const titleFor=id=>t(id==='platform'?'来源平台 / 站点':allColumns.find(c=>c.id===id)?.label||id);
    const sortValue=(row,key)=>key.startsWith('custom-')?row.custom?.[key]:row[key];
    const numericSort=['price','revenue','sales','bsr','weight'].includes(sort.key)||allColumns.find(c=>c.id===sort.key)?.type==='number';
    const dateSort=['addedAt','updatedAt'].includes(sort.key)||allColumns.find(c=>c.id===sort.key)?.type==='date';
    visible.sort((a,b)=>{
      const rawA=sortValue(a,sort.key),rawB=sortValue(b,sort.key);
      const normalize=value=>value==null||value===''?null:numericSort?Number(value):dateSort?Date.parse(value):Array.isArray(value)?value.join(', '):String(value);
      const x=normalize(rawA),y=normalize(rawB),missingX=x==null||typeof x==='number'&&!Number.isFinite(x),missingY=y==null||typeof y==='number'&&!Number.isFinite(y);
      if(missingX||missingY)return missingX===missingY?0:missingX?1:-1;
      const result=numericSort||dateSort?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'});
      return sort.direction==='desc'?-result:result;
    });
    function sortBy(key){setSort(previous=>({key,direction:previous.key===key&&previous.direction==='asc'?'desc':'asc'}));}
    const columnHead=id=>h('th',{key:id,'aria-sort':sort.key===id?(sort.direction==='asc'?'ascending':'descending'):'none',onClick:()=>sortBy(id),className:'dsa-sortable'},titleFor(id),h('button',{type:'button','data-sort':id,className:'dsa-sort-button','aria-label':t('按 {column} 排序',{column:titleFor(id)}),onClick:e=>{e?.stopPropagation?.();sortBy(id);}},sort.key===id?(sort.direction==='asc'?'↑':'↓'):'↕'));
    const toggle=id=>setSelected(previous=>previous.includes(id)?previous.filter(x=>x!==id):[...previous,id]);
    function valueFor(row,id){
      const value=id.startsWith('custom-')?row.custom?.[id]:row[id];
      if(value===null||value===undefined||value==='')return '—';
      if(['price','revenue'].includes(id))return String(value)+' '+(row.currency||t('币种待核对'));
      if(id==='platform')return M.platformLabel(normalizePlatform(value))+' / '+row.site;
      if(['addedAt','updatedAt'].includes(id)){const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleString():String(value);}
      if(Array.isArray(value))return value.join(', ');
      return ['status','source','transferStatus'].includes(id)?t(value):String(value);
    }
    return h('div',{className:'dsa-candidates'},
      h('div',{className:'dsa-library-heading'},h('span',null,t('目标候选库：{platform}',{platform:props.targetPlatform?M.platformLabel(normalizePlatform(props.targetPlatform)):t('待确定')})),
        h('select',{name:'library-view',value:view,'aria-label':t('查看范围'),onChange:e=>setView(e.target.value)},h('option',{value:'active'},t('待流转候选')),h('option',{value:'transferred'},t('已转入预开发')),h('option',{value:'unassigned'},t('待确认归属（{count}）',{count:data?.unassignedCount??0})))),
      h('div',{className:'dsa-overview'},...[[rows.length,'候选总数',''],[rows.filter(c=>c.status==='待评估').length,'待评估',''],[rows.filter(c=>c.transferStatus!=='已入库').length,'待核对','accent']].map(([count,label,color])=>h('div',{key:label,className:'dsa-overview-item '+color},h('b',null,count),h('span',null,t(label)))),h('div',{className:'dsa-header-actions'},h('button',{type:'button','data-action':'reload',disabled:busy,className:'dsa-icon-btn',onClick:reload,'aria-label':t('刷新'),title:t('刷新')},icon('refresh')),props.onToggleExpanded&&h('button',{type:'button',className:'dsa-icon-btn',onClick:props.onToggleExpanded,'aria-label':t(props.expanded?'恢复左右布局':'放大候选库'),title:t(props.expanded?'恢复左右布局':'放大候选库')},icon(props.expanded?'collapse':'expand')))),
      h('div',{className:'dsa-filter-toolbar'},h('div',{className:'dsa-quick-filters'},
        h('select',{name:'date-filter',value:quickDate,onChange:e=>changeDate(e.target.value),'aria-label':t('加入时间')},h('option',{value:''},t('加入时间：全部')),h('option',{value:'7'},t('最近 7 天')),h('option',{value:'30'},t('最近 30 天'))),
        h('select',{name:'status-filter',value:status,onChange:e=>setStatus(e.target.value),'aria-label':t('状态')},h('option',{value:''},t('状态：全部')),...states.map(s=>h('option',{key:s,value:s},t(s)))),
        h('select',{name:'platform-filter',value:platform,onChange:e=>setPlatform(e.target.value),'aria-label':t('来源平台')},h('option',{value:''},t('来源平台：全部')),...M.PLATFORMS.map(p=>h('option',{key:p,value:p},M.platformLabel(p))))),
        h('div',{className:'dsa-filter-controls'},h('label',{className:'dsa-search-box'},icon('search'),h('input',{type:'search',name:'search',value:search,placeholder:t('搜索产品 / 商品编号'),onChange:e=>setSearch(e.target.value),'aria-label':t('搜索候选产品')})),h('button',{type:'button',className:'dsa-text-btn','data-action':'advanced',disabled:busy||!!error,onClick:()=>open('advanced')},icon('filter'),t('高级筛选')))),
      h('div',{className:'dsa-filter-subrow'},filterCount>0&&h('span',{className:'dsa-filter-tag'},t('已应用 {count} 项筛选',{count:filterCount})),filterCount>0&&btn('清除筛选',clearFilters,{'data-action':'clear-filters',className:'dsa-text-btn dsa-muted'}),props.sessionId&&btn(onlySession?'本次会话':'全部调研',()=>setOnlySession(v=>!v),{className:'dsa-text-btn dsa-scope-btn'})),
      h('div',{className:'dsa-table-toolbar'},h('div',null,h('h3',null,t('产品列表')),h('span',{className:'dsa-table-result'},t('显示 {visible} 条 / 共 {total} 条',{visible:visible.length,total:rows.length}))),h('div',{className:'dsa-table-actions'},h('button',{type:'button',className:'dsa-btn-primary','data-action':'add',disabled:busy||!data||!!error||view!=='active'||!props.targetPlatform,onClick:()=>open('edit')},icon('plus'),t('添加候选产品')),h('button',{type:'button',className:'dsa-icon-btn dsa-bordered','data-action':'columns',onClick:()=>open('columns'),disabled:busy||!data||!!error,'aria-label':t('列显示与顺序'),title:t('列显示与顺序')},icon('columns')))),
      selected.length>0&&h('div',{className:'dsa-selection-toolbar'},h('span',null,t('已选 {count} 个候选',{count:selected.length})),
        selected.length?btn('删除',()=>open('remove'),{'data-action':'remove-selected'}):null,
        view==='unassigned'?btn('确认归属',()=>{setForm({targetSite:''});open('assign');},{'data-action':'assign-ownership'}):h('select',{'aria-label':t('批量标记'),value:'',disabled:busy,onChange:e=>{if(e.target.value)mutate('updateStatus',{ids:selected,status:e.target.value},false);}},h('option',{value:''},t('批量标记')),...states.map(s=>h('option',{key:s,value:s},t(s)))),
        btn('取消选择',()=>setSelected([]),{className:'dsa-text-btn'})),
      h('div',{className:'dsa-table-wrap'},h('table',{className:'dsa-table'},
        h('thead',null,h('tr',null,h('th',null,h('input',{type:'checkbox',disabled:!visible.length,checked:visible.length>0&&visible.every(c=>selected.includes(c.id)),'aria-label':t('全选'),onChange:e=>setSelected(e.target.checked?visible.map(c=>c.id):[])})),h('th',null,t('主图')),h('th',null,t('标题')),...ordered.map(columnHead),h('th',null,t('查重结果')),h('th',null,t('操作')))),
        h('tbody',null,...visible.map(row=>h('tr',{key:row.id,'data-candidate':row.id},h('td',null,h('input',{type:'checkbox','data-select':row.id,checked:selected.includes(row.id),onChange:()=>toggle(row.id),'aria-label':t('选择')+' '+row.title})),
          h('td',null,h('div',{className:'dsa-product-art'},validURL(row.image)&&!failedImages.includes(row.image)?h('button',{type:'button',className:'dsa-image-button','data-action':'preview-image','aria-label':t('查看商品图片'),title:t('查看商品图片'),onClick:()=>open('image',row)},h('img',{src:validURL(row.image),alt:row.title,loading:'lazy',referrerPolicy:'no-referrer',onError:()=>setFailedImages(current=>[...current,row.image])})):h('span',{className:'dsa-image-missing',title:t(row.image?'图片加载失败':'未提供图片')},icon('box'),h('small',null,t(row.image?'加载失败':'无图片'))))),
          h('td',null,h('button',{type:'button',className:'dsa-title-button',onClick:()=>open('detail',row)},row.title),h('div',{className:'dsa-product-meta'},t('来源')+'：'+M.platformLabel(normalizePlatform(row.platform))+' · '+row.site),h('div',{className:'dsa-product-meta'},t('目标')+'：'+(row.targetPlatform?M.platformLabel(normalizePlatform(row.targetPlatform)):t('待确认归属'))+' · '+(row.targetSite||t('待确定')))),...ordered.map(id=>h('td',{key:id,'data-label':titleFor(id)},id==='status'?h('span',{className:'dsa-status-pill '+(row.status==='值得跟进'?'good':'')},valueFor(row,id)):valueFor(row,id))),
          h('td',null,h('span',{className:'dsa-status-pill'},t('未检查'))),
          h('td',null,btn(row.libraryId?'查看产品':'加入预开发',()=>row.libraryId?showProduct(row):open('transfer',row), {'data-action':'row-import',disabled:busy||!data?.library?.connected||!row.targetPlatform,title:t(data?.library?.connected?'加入预开发':'产品库未连接'),className:'dsa-row-import'}),btn('编辑',()=>open('edit',row),{className:'dsa-text-btn',disabled:busy||view==='unassigned'})))))),
        error?h('div',{className:'dsa-empty dsa-load-error',role:'alert'},h('h3',null,t('候选库加载失败')),h('p',null,error),btn('重试',reload,{disabled:busy})):!data?h('div',{className:'dsa-empty'},t('正在加载候选库…')):!visible.length?h('div',{className:'dsa-empty'},h('span',{className:'dsa-empty-icon'},icon('box')),h('h3',null,t(rows.length?'没有符合条件的候选产品':hasUnassigned?'旧候选仍在，等待确认归属':'还没有候选产品')),h('p',null,t(rows.length?'调整筛选条件或清除筛选。':hasUnassigned?'当前工作区有 {count} 条旧候选待确认归属，尚未分配到目标候选库':'添加产品，或让 Agent 将真实调研结果保存到这里。',{count:data.unassignedCount})),hasUnassigned&&btn('查看待确认归属',()=>{clearFilters();setOnlySession(false);setView('unassigned');},{'data-action':'view-unassigned'})):null),
      h('footer',{className:'dsa-table-footer'},h('span',null,t('显示 {visible} 条 / 共 {total} 条',{visible:visible.length,total:rows.length})),h('div',null,h('span',{className:'dsa-library-state'},t(data?.library?.connected?'加入预开发后可在ERP查看':'候选商品独立暂存，产品库未连接')))),
      modalError&&!modal?h('p',{className:'dsa-error',role:'alert'},modalError):null,
      modal&&renderModal()
    );
    function renderModal(){
      const close=()=>{if(!busy){setModalError('');setModal(null);}},kind=modal.kind;
      const foot=(...items)=>h('footer',null,...items);
      const problem=modalError&&h('p',{className:'dsa-error',role:'alert'},modalError);
      if(kind==='transfer')return h(Modal,{title:t('加入预开发'),onClose:close},
        h('p',null,t('确认后保存为ERP开发中产品，原候选和调研记录保留。')),
        field('产品名称','title',form.title,value=>patchForm('title',value)),field('内部SKU','sku',form.sku,value=>patchForm('sku',value)),
        h('p',null,modal.row.platform+' · '+modal.row.site+' · '+(modal.row.itemId||'—')),
        btn('检查重复商品',checkTransfer),...matches.map(product=>h('div',{key:product.id,className:'dsa-transfer-match'},h('span',null,product.name+' · '+product.sku),btn('关联此产品',()=>transfer(product)))),
        problem,foot(btn('取消',close),btn('确认加入预开发',()=>transfer(),{'data-action':'confirm-transfer',className:'dsa-btn-primary'})));
      if(kind==='product')return h(Modal,{title:t('已关联产品'),onClose:close},h('dl',null,
        h('dt',null,t('产品名称')),h('dd',null,modal.product.name),h('dt',null,t('内部SKU')),h('dd',null,modal.product.sku),h('dt',null,t('状态')),h('dd',null,t(modal.product.status))),
        modal.product.archived&&h('p',null,t('此产品已归档，请到ERP核对。')),foot(btn('关闭',close)));
      if(kind==='image')return h(Modal,{title:modal.row.title,onClose:close},h('img',{className:'dsa-image-preview',src:validURL(modal.row.image),alt:modal.row.title,referrerPolicy:'no-referrer'}),foot(btn('关闭',close)));
      if(kind==='library')return h(Modal,{title:t('我的产品库'),onClose:close},h('p',null,t('产品库未连接，暂不支持查重或入库。')),foot(btn('关闭',close)));
      if(kind==='assign')return h(Modal,{title:t('确认候选归属'),onClose:close},h('p',null,t('将 {count} 条旧候选归入当前工作区的 {platform} 候选库；来源保持不变',{count:selected.length,platform:props.targetPlatform})),select('目标销售站点','targetSite',form.targetSite||'',[{value:'',label:t('待确定')},...(M.SITES[normalizePlatform(props.targetPlatform)]||[]).map(s=>({value:s.name,label:s.name}))],v=>patchForm('targetSite',v)),problem,foot(btn('取消',close),btn('确认归属',()=>mutate('assignOwnership',{ids:selected,targetSite:form.targetSite}),{'data-action':'confirm-ownership'})));
      if(kind==='remove')return h(Modal,{title:t('删除候选'),onClose:close},h('p',null,t('删除当前工作区、{platform}候选库中选中的 {count} 个候选？',{platform:view==='unassigned'?t('待确认归属'):props.targetPlatform,count:selected.length})),h('p',null,t('仅删除候选，不会删除ERP产品、来源聊天或报告')),problem,foot(btn('取消',close),btn('确认删除',()=>mutate('deleteCandidates',{ids:selected}),{'data-action':'confirm-remove'})));
      if(kind==='detail'){
        const row=modal.row;
        return h(Modal,{title:row.title,onClose:close},h('p',null,t('目标')+'：'+(row.targetPlatform||t('待确认归属'))+' / '+(row.targetSite||t('待确定'))),h('dl',null,...[...D.COLUMNS.map(c=>c.id),'summary','notes'].flatMap(id=>[h('dt',{key:id+'-label'},id==='summary'?t('调研结论'):id==='notes'?t('备注'):titleFor(id)),h('dd',{key:id},valueFor(row,id))])),
          validURL(row.url)&&h('a',{href:validURL(row.url),target:'_blank',rel:'noopener noreferrer'},t('打开商品链接')),
          h('h3',null,t('来源与证据')),h('ul',null,...(row.evidence||[]).map((e,i)=>h('li',{key:i},validURL(e.url)&&h('a',{href:validURL(e.url),target:'_blank',rel:'noopener noreferrer'},e.title||e.url),e.note&&h('p',null,e.note),e.observedAt&&h('small',null,e.observedAt)))),
          h('dl',null,...(row.contexts||[]).flatMap((c,i)=>[h('dt',{key:i+'s'},t(c.source)),h('dd',{key:i},c.sessionId||t('手动添加'))])),foot(btn('关闭',close),btn('编辑',()=>open('edit',row))));
      }
      if(kind==='edit')return h(Modal,{title:t(modal.row?'编辑候选':'添加候选产品'),onClose:close},problem,
        h('div',{className:'dsa-form-grid'},
          field('标题','title',form.title,value=>patchForm('title',value),{required:true,maxLength:1000}),
          field('商品编号','itemId',form.itemId,value=>patchForm('itemId',value)),
          select('来源平台','platform',form.platform,M.PLATFORMS.map(p=>({value:p,label:M.platformLabel(p)})),value=>changeMarket('platform',value)),
          select('来源站点','site',form.site,M.SITES[form.platform].map(s=>s.name),value=>changeMarket('site',value)),
          select('目标销售站点','targetSite',form.targetSite||'',[{value:'',label:t('待确定')},...(M.SITES[normalizePlatform(props.targetPlatform)]||[]).map(s=>({value:s.name,label:s.name}))],v=>patchForm('targetSite',v)),
          field('商品链接','url',form.url,value=>patchForm('url',value),{type:'url'}),field('主图链接','image',form.image,value=>patchForm('image',value),{type:'url',required:!modal.row}),
          h('div',{className:'dsa-field'},h('label',null,t('价格')+' ('+(currency||t('币种待核对'))+')'),h('input',{name:'price',type:'number',min:0,step:'any',value:form.price,disabled:!currency,onChange:e=>patchForm('price',e.target.value)})),
          ...[['revenue','销售额/月'],['sales','销量/月'],['bsr','BSR'],['weight','重量（克）']].map(([k,label])=>field(label,k,form[k],value=>patchForm(k,value),{type:'number',min:0,step:'any',disabled:k==='revenue'&&!currency})),
          ...[['category','品类'],['keywords','关键词'],['brand','品牌'],['model','型号'],['variant','规格'],['size','尺寸'],['fulfillment','配送']].map(([k,label])=>field(label,k,form[k],value=>patchForm(k,value))),
          ...[['summary','调研结论'],['notes','备注']].map(([key,label])=>h('div',{className:'dsa-field dsa-full',key},h('label',null,t(label)),h('textarea',{name:key,value:form[key],onChange:e=>patchForm(key,e.target.value)}))),
          ...(columns?.customFields||[]).map(f=>field(f.label,f.id,form.custom?.[f.id]??'',value=>setForm(previous=>({...previous,custom:{...previous.custom,[f.id]:f.type==='number'&&value!==''?Number(value):value}})),{type:f.type==='number'?'number':f.type==='date'?'date':'text'}))
        ),h('small',null,t('缺失指标保留为空，金额按实际来源币种保存。')),foot(btn('取消',close),btn('保存',saveCandidate,{'data-action':'save-candidate'})));
      if(kind==='advanced'){
        const update=(key,value)=>setAdvanced(previous=>({...previous,[key]:value}));
        const currencies=[...new Set(rows.map(c=>c.currency).filter(Boolean))].sort();
        function apply(){const next=Object.fromEntries(Object.entries(advanced).filter(([,value])=>value!==''&&value!==null&&value!==undefined));const errors=D.validateFilter(next);if(errors.length){setModalError(errors.map(e=>t(e.message)).join('\n'));return;}setFilter(next);setQuickDate('');setModal(null);}
        const range=(key,label)=>h('div',{className:'dsa-field',key},h('label',null,t(label)),h('div',{className:'dsa-range'},...['Min','Max'].map((bound,i)=>h(React.Fragment||'span',{key:bound},i>0&&h('span',{'aria-hidden':true},'~'),h('input',{type:'number',name:key+bound,value:advanced[key+bound]??'',min:0,step:'any',placeholder:t(bound==='Min'?'最小值':'最大值'),'aria-label':t(label)+' '+t(bound==='Min'?'最小值':'最大值'),onChange:e=>update(key+bound,e.target.value)})))));
        const group=(label,...children)=>h('details',{className:'dsa-filter-section',open:true},h('summary',null,t(label)),h('div',{className:'dsa-form-grid'},...children));
        return h(Modal,{title:t('高级筛选'),subtitle:t('不同条件按 AND 组合；品类和包含关键词可用逗号分隔，任意匹配。'),className:'dsa-advanced-modal',onClose:close},problem,
          group('基础信息',h('div',{className:'dsa-field'},h('label',null,t('加入时间')),h('div',{className:'dsa-range'},h('input',{type:'date',name:'dateFrom',value:advanced.dateFrom||'','aria-label':t('开始日期'),onChange:e=>update('dateFrom',e.target.value)}),h('span',null,t('至')),h('input',{type:'date',name:'dateTo',value:advanced.dateTo||'','aria-label':t('结束日期'),onChange:e=>update('dateTo',e.target.value)}))),
            field('品类（逗号分隔，包含匹配）','categories',advanced.categories,value=>update('categories',value),{placeholder:'Electronics, Home'}),
            field('包含关键词（OR，逗号分隔）','include',advanced.include,value=>update('include',value),{placeholder:'wireless, bluetooth'}),
            field('排除关键词（逗号分隔）','exclude',advanced.exclude,value=>update('exclude',value),{placeholder:'refurbished'}),
            field('关联会话 ID（仅 Agent 来源）','sessionId',advanced.sessionId,value=>update('sessionId',value),{placeholder:'ses_xxx'}),
            h('div',{className:'dsa-field'},h('label',null,t('配送 / 履约')),h('div',{className:'dsa-radio-row'},...['','FBA','FBM','WFS'].map(value=>h('label',{key:value},h('input',{type:'radio',name:'fulfillment',value,checked:(advanced.fulfillment||'')===value,onChange:()=>update('fulfillment',value)}),value||t('不限')))))),
          group('销售表现',select('比较币种','currency',advanced.currency||'',[{value:'',label:t('不限制币种')},...currencies.map(value=>({value,label:value}))],value=>update('currency',value)),h('p',{className:'dsa-currency-note'},t('不自动换汇')),range('price','价格（原币种）'),range('sales','销量/月'),range('revenue','销售额/月'),range('bsr','BSR')),
          group('产品信息',range('weight','重量（克）')),
          foot(btn('重置',()=>{setAdvanced({});setModalError('');},{className:'dsa-text-btn dsa-footer-left'}),btn('取消',close),btn('开始筛选',apply,{'data-action':'apply-filters',className:'dsa-btn-primary'})));
      }
      if(kind==='columns'){
        const options=[...D.COLUMNS,...columnDraft.customFields],fieldFor=id=>options.find(f=>f.id===id);
        function move(id,step){setColumnDraft(previous=>{const order=[...previous.columnOrder],at=order.indexOf(id),to=at+step;if(to<0||to>=order.length)return previous;[order[at],order[to]]=[order[to],order[at]];return {...previous,columnOrder:order};});}
        function addCustom(){if(!customLabel.trim()){setModalError(t('请输入字段名称'));return;}const field={id:'custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),label:customLabel.trim(),type:customType};setColumnDraft(previous=>({...previous,columnOrder:[...previous.columnOrder,field.id],visibleColumns:[...previous.visibleColumns,field.id],customFields:[...previous.customFields,field]}));setCustomLabel('');}
        return h(Modal,{title:t('列显示与顺序'),subtitle:t('已显示 {count} 列',{count:columnDraft.visibleColumns.length}),className:'dsa-columns-modal',onClose:close},problem,h('div',{className:'dsa-checkbox-grid'},...columnDraft.columnOrder.map((id,index)=>h('div',{key:id,className:'dsa-column-option'},h('label',null,h('input',{type:'checkbox','data-column':id,checked:columnDraft.visibleColumns.includes(id),onChange:e=>setColumnDraft(previous=>({...previous,visibleColumns:e.target.checked?[...previous.visibleColumns,id]:previous.visibleColumns.filter(x=>x!==id)}))}),t(fieldFor(id)?.label||id)),h('button',{type:'button',className:'dsa-icon-btn',disabled:index===0,onClick:()=>move(id,-1),'aria-label':t('上移')+' '+t(fieldFor(id)?.label||id)},icon('up')),h('button',{type:'button',className:'dsa-icon-btn',disabled:index===columnDraft.columnOrder.length-1,onClick:()=>move(id,1),'aria-label':t('下移')+' '+t(fieldFor(id)?.label||id)},icon('down'))))),
          h('div',{className:'dsa-custom-field-section'},h('h3',null,t('自定义字段'),h('span',{className:'dsa-muted'},' '+columnDraft.customFields.length)),h('div',{className:'dsa-form-grid'},field('字段名称','customLabel',customLabel,setCustomLabel),select('字段类型','customType',customType,[{value:'text',label:t('文本')},{value:'number',label:t('数值')},{value:'date',label:t('日期')}],setCustomType)),btn('新增字段',addCustom,{className:'dsa-text-btn'})),
          foot(btn('恢复默认',()=>setColumnDraft(previous=>({...previous,columnOrder:[...D.COLUMNS.map(c=>c.id),...previous.customFields.map(c=>c.id)],visibleColumns:D.COLUMNS.filter(c=>c.defaultVisible).map(c=>c.id)})),{className:'dsa-text-btn dsa-footer-left'}),btn('取消',close),btn('保存',()=>mutate('savePreferences',{workspaceId:props.workspaceId,key:'columns',value:columnDraft}),{'data-action':'save-columns',className:'dsa-btn-primary'})));
      }
      return null;
    }
  };
}
