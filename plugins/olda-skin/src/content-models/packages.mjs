import { randomUUID } from 'node:crypto';
import { modelPresets } from './catalog.mjs';
import { aliyunModels, createAliyunMedia, downloadAliyunOutput, mediaJson } from './aliyun.mjs';

const SETTINGS_KEY='model-packages-v1';
const catalog=[...modelPresets.filter(m=>m.kind==='image'||m.kind==='video'||m.kind==='vision').map(m=>({...m,vendor:'ark'})),...aliyunModels.map(m=>({...m,vendor:'aliyun'}))];
for(const model of catalog.filter(m=>m.vendor==='ark'&&m.kind==='video'&&m.id.startsWith('doubao-seedance-2-'))){
  const is25=model.id.includes('seedance-2-5');
  Object.assign(model.capabilities,{textToVideo:true,imageToVideo:true,firstFrameAdaptiveOnly:is25,maxImages:is25?30:9,referenceVideos:true,referenceAudio:true,maxVideos:is25?10:3,maxAudios:is25?10:3,maxVideoSeconds:is25?30:15,maxAudioSeconds:is25?30:15,audioOnlyReference:is25,nativeAudio:true,approvedActorAssets:false,fixedDigitalHuman:false});
}
const vendors=['ark','aliyun'];
const clone=value=>structuredClone(value);
const refId=(connection,id)=>`pkg:${connection.id}:${encodeURIComponent(id)}`;
function fail(code,message) {throw Object.assign(new Error(message),{code,publicMessage:message,name:'ProviderError'});}
function check(value,message) {if(!value)fail('input-invalid',message);}
function connectionOrigin(c) {
  if(c.vendor==='ark')return 'https://ark.cn-beijing.volces.com';
  if(c.service==='token-plan')return `https://token-plan.${c.region==='cn'?'cn-beijing':'ap-southeast-1'}.maas.aliyuncs.com`;
  return c.region==='cn'?'https://dashscope.aliyuncs.com':'https://dashscope-intl.aliyuncs.com';
}
function modelDescriptor(c,m,configured) {
  const template=catalog.find(t=>t.vendor===c.vendor&&t.id===(m.profileId||m.id));
  if(!template)fail('unsupported-model','所选模型尚无已接通的媒体或视觉分析适配，请选择支持的模型模板');
  return {...clone(template),id:refId(c,m.id),name:m.name||template.name,upstreamId:m.id,profileId:template.id,connectionId:c.id,connectionName:c.name,connectionRevision:c.revision,configured,accountVerified:false};
}

/**
 * Own media connection metadata in studio_settings and secrets in the credential service.
 * @param options - Store, credentials, legacy registry, base adapter, transport and active-job predicate.
 * @returns Serialized connection operations and the combined media registry.
 */
export async function createModelPackages({store,credentials,registry:legacy,createBase,fetchImpl=globalThis.fetch,isActive=()=>false}) {
  let connections=[],configured=new Map(),queue=Promise.resolve();
  const outputs=new Map();
  function validateConnection(value) {
    check(value&&typeof value==='object'&&!Array.isArray(value),'连接配置无效');
    check(typeof value.id==='string'&&/^[a-f0-9-]{36}$/.test(value.id),'连接标识无效');
    check(typeof value.name==='string'&&value.name.trim().length>0&&value.name.length<=80,'请输入 1–80 字的连接名称');
    check(vendors.includes(value.vendor),'不支持此厂商');
    check(['cn','singapore'].includes(value.region)&&!(value.vendor==='ark'&&value.region!=='cn'),'服务地域无效');
    check(value.service==='standard'||value.vendor==='ark'&&value.service==='agent-plan'||value.vendor==='aliyun'&&value.service==='token-plan','服务类型无效');
    check(Number.isInteger(value.revision)&&value.revision>0,'连接版本无效');
    check(typeof value.credentialRef==='string'&&/^OLDA_MEDIA_[A-F0-9]{32}_[0-9]+$/.test(value.credentialRef),'凭据引用无效');
    check(Array.isArray(value.models)&&value.models.length>0&&value.models.length<=32,'请添加 1–32 个模型');
    const ids=new Set();
    for(const m of value.models){check(m&&typeof m.id==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/.test(m.id)&&!ids.has(m.id)&&typeof m.enabled==='boolean','模型 ID 无效或重复');ids.add(m.id);if(m.name!==undefined)check(typeof m.name==='string'&&m.name.length<=100,'模型显示名称过长');modelDescriptor(value,m,false);}
    return value;
  }
  async function refresh() {
    const row=store.db.prepare('SELECT payload FROM studio_settings WHERE key=?').get(SETTINGS_KEY);
    let payload={version:1,connections:[]};
    if(row){try{payload=JSON.parse(row.payload);}catch(error){fail('invalid-package-storage','套餐配置无法读取，未覆盖现有资料');}}
    check(payload.version===1&&Array.isArray(payload.connections)&&payload.connections.length<=64,'套餐配置格式无效，未覆盖现有资料');
    const next=payload.connections.map(validateConnection);
    check(new Set(next.map(c=>c.id)).size===next.length,'套餐连接标识重复');
    const facts=new Map();
    for(const c of next)facts.set(c.id,credentials?(await credentials.describe(c.credentialRef)).configured:false);
    connections=next;configured=facts;
  }
  await refresh();
  const listModels=()=>connections.flatMap(c=>c.models.filter(m=>m.enabled).map(m=>modelDescriptor(c,m,configured.get(c.id)===true)));
  const view=()=>({connections:connections.map(c=>({...clone(c),configured:configured.get(c.id)===true,models:c.models.map(m=>({...clone(m),kind:modelDescriptor(c,m,false).kind}))})),catalog:clone(catalog),credentialWritable:Boolean(credentials)});
  function selected(req) {
    const model=listModels().find(m=>m.id===req.model);
    if(!model){if(String(req.model||'').startsWith('pkg:'))fail('model-unavailable','所选套餐模型已停用或删除，请重新选择');return;}
    const connection=connections.find(c=>c.id===model.connectionId);
    if(req.mediaConnectionRevision!==undefined&&req.mediaConnectionRevision!==connection.revision)fail('connection-changed','任务使用的套餐连接已修改，请核对原任务后创建新任务');
    return {model,connection};
  }
  async function adapter(req) {
    const chosen=selected(req);if(!chosen)return;
    const {connection,model}=chosen;
    const resolved=await credentials?.resolve(connection.credentialRef);
    if(!resolved)fail('credential-missing','所选套餐尚未配置可用密钥，请在设置中编辑连接');
    if(connection.vendor==='aliyun')return {model,api:createAliyunMedia({origin:connectionOrigin(connection),key:resolved.value,model,service:connection.service,fetchImpl})};
    const fetchArk=(url,init)=>fetchImpl(connection.service==='agent-plan'?String(url).replace('https://ark.cn-beijing.volces.com/api/v3/','https://ark.cn-beijing.volces.com/api/plan/v3/'):url,init);
    const field=model.kind==='image'?'imageModel':model.kind==='vision'?'visionModel':'videoModel';
    const profile=/seedream-5-0-(pro|flash)/.test(model.profileId)?'5-pro':/seedream-5-0-lite/.test(model.profileId)?'5-lite':/seedream-4-5/.test(model.profileId)?'4.5':'4.0';
    const api=createBase({ark:{enabled:true,keyEnv:'PACKAGE_KEY',[field]:model.upstreamId,...(model.kind==='image'?{imageProfile:profile}:{videoCapabilities:model.capabilities})}},{env:{PACKAGE_KEY:resolved.value},fetchImpl:fetchArk});
    return {model,api};
  }
  const remember=result=>{
    for(const output of result.outputs||[])if(output.url)outputs.set(`${result.provider}\0${output.url}`,output.kind);
    return result;
  };
  const combined={...legacy,
    listModels:()=>[...legacy.listModels(),...listModels()],
    async planVideo(req){const target=await adapter(req);if(target&&target.model.kind!=='vision')fail('unsupported-model','请选择视觉分析模型');return target?target.api.planVideo({...req,provider:target.model.provider,model:target.model.upstreamId}):legacy.planVideo(req);},
    async submitImage(req){const target=await adapter(req);return remember(target?await target.api.submitImage({...req,model:target.model.upstreamId}):await legacy.submitImage(req));},
    async submitVideo(req){const target=await adapter(req);return target?target.api.submitVideo({...req,model:target.model.upstreamId}):legacy.submitVideo(req);},
    async pollVideo(req){const target=await adapter(req);return remember(target?await target.api.pollVideo({...req,model:target.model.upstreamId}):await legacy.pollVideo(req));},
    restoreOutput(req){if(req.provider==='aliyun'){outputs.set(`${req.provider}\0${req.url}`,req.kind);return;}return legacy.restoreOutput(req);},
    downloadOutput(req){if(req.provider==='aliyun'){const kind=outputs.get(`${req.provider}\0${req.url}`);if(!kind)fail('unsafe-output','只能下载供应商已返回的产物');return downloadAliyunOutput({...req,kind,fetchImpl});}return legacy.downloadOutput(req);},
  };
  async function save(payload) {
    check(credentials,'当前宿主未提供凭据保存服务');
    await refresh();
    const input=payload.connection;
    check(input&&typeof input==='object'&&!Array.isArray(input),'连接配置无效');
    const existing=input.id?connections.find(c=>c.id===input.id):undefined;
    if(input.id&&!existing)fail('connection-missing','此连接已删除，请重新打开设置');
    if(existing&&input.revision!==existing.revision)fail('revision-conflict','此连接已被其他页面修改，请重新加载后编辑');
    if(existing&&isActive(existing.id))fail('connection-busy','此连接仍有任务执行，请等待完成或取消任务后再修改');
    const id=existing?.id||randomUUID(),revision=(existing?.revision||0)+1;
    const apiKey=typeof payload.apiKey==='string'?payload.apiKey.trim():'';
    check(!apiKey||apiKey.length<=4096&&/^[\x21-\x7e]+$/.test(apiKey),'API 密钥格式无效');
    check(Boolean(existing)||Boolean(apiKey),'请填写 API 密钥');
    const credentialRef=apiKey?`OLDA_MEDIA_${id.replaceAll('-','').toUpperCase()}_${revision}`:existing.credentialRef;
    const connection=validateConnection({id,revision,name:typeof input.name==='string'?input.name.trim():input.name,vendor:input.vendor,service:input.service,region:input.region,credentialRef,models:clone(input.models)});
    if(apiKey)await credentials.set(credentialRef,apiKey);
    try{
      if(existing&&isActive(existing.id))fail('connection-busy','此连接已有任务开始执行，请等待完成或取消任务后再修改');
      const next=[...connections.filter(c=>c.id!==id),connection];
      store.transaction(()=>store.db.prepare('INSERT INTO studio_settings(key,payload) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload').run(SETTINGS_KEY,JSON.stringify({version:1,connections:next})));
    }catch(error){if(apiKey){try{await credentials.unset(credentialRef);}catch(cleanupError){fail('credential-cleanup-failed','配置未保存，但新凭据清理失败，请检查本机凭据存储');}}throw error;}
    await refresh();return view();
  }
  async function remove(payload) {
    await refresh();const existing=connections.find(c=>c.id===payload.id);
    if(!existing)fail('connection-missing','此连接已删除');
    if(payload.revision!==existing.revision)fail('revision-conflict','此连接已修改，请重新加载');
    if(isActive(existing.id))fail('connection-busy','请先等待或取消该连接的任务');
    // Stored credentials remain owned by the credential service; task history never embeds their values.
    const next=connections.filter(c=>c.id!==existing.id);
    store.db.prepare('INSERT INTO studio_settings(key,payload) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload').run(SETTINGS_KEY,JSON.stringify({version:1,connections:next}));
    await refresh();return view();
  }
  async function verify(payload,signal) {
    const connection=connections.find(c=>c.id===payload.id);if(!connection)fail('connection-missing','请先保存连接');
    const resolved=await credentials?.resolve(connection.credentialRef);if(!resolved)fail('credential-missing','尚未保存此连接的密钥');
    const path=connection.vendor==='ark'?(connection.service==='agent-plan'?'/api/plan/v3/models':'/api/v3/models'):'/compatible-mode/v1/models';
    const data=await mediaJson(fetchImpl,connectionOrigin(connection)+path,{key:resolved.value,signal});
    check(Array.isArray(data.data),'该服务未提供可识别的模型列表，请在厂商控制台确认权限');
    return {verified:true,modelIds:data.data.filter(m=>typeof m?.id==='string').map(m=>m.id)};
  }
  return {registry:combined,refresh,
    prepareSubmission(payload){const chosen=selected(payload.params||{});if(!chosen)return payload;check(configured.get(chosen.connection.id),'请先配置所选套餐的 API 密钥');return {...payload,params:{...payload.params,mediaConnectionRevision:chosen.connection.revision}};},
    call(operation,payload={},signal){
      const run=async()=>{signal?.throwIfAborted();if(operation==='save')return save(payload);if(operation==='remove')return remove(payload);await refresh();if(operation==='list')return view();if(operation==='verify')return verify(payload,signal);fail('operation-invalid','套餐操作不存在');};
      const result=queue.then(run).catch(error=>{if(error.name==='ProviderError'&&!error.publicMessage){error.publicMessage=error.message;error.code=String(error.code).toLowerCase().replaceAll('_','-');}throw error;});
      // Each caller receives its own rejection; the queue remains usable for later independent operations.
      queue=result.then(()=>{},error=>{});return result;
    },
  };
}
