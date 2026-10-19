import { setTimeout as delay } from 'node:timers/promises';
import { gunzipSync } from 'node:zlib';
import { resources } from './api-resources.mjs';

const hosts={NA:'https://advertising-api.amazon.com',EU:'https://advertising-api-eu.amazon.com',FE:'https://advertising-api-fe.amazon.com'};
/** Stable errors contain a code, HTTP status and request identifier; never tokens or raw response bodies. */
export class AdsApiError extends Error {
 constructor(code,{status,requestId,outcome}={}){super(code);this.code=code;this.status=status;this.requestId=requestId;this.outcome=outcome;}
}
/** Keep opaque numeric identifiers as strings using the parser's original integer token. */
export function parseAmazonJson(text){return JSON.parse(text,(key,value,context)=>/id$/i.test(key)&&context?.source&&/^\d+$/.test(context.source)?context.source:value);}
async function boundedBody(response,maxBytes){
 const reader=response.body?.getReader();if(!reader)return new Uint8Array();const chunks=[];let size=0;
 try{for(;;){const{done,value}=await reader.read();if(done)break;size+=value.length;if(size>maxBytes)throw new AdsApiError('RESPONSE_TOO_LARGE');chunks.push(value);}}catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
 return Buffer.concat(chunks);
}
/** LWA token provider and regional Ads HTTP transport. Writes are dispatched once, including on timeout/5xx. */
export class AmazonApi {
 constructor(config,{env=process.env,fetch:fetchImpl=globalThis.fetch,now=Date.now}={}){this.config=config;this.env=env;this.fetch=fetchImpl;this.now=now;this.token=null;this.refreshing=null;this.controller=new AbortController();}
 status(){return {configured:[this.config.clientIdEnv,this.config.clientSecretEnv,this.config.refreshTokenEnv].every(name=>!!this.env[name]),region:this.config.region,allowWrites:!!this.config.allowWrites,missing:[this.config.clientIdEnv,this.config.clientSecretEnv,this.config.refreshTokenEnv].filter(name=>!this.env[name])};}
 close(){this.controller.abort();this.token=null;}
 async accessToken(){
  if(!this.status().configured)throw new AdsApiError('NOT_CONFIGURED');
  if(this.token&&this.token.until>this.now()+60000)return this.token.value;
  if(this.refreshing)return this.refreshing;
  const job=(async()=>{
   try{const response=await this.fetch('https://api.amazon.com/auth/o2/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},redirect:'error',signal:AbortSignal.any([this.controller.signal,AbortSignal.timeout(this.config.timeoutMs)]),body:new URLSearchParams({grant_type:'refresh_token',client_id:this.env[this.config.clientIdEnv],client_secret:this.env[this.config.clientSecretEnv],refresh_token:this.env[this.config.refreshTokenEnv]})});
    if(!response.ok)throw new AdsApiError('AUTH_FAILED',{status:response.status});
    const data=parseAmazonJson(Buffer.from(await boundedBody(response,this.config.maxResponseBytes)).toString('utf8'));
    if(typeof data.access_token!=='string'||!(data.expires_in>0))throw new AdsApiError('AUTH_INVALID_RESPONSE');
    this.token={value:data.access_token,until:this.now()+data.expires_in*1000};return data.access_token;
   }catch(error){if(error instanceof AdsApiError)throw error;throw new AdsApiError(this.controller.signal.aborted?'DISPOSED':'AUTH_UNAVAILABLE');}
  })();this.refreshing=job;try{return await job;}finally{this.refreshing=null;}
 }
 async request(path,{method='GET',profileId,body,media='application/json',accept=media,read=method==='GET',nonAdvertising=false}={}){
  if(!read&&!this.config.allowWrites&&!nonAdvertising)throw new AdsApiError('WRITES_DISABLED');
  if(!/^\/[a-zA-Z0-9/?=&._%-]+$/.test(path))throw new AdsApiError('INVALID_API_PATH');
  const token=await this.accessToken(),headers={Authorization:'Bearer '+token,'Amazon-Advertising-API-ClientId':this.env[this.config.clientIdEnv],Accept:accept};
  if(profileId)headers['Amazon-Advertising-API-Scope']=String(profileId);if(body!==undefined)headers['Content-Type']=media;
  if(!read)headers.Prefer='return=representation';
  for(let attempt=0;;attempt++){
   let response;
   try{response=await this.fetch(hosts[this.config.region]+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.any([this.controller.signal,AbortSignal.timeout(this.config.timeoutMs)]),redirect:'error'});
    if(read&&(response.status===429||response.status>=500)&&attempt<this.config.readRetries){await response.body?.cancel();const seconds=Number(response.headers.get('retry-after'));await delay(Math.min(10000,Number.isFinite(seconds)&&seconds>0?seconds*1000:250*2**attempt),undefined,{signal:this.controller.signal});continue;}
    if(!response.ok){if(response.status===401)this.token=null;const requestId=response.headers.get('x-amzn-requestid')||undefined;throw new AdsApiError(!read&&response.status>=500?'OUTCOME_UNKNOWN':response.status===401?'AUTH_EXPIRED':response.status===403?'PERMISSION_DENIED':response.status===429?'RATE_LIMITED':'AMAZON_REJECTED',{status:response.status,requestId,outcome:!read&&response.status>=500?'unknown':'rejected'});}
    return parseAmazonJson(Buffer.from(await boundedBody(response,this.config.maxResponseBytes)).toString('utf8'));
   }catch(error){if(error instanceof AdsApiError){if(!read&&['RESPONSE_TOO_LARGE'].includes(error.code))throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});throw error;}
    if(!read)throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});
    if(this.controller.signal.aborted)throw new AdsApiError('DISPOSED');
    if(attempt<this.config.readRetries)continue;throw new AdsApiError('NETWORK_UNAVAILABLE');
   }
  }
 }
 async profiles(){const result=await this.request('/v2/profiles?apiProgram=campaign&accessLevel=view');if(!Array.isArray(result))throw new AdsApiError('INVALID_API_RESPONSE');return result;}
 async list(type,profileId,filters={}){
  const resource=resources[type];if(!resource)throw new AdsApiError('UNSUPPORTED_ENTITY');
  const rows=[],seen=new Set();let nextToken;
  for(let page=0;page<this.config.maxPages;page++){
   const result=await this.request(resource.path+'/list',{method:'POST',profileId,body:{...filters,...(nextToken?{nextToken}:{})},media:resource.listMedia,read:true});
   if(!Array.isArray(result[resource.listKey]))throw new AdsApiError('INVALID_API_RESPONSE');rows.push(...result[resource.listKey]);
   if(!result.nextToken)return rows;if(seen.has(result.nextToken))throw new AdsApiError('PAGINATION_LOOP');seen.add(result.nextToken);nextToken=result.nextToken;
  }
  throw new AdsApiError('PAGINATION_LIMIT');
 }
 async mutate(type,profileId,action,items){
  const resource=resources[type];if(!resource||!['create','update','archive'].includes(action)||!Array.isArray(items)||!items.length||items.length>100)throw new AdsApiError('INVALID_MUTATION');
  if(action==='archive'&&!resource.deleteKey)throw new AdsApiError('UNSUPPORTED_OPERATION');
  const payload=action==='archive'?{[resource.deleteKey]:{include:items.map(row=>String(row[resource.idField]))}}:{[resource.key]:items};
  const result=await this.request(resource.path+(action==='archive'?'/delete':''),{method:action==='update'?'PUT':'POST',profileId,body:payload,media:resource.media});
  const container=result[resource.key];if(!container||!Array.isArray(container.success??[])||!Array.isArray(container.error??[]))throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});
  const statuses=new Map();
  for(const [state,records]of [['success',container.success||[]],['failed',container.error||[]]])for(const record of records){
   const index=record.index;if(!Number.isInteger(index)||index<0||index>=items.length||statuses.has(index))throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});
   const id=record[resource.idField]||record.campaignNegativeKeywordId||record.campaignNegativeTargetId||record[resource.key]?.[resource.idField]||items[index][resource.idField];
   if(state==='success'&&id==null)throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});
   statuses.set(index,{index,status:state,...(id!=null?{id:String(id)}:{}),...(state==='failed'?{code:String(record.errors?.[0]?.errorType||record.code||'ENTITY_REJECTED').replace(/[^A-Za-z0-9_]/g,'').slice(0,100)}:{})});
  }
  if(statuses.size!==items.length)throw new AdsApiError('OUTCOME_UNKNOWN',{outcome:'unknown'});
  return [...statuses.values()].sort((a,b)=>a.index-b.index);
 }
 async categories(profileId){return this.request('/sp/targets/categories',{profileId,media:'application/vnd.spproducttargetingresponse.v3+json'});}
 async downloadReport(url){
  let target;try{target=new URL(url);}catch(error){throw new AdsApiError('INVALID_REPORT_URL');}
  if(target.protocol!=='https:'||target.username||target.password||!(target.hostname.endsWith('.amazonaws.com')||target.hostname.endsWith('.amazon.com')||target.hostname.endsWith('.cloudfront.net')))throw new AdsApiError('INVALID_REPORT_URL');
  try{const response=await this.fetch(target.href,{method:'GET',redirect:'error',signal:AbortSignal.any([this.controller.signal,AbortSignal.timeout(this.config.timeoutMs)])});if(!response.ok)throw new AdsApiError('REPORT_DOWNLOAD_FAILED',{status:response.status});
   const bytes=await boundedBody(response,this.config.maxResponseBytes);const text=bytes[0]===31&&bytes[1]===139?gunzipSync(bytes,{maxOutputLength:this.config.maxResponseBytes}).toString('utf8'):Buffer.from(bytes).toString('utf8');return parseAmazonJson(text);
  }catch(error){if(error instanceof AdsApiError)throw error;throw new AdsApiError('REPORT_DOWNLOAD_FAILED');}
 }
}
