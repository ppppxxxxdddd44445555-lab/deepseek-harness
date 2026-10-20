import Schema from '@deepseek-ai/schemastery';
import { defineDomain,domainTable } from '@deepseek-ai/dsh-storage-domain';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { z } from 'zod';
import { SelectionService } from './src/service.js';
import { createRpcHandler,registerTools } from './src/rpc.js';

export const name='dsh-selection-agent';
export const inject=['connection','storageDomain','tools','workspaceRegistry'];
export const Config=Schema.object({
  maxCandidates:Schema.natural().min(1).max(100000).default(10000).description('候选产品保存数量上限；预开发产品由ERP保存。'),
});
const stateSchema=z.object({version:z.union([z.literal(1),z.literal(2)]),revision:z.number().int().nonnegative(),
  candidates:z.array(z.json()),preferences:z.array(z.json())}).strict();

export async function apply(ctx,config={}){
  const domain=await ctx.storageDomain.open(defineDomain({name:'selection_agent',version:1,tables:{state:domainTable(stateSchema)}}));
  const table=domain.table('state');
  let service;
  const pending=new Set();
  ctx.effect(()=>async()=>{await service?.close();await Promise.allSettled([...pending]);await domain.close();},'selection-agent: service and storage');
  service=new SelectionService({read:()=>table.get('main'),write:value=>table.put('main',stateSchema.parse(value)),maxCandidates:config.maxCandidates??10000,library:()=>ctx.get('erpProducts'),workspaceRegistry:ctx.workspaceRegistry});
  await service.initialize();
  const facade={dispatch(action,args,context){
    const call=service.dispatch(action,args,context);pending.add(call);
    call.then(()=>pending.delete(call),()=>pending.delete(call));return call;
  }};
  ctx.effect(()=>ctx.connection.fetch.register({path:'/api/selection-agent',methods:['POST'],requestBody:'buffered',fetch:createRpcHandler(facade)}),'selection-agent: RPC');
  ctx.effect(()=>registerTools(ctx.tools,defineTool,facade,ctx.workspaceRegistry),'selection-agent: tools');
}
