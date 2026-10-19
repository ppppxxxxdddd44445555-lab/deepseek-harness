import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as tar from 'tar';
import { createModelPackages } from '../src/content-models/packages.mjs';
import { patchContentHost } from '../src/content-models/patch.mjs';
import { patchPackageHost } from '../src/content-models/package-patch.mjs';
import { createAliyunMedia,downloadAliyunOutput } from '../src/content-models/aliyun.mjs';

function fixture(fetchImpl) {
  let document;
  const secrets=new Map();
  const store={ db:{ prepare:()=>({get:()=>document===undefined?undefined:{payload:document},run:(_key,value)=>{document=value;}}) },transaction:fn=>fn() };
  const credentials={ describe:async ref=>({configured:secrets.has(ref),writable:true}),resolve:async ref=>secrets.has(ref)?{value:secrets.get(ref),source:'test'}:undefined,set:async(ref,value)=>{secrets.set(ref,value);},unset:async ref=>{secrets.delete(ref);} };
  const legacy={listModels:()=>[],submitVideo:async req=>req};
  const createBase=(_config,options)=>({listModels:()=>[],submitImage:async req=>({req,key:options.env.PACKAGE_KEY}),submitVideo:async req=>({req,key:options.env.PACKAGE_KEY}),pollVideo:async req=>({req,key:options.env.PACKAGE_KEY}),restoreOutput:()=>{},downloadOutput:()=>{}});
  return {store,credentials,legacy,createBase,fetchImpl,secrets,getDocument:()=>document};
}

test('package metadata excludes credentials, supports several models and reloads from storage',async()=>{
  const f=fixture();const p=await createModelPackages({...f,registry:f.legacy});
  await p.call('save',{connection:{name:'火山账号',vendor:'ark',service:'standard',region:'cn',models:[{id:'doubao-seedance-2-5-260628',enabled:true},{id:'doubao-seedream-5-0-pro-260628',enabled:true}]},apiKey:'test-private-key'});
  const view=await p.call('list',{});assert.equal(view.connections.length,1);assert.equal(p.registry.listModels().length,2);
  assert.ok(!JSON.stringify(view).includes('test-private-key'));assert.ok(!f.getDocument().includes('test-private-key'));
  const restored=await createModelPackages({...f,registry:f.legacy});assert.equal(restored.registry.listModels().length,2);
});

test('the same upstream model under two connections uses the selected credential',async()=>{
 const f=fixture();const p=await createModelPackages({...f,registry:f.legacy});
 for(const [name,apiKey]of [['甲','key-a'],['乙','key-b']])await p.call('save',{connection:{name,vendor:'ark',service:'standard',region:'cn',models:[{id:'doubao-seedream-5-0-pro-260628',enabled:true}]},apiKey});
 const models=p.registry.listModels();assert.equal(new Set(models.map(m=>m.id)).size,2);
 const chosen=models.find(m=>m.connectionName==='乙');const result=await p.registry.submitImage({provider:chosen.provider,model:chosen.id,prompt:'cup',size:'2K',count:1,ratio:'1:1'});
 assert.equal(result.key,'key-b');assert.equal(result.req.model,'doubao-seedream-5-0-pro-260628');
});

test('saving stale forms and editing connections used by active jobs are rejected',async()=>{
 const f=fixture();let active=false;const p=await createModelPackages({...f,registry:f.legacy,isActive:()=>active});
 await p.call('save',{connection:{name:'账号',vendor:'ark',service:'standard',region:'cn',models:[{id:'doubao-seedance-2-5-260628',enabled:true}]},apiKey:'key'});
 const c=(await p.call('list',{})).connections[0];
 await assert.rejects(p.call('save',{connection:{...c,revision:0}}),e=>e.code==='revision-conflict');
 active=true;await assert.rejects(p.call('save',{connection:c}),e=>e.code==='connection-busy');
});

test('subscription requests stay on dedicated endpoints and keep model IDs explicit',async()=>{
 const sent=[];
 const f=fixture(async(url,init)=>{sent.push({url,init});return Response.json({output:{choices:[{message:{content:[{image:'https://dashscope-result-bj.oss-cn-beijing.aliyuncs.com/image.png'}]}}]}});});
 const p=await createModelPackages({...f,registry:f.legacy});
 await p.call('save',{connection:{name:'订阅',vendor:'aliyun',service:'token-plan',region:'cn',models:[{id:'qwen-image-2.0-pro',enabled:true}]},apiKey:'private-subscription'});
 const model=p.registry.listModels()[0];
 await p.registry.submitImage({model:model.id,prompt:'cup',ratio:'1:1',size:'1K'});
 assert.equal(sent[0].url,'https://token-plan.cn-beijing.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation');
 assert.equal(JSON.parse(sent[0].init.body).parameters.size,'1024*1024');
 assert.equal(JSON.parse(sent[0].init.body).model,'qwen-image-2.0-pro');
});

test('a job starting during key storage prevents the connection commit and removes the staged key',async()=>{
 const f=fixture();let active=false;
 const p=await createModelPackages({...f,registry:f.legacy,isActive:()=>active});
 await p.call('save',{connection:{name:'账号',vendor:'ark',service:'standard',region:'cn',models:[{id:'doubao-seedance-2-5-260628',enabled:true}]},apiKey:'original-key'});
 const c=(await p.call('list',{})).connections[0],set=f.credentials.set;
 f.credentials.set=async(ref,value)=>{await set(ref,value);active=true;};
 await assert.rejects(p.call('save',{connection:c,apiKey:'new-key'}),e=>e.code==='connection-busy');
 assert.equal((await p.call('list',{})).connections[0].revision,c.revision);
 assert.deepEqual([...f.secrets.values()],['original-key']);
});

test('uncertain image submissions are marked ambiguous and unsafe outputs send no request',async()=>{
 let calls=0;
 const api=createAliyunMedia({origin:'https://dashscope.aliyuncs.com',key:'test',model:{id:'qwen-image-2.0',capabilities:{sizes:['2K'],ratios:['1:1'],maxReferenceImages:3}},fetchImpl:async()=>{calls++;return Response.json({output:{}});}});
 await assert.rejects(api.submitImage({prompt:'cup',ratio:'1:1',size:'2K'}),e=>e.code==='SUBMISSION_UNKNOWN'&&e.ambiguous);
 await assert.rejects(downloadAliyunOutput({url:'https://localhost/image.png',kind:'image',fetchImpl:async()=>{calls++;}}));
 assert.equal(calls,1);
});

test('both providers generate stored images and resumable video outputs through the real task engine',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'olda-package-generation-'));
 await tar.x({file:fileURLToPath(new URL('../../compatible/oldaai-dsh-content-studio-0.1.4-dsh-0.2.1-alpha.4.tgz',import.meta.url)),cwd:directory});
 const before=new Map();for(const name of ['index.js','src/service.mjs','src/tasks.mjs'])before.set('package/'+name,await readFile(join(directory,'package',name)));
 const changed=patchContentHost(before);await patchPackageHost(before,changed);
 for(const [name,bytes]of changed){await mkdir(join(directory,name,'..'),{recursive:true});await writeFile(join(directory,name),bytes);}
 const {StudioStore}=await import(pathToFileURL(join(directory,'package/src/storage.mjs')));
 const {TaskEngine}=await import(pathToFileURL(join(directory,'package/src/tasks.mjs')));
 const {createProviderRegistry}=await import(pathToFileURL(join(directory,'package/src/providers/index.js')));
 const store=new StudioStore(join(directory,'business'));const f=fixture();const sent=[];
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
 const mp4=Buffer.concat([Buffer.from([0,0,0,20]),Buffer.from('ftypisom00000000')]);
 const fetchImpl=async(url,init={})=>{
   const body=init.body&&JSON.parse(init.body);sent.push({url,body,headers:init.headers});
   if(url.endsWith('/image.png'))return new Response(png);
   if(url.endsWith('/video.mp4'))return new Response(mp4);
   const ali=url.includes('dashscope');
   const outputBase=ali?'https://dashscope-result-bj.oss-cn-beijing.aliyuncs.com':'https://ark.tos-cn-beijing.volces.com';
   if(body&&url.includes('images/generations'))return Response.json({data:[{url:outputBase+'/image.png'}]});
   if(body&&url.includes('multimodal-generation'))return Response.json({output:{choices:[{message:{content:[{image:outputBase+'/image.png'}]}}]}});
   if(body)return Response.json(ali?{output:{task_id:'job-1'}}:{id:'job-1'});
   return Response.json(ali?{output:{task_status:'SUCCEEDED',video_url:outputBase+'/video.mp4'}}:{status:'succeeded',content:{video_url:outputBase+'/video.mp4'}});
 };
 const legacy=createProviderRegistry({}, {env:{},fetchImpl});
 const packages=await createModelPackages({store,credentials:f.credentials,registry:legacy,createBase:createProviderRegistry,fetchImpl});
 const engine=new TaskEngine({store,providers:packages.registry,pollIntervalMs:1});
 try{
   engine.start();
   for(const [vendor,image,video]of [['ark','doubao-seedream-5-0-pro-260628','doubao-seedance-2-5-260628'],['aliyun','qwen-image-2.0-pro','wan2.6-t2v']]){
     await packages.call('save',{connection:{name:vendor,vendor,service:'standard',region:'cn',models:[{id:image,enabled:true},{id:video,enabled:true}]},apiKey:vendor+'-private-test'});
     const models=packages.registry.listModels().filter(m=>m.connectionName===vendor);
     for(const kind of ['image','video']){
       const m=models.find(m=>m.kind===kind);
       const params=kind==='image'?{model:m.id,provider:m.provider,productInfo:'cup',imageConfig:{resolution:'2K',ratio:'1:1'},outputSpecs:[{label:'cup',ratio:'1:1'}]}:{model:m.id,provider:m.provider,video:{request:'cup',duration:5,resolution:'720p',ratio:'9:16'},scenes:[]};
       engine.submit(packages.prepareSubmission({requestId:vendor+'-'+kind,kind:kind==='image'?'image.batch':'video.render',params}));
       await engine.waitForIdle();
       const job=engine.list().find(j=>j.requestId===vendor+'-'+kind);assert.equal(job.status,'已完成',JSON.stringify(job.items));
     }
   }
   assert.equal(store.read().state.assets.filter(a=>a.type==='图片').length,2);assert.equal(store.read().state.assets.filter(a=>a.type==='视频').length,2);
   assert.equal(sent.find(r=>r.body?.model==='qwen-image-2.0-pro').headers.Authorization,'Bearer aliyun-private-test');
   assert.equal(sent.find(r=>r.body?.model==='doubao-seedream-5-0-pro-260628').headers.Authorization,'Bearer ark-private-test');
   assert.ok(sent.filter(r=>r.url.endsWith('/image.png')||r.url.endsWith('/video.mp4')).every(r=>r.headers===undefined));
   assert.ok(!JSON.stringify(engine.list()).includes('private-test'));
 }finally{await engine.close();store.close();await rm(directory,{recursive:true,force:true});}
});
