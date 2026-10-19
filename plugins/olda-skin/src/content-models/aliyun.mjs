/** Supported DashScope media models and their output constraints. */
export const aliyunModels = [
  ...['qwen-image-2.0-pro','qwen-image-2.0'].map(id=>({id,name:id,kind:'image',provider:'aliyun',capabilities:{textToImage:true,productReference:true,editing:true,ratios:['1:1','16:9','9:16','4:3','3:4'],sizes:['1K','2K'],maxImages:6,maxReferenceImages:3}})),
  {id:'wan2.6-t2v',name:'万相 2.6 文生视频',kind:'video',provider:'aliyun',capabilities:{textToVideo:true,imageToVideo:false,ratios:['16:9','9:16','1:1','4:3','3:4'],resolutions:['720p','1080p'],minDuration:2,maxDuration:15,maxImages:0,referenceImages:false}},
  {id:'wan2.6-i2v',name:'万相 2.6 图生视频',kind:'video',provider:'aliyun',capabilities:{textToVideo:false,imageToVideo:true,ratios:['adaptive'],resolutions:['720p','1080p'],minDuration:2,maxDuration:15,maxImages:1,referenceImages:false}},
];

function failure(code,message,details={}) {throw Object.assign(new Error(message),{name:'ProviderError',code,...details});}
function valid(condition,message) {if(!condition)failure('INVALID_INPUT',message);}

/**
 * Call one fixed official endpoint; submissions with unknown outcomes never auto-retry.
 * @param fetchImpl - Host fetch implementation.
 * @param url - Resolved official endpoint.
 * @param options - Key, optional body, cancellation and async mode.
 * @returns Parsed provider response.
 */
export async function mediaJson(fetchImpl,url,{key,body,signal,async=false}) {
  signal?.throwIfAborted();
  let result;
  try{result=await fetchImpl(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',...(async?{'X-DashScope-Async':'enable'}:{})},...(body?{body:JSON.stringify(body)}:{}),redirect:'manual',signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(120000)])});}
  catch(error){failure(body?'SUBMISSION_UNKNOWN':'PROVIDER_NETWORK_ERROR',body?'提交结果不明，请先核对供应商任务和用量记录':'无法查询供应商，请稍后查询原任务',{ambiguous:Boolean(body),cause:error});}
  if(!result.ok){await result.body?.cancel();failure(body&&result.status>=500?'SUBMISSION_UNKNOWN':'PROVIDER_HTTP_ERROR','模型服务返回 HTTP '+result.status+'，请检查连接、地域、权限和额度',{ambiguous:Boolean(body&&result.status>=500),httpStatus:result.status});}
  let data;try{data=await result.json();}catch(error){failure(body?'SUBMISSION_UNKNOWN':'INVALID_RESPONSE','模型服务返回无效数据，请核对原任务',{ambiguous:Boolean(body),cause:error});}
  if(data.code||data.error)failure('PROVIDER_REJECTED','模型服务拒绝请求，请核对模型权限、参数和套餐类型');
  return data;
}

/**
 * Construct a media adapter for an already resolved connection and credential.
 * @param options - Official origin, credential, model descriptor and fetch implementation.
 * @returns Image submission and resumable video operations.
 */
export function createAliyunMedia({origin,key,model,fetchImpl=globalThis.fetch,service='standard'}) {
  const caps=model.capabilities;
  const output=(url,kind)=>({url,kind,mimeType:kind==='image'?'image/png':'video/mp4'});
  const prompt=req=>{valid(typeof req.prompt==='string'&&req.prompt.trim()&&req.prompt.length<=16000,'创作需求不能为空或过长');return req.prompt;};
  return {
    async submitImage(req){
      const refs=req.referenceImages||[];valid(Array.isArray(refs)&&refs.length<=caps.maxReferenceImages,'图片参考数量超出模型支持范围');
      valid(caps.sizes.includes(req.size||'2K')&&caps.ratios.includes(req.ratio||'1:1'),'图片尺寸或比例不受支持');
      valid(refs.every(url=>typeof url==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(url)),'百炼图片参考需使用已上传的图片文件');
      const ratio=req.ratio||'1:1',scale=(req.size||'2K')==='1K'?0.5:1;
      const sizes={'1:1':[2048,2048],'16:9':[2688,1536],'9:16':[1536,2688],'4:3':[2368,1728],'3:4':[1728,2368]};
      const size=sizes[ratio].map(v=>Math.round(v*scale)).join('*');
      const body={model:model.upstreamId||model.id,input:{messages:[{role:'user',content:[...refs.map(image=>({image})),{text:prompt(req)}]}]},parameters:{size,n:1,watermark:true}};
      const path='/api/v1/services/aigc/multimodal-generation/generation';
      const data=await mediaJson(fetchImpl,origin+path,{key,body,signal:req.signal});
      const urls=data.output?.choices?.flatMap(c=>c.message?.content||[]).filter(c=>typeof c.image==='string').map(c=>c.image)||[];
      if(urls.length!==1)failure('SUBMISSION_UNKNOWN','图像接口未返回一个有效产物，请先核对供应商记录',{ambiguous:true});
      return {provider:'aliyun',status:'succeeded',outputs:[output(urls[0],'image')]};
    },
    async submitVideo(req){
      const resolution=String(req.resolution||'720p').toLowerCase(),ratio=req.ratio||'16:9',duration=Number(req.duration);
      valid(caps.resolutions.includes(resolution)&&caps.ratios.includes(ratio),'视频分辨率或比例不受支持');
      valid(Number.isInteger(duration)&&duration>=caps.minDuration&&duration<=caps.maxDuration,'视频时长不受支持');
      const images=req.images||[];valid(Array.isArray(images)&&images.length<=caps.maxImages,'所选视频模型不支持当前参考图数量');
      valid(caps.textToVideo||images.length===1,'图生视频模型需要一张首帧参考图');
      const input={prompt:prompt(req)};
      const parameters={duration,watermark:true};
      if(images.length){valid(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(images[0].url),'首帧需为已上传的图片');input.img_url=images[0].url;parameters.resolution=resolution.toUpperCase();}
      else {const table=resolution==='720p'?{'16:9':'1280*720','9:16':'720*1280','1:1':'960*960','4:3':'1088*832','3:4':'832*1088'}:{'16:9':'1920*1080','9:16':'1080*1920','1:1':'1440*1440','4:3':'1632*1248','3:4':'1248*1632'};parameters.size=table[ratio];}
      const data=await mediaJson(fetchImpl,origin+'/api/v1/services/aigc/video-generation/video-synthesis',{key,body:{model:model.upstreamId||model.id,input,parameters},signal:req.signal,async:true});
      if(typeof data.output?.task_id!=='string'||!data.output.task_id)failure('SUBMISSION_UNKNOWN','视频提交未返回任务 ID，请核对供应商记录',{ambiguous:true});
      return {provider:'aliyun',taskId:data.output.task_id,status:'submitted'};
    },
    async pollVideo(req){
      valid(typeof req.taskId==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(req.taskId),'视频任务 ID 无效');
      const data=await mediaJson(fetchImpl,origin+'/api/v1/tasks/'+encodeURIComponent(req.taskId),{key,signal:req.signal});
      const status=data.output?.task_status;
      if(status==='SUCCEEDED'&&typeof data.output.video_url==='string')return {provider:'aliyun',status:'succeeded',outputs:[output(data.output.video_url,'video')]};
      if(['FAILED','CANCELED','UNKNOWN'].includes(status))return {provider:'aliyun',status:'failed',outputs:[]};
      if(!['PENDING','RUNNING'].includes(status))failure('INVALID_RESPONSE','供应商返回的任务状态无法识别，请核对原任务');
      return {provider:'aliyun',status:'running',outputs:[]};
    },
  };
}

/**
 * Restore and download an issued Aliyun output with a fixed host allowlist and byte limit.
 * @param options - Returned URL, expected media kind, fetch and cancellation.
 * @returns Verified bytes; no credential is forwarded to the output host.
 */
export async function downloadAliyunOutput({url,kind,fetchImpl=globalThis.fetch,signal}) {
  let parsed;try{parsed=new URL(url);}catch(error){failure('UNSAFE_OUTPUT_URL','产物链接无效',{cause:error});}
  valid(parsed.protocol==='https:'&&!parsed.username&&!parsed.password&&!parsed.port&&/^dashscope-result-[a-z0-9-]+\.oss-[a-z0-9-]+\.aliyuncs\.com$/.test(parsed.hostname),'产物不在已核实的百炼下载域名中');
  const response=await fetchImpl(url,{redirect:'manual',signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(120000)])});
  if(!response.ok){await response.body?.cancel();failure('DOWNLOAD_FAILED','下载产物失败，请稍后查询原任务');}
  const max=512*1024*1024;
  if(Number(response.headers.get('content-length'))>max){await response.body?.cancel();failure('INVALID_RESPONSE','产物文件过大，未下载');}
  const chunks=[];let length=0;
  for await(const chunk of response.body){length+=chunk.length;if(length>max)failure('INVALID_RESPONSE','产物超过下载上限');chunks.push(chunk);}
  const bytes=Buffer.concat(chunks);
  const png=bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),jpg=bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217;
  valid(kind==='image'?(png||jpg):bytes.toString('ascii',4,8)==='ftyp','产物文件格式不正确');
  return {bytes,mimeType:kind==='video'?'video/mp4':jpg?'image/jpeg':'image/png',kind};
}
