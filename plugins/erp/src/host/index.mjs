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
import {createProductLibrary} from './product-library.mjs';
import {credentialKey} from '@deepseek-ai/dsh-credentials';
import {createStoreManager} from './store-manager.mjs';
import {createStoreBridge} from './store-bridge.mjs';
export const inject=['storageDomain','connection','tools','credentials'];
export const Config=Schema.object({
 sharedMock:Schema.boolean().default(false).description('Use the explicitly enabled shared mock owner in the isolated desktop test profile.'),
 developmentData:Schema.boolean().default(false).description('Enable the explicitly isolated in-memory development source; requires DSH_DATA_DEVELOPMENT=1.'),
 nodePath:Schema.string().default(defaultSettings.nodePath).description('官方 CLI 使用的 Node 程序路径'),
 cliPath:Schema.string().default('').description('ziniao-cli 的 scripts/run.js 绝对路径'),
 profile:Schema.string().default('').description('必须与当前 CLI 配置一致的账号 profile'),
 syncIntervalMinutes:Schema.number().min(0).max(1440).default(0).description('自动同步间隔分钟；0关闭'),
 storeBridgeUrl:Schema.string().default('http://127.0.0.1:9481').description('本机紫鸟 Bridge HTTP 地址；仅支持 loopback IP'),
 storeTimeoutMs:Schema.number().min(1000).max(300000).default(120000).description('紫鸟店铺请求超时毫秒'),
 storeProposalTtlMs:Schema.number().min(1000).max(600000).default(120000).description('人工确认草案有效期毫秒'),
 storeMaxStores:Schema.number().min(1).max(1000).default(1000).description('店铺列表最大条数'),
 storeMaxPageChars:Schema.number().min(1000).max(100000).default(20000).description('页面查询最大字符数'),
 storeMaxResponseBytes:Schema.number().min(1024).max(16000000).default(2000000).description('紫鸟响应最大字节数'),
 storeMaxReceipts:Schema.number().min(1).max(1000).default(100).description('店铺修改回执保留条数'),
 storeCliPath:Schema.string().default('').description('紫鸟官方原生 CLI 绝对路径；空值使用插件依赖'),
 storeAuthTimeoutMs:Schema.number().min(10000).max(3600000).default(300000).description('紫鸟网页授权等待上限毫秒'),
 storeAuthPollMs:Schema.number().min(500).max(10000).default(1000).description('紫鸟授权状态刷新间隔毫秒'),
});
const businessSchema=z.custom(value=>{try{validateBusiness(value);return z.json().safeParse(value).success;}catch{return false;}},'ERP 业务数据结构无效');
const cacheSchema=z.object({schemaVersion:z.literal(1),revision:z.number().int().nonnegative(),stores:z.record(z.string(),z.object({id:z.string(),name:z.string(),marketplace:z.literal('US'),products:z.array(z.json()),orders:z.array(z.json()),fba:z.array(z.json()),resources:z.record(z.string(),z.json())}))});
const settingsSchema=z.object({schemaVersion:z.literal(1),revision:z.number().int().nonnegative(),nodePath:z.string(),cliPath:z.string(),profile:z.string(),storeIds:z.array(z.string()),syncIntervalMinutes:z.number().min(0).max(1440),timeZones:z.array(z.string()).optional()});
export const storageSpec=defineDomain({name:'local_erp',version:1,tables:{business:domainTable(businessSchema),cache:domainTable(cacheSchema),settings:domainTable(settingsSchema)}});
export async function apply(ctx,config={}){
 config=Config(config);
 if(config.sharedMock){ctx.inject(['localProductData'],bound=>development.apply(bound));return;}
 for(const key of ['storeTimeoutMs','storeProposalTtlMs','storeMaxStores','storeMaxPageChars','storeMaxResponseBytes','storeMaxReceipts','storeAuthTimeoutMs','storeAuthPollMs'])if(!Number.isInteger(config[key]))throw Error(`${key} must be an integer`);
 const storeConfig={baseUrl:config.storeBridgeUrl,timeoutMs:config.storeTimeoutMs,proposalTtlMs:config.storeProposalTtlMs,maxStores:config.storeMaxStores,maxPageChars:config.storeMaxPageChars,maxResponseBytes:config.storeMaxResponseBytes,cliPath:config.storeCliPath,authTimeoutMs:config.storeAuthTimeoutMs,authPollMs:config.storeAuthPollMs};
 const storeTransport=createStoreBridge(storeConfig);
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
 const receiptSchema=z.object({id:z.string(),store:z.object({id:z.string(),name:z.string(),platform:z.string()}),kind:z.string(),label:z.string(),context:z.string(),before:z.string(),after:z.string(),at:z.string(),status:z.enum(['unknown','submitted','not-submitted'])});
 let managementDomain,storeManager;
 try {
  managementDomain=await ctx.storageDomain.open(defineDomain({name:'local_store_management',version:1,tables:{receipts:domainTable(z.array(receiptSchema))}}));
  const receipts=managementDomain.table('receipts');
  storeManager=createStoreManager({credentials:ctx.credentials,credentialKey:credentialKey('local-dsh-erp','ziniao'),config:storeConfig,transport:storeTransport,journal:{read:async()=>receipts.get('main')||[],write:async receipt=>{const rows=receipts.get('main')||[];await receipts.put('main',receiptSchema.array().parse([...rows.filter(r=>r.id!==receipt.id),receipt].slice(-config.storeMaxReceipts)));}}});
 } catch(error){await service.dispose();if(managementDomain)await managementDomain.close();await Promise.all([domain.close(),imageDomain.close()]);throw error;}
 const controller=new AbortController();let running=false,lastAuto=Date.now();
 ctx.effect(()=>{
  const timer=setInterval(async()=>{if(running)return;const value=await service.dispatch('read').catch(()=>null),s=value?.settings;if(!s?.syncIntervalMinutes||Date.now()-lastAuto<s.syncIntervalMinutes*60000||!s.storeIds.length)return;running=true;lastAuto=Date.now();try{for(const storeId of s.storeIds)for(const resource of ['products','orders','fba']){if(controller.signal.aborted)return;await service.dispatch('sync',{resource,storeId},controller.signal).catch(()=>{});}}finally{running=false;}},60000);timer.unref?.();
  return async()=>{clearInterval(timer);controller.abort();await Promise.all([service.dispose(),storeManager.dispose()]);await Promise.all([domain.close(),imageDomain.close(),managementDomain.close()]);};
 },'ERP: storage, sync lifecycle');
 registerRpc(ctx,service,storeManager);
 ctx.provide('ziniaoStores',{
  status:signal=>storeManager.dispatch({action:'status'},signal).then(({configured})=>({configured})),
  list:signal=>storeManager.dispatch({action:'list'},signal),
  open:(storeId,signal)=>storeManager.dispatch({action:'open',storeId},signal),
  readAdvertising:(storeId,signal)=>storeManager.dispatch({action:'ads-read',storeId},signal),
 });
 ctx.provide('erpProducts',{
  ...createProductLibrary(service),
  transfer:(input,signal)=>service.dispatch('predevelopment',input,signal),
 });
 ctx.inject(['localDataAccess','workspaceRegistry'],scope=>{
  scope.effect(()=>scope.localDataAccess.register(createErpProductProvider(service,scope.workspaceRegistry)),'ERP: shared development products');
 });
 registerBrandTool(ctx,service);
}
