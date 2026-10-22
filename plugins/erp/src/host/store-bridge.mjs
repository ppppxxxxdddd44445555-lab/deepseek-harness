/** Loopback-only Ziniao Bridge transport. Remote messages and credentials never enter failures. */
const allowed=new Set(['list_stores','open_store','get_page_content','execute_script']);
const failure=code=>Object.assign(new Error(code),{code});

/** Create a bounded HTTP transport for fixed store-management operations.
 * @param config Validated loopback URL, timeout and response limit.
 * @param fetcher HTTP implementation; tests may supply an isolated transport.
 * @returns A tool invocation function that rejects invalid and failed envelopes.
 */
export function createStoreBridge(config,fetcher=fetch) {
  const url=new URL(config.baseUrl);
  if(url.protocol!=='http:'||!['127.0.0.1','[::1]'].includes(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw failure('INVALID_BRIDGE');
  return async(tool,args,key,signal)=>{
    if(!allowed.has(tool))throw failure('INVALID_REQUEST');
    let response;
    try {response=await fetcher(new URL('/zclaw/tools/invoke',url),{method:'POST',redirect:'error',headers:{'content-type':'application/json','X-ZClaw-Api-Key':key},body:JSON.stringify({tool,args}),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(config.timeoutMs)]):AbortSignal.timeout(config.timeoutMs)});}
    catch(error){if(signal?.aborted)throw failure('CANCELLED');throw failure('BRIDGE_UNAVAILABLE');}
    if(response.status===401||response.status===403)throw failure('AUTH_REQUIRED');
    if(!response.ok)throw failure('BRIDGE_FAILED');
    let value;
    try {
      let text='';const reader=response.body.getReader();const decoder=new TextDecoder();let bytes=0;
      try {while(true){const next=await reader.read();if(next.done)break;bytes+=next.value.byteLength;if(bytes>config.maxResponseBytes)throw failure('INVALID_RESPONSE');text+=decoder.decode(next.value,{stream:true});}text+=decoder.decode();}
      finally {await reader.cancel();reader.releaseLock();}
      value=JSON.parse(text);
    } catch(error){throw failure('INVALID_RESPONSE');}
    if(value?.ret!==0)throw failure(['ACCOUNT_API_KEY_MISMATCH','INVALID_API_KEY','UNAUTHORIZED'].includes(value?.code)?'AUTH_REQUIRED':'BRIDGE_FAILED');
    let data=value.data,targetId;
    for(let depth=0;depth<6;depth++){
      if(data?.ok===false||data?.isError===true)throw failure('BRIDGE_FAILED');
      if(data?.exceptionDetails)throw failure('BRIDGE_FAILED');
      if(typeof data?.targetId==='string')targetId=data.targetId;
      if(data?.ok===true&&data.data!==undefined){data=data.data;continue;}
      if(typeof data==='string'){try{data=JSON.parse(data);continue;}catch(error){throw failure('INVALID_RESPONSE');}}
      if(data?.result!==undefined){data=data.result;continue;}
      break;
    }
    return tool==='execute_script'&&data&&typeof data==='object'&&targetId?{...data,targetId}:data;
  };
}
