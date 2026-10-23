import {PLUGIN_VERSION,PROTOCOL_VERSION} from '../shared/runtime.mjs';
import {calculateHeadFreight} from '../shared/calculate.mjs';
import {validateImageUpload} from '../shared/images.mjs';
import {emptyBusiness,applyOperation,validateBusiness,BusinessError} from './business.mjs';
import {productSyncOperation} from './product-sync.mjs';
import {orderLocalOperation} from './order-local.mjs';
import {selectionProductOperation} from './selection-products.mjs';
export const defaultSettings={schemaVersion:1,revision:0,nodePath:'C:/Users/LEGION/AppData/Local/Programs/DeepSeek Harness/resources/runtime/primary-runtime/dependencies/node/bin/node.exe',cliPath:'',profile:'',storeIds:[],syncIntervalMinutes:0,timeZones:['Asia/Shanghai','Europe/London','America/New_York']};
export const emptyCache=()=>({schemaVersion:1,revision:0,stores:{}});
const error=(code,message)=>new BusinessError(code,message);
function settingsValue(value){const s={...defaultSettings,...value};for(const k of ['nodePath','cliPath','profile'])if(typeof s[k]!=='string'||s[k].length>1024)throw error('validation','连接配置格式无效');if(!Array.isArray(s.storeIds)||s.storeIds.some(v=>typeof v!=='string'||v.length>256))throw error('validation','店铺配置格式无效');if(!Number.isFinite(Number(s.syncIntervalMinutes))||Number(s.syncIntervalMinutes)<0||Number(s.syncIntervalMinutes)>1440)throw error('validation','自动同步间隔无效');if(!Array.isArray(s.timeZones)||s.timeZones.length>5||new Set(s.timeZones).size!==s.timeZones.length||s.timeZones.some(z=>!['Asia/Tokyo','Asia/Shanghai','Europe/Berlin','Europe/London','America/New_York','America/Los_Angeles'].includes(z)))throw error('validation','请选择最多5个有效时区');s.syncIntervalMinutes=Number(s.syncIntervalMinutes);return Object.fromEntries(Object.keys(defaultSettings).map(k=>[k,s[k]]));}
export function createService({tables,collectorFactory,calculator,parseImport,defaults={}}){
 const instanceId=crypto.randomUUID();
 let writeChain=Promise.resolve(),disposed=false;const active=new Map(),progress={};
 const queue=fn=>{const task=writeChain.then(()=>{if(disposed)throw error('closed','插件已关闭');return fn();});writeChain=task.catch(()=>{});return task;};
 const business=()=>validateBusiness(tables.business.get('main')||emptyBusiness());
 const cache=()=>tables.cache.get('main')||emptyCache();
 const settings=()=>settingsValue({...defaultSettings,...defaults,...tables.settings.get('main')});
 const read=()=>structuredClone({business:business(),cache:cache(),settings:settings(),sync:progress,runtime:{version:PLUGIN_VERSION,protocol:PROTOCOL_VERSION,instanceId}});
 async function commitPacket(packet,store){
  if(!packet?.complete||!Array.isArray(packet.rows)||!['products','orders','fba'].includes(packet.resource)||packet.storeId!==store.id||packet.marketplace!=='US')throw error('partial-result','数据采集未完整完成，保留上次缓存');
  const ids=new Set();for(const row of packet.rows){if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id))throw error('invalid-record','缓存记录标识缺失或重复');ids.add(row.id);if(row.storeId&&row.storeId!==store.id)throw error('wrong-store','采集店铺不匹配');if(row.marketplace&&row.marketplace!=='US')throw error('wrong-marketplace','只支持亚马逊美国站');}
  return queue(async()=>{const next=structuredClone(cache()),old=next.stores[store.id]||{id:store.id,name:store.name||store.id,marketplace:'US',products:[],orders:[],fba:[],resources:{}};
   let rows=structuredClone(packet.rows);if(packet.resource==='orders'){const map=new Map(old.orders.map(r=>[r.id,r]));for(const r of rows)map.set(r.id,r);rows=[...map.values()];}
   old[packet.resource]=rows;old.resources[packet.resource]={status:'ready',lastSuccess:packet.fetchedAt||new Date().toISOString(),lastAttempt:new Date().toISOString(),coverage:packet.coverage||null,source:packet.source||'ziniao-cli',count:packet.rows.length,pages:packet.pages||1,error:null};next.stores[store.id]=old;next.revision++;await tables.cache.put('main',next);return read();});
 }
 async function sync(payload,signal){
  const {resource,storeId}=payload;if(!['products','orders','fba'].includes(resource)||typeof storeId!=='string'||!storeId.trim())throw error('validation','请选择店铺和同步数据类型');
  if(storeId.length>256||storeId!==storeId.trim()||Object.hasOwn(Object.prototype,storeId)||storeId==='prototype')throw error('validation','店铺标识无效，请使用真实店铺 ID，避免保留名称或首尾空格');
  if(payload.mode&& !['collect','import'].includes(payload.mode))throw error('validation','同步方式无效');
  const key=storeId+':'+resource,signature=JSON.stringify({resource,mode:payload.mode||'collect',range:payload.range||null,settingsRevision:settings().revision});
  const pending=active.get(storeId);if(pending){if(payload.mode!=='import'&&pending.signature===signature)return pending.task;throw error('sync-busy','该店铺正在同步，请等待完成后重试');}
  const task=(async()=>{const store={id:storeId,name:payload.storeName||storeId,marketplace:'US'};progress[key]={status:'running',startedAt:new Date().toISOString()};
   try{let packet;if(payload.mode==='import'){if(typeof payload.text!=='string'||payload.text.length>5_000_000)throw error('validation','请选择不超过5MB的 CSV/TSV 文件');if(!parseImport)throw error('unavailable','导入解析器不可用');packet=parseImport(payload.text,{resource,storeId,marketplace:'US',range:payload.range});}
    else{const collector=collectorFactory({settings:settings()});packet=await collector.collect(resource,store,{range:payload.range,signal});}
    signal?.throwIfAborted();const result=await commitPacket(packet,store);progress[key]={status:'ready',finishedAt:new Date().toISOString()};return {...result,sync:structuredClone(progress)};
   }catch(e){progress[key]={status:'failed',message:e.message,code:e.code||'sync-failed',finishedAt:new Date().toISOString()};await queue(async()=>{const next=structuredClone(cache()),s=next.stores[storeId];if(s){const old=s.resources[resource]||{};s.resources[resource]={...old,status:'failed',lastAttempt:new Date().toISOString(),error:{code:e.code||'sync-failed',message:e.message}};next.revision++;await tables.cache.put('main',next);}}).catch(()=>{});throw e;
   }finally{active.delete(storeId);}
  })();active.set(storeId,{signature,task});return task;
 }
 return {
  async dispatch(method,payload={},signal){if(disposed)throw error('closed','插件已关闭');signal?.throwIfAborted();
   if(payload.dataMode&&payload.dataMode!=='production')throw error('unsupported-mode','此版本仅支持正式业务数据，请重新加载插件');
   if(method==='read')return read();
   if(method==='predevelopment')return queue(async()=>{
    signal?.throwIfAborted();
    const current=business(), resolved=selectionProductOperation(current,payload);
    if(resolved.result)return resolved.result;
    const next=applyOperation(current,{expectedRevision:current.revision,operation:resolved.operation});
    await tables.business.put('main',next);
    return {product:structuredClone(next.products.find(p=>p.id===resolved.productId)),created:resolved.created};
   });
   if(method==='media'){if(!tables.images)throw error('unavailable','图片存储未加载，请更新插件并重新打开');if(payload.action==='upload')return queue(async()=>{const metadata=validateImageUpload(payload.data),id=crypto.randomUUID();await tables.images.put(id,{data:payload.data,...metadata});return {ref:'erp-image:'+id,...metadata};});if(payload.action==='read'&&typeof payload.id==='string'&&/^[a-f0-9-]{36}$/.test(payload.id)){const image=tables.images.get(payload.id);if(!image)throw error('not-found','图片不存在');return structuredClone(image);}throw error('validation','图片操作无效');}
   if(method==='status'){const c=collectorFactory({settings:settings()});if(payload.action==='doctor')return c.doctor({signal});if(payload.action==='stores')return {stores:await c.stores({signal})};return {version:PLUGIN_VERSION,marketplace:'US',settings:settings(),cacheRevision:cache().revision,sync:structuredClone(progress)};}
   if(method==='sync')return sync(payload,signal);
   if(method==='calculate'){if(payload.kind==='head-freight'){const b=business(),channel=b.channels.find(c=>c.id===payload.channelId);if(!channel||channel.status==='停用'||b.carriers.find(c=>c.id===channel.carrierId)?.status==='停用')throw error('validation','请选择已启用的物流渠道和物流商');return calculateHeadFreight(payload.input,channel);}if(!calculator)throw error('unavailable','测算不可用');return calculator(payload.input||payload,payload.channel||{});}
   if(method==='mutate')return queue(async()=>{
    if(payload.expectedInstanceId&&payload.expectedInstanceId!==instanceId)throw new BusinessError('revision-conflict','测试服务已重新加载，请读取最新数据并核对草稿后重试',{instanceId,revision:business().revision});
    if(payload.operation?.type==='settings'){if(payload.expectedSettingsRevision!==settings().revision)throw new BusinessError('revision-conflict','连接设置版本已变化，请刷新后重试',{revision:settings().revision});const next=settingsValue({...settings(),...payload.operation.settings,revision:settings().revision+1});await tables.settings.put('main',next);return read();}
    const current=business();if(payload.requestId&&current.processedRequests.includes(payload.requestId))return read();
    const operation=payload.operation?.type==='syncProductFields'?productSyncOperation(payload.operation,current,cache()):payload.operation?.type==='saveOrderLocal'?orderLocalOperation(payload.operation,current,cache()):payload.operation;
    if(operation?.type==='upsert'&&operation.collection==='quotes'&&operation.record?.kind==='head-freight'){const channel=current.channels.find(c=>c.id===operation.record.channelId);if(!channel||channel.status==='停用'||current.carriers.find(c=>c.id===channel.carrierId)?.status==='停用')throw error('validation','物流渠道或物流商不可用');operation.record={...operation.record,result:calculateHeadFreight(operation.record.input,channel)};}
    const next=applyOperation(current,{...payload,operation});await tables.business.put('main',next);return read();});
   throw error('unsupported','不支持此接口');
  },
  async dispose(){disposed=true;await writeChain;},
 };
}
