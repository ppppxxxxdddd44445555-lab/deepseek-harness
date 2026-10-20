import { SelectionError } from './service.js';
export function publicError(error){
  if(error instanceof SelectionError)return{code:error.code,message:error.message,details:{}};
  if(error?.name==='AbortError'||error?.name==='TimeoutError')return{code:'CANCELLED',message:'请求已取消或超时',details:{}};
  return{code:'INTERNAL',message:'操作未完成，原有候选资料已保留，请重试',details:{}};
}
async function readBody(request,maxBytes){
  const length=Number(request.headers.get('content-length'));if(Number.isFinite(length)&&length>maxBytes)return null;
  const reader=request.body?.getReader();if(!reader)return '';
  const chunks=[];let size=0;
  try{while(true){const result=await reader.read();if(result.done)break;size+=result.value.byteLength;
    if(size>maxBytes){await reader.cancel();return null;}chunks.push(result.value);}
  }finally{reader.releaseLock();}
  return Buffer.concat(chunks).toString('utf8');
}
export function createRpcHandler(service,{maxRequestBytes=1024*1024}={}){
  return async request=>{
    if(request.method!=='POST')return new Response('Method not allowed',{status:405,headers:{allow:'POST'}});
    if(request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json')return new Response('Unsupported content type',{status:415});
    let message;
    try{const body=await readBody(request,maxRequestBytes);if(body===null)return new Response('Request too large',{status:413});message=JSON.parse(body);}
    catch{return new Response('Invalid JSON',{status:400});}
    if(message?.type!=='client-request'||message.method!=='selection-agent'||typeof message.rpcId!=='string'||!message.rpcId||message.rpcId.length>200
      ||typeof message.payload?.action!=='string'||message.payload.action.length>100)return new Response('Invalid RPC envelope',{status:400});
    let result;
    try{request.signal.throwIfAborted();result={ok:true,value:await service.dispatch(message.payload.action,message.payload.args??{},{kind:'ui',signal:request.signal})};}
    catch(error){result={ok:false,error:publicError(error)};}
    return Response.json({type:'server-response',rpcId:message.rpcId,result},{headers:{'cache-control':'no-store'}});
  };
}
export function scopeFromExecution(execution,workspaceRegistry){
  const session=execution?.agent?.session;
  if(!session||typeof session.id!=='string'||!session.id)throw new SelectionError('NO_SESSION','缺少真实Agent会话来源');
  const rows=workspaceRegistry?.list()??[];
  const workspace=rows.find(w=>w.sessionIds?.includes(session.id))??rows.find(w=>session.header?.parentSession&&w.sessionIds?.includes(session.header.parentSession));
  return{workspaceId:workspace?.id??'',sessionId:session.id,
    ...(session.header?.cwd?{workspacePath:session.header.cwd}:{}),...(session.header?.parentSession?{parentSessionId:session.header.parentSession}:{})};
}
export function registerTools(tools,defineTool,service,workspaceRegistry){
  const disposers=[];
  const add=(name,description,parameters,safe,operation)=>{
    disposers.push(tools.register(defineTool({name,description,parameters,
      output:{schema:{type:'json'},render:(_args,value)=>[{type:'text',text:JSON.stringify(value)}]},
      isConcurrencySafe:()=>safe,
      async execute(args,execution){try{const scope=scopeFromExecution(execution,workspaceRegistry);return await operation(args,{kind:'agent',scope,signal:execution?.signal});}catch(error){return{error:publicError(error)};}}
    })));
  };
  add('selection_candidate_save','仅在用户明确选择具体商品并要求加入候选时新增，所属工作区来自真实会话，目标平台必须明确；缺少或冲突时先询问保存位置，不默认采用来源平台。新增默认待评估，图片必填。重复加入只返回已存在和location，绝不修改或追加原资料。不能更新、删除、转入ERP。成功后告诉用户：选品工作台→目标平台候选库，不是市场分析关注市场。',
    {targetPlatform:{type:'string',required:true,enum:['Amazon','TikTok Shop']},candidate:{type:'json',required:true,description:'必填title、来源platform/site、真实商品image（兼容imageUrl/cover_url）及itemId或url；targetSite是目标销售站点，未知留空（待确定），不能由来源站点猜测。可填category/category_name、原币种currency、月度sales/revenue及metricsNote，累计不得当月度；keywords、evidence:[{url,note?,observedAt?}]'}},false,
    (args,context)=>service.dispatch('saveCandidate',args,context));
  add('selection_candidate_list','只检查当前真实工作区、明确目标平台的候选。返回必要商品标识、状态、来源和目标信息。total是筛选条数，workspaceTotal是当前目标库筛选前条数。当前会话仅进一步筛选，不改变归属；运行中不读取侧栏或切换目标。',
    {targetPlatform:{type:'string',required:true,enum:['Amazon','TikTok Shop']},currentSessionOnly:{type:'boolean'},query:{type:'string'},status:{type:'string',enum:['待评估','值得跟进','暂缓','放弃']},view:{type:'string',enum:['active','transferred']},offset:{type:'integer'},limit:{type:'integer'}},true,
    async(args,context)=>{const scope=context.scope;
      const result=await service.dispatch('snapshot',{workspaceId:scope.workspaceId,targetPlatform:args.targetPlatform,currentSessionOnly:!!args.currentSessionOnly,view:args.view??'active'},context);
      const workspaceTotal=result.candidates.length;
      if(args.query){const q=String(args.query).trim().toLowerCase();result.candidates=result.candidates.filter(c=>[c.title,c.itemId].join(' ').toLowerCase().includes(q));}
      if(args.status)result.candidates=result.candidates.filter(c=>c.status===args.status);
      const offset=args.offset??0,limit=args.limit??50;
      if(!Number.isInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>200)throw new SelectionError('VALIDATION','offset应不小于0，limit应为1至200的整数');
      return{...result,total:result.candidates.length,workspaceTotal,offset,limit,candidates:result.candidates.slice(offset,offset+limit)};});
  return()=>{for(const dispose of disposers.reverse())if(typeof dispose==='function')dispose();};
}
