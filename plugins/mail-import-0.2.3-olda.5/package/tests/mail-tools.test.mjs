import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,rmdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../../../../apps/cli/package.json',import.meta.url));
const pluginRequire=createRequire(new URL('../package.json',import.meta.url));
const {Context}=await import(pathToFileURL(req.resolve('@deepseek-ai/cordis')));
const {default:SystemPrompt}=await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-system-prompt')));
const {default:ToolRuntime}=await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-tools')));
const work=mkdtempSync(join(tmpdir(),'olda-mail-tools-'));
const hostFile=join(work,'host.mjs');
const inbound=join(work,'inbound-must-not-be-scanned');mkdirSync(inbound);writeFileSync(join(inbound,'shop.json'),JSON.stringify({email:'pending@example.com',source:'test'}));
let host=readFileSync(new URL('../lib/index.js',import.meta.url),'utf8')
 .replaceAll('import.meta.url',JSON.stringify(new URL('../lib/index.js',import.meta.url).href))
 .replace(/from "(@deepseek-ai\/[^"]+)"/g,(_,name)=>'from '+JSON.stringify(pathToFileURL(pluginRequire.resolve(name)).href));
writeFileSync(hostFile,host+'\nexport {createService,registerTools};\n');
const {createService,registerTools}=await import(pathToFileURL(hostFile));
after(()=>{rmSync(hostFile);rmSync(join(inbound,'shop.json'));rmdirSync(inbound);rmdirSync(work);});
async function fixture(outcome='allowed-once') {
 const ctx=new Context();await ctx.plugin(SystemPrompt);await ctx.plugin(ToolRuntime);
 const requests=[];const writes=[];let decide=outcome;
 if(outcome!=='missing')ctx.provide('approval',{async request(request){requests.push(request);return typeof decide==='function'?decide(request):decide;}});
 const entries={accounts:new Map([['visible',{id:'visible',name:'店铺邮箱',email:'store@outlook.com',allowAgentAccess:true,writeSeenBack:true,signature:'客服签名',folders:[],addedAt:'1'}],['hidden',{id:'hidden',name:'私有邮箱',email:'private@gmail.com',allowAgentAccess:false,folders:[],addedAt:'2'}]]),emails:new Map([['message',{accountId:'visible',folder:'inbox',seen:false,star:false,subject:'订单咨询',fromName:'客户',fromAddress:'customer@example.com',to:'store@outlook.com',date:'2026-10-19T00:00:00Z',text:'邮件正文',smartFolders:[],attachments:[]}],['hidden-message',{accountId:'hidden',folder:'inbox',seen:false,subject:'私密邮件',text:'private',smartFolders:[],attachments:[]}]]),meta:new Map([['main',{schemaVersion:1,accounts:{},newSinceAck:7,pendingBindings:[]}]])};
 for(const [key,record] of entries.emails) entries.emails.set(key,{schemaVersion:1,uid:1,messageId:'fixture-'+key,fromName:'客户',fromAddress:'customer@example.com',to:'store@outlook.com',date:'2026-10-19T00:00:00Z',snippet:'邮件摘要',seen:false,star:false,hasAttachment:false,attachments:[],smartFolders:[],syncedAt:'2026-10-19T00:00:00Z',...record});
 const tables=Object.fromEntries(Object.entries(entries).map(([name,map])=>[name,{get:key=>map.get(key),entries:()=>map.entries(),put:async(key,value)=>{writes.push({table:name,key});map.set(key,value);},delete:async key=>{writes.push({table:name,key});map.delete(key);}}]));
 const network=[];
 const service=createService({tables,config:{},syncEngine:{writeFlags:async(...args)=>network.push(['flags',...args]),moveMessages:async(...args)=>{network.push(['move',...args]);return {moved:args[1].length};}},mailer:{send:async(...args)=>{network.push(['send',...args]);return {messageId:'test-message'};}},getAuth:async()=>({secret:'test-only',from:'fixture'}),verifyImap:async()=>({}),inboundDir:join(work,'inbound-must-not-be-scanned')});
 const dispose=registerTools(ctx,service);let serial=0;
 const execute=(name,args={},signal=new AbortController().signal)=>ctx.tools.execute({name,arguments:args,callId:'mail-'+(++serial),signal,agent:{session:{}}});
 return {ctx,service,entries,writes,network,requests,execute,setOutcome:value=>decide=value,async close(){dispose();await ctx.fiber.dispose();}};
}
test('Agent list/search/read are approval-free, keep unread flags, do not acknowledge mail or scan inbound',async()=>{
 const f=await fixture();try {
  for(const [name,args] of [['mail_list_accounts',{}],['mail_list_emails',{}],['mail_search_emails',{query:'订单'}],['mail_read_email',{key:'message'}],['mail_read_email',{key:'message',markSeen:false}]]) {
   const result=await f.execute(name,args);assert.ok(!result.isError,JSON.stringify(result));assert.ok(!JSON.stringify(result).includes('private@gmail.com'));
  }
  await f.service.dispatch('read',{ackNew:true},new AbortController().signal,{agent:true});
  assert.equal(f.entries.emails.get('message').seen,false);assert.equal(f.entries.meta.get('main').newSinceAck,7);
  assert.deepEqual(f.writes,[]);assert.deepEqual(f.network,[]);assert.deepEqual(f.requests,[]);assert.equal(existsSync(join(inbound,'shop.json')),true);
  assert.equal((await f.execute('mail_read_email',{key:'hidden-message'})).isError,true);
 } finally {await f.close();}
});
test('every mail write needs a fresh approval including explicit markSeen on read',async()=>{
 const f=await fixture();try {
  const cases=[['mail_mark_email',{key:'message',seen:true}],['mail_mark_email',{key:'message',star:true}],['mail_read_email',{key:'message',markSeen:true}],['mail_send_email',{accountId:'visible',to:'customer@example.com',subject:'回复',text:'完整回复正文',attachments:[]}],['mail_move_emails',{accountId:'visible',keys:['message'],target:'sent'}],['mail_trash_emails',{accountId:'visible',keys:['message']}]];
  let approved=0;
  for(const [name,args] of cases) {
   f.setOutcome('rejected');const writes=f.writes.length;const network=f.network.length;
   assert.equal((await f.execute(name,args)).isError,true);assert.equal(f.writes.length,writes);assert.equal(f.network.length,network);
   f.setOutcome('allowed-once');const result=await f.execute(name,args);assert.ok(!result.isError,JSON.stringify(result));approved+=2;assert.equal(f.requests.length,approved);
  }
  const sent=f.requests.find(request=>request.toolName==='mail_send_email');
  assert.ok(sent.displayReason.en);assert.match(sent.displayReason.zh,/store@outlook.com/);assert.match(sent.displayReason.zh,/完整回复正文/);assert.match(sent.displayReason.zh,/客服签名/);
  assert.match(f.requests.find(request=>request.toolName==='mail_trash_emails').displayReason.zh,/订单咨询/);
 } finally {await f.close();}
});
test('missing approval, wrong account and middleware bypass cannot dispatch mail writes',async()=>{
 for(const outcome of ['missing','unavailable','cancelled']) {
  const f=await fixture(outcome);try {assert.equal((await f.execute('mail_mark_email',{key:'message',star:true})).isError,true);assert.deepEqual(f.writes,[]);}finally{await f.close();}
 }
 const f=await fixture();try {
  assert.equal((await f.execute('mail_move_emails',{accountId:'visible',keys:['hidden-message'],target:'sent'})).isError,true);
  assert.equal(f.requests.length,0);
  const skip=f.ctx.on('tools/pre-execute',async()=>({kind:'allow'}),{prepend:true});
  assert.equal((await f.execute('mail_mark_email',{key:'message',star:true})).isError,true);
  assert.deepEqual(f.writes,[]);skip();
 } finally {await f.close();}
});
test('cancelled pending approval never changes mail',async()=>{
 const f=await fixture();const controller=new AbortController();
 try {
  let release;const question=new Promise(resolve=>release=resolve);
  f.setOutcome(async request=>{release();return new Promise(resolve=>request.signal.addEventListener('abort',()=>resolve('cancelled'),{once:true}));});
  const pending=f.execute('mail_mark_email',{key:'message',seen:true},controller.signal);
  await question;controller.abort();assert.equal((await pending).isError,true);assert.deepEqual(f.writes,[]);
 } finally {await f.close();}
});

test('mail tool transcript records query output and write approval details',async()=>{
 const f=await fixture('rejected');try {
  const read=await f.execute('mail_read_email',{key:'message'});
  await f.execute('mail_send_email',{accountId:'visible',to:'customer@example.com',subject:'回复',text:'完整回复正文',attachments:[]});
  await f.execute('mail_mark_email',{key:'message',seen:false,star:true});
  const transcript=JSON.stringify({tools:f.ctx.tools.schemas().map(schema=>({name:schema.name,description:schema.description})),read:read.content,approvals:f.requests.map(request=>({tool:request.toolName,displayReason:request.displayReason}))},null,2)+'\n';
  const file=new URL('expected/mail-tools.json',import.meta.url);
  if(process.env.UPDATE_MAIL_SNAPSHOTS==='1')writeFileSync(file,transcript);
  assert.equal(transcript,readFileSync(file,'utf8'));
 } finally {await f.close();}
});

test('existing conversation prompt assembly includes mail tools without a picker',async()=>{
 const f=await fixture();try {
  const prompt=await f.ctx.systemPrompt.assemble();
  for(const name of ['mail_list_accounts','mail_list_emails','mail_read_email','mail_search_emails','mail_mark_email','mail_send_email','mail_move_emails','mail_trash_emails']) assert.ok(prompt.tools.some(tool=>tool.name===name),name);
 } finally {await f.close();}
});
test('plugin disposal withdraws pending approval before tool resources are removed',async()=>{
 const f=await fixture();let ready;const asked=new Promise(resolve=>ready=resolve);
 f.setOutcome(async request=>{ready();return new Promise(resolve=>request.signal.addEventListener('abort',()=>resolve('cancelled'),{once:true}));});
 const pending=f.execute('mail_mark_email',{key:'message',seen:true});
 await asked;await f.close();assert.equal((await pending).isError,true);assert.deepEqual(f.writes,[]);
});
