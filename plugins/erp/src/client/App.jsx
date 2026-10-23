import {OpeningReminders} from './BusinessCalendar.jsx';
import {MediaContext} from './StoredImage.jsx';
import React,{useState,useEffect,useRef,useImperativeHandle} from './react-localized.jsx';
import {routes,normalizeRoute,routeKey,routeInfo} from './routes.mjs';
import {mergeSnapshot} from './snapshot.mjs';
import {Button,ErrorBox,Empty,uid,value} from './components.jsx';
import {ProductsPage} from './Products.jsx';
import {ProcurementPage} from './Procurement.jsx';
import {WarehousesPage} from './Warehouses.jsx';
import {PlatformPage} from './Platform.jsx';
import {HomePage,SettingsPage} from './HomeSettings.jsx';
import {LogisticsPage} from './Logistics.jsx';
import style from './style.css';
import oldaStyle from './olda.css';
import {BusinessNavigation} from './BusinessNavigation.jsx';
import {WorldClock} from './WorldClock.jsx';
import {TranslationContext} from './react-localized.jsx';
const defaultData={business:{revision:0},cache:{stores:{}},settings:{storeIds:[],syncIntervalMinutes:0},sync:{}};
const home={module:'home',route:'home'};
export function ERPPage({api,t=label=>label,controllerRef}){
 const [data,setData]=useState(defaultData),[loaded,setLoaded]=useState(false),[target,setTarget]=useState(home),[tabs,setTabs]=useState([home]),[drafts,setDrafts]=useState({}),[busy,setBusy]=useState(false),[error,setError]=useState(null),[notice,setNotice]=useState(''),[query,setQuery]=useState('');
 const navigation=useRef({key:routeKey(home),generation:0}),generation=navigation.current.generation;
 const isCurrent=()=>alive.current&&generation===navigation.current.generation;
 const selectTarget=next=>{const nextKey=routeKey(next);if(nextKey!==navigation.current.key){navigation.current={key:nextKey,generation:navigation.current.generation+1};setError(null);setNotice('');}setTarget(next);};
 const latest=useRef(data),abort=useRef(null),alive=useRef(true),pending=useRef(0);latest.current=data;
 const responseOrder=useRef(0),installedOrder=useRef(0);
 const install=(snapshot,order=0)=>{if(alive.current&&snapshot?.business&&snapshot?.cache){if(order<installedOrder.current&&snapshot.runtime?.instanceId!==latest.current.runtime?.instanceId)return snapshot;installedOrder.current=Math.max(order,installedOrder.current);const next=mergeSnapshot(latest.current,snapshot);latest.current=next;setData(next);setLoaded(true);}return snapshot;};
 const call=async(method,payload)=>{const order=++responseOrder.current;if(isCurrent()){setError(null);setBusy(true);if(method==='mutate')setNotice('');}pending.current++;try{const result=await api.call(method,payload,abort.current?.signal);if(['read','mutate','sync'].includes(method))install(result,order);return result;}catch(err){if(isCurrent()&&!abort.current?.signal.aborted)setError({code:err.code,message:err.message||String(err),details:err.details});throw err;}finally{pending.current--;if(alive.current)setBusy(pending.current>0);}};
 const reload=async()=>{try{await call('read',{});}catch{}};
 useEffect(()=>{const controller=new AbortController(),order=++responseOrder.current,loadGeneration=navigation.current.generation;abort.current=controller;alive.current=true;setBusy(true);api.call('read',{},controller.signal).then(snapshot=>install(snapshot,order)).catch(err=>{if(!controller.signal.aborted&&loadGeneration===navigation.current.generation)setError({code:err.code,message:err.message||String(err)});}).finally(()=>{if(!controller.signal.aborted)setBusy(pending.current>0);});return()=>{alive.current=false;controller.abort();};},[api]);
 const go=(route,entity)=>{if(!isCurrent())return;const next=normalizeRoute(typeof route==='string'?{...target,route,entity}:route),key=routeKey(next);setTabs(old=>old.some(tab=>routeKey(tab)===key)?old:[...old,next]);selectTarget(next);setQuery('');};
 const mutateThrow=async operation=>{const snapshot=await call('mutate',{expectedInstanceId:latest.current.runtime?.instanceId,expectedRevision:latest.current.business.revision,expectedSettingsRevision:latest.current.settings.revision??0,operation,requestId:uid('request')});if(isCurrent())setNotice('已保存到本地');return snapshot;};
 const mutate=async(operation,options={})=>{try{return await mutateThrow(operation);}catch(error){if(options.throwOnError)throw error;return false;}};
 const key=routeKey(target),draft=drafts[key]||{},setDraft=next=>{if(!isCurrent())return;setDrafts(old=>({...old,[key]:typeof next==='function'?next(old[key]||{}):next}));};
 const close=tab=>{const id=routeKey(tab);if(tab.module==='home')return;const next=tabs.filter(t=>routeKey(t)!==id);setTabs(next);if(key===id)selectTarget(next[next.length-1]||home);};
 useImperativeHandle(controllerRef,()=>({navigate:go,routes,snapshot:()=>latest.current,target,drafts,tabs}),[target,drafts,tabs]);
 const info=routeInfo(target),common={...target,business:data.business,cache:data.cache,settings:data.settings,sync:data.sync,mutate,go,draft,setDraft,call};
 let page;if(target.module==='home')page=<HomePage {...common}/>;else if(target.module==='products')page=<ProductsPage {...common}/>;else if(target.module==='procurement')page=<ProcurementPage {...common}/>;else if(['inventory','warehouse'].includes(target.module))page=<WarehousesPage {...common}/>;else if(['orders','fba'].includes(target.module))page=<PlatformPage {...common}/>;else if(target.module==='logistics')page=<LogisticsPage {...common} mutate={mutateThrow} calculate={payload=>call('calculate',payload)}/>;else if(target.module==='settings')page=<SettingsPage {...common} call={call}/>;else page=<Empty>页面未找到</Empty>;
 const results=query.trim()?[
  ...(data.business.products||[]).filter(p=>!p.archivedAt).map(p=>({title:p.name,subtitle:p.sku,target:{module:'products',route:'product-detail',entity:p.id}})),
  ...(data.business.suppliers||[]).filter(p=>!p.archivedAt).map(p=>({title:p.name,subtitle:p.code,target:{module:'procurement',route:'supplier-detail',entity:p.id}})),
  ...(data.business.purchases||[]).map(p=>({title:p.number||p.id,subtitle:'采购单',target:{module:'procurement',route:'purchase-detail',entity:p.id}})),
  ...routes.map(r=>({system:true,title:r.title,subtitle:r.module==='settings'?'连接设置':`${r.level}级页面`,target:{module:r.module,route:r.id,...(['warehouse','inventory'].includes(r.module)?{scope:'local'}:r.module==='fba'?{scope:'overseas'}:{})}})),
 ].filter(r=>`${r.title} ${r.subtitle}`.toLowerCase().includes(query.toLowerCase())).slice(0,12):[];
 return <MediaContext.Provider value={api.call}><TranslationContext.Provider value={t}>
  <div className="derp derp-olda" aria-busy={busy}>
   <style>{style+oldaStyle}</style>
   <header className="derp-header">
    <button className="derp-brand" onClick={()=>go(home)}>{t('跨境 ERP')}</button>
    <span className="derp-header-description">{t('商品、采购、库存与履约')}</span>
    <div className="derp-global-search" onKeyDown={event=>{if(event.key==='Escape')setQuery('');}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setQuery('');}}>
     <input aria-label={t('全局搜索')} placeholder={t('搜索产品 / SKU / 采购单 / 页面')} value={query} onChange={e=>setQuery(e.target.value)}/>
     {query&&<div className="derp-search-results">{results.map((r,i)=><button key={i} data-erp-source={!r.system||undefined} onClick={()=>go(r.target)}><b>{r.system?t(r.title):r.title}</b><small>{t(r.subtitle||'')}</small></button>)}{!results.length&&<p>{t('没有匹配结果')}</p>}</div>}
    </div>
    <Button onClick={()=>go({module:'settings',route:'connection'})}>{t('连接与同步')}</Button>
   </header>
   <BusinessNavigation {...{target,go,t}}/>
   {data.runtime?.testData&&<div className="derp-source-banner" role="status">{t('开发测试数据 · 重启后恢复固定样例，不连接外部接口')}</div>}
   <section className="derp-workspace">
    {tabs.length>1&&<div className="derp-page-tabs" role="tablist" aria-label={t('打开的页面')}>{tabs.map(tab=>{
     const tabInfo=routeInfo(tab),tabKey=routeKey(tab),scope=tab.scope==='overseas'?'海外':tab.scope==='local'?'本地':'';
     return <div key={tabKey} className={`derp-page-tab ${tabKey===key?'active':''}`}>
      <button role="tab" aria-selected={tabKey===key} onClick={()=>selectTarget(tab)} title={`${scope} ${t(tabInfo.title)} ${typeof tab.entity==='string'?tab.entity:''}`}>{scope&&<em>{t(scope)}</em>}{t(tab.module==='home'?'经营总览':tabInfo.title)}{drafts[tabKey]?.form&&<i title={t('有表单草稿')}>•</i>}</button>
      {tab.module!=='home'&&<button className="derp-close" aria-label={`${t('关闭')} ${t(tabInfo.title)}`} onClick={()=>close(tab)}>×</button>}
     </div>;
    })}</div>}
    <main className={`derp-content${target.module==='home'?' derp-overview':''}`}>
     <div className="derp-page-heading">
      {target.module!=='home'&&<div className="derp-breadcrumb"><button onClick={()=>go(home)}>{t('首页')}</button><span>›</span>{info.parent&&<><button onClick={()=>go(info.parent)}>{t(routes.find(r=>r.module===target.module&&r.id===info.parent)?.title||'列表')}</button><span>›</span></>}<span>{t(info.title)}</span></div>}
      <div className="derp-title-row"><h1>{t(target.module==='home'?'经营总览':info.title)}</h1>
       <div className="derp-heading-actions">
        {target.module==='home'&&<WorldClock settings={data.settings} mutate={mutate} disabled={busy}/>}
        <Button disabled={busy} onClick={reload}>{t(busy?'正在处理…':'刷新数据')}</Button>
       </div>
      </div>
     </div>
     {error&&<div className="derp-global-error"><ErrorBox error={error} onClose={()=>setError(null)}/>{error.code==='revision-conflict'&&<><Button onClick={reload}>{t('读取最新版本后重试')}</Button><Button disabled={busy} onClick={async()=>{try{await call('read',{});if(alive.current)setDraft({});}catch{}}}>{t('放弃当前草稿并读取最新记录')}</Button></>}</div>}
     {notice&&<div className="derp-notice" role="status"><span>{t(notice)}</span><button aria-label={t('关闭提示')} onClick={()=>setNotice('')}>×</button></div>}
     <fieldset key={key} className="derp-action-scope" disabled={busy} aria-label={t('当前业务页面')}>{page}</fieldset>
     <OpeningReminders business={data.business} {...{loaded,mutate,go}}/>
    </main>
   </section>
  </div>
 </TranslationContext.Provider></MediaContext.Provider>;
}
