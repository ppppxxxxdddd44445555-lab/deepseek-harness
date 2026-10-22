/** Official CLI authorization owns its subprocess and never returns credential material. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createStoreCli,createCliProcessRunner} from '../src/host/store-cli.mjs';

const config={timeoutMs:1000,maxResponseBytes:20000,authTimeoutMs:1000,authPollMs:10};
const identity={profile:'boss',companyId:'company',userId:'user'};
test('CLI connection pins account identity, unwraps page targets and rejects a changed account',async()=>{
 let active={...identity};const calls=[];
 const cli=createStoreCli(config,async args=>{
  calls.push(args);
  if(args[0]==='config')return JSON.stringify({ok:true,data:{...active,apiKey:'never-return-me'}});
  return JSON.stringify({ok:true,data:{targetId:'tab',result:JSON.stringify({url:'https://sellercentral.amazon.com/'})}});
 });
 assert.deepEqual(await cli.account(),identity);
 assert.deepEqual(await cli.invoke('execute_script',{storeId:'shop',script:'fixed'},identity),{targetId:'tab',url:'https://sellercentral.amazon.com/'});
 active.userId='other';
 await assert.rejects(cli.invoke('open_store',{storeId:'shop'},identity),{code:'CLI_ACCOUNT_CHANGED'});
 assert.equal(calls.filter(a=>a[0]==='zclaw').length,1);
 await assert.rejects(cli.invoke('arbitrary',{},identity),{code:'INVALID_REQUEST'});
 await cli.dispose();
});
test('authorization only exposes the official URL, can be cancelled, and waits for child cleanup',async()=>{
 let stopped=false;
 const cli=createStoreCli(config,async(args,signal,onOutput)=>{
  onOutput('secret=do-not-display https://evil.example/memberAuth?cliRequestId=x\n');
  onOutput('https://open.ziniao.com/memberAuth?cliRequestId=12345678-1234-1234-1234-123456789abc&from=cli\n');
  await new Promise(resolve=>signal.addEventListener('abort',resolve,{once:true}));stopped=true;
  throw Object.assign(Error('hidden secret'),{code:'CANCELLED'});
 });
 const auth=await cli.start();assert.equal(auth.state,'pending');assert.ok(auth.url.startsWith('https://open.ziniao.com/memberAuth?'));
 assert.equal(JSON.stringify(auth).includes('secret'),false);
 await assert.rejects(cli.poll('wrong'),{code:'INVALID_REQUEST'});
 await cli.cancel(auth.id);assert.equal(stopped,true);assert.equal((await cli.poll(auth.id)).state,'cancelled');
 await cli.dispose();
});
test('completed authorization verifies its own new profile and failures remain sanitized',async()=>{
 let finish,started;
 const ready=new Promise(resolve=>started=resolve);
 const cli=createStoreCli(config,async(args,signal,onOutput)=>{
  if(args[0]==='config'&&args[1]==='show')return JSON.stringify({ok:true,data:{...identity,profile:'wrong',apiKey:'secret'}});
  onOutput('https://open.ziniao.com/memberAuth?cliRequestId=12345678-1234-1234-1234-123456789abc&from=cli\n');
  await new Promise(resolve=>{finish=resolve;started();});return '';
 });
 const auth=await cli.start();await ready;finish();await cli.settled();
 const result=await cli.poll(auth.id);assert.equal(result.state,'failed');assert.equal(result.code,'CLI_ACCOUNT_CHANGED');assert.equal(JSON.stringify(result).includes('secret'),false);
 await cli.dispose();
});

test('browser approval exposes only a verified identity for the newly created profile',async()=>{
 let profile;
 const cli=createStoreCli(config,async args=>{
  if(args[1]==='init'){profile=args.at(-1);return '';}
  return JSON.stringify({ok:true,data:{...identity,profile,apiKey:'private-key'}});
 });
 try{
  const auth=await cli.start();await cli.settled();
  const result=await cli.poll(auth.id);assert.equal(result.state,'authorized');assert.equal(JSON.stringify(result).includes('private-key'),false);
  assert.deepEqual(await cli.authorized(auth.id),{...identity,profile});
 }finally{await cli.dispose();}
});

test('the native runner contains output and waits for child close on cancellation',async()=>{
 let child,ready;const observed=new Promise(resolve=>ready=resolve);
 const runner=createCliProcessRunner({...config,cliPath:process.execPath,authTimeoutMs:30000},(_file,_args,options)=>{
  assert.equal(options.windowsHide,true);assert.equal(options.shell,false);
  child=spawn(process.execPath,['--input-type=module','-e',"process.stdout.write('ready');setInterval(()=>{},1000)"],options);return child;
 });
 const controller=new AbortController();const task=runner([],controller.signal,()=>ready());
 try{await observed;controller.abort();await assert.rejects(task,{code:'CANCELLED'});assert.ok(child.exitCode!==null||child.signalCode!==null);}
 finally{controller.abort();await task.catch(()=>{});}
 const oversized=createCliProcessRunner({...config,cliPath:process.execPath,maxResponseBytes:16,timeoutMs:30000},(_file,_args,options)=>spawn(process.execPath,['-e',"process.stdout.write('x'.repeat(1000))"],options));
 await assert.rejects(oversized([]),{code:'INVALID_RESPONSE'});
});
