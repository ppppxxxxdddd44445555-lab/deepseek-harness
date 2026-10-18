import Schema from '@deepseek-ai/schemastery';
import { defineDomain, domainTable } from '@deepseek-ai/dsh-storage-domain';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { z } from 'zod';
import { TemporaryAssistantService } from './lib/temporary-assistant.mjs';
import { AdsService } from './lib/service.mjs';
import { createRpcHandler, registerTools } from './lib/bridge.mjs';
export const name = 'dsh-amazon-ads-workbench';
export const inject = ['connection', 'storageDomain', 'tools', 'llm', 'agentDefaultModel'];
export const Config = Schema.object({
  assistantTimeoutMs: Schema.number().min(1000).max(3600000).step(1).default(300000).description('临时问答请求及空闲超时，毫秒。'),
  assistantMaxChats: Schema.number().min(1).max(128).step(1).default(16).description('同时打开的临时问答面板上限。'),
  assistantMaxResponseChars: Schema.number().min(1000).max(200000).step(1).default(60000).description('单次临时回答最大字符数。'),
  mode: Schema.union(['demo', 'empty']).default('demo').description('demo 展示虚构数据；empty 展示尚未授权状态。本版不调用亚马逊。'),
  operator: Schema.string().default('本机操作者').description('示例日志的本地操作者标签，不代表亚马逊实名身份。'),
});
export async function apply(ctx, config) {
  const domain = await ctx.storageDomain.open(defineDomain({ name: 'amazon_ads_workbench_demo', version: 1,
    tables: { state: domainTable(z.object({ version: z.literal(1), data: z.json() }).strict()) } }));
  const table = domain.table('state'), previous = table.get('main');
  const service = new AdsService({ mode: config.mode, operator: config.operator, dataset: config.mode === 'demo' ? previous?.data : undefined,
    persist: data => table.put('main', { version: 1, data }) });
  const assistant = new TemporaryAssistantService({ llm: ctx.llm, selection: () => ctx.agentDefaultModel.currentSelection(), context: args => service.dispatch('context', args, 'ui'), timeoutMs: config.assistantTimeoutMs, maxChats: config.assistantMaxChats, maxResponseChars: config.assistantMaxResponseChars });
  const active = new Set();
  let closing = false;
  const dispatch = (action, args, caller) => { if (closing) return Promise.reject(new Error('DISPOSED'));
    const work = (async () => {
      if (action.startsWith('assistant') && caller !== 'ui') throw new Error('UI_ONLY');
      if (action === 'assistantModels') return assistant.models();
      if (action === 'assistantModelInfo') return assistant.modelInfo(args);
      if (action === 'assistantOpen') return assistant.open();
      if (action === 'assistantAsk') return assistant.ask(args);
      if (action === 'assistantClose') { if (typeof args.chatId !== 'string') throw new Error('INVALID_ASSISTANT_REQUEST'); return assistant.close(args.chatId); }
      return service.dispatch(action, args, caller);
    })();
    active.add(work); work.then(() => active.delete(work), () => active.delete(work)); return work; };
  ctx.connection.fetch.register({ path: '/api/amazon-ads-workbench', methods: ['POST'], requestBody: 'buffered', fetch: createRpcHandler(dispatch) });
  registerTools(ctx.tools, defineTool, dispatch);
  ctx.effect(() => async () => { closing = true; await assistant.dispose(); await Promise.allSettled([...active]); await domain.close(); }, 'amazon-ads-workbench: storage');
}
