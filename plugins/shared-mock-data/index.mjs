/** Explicit local mock owner; all facts reset on restart and no external collector runs. */
import {readFile} from 'node:fs/promises';
import Schema from '@deepseek-ai/schemastery';
import {MemoryProducts} from '@local/dsh-data-access/mock-owner';
import {SharedMockOwner} from './src/owner.mjs';

export const name='olda-shared-mock-data';
export const inject=['localDataAccess','workspaceRegistry','connection'];
export const Config=Schema.object({
 maxReadLogEntries:Schema.natural().min(1).max(10000).default(200),
 cacheTtlMs:Schema.natural().min(1).max(2147483647).default(30000),
 maxHistory:Schema.natural().min(1).max(1000).default(20),
});
/** Mount the mock owner and passive query providers with verified workspace permissions.
 * @param ctx - Local authenticated connection and shared query services.
 * @param config - Loader-validated cache and audit limits.
 * @returns Completion after the marked seed loads; unloading drains consumers before the owner.
 */
export async function apply(ctx,config){
 const seed=JSON.parse(await readFile(new URL('./data.json',import.meta.url),'utf8'));
 const owner=new SharedMockOwner(seed,{MemoryProducts,maxReadLogEntries:config.maxReadLogEntries,options:{
  now:Date.now,cacheTtlMs:config.cacheTtlMs,maxHistory:config.maxHistory,maxRefreshes:1,refreshTimeoutMs:10000,
  authorize:context=>{
   const actual=ctx.workspaceRegistry.get(context.workspaceId);
   if(!actual?.sessionIds.includes(context.sessionId))return null;
   return {key:'shared-mock:'+actual.id,defaultScope:seed.defaultScope,scopes:seed.allowedScopes,
    fields:['name','sku','brand','material','category','description','productDimensions','packageDimensions','dimensionUnit','unit','status','tags','images','imageUrl','testData','productId','platformId','price','inventory']};
  },
  collect:async()=>{throw Error('共享模拟数据不连接外部接口');},
 }});
 ctx.effect(()=>()=>owner.close(),'shared mock: owner drain');
 ctx.provide('sharedMockData',owner);
 ctx.provide('localProductData',owner.productFace);
 for(const provider of owner.providers())ctx.effect(()=>ctx.localDataAccess.register(provider),'shared mock: query provider');
 ctx.effect(()=>ctx.connection.fetch.register({path:'/api/shared-mock-data',methods:['POST'],requestBody:'buffered',async fetch(request){
  let message;
  try{const body=await request.text();if(Buffer.byteLength(body)>4096)return new Response('Request too large',{status:413});message=JSON.parse(body);}catch{return new Response('Invalid JSON',{status:400});}
  if(message?.type!=='client-request'||message.method!=='shared-mock-data'||typeof message.rpcId!=='string'||message.rpcId.length>200||message.payload?.action!=='preview')return new Response('Invalid request',{status:400});
  return Response.json({type:'server-response',rpcId:message.rpcId,result:{ok:true,value:owner.snapshot()}},{headers:{'cache-control':'no-store'}});
 }}),'shared mock: local preview');
 ctx.logger.warn('共享模拟数据已启用：固定样例，仅供联调；重启恢复样例，不接入真实 ERP 或平台接口。');
}
