/** Bounded official CLI calls and cancellable browser authorization; subprocess output stays private. */
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname,join,isAbsolute} from 'node:path';
import {randomUUID} from 'node:crypto';

const failure=code=>Object.assign(new Error(code),{code});
const allowed=new Set(['list_stores','open_store','execute_script']);
const same=(a,b)=>a.profile===b.profile&&a.companyId===b.companyId&&a.userId===b.userId;

/** Create a subprocess runner that bounds output and waits for exit after cancellation.
 * @param config Native executable override, request/auth timeouts and output byte limit.
 * @param spawnProcess Process factory; the caller owns the returned child until close.
 * @returns Runner accepting fixed CLI arguments, cancellation and optional private authorization output.
 */
export function createCliProcessRunner(config,spawnProcess=spawn){
 return async(args,signal,onOutput)=>{
  let binary=config.cliPath;
  if(!binary){try{binary=join(dirname(createRequire(import.meta.url).resolve('@ziniao-open/cli/package.json')),'bin',process.platform==='win32'?'ziniao-cli.exe':'ziniao-cli');}catch(error){throw failure('CLI_MISSING');}}
  if(!isAbsolute(binary)||/\.(?:[cm]?js|cmd|bat|ps1)$/i.test(binary))throw failure('CLI_MISSING');
  signal?.throwIfAborted();
  return new Promise((resolve,reject)=>{
   const child=spawnProcess(binary,args,{shell:false,windowsHide:true,stdio:['ignore','pipe','pipe']});
   let output='',bytes=0,code;
   const stop=reason=>{code=reason;child.kill();};
   const abort=()=>stop('CANCELLED');signal?.addEventListener('abort',abort,{once:true});
   if(signal?.aborted)abort();
   const timer=setTimeout(()=>stop('CLI_TIMEOUT'),onOutput?config.authTimeoutMs:config.timeoutMs);
   const collect=chunk=>{bytes+=Buffer.byteLength(chunk);if(bytes>config.maxResponseBytes){stop('INVALID_RESPONSE');return;}if(onOutput)onOutput(chunk);else output+=chunk;};
   child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
   child.stdout.on('data',collect);
   child.stderr.on('data',chunk=>{if(onOutput)collect(chunk);else{bytes+=Buffer.byteLength(chunk);if(bytes>config.maxResponseBytes)stop('INVALID_RESPONSE');}});
   child.on('error',error=>{code=error.code==='ENOENT'?'CLI_MISSING':'CLI_FAILED';});
   child.on('close',status=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);if(code||status!==0)reject(failure(code||'CLI_FAILED'));else resolve(output);});
  });
 };
}

function decode(output,tool){
 let value;try{value=JSON.parse(output);}catch(error){throw failure('INVALID_RESPONSE');}
 let targetId;
 for(let i=0;i<8;i++){
  if(value?.ok===false||value?.isError===true||value?.exceptionDetails)throw failure('CLI_FAILED');
  if(typeof value?.targetId==='string')targetId=value.targetId;
  if(value?.ok===true&&value.data!==undefined){value=value.data;continue;}
  if(typeof value==='string'){try{value=JSON.parse(value);continue;}catch(error){throw failure('INVALID_RESPONSE');}}
  if(value?.result!==undefined){value=value.result;continue;}
  break;
 }
 return tool==='execute_script'&&value&&typeof value==='object'&&targetId?{...value,targetId}:value;
}

/** Own a CLI authorization subprocess and account-pinned tool calls.
 * @param config Native CLI override, operation/auth timeouts and output limit.
 * @param run Optional isolated subprocess runner receiving args, cancellation and private output callback.
 * @returns Account lookup, bounded invocation, authorization start/poll/cancel and awaited disposal.
 */
export function createStoreCli(config,run=createCliProcessRunner(config)){
 const lifecycle=new AbortController();let job,closed=false;
 const signalFor=signal=>signal?AbortSignal.any([signal,lifecycle.signal]):lifecycle.signal;
 async function account(signal){
  if(closed)throw failure('CLOSED');
  const value=decode(await run(['config','show'],signalFor(signal)));
  if(!value||['profile','companyId','userId'].some(key=>typeof value[key]!=='string'||!value[key]||value[key].length>256))throw failure('CLI_AUTH_REQUIRED');
  return {profile:value.profile,companyId:value.companyId,userId:value.userId};
 }
 const snapshot=()=>({id:job.id,state:job.state,...(job.url?{url:job.url}:{}),...(job.code?{code:job.code}:{}),pollMs:config.authPollMs});
 return {
  account,
  async invoke(tool,args,identity,signal){
   if(!allowed.has(tool))throw failure('INVALID_REQUEST');
   if(!same(await account(signal),identity))throw failure('CLI_ACCOUNT_CHANGED');
   const result=decode(await run(['zclaw','invoke',tool,'--args',JSON.stringify(args)],signalFor(signal)),tool);
   if(!same(await account(signal),identity))throw failure('CLI_ACCOUNT_CHANGED');
   return result;
  },
  async start(signal){
   if(closed)throw failure('CLOSED');signal?.throwIfAborted();
   if(job?.state==='pending')return snapshot();
   const controller=new AbortController(),profile=`olda-${randomUUID()}`;
   job={id:randomUUID(),state:'pending',controller};const current=job;let tail='';
   const timeout=setTimeout(()=>{current.code='CLI_TIMEOUT';controller.abort();},config.authTimeoutMs);
   const output=chunk=>{
    tail=(tail+chunk).slice(-4096);
    const match=tail.match(/https:\/\/open\.ziniao\.com\/memberAuth\?cliRequestId=([a-f0-9-]{36})(?:&from=cli)?(?:\s|$)/i);
    if(match&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(match[1]))current.url=`https://open.ziniao.com/memberAuth?cliRequestId=${match[1]}&from=cli`;
   };
   current.done=(async()=>{
    try{
     await run(['config','init','--new','--profile',profile],AbortSignal.any([controller.signal,lifecycle.signal]),output);
     controller.signal.throwIfAborted();const identity=await account(controller.signal);
     if(identity.profile!==profile)throw failure('CLI_ACCOUNT_CHANGED');
     current.identity=identity;current.state='authorized';
    }catch(error){current.state=controller.signal.aborted||lifecycle.signal.aborted?'cancelled':'failed';current.code=current.code||(['CLI_MISSING','CLI_TIMEOUT','CLI_ACCOUNT_CHANGED','CLI_AUTH_REQUIRED'].includes(error.code)?error.code:'CLI_FAILED');}
    finally{clearTimeout(timeout);tail='';}
   })();
   await Promise.resolve();return snapshot();
  },
  async poll(id){if(!job||id!==job.id)throw failure('INVALID_REQUEST');return snapshot();},
  async authorized(id){if(!job||job.id!==id||job.state!=='authorized')throw failure('CLI_AUTH_REQUIRED');return {...job.identity};},
  async cancel(id){if(!job||id!==job.id)throw failure('INVALID_REQUEST');if(job.state==='pending'){job.controller.abort();await job.done;}return snapshot();},
  async settled(){await job?.done;},
  async dispose(){closed=true;lifecycle.abort();job?.controller.abort();await job?.done;},
 };
}
