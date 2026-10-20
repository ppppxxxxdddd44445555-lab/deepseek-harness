import * as development from './development.mjs';
import Schema from '@deepseek-ai/schemastery';
import {defineDomain,domainTable} from '@deepseek-ai/dsh-storage-domain';
import {z} from 'zod';
import {createService,defaultSettings} from './service.mjs';
import {validateBusiness} from './business.mjs';
import {registerRpc} from './rpc.mjs';
import {createZiniaoCollector} from './ziniao.mjs';
import {parseImport} from './import.mjs';
import {calculateEstimate} from '../shared/calculate.mjs';
import {registerBrandTool} from './brand-tool.mjs';
import {createErpProductProvider} from './product-query.mjs';
export const inject=['storageDomain','connection','tools'];
export const Config=Schema.object({
 developmentData:Schema.boolean().default(false).description('Enable the explicitly isolated in-memory development source; requires DSH_DATA_DEVELOPMENT=1.'),
 nodePath:Schema.string().default(defaultSettings.nodePath).description('官方 CLI 使用的 Node 程序路径'),
 cliPath:Schema.string().default('').description('ziniao-cli 的 scripts/run.js 绝对路径'),
 profile:Schema.string().default('').description('必须与当前 CLI 配置一致的账号 profile'),
 syncIntervalMinutes:Schema.number().min(0).max(1440).default(0).description('自动同步间隔分钟；0关闭'),
});
const businessSchema=z.custom(value=>{try{validateBusiness(value);return z.json().safeParse(value).success;}catch{return false;}},'ERP 业务数据结构无效');
const cacheSchema=z.object({schemaVersion:z.literal(1),revision:z.number().int().nonnegative(),stores:z.record(z.string(),z.object({id:z.string(),name:z.string(),marketplace:z.literal('US'),products:z.array(z.json()),orders:z.array(z.json()),fba:z.array(z.json()),resources:z.record(z.string(),z.json())}))});
const settingsSchema=z.object({schemaVersion:z.literal(1),revision:z.number().int().nonnegative(),nodePath:z.string(),cliPath:z.string(),profile:z.string(),storeIds:z.array(z.string()),syncIntervalMinutes:z.number().min(0).max(1440),timeZones:z.array(z.string()).optional()});
export const storageSpec=defineDomain({name:'local_erp',version:1,tables:{business:domainTable(businessSchema),cache:domainTable(cacheSchema),settings:domainTable(settingsSchema)}});
export async function apply(ctx,config={}){
 if(config.developmentData){
  if(process.env.DSH_DATA_DEVELOPMENT!=='1'||process.env.NODE_ENV==='production')throw Error('Development ERP data requires the isolated development environment');
  await ctx.plugin(development);return;
 }
 const domain=await ctx.storageDomain.open(storageSpec);
 const imageSpec=defineDomain({name:'local_erp_images',version:1,tables:{images:domainTable(z.object({data:z.string(),width:z.number(),height:z.number(),size:z.number(),type:z.string()}))}});
 let imageDomain;try{imageDomain=await ctx.storageDomain.open(imageSpec);}catch(e){await domain.close();throw e;}
 const schemas={business:businessSchema,cache:cacheSchema,settings:settingsSchema};
 const tables=Object.fromEntries(Object.entries(schemas).map(([name,schema])=>{const table=domain.table(name);return [name,{get:key=>table.get(key),put:(key,value)=>table.put(key,schema.parse(value))}];}));
 tables.images={get:key=>imageDomain.table('images').get(key),put:(key,value)=>imageDomain.table('images').put(key,value)};
 const service=createService({tables,defaults:config,collectorFactory:createZiniaoCollector,parseImport,calculator:calculateEstimate});
 const controller=new AbortController();let running=false,lastAuto=Date.now();
 ctx.effect(()=>{
  const timer=setInterval(async()=>{if(running)return;const value=await service.dispatch('read').catch(()=>null),s=value?.settings;if(!s?.syncIntervalMinutes||Date.now()-lastAuto<s.syncIntervalMinutes*60000||!s.storeIds.length)return;running=true;lastAuto=Date.now();try{for(const storeId of s.storeIds)for(const resource of ['products','orders','fba']){if(controller.signal.aborted)return;await service.dispatch('sync',{resource,storeId},controller.signal).catch(()=>{});}}finally{running=false;}},60000);timer.unref?.();
  return async()=>{clearInterval(timer);controller.abort();await service.dispose();await Promise.all([domain.close(),imageDomain.close()]);};
 },'ERP: storage, sync lifecycle');
 registerRpc(ctx,service);
 ctx.provide('erpProducts',{
  transfer:(input,signal)=>service.dispatch('predevelopment',input,signal),
  async get(id,signal){const state=await service.dispatch('read',{},signal);const p=state.business.products.find(p=>p.id===id);return p?{id:p.id,name:p.name,sku:p.sku,status:p.status,category:p.category,images:p.images||[],archived:!!p.archivedAt}:null;},
 });
 ctx.inject(['localDataAccess','workspaceRegistry'],scope=>{
  scope.effect(()=>scope.localDataAccess.register(createErpProductProvider(service,scope.workspaceRegistry)),'ERP: shared development products');
 });
 registerBrandTool(ctx,service);
}
