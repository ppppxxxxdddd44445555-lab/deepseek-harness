import {RPC_NAMESPACE} from './shared/runtime.mjs';
import React from 'react';
import {ERPPage} from './client/App.jsx';
import {createApi} from './rpc-client.mjs';
import {localeDictionaries,createTranslator,localeFace} from './locale.mjs';
import {storeLocales} from './store-locales.mjs';
import {StoreSettings} from './client/StoreSettings.jsx';
export const inject=['slots','locale','connection','layout'];
export function apply(ctx){
 const namespace='local.erp',panel='local-dsh-erp';
 ctx.effect(()=>ctx.locale.register(namespace,localeDictionaries),'ERP: locale');
 const bound=ctx.locale.bind(namespace),t=createTranslator(bound),face=localeFace(ctx.locale),api=createApi(ctx.connection,RPC_NAMESPACE);
 const storeNamespace='local.erp.store';
 ctx.effect(()=>ctx.locale.register(storeNamespace,storeLocales),'ERP: store management locale');
 const callStore=(payload,signal)=>api.call('store',payload,signal);
 ctx.slots.inject('settings.section',()=>ctx.slots.register({name:'settings.section',id:'olda-store-management',order:35,locale:storeNamespace,label:()=>ctx.locale.bind(storeNamespace)('nav'),inject:()=>({call:callStore})},StoreSettings));
 function Main(){React.useSyncExternalStore(face.subscribe,face.getSnapshot,face.getSnapshot);return <ERPPage api={api} t={t}/>;}
 function Icon({size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m3 9 9-6 9 6v12H3ZM7 21V11h10v10M7 16h10"/></svg>;}
 ctx.slots.inject('main',()=>ctx.slots.register({name:'main',id:panel,key:panel,locale:namespace},Main));
 ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:panel,order:40,locale:namespace,label:()=>bound('title')},Icon));
}
