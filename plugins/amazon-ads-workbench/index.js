import Schema from '@deepseek-ai/schemastery';
import {defineDomain,domainTable} from '@deepseek-ai/dsh-storage-domain';
import {defineTool} from '@deepseek-ai/dsh-tools';
import {z} from 'zod';
import { TemporaryAssistantService } from './lib/temporary-assistant.mjs';
import {withTestData} from './lib/test-data-service.mjs';
import {ZiniaoAdsService} from './lib/ziniao-service.mjs';
import {AdsService} from './lib/service.mjs';
import {AmazonApi} from './lib/amazon-api.mjs';
import {LiveAdsService} from './lib/live-service.mjs';
import {LiveScheduler} from './lib/live-scheduler.mjs';
import {resolveConfig} from './lib/config.mjs';
import {createDemoData} from './core/demo.mjs';
import {createRpcHandler,registerTools} from './lib/bridge.mjs';
export const name='dsh-amazon-ads-workbench';
export const inject={connection:{required:true},storageDomain:{required:true},tools:{required:true},llm:{required:true},agentDefaultModel:{required:true},ziniaoStores:{required:false}};
export const Config=Schema.object({
 sharedMock:Schema.boolean().default(false).description('读取共享模拟数据，仅用于本地联调；不打开原广告数据域。'),
 assistantTimeoutMs:Schema.number().min(1000).max(3600000).step(1).default(300000).description('临时问答请求及空闲超时，毫秒。'),
 assistantMaxChats:Schema.number().min(1).max(128).step(1).default(16).description('同时打开的临时问答面板上限。'),
 assistantMaxResponseChars:Schema.number().min(1000).max(200000).step(1).default(60000).description('单次临时回答最大字符数。'),
 mode:Schema.union(['demo','empty','live']).default('empty').description('empty：未连接空白；live：Amazon Ads API（需开发者资格与店铺授权）；demo：显式启用示例。'),
 operator:Schema.string().default('本机操作者').description('本机操作标签，不代表Amazon实名身份。'),
 region:Schema.union(['NA','EU','FE']).default('NA').description('NA北美、EU欧洲、FE远东。'),
 clientIdEnv:Schema.string().default('AMAZON_ADS_CLIENT_ID').description('LWA Client ID所在环境变量名。'),
 clientSecretEnv:Schema.string().default('AMAZON_ADS_CLIENT_SECRET').description('LWA Client Secret所在环境变量名。'),
 refreshTokenEnv:Schema.string().default('AMAZON_ADS_REFRESH_TOKEN').description('店铺授权Refresh Token所在环境变量名。'),
 timeoutMs:Schema.natural().default(30000),readRetries:Schema.natural().default(2),maxPages:Schema.natural().default(100),maxResponseBytes:Schema.natural().default(50000000),
 allowWrites:Schema.boolean().default(false).description('真实广告写入开关；打开后仍需在工作台确认执行计划。'),
 scheduleEnabled:Schema.boolean().default(false).description('允许执行已启用的分时策略，另需allowWrites；仅宿主运行时执行。'),
 scheduleIntervalMs:Schema.natural().default(60000),maxScheduledEntities:Schema.natural().default(100),planTtlMs:Schema.natural().default(900000),
 profileIds:Schema.array(Schema.string()).default([]).description('只同步指定Profile ID；空列表同步当前区域的所有卖家/供应商账户。'),
 exchangeRates:Schema.dict(Schema.number()).default({USD:1}).description('统一计价汇率；没有对应币种汇率时只允许单币种查看。'),
});

/** Fill additive demo fields without replacing saved edits or the existing domain generation. */
function upgradeDemo(previous) {
  if (!previous) return undefined;
  const seed = createDemoData(), data = { ...seed, ...previous };
  for (const key of ['campaigns', 'adGroups', 'ads', 'keywords', 'targets', 'placements']) {
    data[key] = data[key].map(row => ({ ...seed[key].find(item => item.id === row.id && item.storeId === row.storeId), ...row }));
  }
  return data;
}

/** Mount demo or live services and temporary AI; drain consumers before closing their storage. */
export async function apply(ctx, input) {
  const config = resolveConfig(input);
  if(config.sharedMock){
    if(config.mode!=='demo')throw Error('sharedMock requires demo mode');
    ctx.inject(['sharedMockData'],bound=>mount(bound,config,bound.sharedMockData));
    return;
  }
  return mount(ctx,config);
}

/** Mount one data owner; shared mock mode opens no formal or private demo storage. */
async function mount(ctx,config,sharedOwner){
  const live=config.mode==='live', ziniao=config.mode==='empty'&&ctx.ziniaoStores;
  const domain = sharedOwner||ziniao?null:await ctx.storageDomain.open(defineDomain({
    name: live ? 'amazon_ads_workbench_live_v1' : 'amazon_ads_workbench_demo', version: 1,
    tables: { state: domainTable(z.object({ version: z.literal(1), data: z.json() }).strict()) },
  }));
  const table = domain?.table('state'), previous = table?.get('main'), active = new Set();
  let service, assistant, timer, closing = false;
  ctx.effect(() => async () => {
    closing = true;
    clearInterval(timer);
    const stopping = [assistant?.dispose(), service?.close?.()];
    await Promise.allSettled([...stopping, ...active]);
    await domain?.close();
  }, 'amazon-ads-workbench: storage');
  const persist = data => sharedOwner?sharedOwner.replaceAdvertising(data):table.put('main', { version: 1, data: JSON.parse(JSON.stringify(data)) });
  if(ziniao){service=withTestData(new ZiniaoAdsService({stores:ctx.ziniaoStores,operator:config.operator}),{operator:config.operator});}
  else if (live) {
    service = new LiveAdsService({ api: new AmazonApi(config), config, record: previous?.data, operator: config.operator, persist });
    await service.ready;
  } else {
    service = new AdsService({ mode: config.mode, operator: config.operator,
      dataset: sharedOwner?sharedOwner.advertisingCatalog():config.mode === 'demo' ? upgradeDemo(previous?.data) : undefined, persist,
      ...(sharedOwner?{catalogSource:()=>sharedOwner.advertisingCatalog()}: {}) });
  }
  const createAssistant = () => new TemporaryAssistantService({ llm: ctx.llm, selection: () => ctx.agentDefaultModel.currentSelection(),
    context: args => service.dispatch('context', args, 'ui'), timeoutMs: config.assistantTimeoutMs,
    maxChats: config.assistantMaxChats, maxResponseChars: config.assistantMaxResponseChars });
  assistant = createAssistant();
  const track = work => {
    active.add(work);
    work.then(() => active.delete(work), () => active.delete(work));
    return work;
  };
  const dispatch = (action, args, caller) => {
    if (closing) return Promise.reject(new Error('DISPOSED'));
    return track((async () => {
      if(action==='testData'&&ziniao){
        if(caller!=='ui')throw Error('UI_ONLY');
        if(typeof args.enabled!=='boolean')throw Error('INVALID_REQUEST');
        await assistant.dispose();
        try{return await service.dispatch(action,args,caller);}
        finally{if(!closing)assistant=createAssistant();}
      }
      if (action.startsWith('assistant') && caller !== 'ui') throw new Error('UI_ONLY');
      if (action === 'assistantModels') return assistant.models();
      if (action === 'assistantModelInfo') return assistant.modelInfo(args);
      if (action === 'assistantOpen') return assistant.open();
      if (action === 'assistantAsk') return assistant.ask(args);
      if (action === 'assistantClose') {
        if (typeof args.chatId !== 'string') throw new Error('INVALID_ASSISTANT_REQUEST');
        return assistant.close(args.chatId);
      }
      return service.dispatch(action, args, caller);
    })());
  };
  ctx.effect(() => ctx.connection.fetch.register({ path: '/api/amazon-ads-workbench', methods: ['POST'],
    requestBody: 'buffered', fetch: createRpcHandler(dispatch) }), 'amazon-ads-workbench: rpc');
  ctx.effect(() => registerTools(ctx.tools, defineTool, dispatch), 'amazon-ads-workbench: tools');
  if (live && config.scheduleEnabled) {
    const scheduler = new LiveScheduler(service);
    timer = setInterval(() => {
      if (closing) return;
      track(scheduler.tick()).catch(error => {
        if (closing) return;
        clearInterval(timer);
        ctx.logger.error('Amazon Ads scheduler stopped; check the operation log and current advertising settings', error);
      });
    }, config.scheduleIntervalMs);
    timer.unref?.();
  }
}
