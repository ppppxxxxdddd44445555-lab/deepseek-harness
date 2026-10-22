/** Read-only advertising access through the credential-owning ERP store service; no private data is persisted. */
import {emptyData} from '../core/demo.mjs';

export class ZiniaoAdsService {
 constructor({stores,operator}){this.stores=stores;this.operator=operator;this.pages=new Map();this.lifecycle=new AbortController();this.active=new Set();}
 async catalog(){
  const status=await this.stores.status(this.lifecycle.signal);
  if(!status.configured){this.pages.clear();return {configured:false,stores:[]};}
  const result=await this.stores.list(this.lifecycle.signal);
  const stores=result.stores.filter(store=>/亚马逊|amazon/i.test(store.platform));
  for(const id of this.pages.keys())if(!stores.some(store=>store.id===id))this.pages.delete(id);
  return {configured:true,stores};
 }
 dispatch(action,args={},caller='ui'){
  const work=this.run(action,args,caller);this.active.add(work);
  work.then(()=>this.active.delete(work),()=>this.active.delete(work));return work;
 }
 async run(action,args,caller){
  this.lifecycle.signal.throwIfAborted();
  const catalog=await this.catalog();
  const connection={mode:'ziniao',configured:catalog.configured,source:'ziniao_visible_page',allowWrites:false,scheduleEnabled:false};
  if(action==='snapshot')return {mode:'ziniao',operator:this.operator,connected:catalog.configured,connection,data:{...emptyData(),stores:catalog.stores.map(store=>({id:store.id,name:store.name,site:store.platform}))}};
  if(action==='connection')return connection;
  if(!catalog.configured)throw Error('KEY_REQUIRED');
  const storeId=args.storeId||args.scope?.storeId;
  const store=catalog.stores.find(store=>store.id===storeId);
  if(!store)throw Error('SELECT_ZINIAO_STORE');
  if(action==='ziniaoOpen'||action==='ziniaoRead'){
   if(caller!=='ui')throw Error('UI_ONLY');
   if(action==='ziniaoOpen')return this.stores.open(store.id,this.lifecycle.signal);
   this.pages.delete(store.id);
   const result=await this.stores.readAdvertising(store.id,this.lifecycle.signal);
   const latest=await this.catalog();
   if(!latest.stores.some(item=>item.id===store.id))throw Error('UNKNOWN_STORE');
   this.lifecycle.signal.throwIfAborted();
   this.pages.set(store.id,result);return result;
  }
  if(action==='query'||action==='context')return {mode:'ziniao',source:'ziniao_visible_page',store,coverage:'visible_page_only',page:this.pages.get(store.id)||null,metrics:null,complete:false};
  throw Error('ZINIAO_READ_ONLY');
 }
 async close(){this.lifecycle.abort();await Promise.allSettled([...this.active]);this.pages.clear();}
}
