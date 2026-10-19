import { modelPresets } from './catalog.mjs';

/**
 * Compose configured Ark model instances and an asynchronous MediaKit audio adapter.
 * @param createBase - Existing verified image/video adapter factory.
 * @param config - Provider configuration; modelPresets and mediakit remain deployment configurable.
 * @param dependencies - Fetch, environment and resolved model catalog.
 * @returns Registry with resumable audio jobs and the existing provider operations.
 */
export function createVolcengineRegistry(createBase, config, dependencies) {
  const { presets=modelPresets, env=process.env, fetchImpl=globalThis.fetch }=dependencies;
  const baseConfig={...config,ark:{enabled:true,...config.ark}};
  const base=createBase(baseConfig,{env,fetchImpl});
  const configuredPresets=config.ark?.modelPresets ?? presets;
  if(!Array.isArray(configuredPresets))throw new Error('providers.ark.modelPresets must be an array');
  const entries=new Map();
  for(const preset of configuredPresets.filter(m=>['seedance','seedream'].includes(m.provider))){
    if(typeof preset.id!=='string'||!preset.id.trim()||!['image','video'].includes(preset.kind))throw new Error('Invalid Ark model preset');
    const field=preset.kind==='image'?'imageModel':'videoModel';
    const registry=createBase({...config,[preset.provider]:{...config.ark,...config[preset.provider],enabled:config[preset.provider]?.enabled??config.ark?.enabled??true,[field]:preset.id,...(preset.kind==='image'?{imageProfile:undefined}:{})}},{env,fetchImpl});
    const model=registry.listModels().find(m=>m.id===preset.id&&m.provider===preset.provider);
    if(model)entries.set(preset.id,{registry,model:{...model,name:preset.name||preset.id}});
  }
  const audio=config.mediakit||{};
  const keyEnv=audio.keyEnv||'MEDIAKIT_API_KEY';
  if(!/^[A-Z][A-Z0-9_]{0,79}$/.test(keyEnv))throw new Error('Invalid MediaKit key environment name');
  const audioConfigured=audio.enabled!==false&&Boolean(env[keyEnv]?.trim());
  const audioModel={id:'seed-audio-1.0',name:'Seed-Audio 1.0',provider:'seed-audio',kind:'audio',configured:audioConfigured,accountVerified:false,capabilities:{formats:['mp3'],sampleRates:[48000]}};
  const fail=(code,message,details={})=>{throw Object.assign(new Error(message),{name:'ProviderError',code,...details});};
  const check=(valid,message)=>{if(!valid)fail('INVALID_INPUT',message);};
  const timeout=audio.requestTimeoutMs??120000;
  check(Number.isInteger(timeout)&&timeout>0&&timeout<=600000,'音频请求超时设置无效');
  const api=async(path,body,signal)=>{
    if(!audioConfigured)fail('PROVIDER_NOT_CONFIGURED','请配置火山 MediaKit 的 MEDIAKIT_API_KEY，并开通音频生成服务');
    signal?.throwIfAborted();
    let response;
    try{response=await fetchImpl('https://mediakit.cn-beijing.volces.com/api/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env[keyEnv].trim(),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),redirect:'manual',signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(timeout)])});}
    catch(error){fail(body?'SUBMISSION_UNKNOWN':'PROVIDER_NETWORK_ERROR',body?'音频提交结果不明，请先核对火山任务和用量记录，勿直接重复提交':'音频任务查询失败，请稍后查询原任务',{ambiguous:Boolean(body),cause:error});}
    if(!response.ok){await response.body?.cancel();fail(body&&response.status>=500?'SUBMISSION_UNKNOWN':'PROVIDER_HTTP_ERROR','火山音频接口返回 HTTP '+response.status,{ambiguous:Boolean(body&&response.status>=500)});}
    let data;
    try{data=await response.json();}catch(error){fail(body?'SUBMISSION_UNKNOWN':'INVALID_RESPONSE','音频接口返回无效数据，请核对原任务',{ambiguous:Boolean(body),cause:error});}
    if(data.success!==true)fail('PROVIDER_REJECTED','火山音频服务未接受此请求，请检查权限和输入');
    return data;
  };
  const listModels=()=>{
    const result=base.listModels().map(m=>({...m,name:m.name||m.id}));
    for(const {model}of entries.values())if(!result.some(m=>m.id===model.id&&m.provider===model.provider))result.push(model);
    return [...result,audioModel];
  };
  const registryFor=req=>entries.get(req.model)?.registry||base;
  return Object.freeze({...base,listModels,
    submitImage:req=>registryFor(req).submitImage(req),submitVideo:req=>registryFor(req).submitVideo(req),
    async submitAudio(req){
      check(req.model===audioModel.id,'请选择已支持的火山音频模型');
      check(typeof req.prompt==='string'&&req.prompt.trim()&&req.prompt.length<=3000,'请填写 1–3000 字的音频创作需求');
      check(req.format==='mp3'&&req.sampleRate===48000,'此音频模型目前支持 MP3 / 48kHz');
      const data=await api('tools/call-maas-proxy',{api:'doubao.audio_generation',maas_params:{model:req.model,text_prompt:req.prompt,audio_config:{format:req.format,sample_rate:req.sampleRate,pitch_rate:0,speech_rate:0,loudness_rate:0}}},req.signal);
      if(typeof data.task_id!=='string'||!data.task_id||data.task_id.length>200)fail('SUBMISSION_UNKNOWN','音频提交未返回任务 ID，请核对火山任务记录',{ambiguous:true});
      return {provider:'seed-audio',taskId:data.task_id};
    },
    async pollAudio(req){
      check(typeof req.taskId==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(req.taskId),'音频任务 ID 无效');
      const data=await api('tasks/'+encodeURIComponent(req.taskId),undefined,req.signal);
      if(data.status==='completed'){
        const encoded=data.result?.maas_result?.audio;
        if(typeof encoded!=='string'||encoded.length>90*1024*1024||!encoded||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))fail('INVALID_RESPONSE','音频任务未返回有效文件');
        const bytes=Buffer.from(encoded,'base64');
        if(bytes.length<4||!(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===255&&(bytes[1]&224)===224))fail('INVALID_RESPONSE','音频文件格式不正确，未保存为作品');
        return {provider:'seed-audio',status:'succeeded',outputs:[{kind:'audio',mimeType:'audio/mpeg',bytes}]};
      }
      if(['failed','cancelled','expired'].includes(data.status))return {provider:'seed-audio',status:'failed'};
      if(!['pending','queued','processing','running','submitted'].includes(data.status))fail('INVALID_RESPONSE','音频任务状态无法识别，请核对原任务');
      return {provider:'seed-audio',status:'running'};
    },
    // Both Ark registries share the verified output URL checks, including restored descriptors.
    downloadOutput:base.downloadOutput,restoreOutput:base.restoreOutput,
  });
}
