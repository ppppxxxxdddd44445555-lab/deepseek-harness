import React from 'react';
import {createPortal} from 'react-dom';
import {mountRuntime} from './runtime.mjs';
import {creatorShortcutPaths} from './workspace-ui.mjs';
import {styles,assets} from './resources.mjs';
export const inject=['slots','locale','connection','layout','uiWorkspace','uiSession','uiConversation'];
/** Compose the shared native conversation inside the existing business workbench. */
export function apply(ctx){
 const namespace='olda.creator',panel='olda-creator-workbench',Native=React.createContext(null),h=React.createElement;
 ctx.effect(()=>ctx.uiWorkspace.registerConversationPanel(panel),'OLDA creator conversations');
 ctx.effect(()=>ctx.locale.register(namespace,{'zh':{title:'达人合作',products:'商品找达人',benchmark:'对标达人',methods:'选达人方法'},'en':{title:'Creator Collaboration',products:'Find creators by product',benchmark:'Similar creators',methods:'Search methods'}}),'OLDA creator locale');
 const t=ctx.locale.bind(namespace);
 let activeRoute='dashboard';
 async function api(method,payload={},signal){const result=await ctx.connection.rpc.call('/api','olda-creator/'+method,payload,signal);if(result?.ok!==true)throw Object.assign(Error(result?.error?.message||'DSH 后台无响应'),{code:result?.error?.code,details:result?.error?.details||{},backend:!!result?.error});return result.value;}
 function Dock(props){
  const bridge=React.useContext(Native),input=props.useInput(value=>value),current=React.useRef(null);
  current.current={sessionId:props.sessionId,actions:props.inputActions,input};
  React.useEffect(()=>{
   if(!bridge)return;
   const capture=()=>{
    const target=current.current,span=target.actions.captureInsertion(),scope=JSON.stringify(bridge.scope);
    return async text=>{
     const now=current.current;
     if(!bridge.active||JSON.stringify(bridge.scope)!==scope||now.sessionId!==target.sessionId||now.actions!==target.actions||now.input.draftRev!==span.draftRev||['submitting','adjudicating'].includes(now.input.phase))return false;
     return now.actions.insertText((now.input.draft?'\n\n':'')+text,{...span,start:now.input.draft.length,end:now.input.draft.length})===true;
    };
   };
   bridge.captureStage=capture;
   return()=>{if(bridge.captureStage===capture)bridge.captureStage=()=>null;};
  },[bridge,props.sessionId,props.inputActions]);
  if(!bridge)return null;
  return h('nav',{className:'creator-native-shortcuts','aria-label':t('title')},...['products','benchmark','methods'].map((key,index)=>h('button',{key,type:'button',onClick:()=>bridge.runtime?.openTool(index)},h('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,'aria-hidden':true},h('path',{d:creatorShortcutPaths[index]})),t(key))));
 }
 function Views(props){return h('div',{className:'creator-native-views'},props.renderSlot('conversation.session',{}));}
 const contentSlots={views:Views};
 function PageRoot({renderSlot}){return renderSlot('olda.creator.page',{});}
 function Main(props){
  const ref=React.useRef(null),runtime=React.useRef(null),sessionRef=React.useRef(props.sessionId),[error,setError]=React.useState(''),[epoch,setEpoch]=React.useState(0);
  const [view,setView]=React.useState({route:'dashboard',shopId:'',country:''}),viewRef=React.useRef(view);
  viewRef.current=view;
  const [target]=React.useState(()=>document.createElement('div'));
  const [bridge]=React.useState(()=>({active:false,initialRoute:activeRoute,sessionId:props.sessionId,products:[],openSession:async(id,task)=>{await api('workspace',{op:'preferences',requestId:crypto.randomUUID(),patch:{shopId:task.shopId,country:task.country}});return ctx.uiWorkspace.openSession(id);},captureStage:()=>null,newSession:()=>ctx.uiWorkspace.startSession()}));
  sessionRef.current=props.sessionId;bridge.sessionId=props.sessionId;bridge.scope={shopId:view.shopId,country:view.country};
  const session=props.useSession(s=>s),hero=props.sessionId===undefined;
  React.useEffect(()=>{
   let alive=true;bridge.active=true;target.className='creator-native';
   const stop=new AbortController(),root=ref.current;
   bridge.loadProducts=async (shopId,query)=>{
    if(shopId!==viewRef.current.shopId)throw Error('请先在顶部选择目标店铺');
    const sessionId=sessionRef.current;
    const data=await api('native',{op:'products',sessionId,query},stop.signal);
    if(!alive||sessionId!==sessionRef.current||shopId!==viewRef.current.shopId)throw Error('会话已切换，请重新选择商品');
    bridge.products=data.records.map(r=>({productId:r.ref.id,sharedRef:r.ref,listingRef:r.listingRef,shopId,name:r.fields.name?.state==='present'?r.fields.name.value:r.ref.id,
     platformProductId:JSON.stringify(r.ref),status:'unknown',price:null,currency:'',image:''}));
   };
   const retry=()=>setEpoch(n=>n+1);root.addEventListener('olda-retry',retry);
   api('read',{},stop.signal).then(snapshot=>{if(alive){runtime.current=mountRuntime(root,api,snapshot,assets,(route,scope)=>{
    activeRoute=route;const host=root.querySelector('[data-native-chat]');if(host)host.append(target);else target.remove();
    setView(old=>old.route===route&&old.shopId===scope.shopId&&old.country===scope.country?old:{route,...scope});
   },bridge);bridge.runtime=runtime.current;bridge.refresh=async()=>{const result=await api('native',{op:'state',sessionId:sessionRef.current},stop.signal);return runtime.current?.applyNativeTask(result.task);};}}).catch(e=>{if(alive)setError(e.message);});
   return()=>{alive=false;bridge.active=false;bridge.runtime=null;stop.abort();root.removeEventListener('olda-retry',retry);runtime.current?.dispose();runtime.current=null;target.remove();};
  },[epoch]);
  React.useEffect(()=>{void runtime.current?.setNativeSession(props.sessionId).catch(e=>setError(e.message));},[props.sessionId]);
  React.useEffect(()=>{
   if(view.route!=='ai-creators'||!props.sessionId)return;
   let alive=true,timer;const stop=new AbortController(),sessionId=props.sessionId;
   const receive=async result=>{if(alive){setError('');await runtime.current?.applyNativeTask(result.task);}};
   const poll=async()=>{try{await receive(await api('native',{op:'state',sessionId},stop.signal));}catch(e){if(alive)setError(e.message);}finally{if(alive)timer=setTimeout(poll,2000);}};
   api('native',{op:'bind',sessionId,shopId:view.shopId,country:view.country},stop.signal).then(receive).then(()=>{if(alive)timer=setTimeout(poll,2000);}).catch(e=>{if(alive)setError(e.message);});
   return()=>{alive=false;stop.abort();clearTimeout(timer);bridge.products=[];};
  },[view.route,view.shopId,view.country,props.sessionId,epoch]);
  const phase=!hero&&(!session||session.openState==='loading')?'settling':hero?'hero':'active';
  return h(React.Fragment,null,h('div',{className:'olda-cw',ref,'data-olda-plugin':'1'},
   h('style',null,styles),h('div',{'data-connection-status':true,hidden:true,role:'status'}),
   h('div',{id:'app'},h('p',{style:{padding:40}},error||'正在连接 OLDA 业务后台…')),
   h('div',{id:'modal-root'}),h('div',{id:'toast-root','aria-live':'polite'}),h('div',{'data-download-root':true,hidden:true})),
   createPortal(h(Native.Provider,{value:bridge},error&&h('div',{role:'alert',className:'creator-native-error'},error),
    props.renderFactorySlot('conversation.content',{variant:'embedded',phase,hero},{slots:contentSlots})),target));
 }
 function Icon(){return h('svg',{width:21,height:21,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7},h('circle',{cx:9,cy:7,r:4}),h('path',{d:'M2 21v-3c0-7 14-7 14 0v3M16 3c7 0 7 8 0 8M19 15c4 1 4 3 4 6'}));}
 ctx.slots.inject('conversation.input.dock',()=>ctx.slots.register({name:'conversation.input.dock',id:panel,order:30,locale:namespace},Dock));
 ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:panel,locale:namespace,children:{'olda.creator.page':{kind:'single',scope:'session-maybe'}}},PageRoot));
 ctx.slots.inject('olda.creator.page',()=>ctx.slots.register({name:'olda.creator.page',locale:namespace},Main));
 ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:panel,order:42,locale:namespace,label:()=>t('title')},Icon));
}
