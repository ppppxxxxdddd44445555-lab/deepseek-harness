/** UI-only store management. Preview tokens authorize exactly one explicitly confirmed edit. */
import {randomUUID} from 'node:crypto';
import {createStoreBridge} from './store-bridge.mjs';
import {storeAdsPageScript} from './store-ads-page.mjs';
import {storePageScript} from './store-page.mjs';
import {createStoreCli} from './store-cli.mjs';

const fail=code=>{throw Object.assign(new Error(code),{code});};
const actions=new Set(['status','connect','connect-cli','authorize','authorization','cancel-authorization','disconnect','list','open','inspect','ads-read','prepare','confirm','cancel']);
const kinds=new Set(['title','price','budget','bid','status']);

/** Create the credential-owning UI service; no Agent tool exposes its methods.
 * @param options Credential provider/key, deployment config, receipt journal and optional Bridge/CLI adapters. CLI grants store identity only.
 * @returns Serialized dispatch and disposal that waits for accepted operations.
 */
export function createStoreManager({credentials,credentialKey,config,journal,transport:bridge=createStoreBridge(config),cli=createStoreCli(config)}) {
  let queue=Promise.resolve(),closed=false;const proposals=new Map();
  const lifecycle=new AbortController();
  const cliRecord=record=>record?.kind==='grant'&&record.payload?.mode==='cli'&&['profile','companyId','userId'].every(k=>typeof record.payload[k]==='string'&&record.payload[k]&&record.payload[k].length<=256);
  const connection=record=>record?.kind==='api-key'?{configured:true,mode:'api'}:cliRecord(record)?{configured:true,mode:'cli',profile:record.payload.profile}:{configured:false};
  async function key(){const record=await credentials.readRecord(credentialKey);if(cliRecord(record)){const {profile,companyId,userId}=record.payload;return {profile,companyId,userId};}if(record?.kind!=='api-key'||!record.key)fail('KEY_REQUIRED');return record.key;}
  const transport=(tool,args,secret,signal)=>typeof secret==='string'?bridge(tool,args,secret,signal):cli.invoke(tool,args,secret,signal);
  async function list(secret,signal){
    const result=await transport('list_stores',{all:true,limit:config.maxStores},secret,signal);
    const items=result?.items;
    if(!Array.isArray(items)||items.length>config.maxStores||!Number.isInteger(result.total)||result.total!==items.length)fail('INVALID_RESPONSE');
    const ids=new Set();
    return items.map(row=>{
      if(typeof row?.storeId!=='string'||!row.storeId||row.storeId.length>256||ids.has(row.storeId)||typeof row.storeName!=='string'||typeof row.platformName!=='string')fail('INVALID_RESPONSE');
      ids.add(row.storeId);return {id:row.storeId,name:row.storeName.slice(0,256),platform:row.platformName.slice(0,256)};
    });
  }
  async function authorized(storeId,secret,signal){const store=(await list(secret,signal)).find(s=>s.id===storeId);if(!store)fail('UNKNOWN_STORE');if(!/亚马逊|amazon/i.test(store.platform))fail('AMAZON_ONLY');return store;}
  async function inspect(storeId,secret,signal,targetId){
    const page=await transport('execute_script',{storeId,script:storePageScript(undefined,config.maxPageChars),returnByValue:true,timeoutMs:config.timeoutMs,...(targetId?{targetId}:{})},secret,signal);
    if(typeof page?.url!=='string'||typeof page.title!=='string'||typeof page.text!=='string'||typeof page.targetId!=='string'||!page.targetId||!Array.isArray(page.fields))fail('INVALID_RESPONSE');
    if(targetId&&page.targetId!==targetId)fail('PAGE_CHANGED');
    if(page.status==='login')fail('LOGIN_REQUIRED');
    if(page.status==='unsupported')fail('AMAZON_PAGE_REQUIRED');
    let url;try{url=new URL(page.url);}catch(error){fail('INVALID_RESPONSE');}
    if(url.protocol!=='https:'||!['sellercentral.amazon.com','advertising.amazon.com'].includes(url.hostname))fail('AMAZON_PAGE_REQUIRED');
    if(page.fields.length>500||page.fields.some(f=>!kinds.has(f.kind)||typeof f.id!=='string'||typeof f.value!=='string'||typeof f.signature!=='string'||typeof f.label!=='string'||typeof f.context!=='string'))fail('INVALID_RESPONSE');
    return {...page,text:page.text.slice(0,config.maxPageChars)};
  }
  async function run(request,signal){
    if(!request||!actions.has(request.action))fail('INVALID_REQUEST');
    signal.throwIfAborted();
    const {action}=request;
    if(action==='status')return {...connection(await credentials.readRecord(credentialKey)),receipts:journal?await journal.read():[]};
    if(action==='authorize'){proposals.clear();return cli.start(signal);}
    if(action==='authorization')return cli.poll(request.id);
    if(action==='cancel-authorization')return cli.cancel(request.id);
    if(action==='connect-cli'){
      const identity=request.authorizationId?await cli.authorized(request.authorizationId):await cli.account(signal);
      const stores=await list(identity,signal);signal.throwIfAborted();
      await credentials.modifyRecord(credentialKey,async()=>({kind:'grant',payload:{mode:'cli',...identity}}));proposals.clear();
      return {configured:true,mode:'cli',profile:identity.profile,stores};
    }
    if(action==='disconnect'){await credentials.deleteRecord(credentialKey);proposals.clear();return {configured:false,stores:[]};}
    if(action==='cancel'){proposals.delete(request.proposalId);return {cancelled:true};}
    if(action==='connect'){
      if(typeof request.apiKey!=='string'||!request.apiKey.trim()||request.apiKey.length>4096||/[\r\n]/.test(request.apiKey))fail('INVALID_KEY');
      const secret=request.apiKey.trim();const stores=await list(secret,signal);signal.throwIfAborted();
      await credentials.modifyRecord(credentialKey,async()=>({kind:'api-key',key:secret}));proposals.clear();return {configured:true,mode:'api',stores};
    }
    const secret=await key();
    if(action==='list')return {configured:true,stores:await list(secret,signal)};
    if(action==='confirm'){
      if(request.confirmed!==true)fail('CONFIRM_REQUIRED');
      const proposal=proposals.get(request.proposalId);proposals.delete(request.proposalId);
      if(!proposal||proposal.expiresAt<=Date.now())fail('PROPOSAL_EXPIRED');
      await authorized(proposal.store.id,secret,signal);
      const page=await inspect(proposal.store.id,secret,signal,proposal.targetId);
      const field=page.fields.find(f=>f.id===proposal.field.id);
      if(page.url!==proposal.url||page.title!==proposal.title||JSON.stringify(field)!==JSON.stringify(proposal.field))fail('PAGE_CHANGED');
      const receipt={id:proposal.id,store:proposal.store,kind:field.kind,label:field.label,context:field.context,before:field.value,after:proposal.after,at:new Date().toISOString(),status:'unknown'};
      if(journal)await journal.write(receipt);
      let result;
      try{result=await transport('execute_script',{storeId:proposal.store.id,targetId:proposal.targetId,script:storePageScript({url:proposal.url,title:proposal.title,field,value:proposal.after},config.maxPageChars),returnByValue:true,timeoutMs:config.timeoutMs},secret,signal);}
      catch(error){fail('WRITE_UNKNOWN');}
      if(['changed','dirty','invalid'].includes(result?.status)){if(journal)await journal.write({...receipt,status:'not-submitted'});fail('PAGE_CHANGED');}
      if(result?.status!=='submitted')fail('WRITE_UNKNOWN');
      const submitted={...receipt,status:'submitted'};
      if(journal){try{await journal.write(submitted);}catch(error){fail('WRITE_UNKNOWN');}}
      return submitted;
    }
    if(typeof request.storeId!=='string'||!request.storeId)fail('INVALID_REQUEST');
    const store=await authorized(request.storeId,secret,signal);
    if(action==='open'){
      const result=await transport('open_store',{storeId:store.id,expectedName:store.name,privacyMode:false},secret,signal);
      if(result?.storeId!==store.id)fail('INVALID_RESPONSE');
      return {store,status:result?.kernelDownloading?'starting':'opened'};
    }
    if(action==='ads-read'){
      const page=await transport('execute_script',{storeId:store.id,script:storeAdsPageScript(config.maxPageChars),returnByValue:true,timeoutMs:config.timeoutMs},secret,signal);
      if(!page||typeof page.url!=='string'||typeof page.title!=='string'||typeof page.text!=='string'||!Array.isArray(page.tables)||typeof page.truncated!=='boolean')fail('INVALID_RESPONSE');
      if(page.status==='login')fail('LOGIN_REQUIRED');
      let url;try{url=new URL(page.url);}catch(error){fail('INVALID_RESPONSE');}
      if(page.status!=='ready'||url.protocol!=='https:'||url.hostname!=='advertising.amazon.com')fail('ADS_PAGE_REQUIRED');
      if(page.tables.some(table=>!Array.isArray(table)||table.some(row=>!Array.isArray(row)||row.some(cell=>typeof cell!=='string')))||page.text.length+page.tables.flat(2).reduce((n,cell)=>n+cell.length,0)>config.maxPageChars)fail('INVALID_RESPONSE');
      await authorized(store.id,secret,signal);
      return {store,page:{url:page.url,title:page.title,text:page.text,tables:page.tables,truncated:page.truncated},fetchedAt:new Date().toISOString()};
    }
    const page=await inspect(store.id,secret,signal);
    if(action==='inspect')return {store,page};
    if(action!=='prepare')fail('INVALID_REQUEST');
    const field=page.fields.find(f=>f.id===request.fieldId);
    if(!field)fail('FIELD_UNAVAILABLE');
    if(typeof request.value!=='string')fail('INVALID_VALUE');
    const after=request.value.trim();
    if(!after||after.length>200||after===field.value)fail('INVALID_VALUE');
    if(['budget','bid','price'].includes(field.kind)&&(!/^\d+(?:\.\d{1,2})?$/.test(after)||Number(after)<=0))fail('INVALID_VALUE');
    if(field.kind==='status'&&!field.options?.some(o=>o.value===after))fail('INVALID_VALUE');
    proposals.clear();
    const proposal={id:randomUUID(),store,field,url:page.url,title:page.title,targetId:page.targetId,after,expiresAt:Date.now()+config.proposalTtlMs};proposals.set(proposal.id,proposal);
    return {id:proposal.id,store,kind:field.kind,label:field.label,context:field.context,before:field.value,after,url:page.url,title:page.title,expiresAt:proposal.expiresAt};
  }
  return {
    dispatch(request,signal){if(closed)return Promise.reject(Object.assign(new Error('CLOSED'),{code:'CLOSED'}));const combined=signal?AbortSignal.any([signal,lifecycle.signal]):lifecycle.signal;const task=queue.then(()=>run(request,combined));queue=task.catch(()=>{});return task;},
    async dispose(){closed=true;lifecycle.abort();await cli.dispose();await queue;proposals.clear();},
  };
}
