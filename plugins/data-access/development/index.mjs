/** Explicit development composition. This module and seed are never loaded by the bundle's default patch. */
import { readFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import Schema from '@deepseek-ai/schemastery';
import { createDataRefreshTool } from '../lib/host.js';
import { MemoryProducts } from '../lib/products.js';

import { requireDevelopmentMode } from './gate.mjs';
export { requireDevelopmentMode } from './gate.mjs';

export const name = 'development-shared-products';
export const inject = ['localDataAccess', 'workspaceRegistry', 'connection', 'tools'];
export const Config = Schema.object({
  enabled: Schema.boolean().default(false),
  seedPath: Schema.string().default(''),
  workspacePath: Schema.string().default(''),
  defaultScope: Schema.object({ platform: Schema.string(), site: Schema.string(), storeId: Schema.string() }),
  allowedScopes: Schema.array(Schema.object({ platform: Schema.string(), site: Schema.string(), storeId: Schema.string() })),
  allowedFields: Schema.array(String).default(['name','sku','material','productDimensions','packageDimensions','dimensionUnit','unit','status','brand','category','description','tags','images','imageUrl','testData','productId','platformId','price','inventory']),
  cacheTtlMs: Schema.natural().min(1).max(2147483647).default(30000),
  maxRefreshes: Schema.natural().min(1).max(100).default(8),
  maxHistory: Schema.natural().min(1).max(1000).default(20),
  refreshTimeoutMs: Schema.natural().min(1).max(2147483647).default(10000),
  simulatedDelayMs: Schema.natural().max(60000).default(100),
});

/** Mount one shared fact owner and an authenticated, selected-field Client adapter.
 * @param ctx - Isolated development Host services.
 * @param config - Explicit, validated development configuration.
 * @returns Completion after the fixed seed is loaded; no production storage is opened.
 */
export async function apply(ctx, config) {
  requireDevelopmentMode(config.enabled, process.env);
  const path = realpathSync(config.workspacePath);
  if (!config.allowedScopes.some(scope => JSON.stringify(scope) === JSON.stringify(config.defaultScope))) throw new Error('Development default scope must be explicitly allowed.');
  const workspace = ctx.workspaceRegistry.list().find(row => row.path === path) ?? await ctx.workspaceRegistry.create(path, 'TEST DATA workspace');
  const source = new MemoryProducts(JSON.parse(await readFile(config.seedPath, 'utf8')), {
    now: Date.now, cacheTtlMs: config.cacheTtlMs, maxRefreshes: config.maxRefreshes,
    maxHistory: config.maxHistory, refreshTimeoutMs: config.refreshTimeoutMs,
    authorize: context => {
      const actual = ctx.workspaceRegistry.get(workspace.id);
      if (context.workspaceId !== workspace.id || !actual?.sessionIds.includes(context.sessionId)) return null;
      return { key: 'isolated-development-owner', defaultScope: config.defaultScope, scopes: config.allowedScopes, fields: config.allowedFields };
    },
    collect: async ({ rows, signal }) => {
      await new Promise((resolve, reject) => {
        const abort = () => { clearTimeout(timer); reject(signal.reason); };
        const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, config.simulatedDelayMs);
        signal.addEventListener('abort', abort, { once: true });
        if (signal.aborted) abort();
      });
      return rows;
    },
  });
  ctx.effect(() => () => source.close(), 'development products: collector drain');
  ctx.provide('localProductData', source);
  for (const provider of source.providers()) ctx.effect(() => ctx.localDataAccess.register(provider), 'development products: dataset');
  ctx.logger.warn('DEVELOPMENT TEST DATA: fixed seed; all edits reset on process restart; no external connector is enabled.');

  const identity = (sessionId, signal) => ({ sessionId, workspaceId: workspace.id, signal });
  ctx.tools.register(createDataRefreshTool(source, ctx.workspaceRegistry));
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/local-data-development', methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      let message;
      try {
        const body = await request.text();
        if (Buffer.byteLength(body) > ctx.localDataAccess.config.maxRequestBytes) return new Response('Request too large', { status: 413 });
        message = JSON.parse(body);
      } catch { return new Response('Invalid JSON', { status: 400 }); }
      if (message?.type !== 'client-request' || message.method !== 'local-data-development' || typeof message.rpcId !== 'string' || message.rpcId.length > 200) return new Response('Invalid envelope', { status: 400 });
      const payload = message.payload;
      let value;
      if (payload?.action === 'statistics') value = { testData: true, ...source.statistics(), updates: source.updateLog() };
      else {
        const actual = ctx.workspaceRegistry.get(workspace.id);
        if (!actual?.sessionIds.includes(payload?.sessionId)) value = ctx.localDataAccess.failure('SCOPE_REQUIRED');
        else if (payload.action === 'refresh') value = await source.refresh(payload.request, identity(payload.sessionId, request.signal));
        else value = ctx.localDataAccess.failure('INVALID_REQUEST');
      }
      return Response.json({ type: 'server-response', rpcId: message.rpcId, result: { ok: true, value } }, { headers: { 'cache-control': 'no-store' } });
    },
  }), 'development products: authenticated Client adapter');
}
