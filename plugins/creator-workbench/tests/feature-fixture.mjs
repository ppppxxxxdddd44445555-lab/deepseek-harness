import {JSDOM} from 'jsdom';
import {createService} from '../src/service.mjs';
import {mountFeatures} from '../src/feature-runtime.mjs';
export async function setupFeatures(){
 const dom=new JSDOM('<div id="root"><div id="app"></div><div id="modal-root"></div></div>'),{window}=dom,root=window.document.querySelector('#root');
 const previous={AbortController:globalThis.AbortController,CSS:globalThis.CSS};globalThis.AbortController=window.AbortController;globalThis.CSS={escape:v=>String(v).replaceAll('"','\\"')};
 window.HTMLElement.prototype.scrollIntoView=function(){};
 const service=await createService({read:async()=>null,write:async()=>{},backup:async()=>{}},{clock:()=>new Date('2026-10-21T08:00:00Z')});
 let db=await service.dispatch('read');const ui={shopId:'shop-us'},views={co:{filters:{stage:'邀约',q:'a'},page:2,size:5}},calls=[],errors=[];
 const api=async(method,p)=>{calls.push({method,...p});return service.dispatch(method,p);};
 const modal=(title,body,footer)=>{root.querySelector('#modal-root').innerHTML=`<dialog><section class="modal"><header><h2>${title}</h2><button data-action="close">×</button></header><div class="modal-body">${body}</div><footer>${footer}</footer></section></dialog>`;};
 const features=mountFeatures(root,{api,getDb:()=>db,setDb:s=>{db=s;},ui,views,modal,closeModal:()=>root.querySelector('#modal-root').replaceChildren(),toast:t=>errors.push(t),mutate:async(command,p)=>{db=await api('action',{command,requestId:crypto.randomUUID(),...p});},render:()=>{},go:()=>{},flushDrafts:async()=>{}});
 const q=selector=>root.querySelector(selector),settle=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r));};
 return {dom,root,features,ui,views,calls,errors,api,q,get db(){return db;},set db(v){db=v;},settle,async click(action){q(`[data-action="${action}"]`).click();await settle();},change(el){el.dispatchEvent(new window.Event('change',{bubbles:true}));},async close(){features.dispose();await settle();await service.close();globalThis.AbortController=previous.AbortController;globalThis.CSS=previous.CSS;dom.window.close();}};
}
