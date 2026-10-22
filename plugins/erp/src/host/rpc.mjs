const methods=['status','read','sync','mutate','calculate','media'];
import {RPC_NAMESPACE} from '../shared/runtime.mjs';
export function registerRpc(ctx,service,storeManager){
 const activeMethods=storeManager?[...methods,'store']:methods;
 const disposers=['local-erp',RPC_NAMESPACE].flatMap(namespace=>activeMethods.map(method=>ctx.effect(()=>ctx.connection.fetch.register({path:`/api/${namespace}/${method}`,methods:['POST'],requestBody:'buffered',async fetch(request){
  let envelope;try{const text=await request.text();if(text.length>(method==='media'?7_100_000:6_000_000))throw Error('请求过大');envelope=JSON.parse(text);if(envelope?.type!=='client-request'||typeof envelope.rpcId!=='string'||envelope.rpcId.length>128||envelope.method!==`${namespace}/${method}`||!envelope.payload||typeof envelope.payload!=='object'||Array.isArray(envelope.payload))throw Error('接口请求格式无效');}
  catch(e){return Response.json({error:'invalid-request'},{status:400});}
  let result;try{result={ok:true,value:method==='store'?await storeManager.dispatch(envelope.payload,request.signal):await service.dispatch(method,envelope.payload,request.signal)};}catch(e){result={ok:false,error:{code:method==='store'?(e.code||'STORE_FAILED'):(e.code||'internal'),message:method==='store'?'Store operation failed':(e.message||'操作失败'),details:method==='store'?{}:(e.details&&typeof e.details==='object'?e.details:{})}};}
  return Response.json({type:'server-response',rpcId:envelope.rpcId,result});
 }}),`ERP: ${namespace}/${method}`)));
 return ()=>{for(const dispose of disposers.reverse())if(typeof dispose==='function')dispose();};
}
