import Schema from '@deepseek-ai/schemastery';
import { defineDomain, domainTable } from '@deepseek-ai/dsh-storage-domain';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { z } from 'zod';
import { ListingService, createRpcHandler, registerListingTools, makeListingStateSchema } from './lib/host.js';
import { PROJECTION_KEY, createListingProjection } from './lib/projection.js';

export const name = 'dsh-listing-agent';
export const inject = ['connection', 'storageDomain', 'tools', 'sessions', 'sessionProjections'];
export const Config = Schema.object({
  defaultSite: Schema.string().default('US').description('新任务默认目标站点。'),
  defaultLanguage: Schema.string().default('en-US').description('新任务默认输出语言。'),
  maxImportBytes: Schema.natural().min(1024).max(4194304).default(2097152).description('单次 TXT/CSV 导入 UTF-8 字节上限。'),
  maxBatchItems: Schema.natural().min(1).max(50).default(50).description('单次任务商品数量上限。'),
  maxTasksPerSession: Schema.natural().min(1).max(100).default(100).description('每个原生会话可保存的任务数上限。'),
  maxStoredBytes: Schema.natural().min(1048576).max(209715200).default(20971520).description('插件保存的任务、资料和草稿总字节上限。'),
  maxDraftVersions: Schema.natural().min(1).max(100).default(50).description('每条文案保留的最近版本数量。'),
});

const stateSchema = makeListingStateSchema(z);
const domainSpec = defineDomain({ name: 'listing_agent', version: 1, tables: { state: domainTable(stateSchema) } });

export async function apply(ctx, config) {
  const domain = await ctx.storageDomain.open(domainSpec);
  const table = domain.table('state');
  const service = new ListingService({
    config,
    loadState: () => table.get('main'),
    saveState: next => table.put('main', stateSchema.parse(next)),
    getSession: id => ctx.sessions.get(id),
    projectionStateOf: session => ctx.sessionProjections.stateOf(session, PROJECTION_KEY),
  });
  const calls = new Set();
  const track = call => {
    calls.add(call);
    call.then(() => calls.delete(call), () => calls.delete(call));
    return call;
  };
  const dispatch = (action, args, context) => track(service.dispatch(action, args, context));
  ctx.effect(() => async () => {
    await Promise.allSettled([...calls]);
    await service.close();
    await domain.close();
  }, 'listing-agent: durable service');
  ctx.inject(['localDataAccess', 'workspaceRegistry'], async scope => {
    const { listingResults } = await import('@local/dsh-data-access/adapters');
    scope.effect(() => scope.localDataAccess.register(listingResults(scope, service)), 'listing-agent: saved result reads');
  });
  ctx.effect(() => ctx.sessionProjections.register(createListingProjection(z.json())), 'listing-agent: session projection');
  ctx.effect(() => ctx.sessionProjections.onChanged((session, key) => {
    if (key !== PROJECTION_KEY) return;
    const projected = ctx.sessionProjections.stateOf(session, PROJECTION_KEY);
    track(service.reconcile(session.id, projected)).catch(error => ctx.logger.warn('Listing 任务状态保存失败：' + String(error?.message ?? error)));
  }), 'listing-agent: projection persistence');
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/listing-agent', methods: ['POST'], requestBody: 'buffered',
    fetch: createRpcHandler(dispatch, { maxRequestBytes: config.maxImportBytes * 2 + 524288 }),
  }), 'listing-agent: RPC');
  ctx.effect(() => registerListingTools(ctx, defineTool, dispatch), 'listing-agent: application tools');
}
