import {mountModalLayer} from './modal-layer.mjs';
import {mountControls} from './controls.mjs';

export function runtimeSetup(root,api,assets){
 const modalLayer=mountModalLayer(root);
 const controls=mountControls(root);
 const controller=new AbortController(),native=root.ownerDocument;let active=true,renderSeq=0,chain=Promise.resolve();
 const downloadRoot=root.querySelector('[data-download-root]');
 const timers=new Map(),drafts=new Map(),ownedTimers=new Set(),urls=new Set(),pendingRequests=new Map();let getState=()=>null,setState=()=>{};
 const setTimer=(fn,ms)=>{const timer=setTimeout(()=>{ownedTimers.delete(timer);if(active)fn();},ms);ownedTimers.add(timer);return timer;};
 const document={querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),getElementById:id=>root.querySelector('[id="'+CSS.escape(id)+'"]'),createElement:(...a)=>native.createElement(...a),addEventListener:(name,fn)=>root.addEventListener(name,fn,{signal:controller.signal}),get activeElement(){return native.activeElement;},execCommand:(...a)=>native.execCommand(...a)};
 const serialize=fn=>{const p=chain.then(fn);chain=p.catch(()=>{});return p;};
 function status(message,error=false){const node=root.querySelector('[data-connection-status]');if(node){node.textContent=message;node.hidden=!message;node.dataset.error=String(error);}}
 const pack=({route,views,ui})=>({route,views:structuredClone(views),ui:{nativeConversation:ui.nativeConversation,nativeSessionId:ui.nativeSessionId,nativeTaskId:ui.nativeTaskId,shopId:ui.shopId,country:ui.country||'',aiTaskId:ui.aiTaskId||'',aiPreview:ui.aiPreview||null,aiPane:ui.aiPane||'chat',selected:ui.selected,expanded:[...ui.expanded],canGoBack:!!ui.canGoBack,detailTab:ui.detailTab,panelTab:ui.panelTab||'details',conversationId:ui.conversationId||''}});
 function replaceAssets(html){return html.replace(/__OLDA_ASSET__\/([\w.-]+)/g,(_,name)=>assets[name]||'');}
 async function renderPage(state,receive){
  getState=()=>state.db;setState=s=>{state.db=s;receive({snapshot:s,views:state.views,selected:state.ui.selected});};
   const seq=++renderSeq;try{
   const result=await api('view',pack(state));if(!active||seq!==renderSeq)return;
   const y=root.scrollTop;root.querySelector('#app').innerHTML=replaceAssets(result.html);root.scrollTop=y;receive(result);status('');
  }catch(e){if(active&&seq===renderSeq){status('后台暂不可用：'+e.message+'。请点击刷新重试。',true);if(!root.querySelector('h1'))root.querySelector('#app').innerHTML='<div style="padding:40px"><h1>连接 DSH 后台</h1><p>加载失败，请检查插件状态。</p><button data-action="retry-connection">刷新重试</button></div>';}}
 }
 async function mutatePage(command,payload,db,scope){return serialize(async()=>{
  const fingerprint=JSON.stringify({command,payload,scope});
  status('正在保存…');try{
   const current=getState()||db,record=current.deals.find(d=>d.id===payload.id);
   const request=pendingRequests.get(fingerprint)||{command,requestId:crypto.randomUUID(),...payload,...(record?{expectedRevision:record.revision}:{}),scope};pendingRequests.set(fingerprint,request);
   const result=await api('action',request);pendingRequests.delete(fingerprint);setState(result);status('');return result;
  }catch(e){status(e.backend?'':'保存未确认：'+e.message+'。请重试；重复请求会由后台去重。',!e.backend);if(e.backend)pendingRequests.delete(fingerprint);if(e.code==='revision-conflict'){const latest=await api('read',{});setState(latest);}throw e;}
 });}
 function queueDraft(el){const id=el.dataset.id,field=el.dataset.draft;drafts.set(id,{...(drafts.get(id)||{}),[field]:el.value});clearTimeout(timers.get(id));timers.set(id,setTimeout(()=>flushOne(id).catch(()=>{}),450));}
 async function flushOne(id){clearTimeout(timers.get(id));timers.delete(id);const fields=drafts.get(id);if(!fields)return;drafts.delete(id);try{const db=getState();await mutatePage('edit',{id,fields},db,'');}catch(e){drafts.set(id,{...fields,...drafts.get(id)});throw e;}}
 async function flushDrafts(){for(const id of [...drafts.keys()])await flushOne(id);await chain;}
 async function exportPage(key,state,toast){
  const data=await api('export',{...pack(state),key}),bytes=Uint8Array.from(atob(data.base64),x=>x.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  urls.add(url);const a=native.createElement('a');a.href=url;a.download=data.filename;downloadRoot.append(a);a.click();a.remove();setTimer(()=>{URL.revokeObjectURL(url);urls.delete(url);},5000);toast('后台已导出当前筛选结果，共 '+data.count+' 条（模拟数据）');
 }
 root.addEventListener('click',e=>{if(e.target.closest('[data-action="retry-connection"]'))root.dispatchEvent(new CustomEvent('olda-retry'));},{signal:controller.signal});
 return {document,downloadRoot,renderPage,mutatePage,queueDraft,flushDrafts,exportPage,setTimer,dispose(){for(const id of drafts.keys())void flushOne(id).catch(()=>{});active=false;controls.dispose();modalLayer.dispose();controller.abort();for(const t of timers.values())clearTimeout(t);for(const t of ownedTimers)clearTimeout(t);for(const url of urls)URL.revokeObjectURL(url);urls.clear();timers.clear();ownedTimers.clear();}};
}
