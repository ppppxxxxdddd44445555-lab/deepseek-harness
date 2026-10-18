/** Authenticated browser adapter to the same selected-field service used by Agent tools. */
import Schema from '@deepseek-ai/schemastery';
import { z } from 'zod';

const payloadParser=z.discriminatedUnion('action',[
  z.object({action:z.literal('capabilities')}).strict(),
  z.object({action:z.literal('query'),sessionId:z.string().min(1).max(256),query:z.unknown()}).strict(),
]);
/** Create a passive read handler; the connection service owns owner authentication.
 * @param service - The existing shared query service.
 * @param workspaces - Host-validated direct Session memberships.
 * @param config - Explicit page navigation configuration, independent of access grants.
 * @returns An HTTP handler; model/Client authority keys are never trusted.
 */
export function createQueryHandler(service,workspaces,config){
  return async request=>{
    if(request.headers.get('content-type')?.split(';')[0]?.trim()!=='application/json')return new Response('Unsupported content type',{status:415});
    let message;
    try{
      const body=await request.text();
      if(Buffer.byteLength(body)>service.config.maxRequestBytes)return new Response('Request too large',{status:413});
      message=JSON.parse(body);
    }catch{return new Response('Invalid JSON',{status:400});}
    if(message?.type!=='client-request'||message.method!=='local-data'||typeof message.rpcId!=='string'||!message.rpcId||message.rpcId.length>200)return new Response('Invalid envelope',{status:400});
    const parsed=payloadParser.safeParse(message.payload);
    let value;
    if(!parsed.success)value=service.failure('INVALID_REQUEST');
    else if(parsed.data.action==='capabilities')value={productPanelId:config.productPanelId};
    else{
      const payload=parsed.data;
      const workspace=workspaces.list().find(row=>row.sessionIds.includes(payload.sessionId));
      value=workspace?await service.query(payload.query,{sessionId:payload.sessionId,workspaceId:workspace.id,signal:request.signal}):service.failure('SCOPE_REQUIRED');
    }
    return Response.json({type:'server-response',rpcId:message.rpcId,result:{ok:true,value}},{headers:{'cache-control':'no-store'}});
  };
}
export const inject=['connection','workspaceRegistry','localDataAccess'];
export const Config=Schema.object({productPanelId:Schema.string().default('local-dsh-erp').description('Registered main panel used for product maintenance; grants no data access.')});
export function apply(ctx,config){
  ctx.effect(()=>ctx.connection.fetch.register({path:'/api/local-data',methods:['POST'],requestBody:'buffered',fetch:createQueryHandler(ctx.localDataAccess,ctx.workspaceRegistry,config)}),'data-access: Client reads');
}
