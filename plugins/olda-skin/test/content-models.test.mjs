import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as tar from 'tar';
import { patchContentHost } from '../src/content-models/patch.mjs';
const fixture=await mkdtemp(join(tmpdir(),'olda-content-models-'));
await tar.x({file:fileURLToPath(new URL('../../compatible/oldaai-dsh-content-studio-0.1.4-dsh-0.2.1-alpha.4.tgz',import.meta.url)),cwd:fixture});
test.after(()=>rm(fixture,{recursive:true,force:true}));
const {createProviderRegistry:createBase}=await import(pathToFileURL(join(fixture,'package/src/providers/index.js')));
const files=new Map();
for(const name of ['src/service.mjs','src/tasks.mjs'])files.set('package/'+name,await readFile(join(fixture,'package',name)));
for(const [name,bytes]of patchContentHost(files))await writeFile(join(fixture,name),bytes);
const {TaskEngine}=await import(pathToFileURL(join(fixture,'package/src/tasks.mjs')));
const {StudioStore}=await import(pathToFileURL(join(fixture,'package/src/storage.mjs')));
import { modelPresets, normalizeComposer } from '../src/content-models/catalog.mjs';
import { createVolcengineRegistry } from '../src/content-models/providers.mjs';

test('switching models replaces incompatible video and image parameters and keeps separate selections',()=>{
 const c={type:'视频生成',modelId:'doubao-seedance-2-5-260628',duration:30,resolution:'1080P',ratio:'9:16',count:1};
 normalizeComposer(c,modelPresets);assert.equal(c.duration,30);
 c.modelId='doubao-seedance-2-0-fast-260128';normalizeComposer(c,modelPresets);assert.equal(c.duration,15);assert.equal(c.resolution,'720P');
 c.type='图片生成';c.modelId='doubao-seedream-4-5-251128';c.resolution='4K';normalizeComposer(c,modelPresets);assert.equal(c.resolution,'4K');
 c.modelId='doubao-seedream-5-0-pro-260628';normalizeComposer(c,modelPresets);assert.equal(c.resolution,'2K');assert.equal(c.count,1);
 c.type='视频生成';normalizeComposer(c,modelPresets);assert.equal(c.modelId,'doubao-seedance-2-0-fast-260128');
 c.type='音频生成';normalizeComposer(c,modelPresets);assert.equal(c.modelId,'seed-audio-1.0');assert.equal(c.format,'mp3');assert.equal(c.sampleRate,48000);
});

test('catalog retains unavailable models without pretending credentials are configured',()=>{
 const r=createVolcengineRegistry(createBase,{}, {env:{}});
 const models=r.listModels();assert.ok(models.filter(m=>m.provider==='seedance').length>=3);assert.ok(models.filter(m=>m.provider==='seedream').length>=3);assert.equal(models.find(m=>m.kind==='audio').configured,false);
 assert.ok(models.every(m=>!m.configured));
});

test('image batch size is independent of the model single-request output limit',()=>{
 const model=modelPresets.find(m=>m.id==='doubao-seedream-5-0-pro-260628');
 assert.equal(model.capabilities.maxImages,1);
 const draft={type:'图片生成',modelId:model.id,count:4};
 normalizeComposer(draft,modelPresets);assert.equal(draft.count,4);
 draft.imageParameters.count=9;normalizeComposer(draft,modelPresets);assert.equal(draft.count,4);
 draft.imageParameters.count=0;normalizeComposer(draft,modelPresets);assert.equal(draft.count,1);
});

test('single-output image models save each requested image and do not repeat an accepted batch',async()=>{
 const store=new StudioStore(join(fixture,'image-batches'));
 const requests=[];
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=','base64');
 const providers=createVolcengineRegistry(createBase,{}, {env:{ARK_API_KEY:'test-only'},fetchImpl:async(url,init={})=>{
   if(init.body){requests.push(JSON.parse(init.body));return Response.json({data:[{url:'https://ark.tos-cn-beijing.volces.com/image.png'}]});}
   return new Response(png);
 }});
 const engine=new TaskEngine({store,providers,pollIntervalMs:1});
 try{
   engine.start();let total=0;
   for(const count of [1,2,3,4]){
     const request={requestId:'images-'+count,kind:'image.batch',params:{model:'doubao-seedream-5-0-pro-260628',provider:'seedream',productInfo:'A cup',imageConfig:{count,resolution:'2K',ratio:'1:1'},outputSpecs:Array.from({length:count},(_,i)=>({label:'Cup '+(i+1),ratio:'1:1'}))}};
     engine.submit(request);await engine.waitForIdle();total+=count;
     const task=engine.list().find(task=>task.requestId===request.requestId);
     assert.equal(task.status,'已完成',JSON.stringify(task.items));assert.equal(task.items.length,count);
     assert.equal(requests.length,total);assert.equal(store.read().state.assets.filter(asset=>asset.type==='图片').length,total);
     engine.submit(request);await engine.waitForIdle();assert.equal(requests.length,total);
   }
   assert.ok(requests.every(body=>body.model==='doubao-seedream-5-0-pro-260628'&&body.sequential_image_generation===undefined&&body.sequential_image_generation_options===undefined));
 }finally{await engine.close();store.close();}
});

test('audio uses MediaKit credentials, records an async job and returns verified MP3 bytes',async()=>{
 const requests=[];
 const fetchImpl=async(url,init)=>{requests.push({url,init,body:init.body&&JSON.parse(init.body)});return Response.json(init.method==='POST'?{success:true,task_id:'task-1'}:{success:true,status:'completed',result:{maas_result:{audio:Buffer.from('ID3mock audio').toString('base64')}}});};
 const r=createVolcengineRegistry(createBase,{}, {env:{MEDIAKIT_API_KEY:'test-only'},fetchImpl});
 const job=await r.submitAudio({model:'seed-audio-1.0',prompt:'风声',format:'mp3',sampleRate:48000});assert.equal(job.taskId,'task-1');
 const result=await r.pollAudio({taskId:job.taskId});assert.equal(result.outputs[0].kind,'audio');assert.equal(result.outputs[0].bytes.toString(),'ID3mock audio');
 assert.equal(requests[0].body.api,'doubao.audio_generation');assert.equal(requests[0].body.maas_params.audio_config.sample_rate,48000);assert.equal(requests[0].init.headers.Authorization,'Bearer test-only');
 await assert.rejects(r.submitAudio({model:'seed-audio-1.0',prompt:'风声',format:'exe'}),e=>e.code==='INVALID_INPUT');
 assert.equal(requests.length,2);
});

test('audio timeouts after submission retain an unknown outcome and are not automatically repeated',async()=>{
 let calls=0;const r=createVolcengineRegistry(createBase,{}, {env:{MEDIAKIT_API_KEY:'test-only'},fetchImpl:async()=>{calls++;throw Error('offline');}});
 await assert.rejects(r.submitAudio({model:'seed-audio-1.0',prompt:'风声',format:'mp3',sampleRate:48000}),e=>e.ambiguous===true);assert.equal(calls,1);
});


test('an audio task creates one library asset and reuses its idempotency key',async()=>{
 const root=join(fixture,'business-data');const store=new StudioStore(root);
 let submitted=0;
 const providers=createVolcengineRegistry(createBase,{}, {env:{MEDIAKIT_API_KEY:'test-only'},fetchImpl:async(url,init)=>Response.json(init.method==='POST'?(submitted++,{success:true,task_id:'audio-task-1'}):{success:true,status:'completed',result:{maas_result:{audio:Buffer.from('ID3mock audio').toString('base64')}}})});
 const engine=new TaskEngine({store,providers,pollIntervalMs:1});
 try{
  engine.start();
  const request={requestId:'audio-request-1',kind:'audio.generate',params:{model:'seed-audio-1.0',provider:'seed-audio',prompt:'风声',format:'mp3',sampleRate:48000}};
  const first=engine.submit(request);await engine.waitForIdle();
  const tasks=engine.list();assert.equal(tasks[0].status,'已完成',JSON.stringify(tasks[0].items));assert.equal(store.read().state.assets[0].type,'音频');
  engine.submit(request);await engine.waitForIdle();assert.equal(submitted,1);assert.equal(engine.list().length,1);
 }finally{await engine.close();store.close();}
});


test('selected Ark model IDs and capabilities are passed through to video submission',async()=>{
 const sent=[];const r=createVolcengineRegistry(createBase,{}, {env:{ARK_API_KEY:'test-only'},fetchImpl:async(url,init)=>{if(init.body){sent.push(JSON.parse(init.body));return Response.json({id:'seedance-job'});}return Response.json({status:'running'});}});
 await r.submitVideo({provider:'seedance',model:'doubao-seedance-2-0-fast-260128',prompt:'一只杯子',duration:5,resolution:'480p',ratio:'9:16'});
 assert.equal(sent[0].model,'doubao-seedance-2-0-fast-260128');assert.equal(sent[0].resolution,'480p');assert.equal((await r.pollVideo({provider:'seedance',taskId:'seedance-job'})).status,'running');
 await assert.rejects(r.submitVideo({provider:'seedance',model:'doubao-seedance-2-0-fast-260128',prompt:'一只杯子',duration:30,resolution:'1080p'}));assert.equal(sent.length,1);
});

test('an uncertain audio submission is retained as a failed task and cannot be retried',async()=>{
 const store=new StudioStore(join(fixture,'uncertain-data'));let calls=0;
 const providers=createVolcengineRegistry(createBase,{}, {env:{MEDIAKIT_API_KEY:'test-only'},fetchImpl:async()=>{calls++;throw Error('connection lost');}});
 const engine=new TaskEngine({store,providers,pollIntervalMs:1});
 try{engine.start();engine.submit({requestId:'uncertain-request',kind:'audio.generate',params:{provider:'seed-audio',model:'seed-audio-1.0',prompt:'雨声',format:'mp3',sampleRate:48000}});await engine.waitForIdle();const task=engine.list()[0];assert.equal(task.status,'失败');assert.equal(task.items[0].error.ambiguous,true);assert.throws(()=>engine.retry(task.id),e=>e.code==='submission-unknown');assert.equal(calls,1);}finally{await engine.close();store.close();}
});


test('the keyless model picker retains its recorded names, IDs and media groups',async()=>{
 const registry=createVolcengineRegistry(createBase,{}, {env:{}});
 const actual=registry.listModels().map(({id,name,provider,kind})=>({id,name,provider,kind}));
 assert.deepEqual(actual,JSON.parse(await readFile(new URL('expected/content-model-picker.json',import.meta.url),'utf8')));
});
