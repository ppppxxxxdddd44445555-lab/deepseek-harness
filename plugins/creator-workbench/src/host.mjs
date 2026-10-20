import {defineDomain,domainTable} from '@deepseek-ai/dsh-storage-domain';
import Schema from '@deepseek-ai/schemastery';
import {z} from 'zod';
import {createService,RPC_NAMESPACE} from './service.mjs';
import {present} from './presentation.mjs';
import {nativeModelProvider} from './native-model.mjs';
import {registerCreatorTools} from './native-tools.mjs';
import {nativeContext,readSharedData,readPairedProducts} from './native-session.mjs';
import {purgeDemoRecords} from './shared-catalog.mjs';
export const name='olda-creator-workbench';
export const inject=['storageDomain','connection','tools','workspaceRegistry'];
export const Config=Schema.object({demo:Schema.boolean().default(true).description('旧版独立演示模式，仅在 dataSource 为 legacy 时生效。'),
 dataSource:Schema.union(['shared','legacy']).default('legacy').description('共享数据目录或旧版独立目录。'),
 clearLegacyDemo:Schema.boolean().default(false).description('清除旧演示域中明确标记 demo 的记录和备份；保留正式数据。'),
 storeBindings:Schema.array(Schema.object({localShopId:Schema.string().required(),storeId:Schema.string().required(),site:Schema.string().required()})).default([]).description('显式关联原插件店铺与公共 owner 的 storeId/site；不授予数据权限。')});
const dealSchema=z.object({id:z.string().min(1),creatorId:z.string().min(1),productId:z.string(),shopId:z.string().min(1),owner:z.string().optional(),stage:z.enum(['候选','邀约','寄样','待发布','已发布','已授权','已作废']),revision:z.number().int().positive(),created:z.string(),updated:z.string(),everCooperated:z.boolean(),history:z.array(z.object({stage:z.string(),at:z.string(),action:z.string().optional()})).min(1),videos:z.array(z.object({title:z.string(),url:z.string(),code:z.string()})).min(1)}).passthrough().refine(d=>d.productId||['候选','已作废'].includes(d.stage),'待关联商品只能为候选或作废');
const messageSchema=z.object({id:z.string(),dealId:z.string(),direction:z.enum(['in','out']),text:z.string(),at:z.string(),unread:z.boolean()}).passthrough();
const stored=z.object({schemaVersion:z.union([z.literal(1),z.literal(2),z.literal(3)]),revision:z.number().int().positive(),mode:z.enum(['demo','formal']),demoDate:z.string(),createdAt:z.string(),db:z.object({version:z.number(),shops:z.array(z.object({id:z.string(),name:z.string(),market:z.string()}).passthrough()),creators:z.array(z.object({id:z.string(),name:z.string(),handle:z.string(),country:z.string()}).passthrough()),products:z.array(z.object({id:z.string(),name:z.string(),price:z.number().nullable(),sales:z.number().nullable(),gmv:z.number().nullable()}).passthrough()),deals:z.array(dealSchema),messages:z.array(messageSchema)}).passthrough(),audit:z.array(z.record(z.string(),z.unknown())),requests:z.array(z.object({id:z.string(),fingerprint:z.string()}))});
export async function apply(ctx,config={}){
 const useShared=config.dataSource==='shared',demo=!useShared&&config.demo!==false;
 const storeBindings=config.storeBindings||[];
 if(new Set(storeBindings.map(row=>row.localShopId)).size!==storeBindings.length)throw Error('重复的公共店铺映射');
 if(config.clearLegacyDemo){
  const old=await ctx.storageDomain.open(defineDomain({name:'olda_creator_demo',version:1,tables:{workspace:domainTable(stored)}}));
  try{const count=await purgeDemoRecords(old.table('workspace'));ctx.logger.info('Removed '+count+' legacy creator demo snapshots.');}finally{await old.close();}
 }
 const spec=defineDomain({name:useShared?'olda_creator_shared':demo?'olda_creator_demo':'olda_creator_formal',version:1,tables:{workspace:domainTable(stored)}});
 const domain=await ctx.storageDomain.open(spec),table=domain.table('workspace');
 let service,bindings,sharedData,sharedMock;
 ctx.inject(['sharedMockData'],bound=>{sharedMock=bound.sharedMockData;bound.effect(()=>()=>{if(sharedMock===bound.sharedMockData)sharedMock=null;},'OLDA shared catalog binding');});
 const catalog=()=>{if(!sharedMock)throw Object.assign(Error('共享模拟数据层尚未启用，请先启用共享模拟数据插件'),{code:'UNAVAILABLE'});return sharedMock.creatorCatalog();};
 ctx.inject(['localDataAccess'],bound=>{sharedData=bound.localDataAccess;bound.effect(()=>()=>{if(sharedData===bound.localDataAccess)sharedData=null;},'OLDA shared data binding');});
 ctx.inject(['llm','agentDefaultModel'],bound=>{bindings=bound;bound.effect(()=>()=>{if(bindings===bound)bindings=null;},'OLDA model binding');});
 try{service=await createService({read:async()=>table.get('state')||null,write:async data=>table.put('state',stored.parse(data)),backup:async data=>{const key='backup-v'+data.schemaVersion;if(!await table.get(key))await table.put(key,stored.parse(data));}},{demo,presentation:present,modelProvider:nativeModelProvider(()=>bindings),...(useShared?{sharedCatalog:catalog}: {})});}
 catch(e){await domain.close();throw e;}
 ctx.effect(()=>()=>service.close().then(()=>domain.close()),'OLDA creator storage');
 const context=(id,signal)=>nativeContext(id,ctx.workspaceRegistry,signal);
 function publicScope(who){const local=service.nativeScope(who);if(useShared){const shop=catalog().shops.find(row=>row.id===local.storeId);return shop?{platform:shop.platform,site:shop.site,storeId:shop.id}:null;}const binding=storeBindings.find(row=>row.localShopId===local.storeId);return binding?{platform:'tiktok',site:binding.site,storeId:binding.storeId}:null;}
 async function shared(request,who){
  const scope=publicScope(who);
  if(request?.dataset==='platform_listing'){
   if(!scope)throw Object.assign(Error('请先配置公共店铺映射'),{code:'PAIRING_REQUIRED'});
   request={...request,scope:{...scope,...request.scope}};
  }
  return readSharedData(sharedData,request,who,scope||{});
 }
 registerCreatorTools(ctx,service,context,shared);
 for(const method of ['read','query','action','view','export','backup','trend','simulate','collaboration','workspace','native'])ctx.effect(()=>ctx.connection.fetch.register({
  path:`/api/${RPC_NAMESPACE}/${method}`,methods:['POST'],requestBody:'buffered',
  async fetch(request){
   let envelope;
   try{const body=await request.text();if(body.length>2_000_000)throw Error('too-large');envelope=JSON.parse(body);if(envelope?.type!=='client-request'||typeof envelope.rpcId!=='string'||envelope.rpcId.length>128||envelope.method!==`${RPC_NAMESPACE}/${method}`||!envelope.payload||typeof envelope.payload!=='object'||Array.isArray(envelope.payload))throw Error('invalid');}
   catch{return Response.json({error:'invalid-request'},{status:400});}
   let result;try{
    let value;
    if(method==='native'){
     const p=envelope.payload,who=context(p.sessionId,request.signal);
     if(!['bind','state','products'].includes(p.op))throw Object.assign(Error('操作无效'),{code:'INVALID_REQUEST'});
     if(p.op==='products'){
      value=await readPairedProducts(sharedData,who,publicScope(who),p.query);
     }else value=await service.native(p,who);
    }else value=await service.dispatch(method,envelope.payload);
    result={ok:true,value};
   }catch(e){result={ok:false,error:{code:e.code||'operation-failed',message:e.message||'操作失败',details:e.details&&typeof e.details==='object'&&!Array.isArray(e.details)?e.details:{}}};}
   return Response.json({type:'server-response',rpcId:envelope.rpcId,result});
  }
 }),'OLDA creator RPC '+method);
}
