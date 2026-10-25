import z from '@deepseek-ai/schemastery';
import { Manager } from './manager.js';
import { NS, ID, object, idOf, safeFailure, UserError } from './protocol.js';
import { listRecommendations, prepareRecommendation } from './recommendations.js';
export const name = NS;
export const inject = ['settings', 'credentials', 'commands', 'agents', 'tools', 'systemPrompt', 'mcpResources', 'connection', 'webServer'];
export const Config = z.object({
  legacyHttpUrls: z.array(z.string()).default(['https://mcp.sellersprite.com/mcp']).volatile().description('直接使用旧版初始化握手的 HTTP MCP 地址；其他地址自动协商协议。'),
  developerMode: z.boolean().default(false).volatile().description('开启后可配置本地 stdio MCP。'),
  connectTimeoutMs: z.number().min(1000).max(120000).default(15000).volatile(),
  toolCallTimeoutMs: z.number().min(1000).max(600000).default(60000).volatile(),
  servers: z.array(z.object({
    id: z.string().pattern(ID).required(), name: z.string().required(), enabled: z.boolean().default(true),
    transport: z.union(['streamable-http', 'stdio']).required(), url: z.string(), command: z.string(), args: z.array(String), cwd: z.string(),
    credentialSlot: z.string().default(''), version: z.string().required(), invalidatedAt: z.number().default(0),
  })).default([]).volatile(),
});
export async function apply(ctx, config) {
  const manager = new Manager(ctx, config);
  ctx.effect(() => () => manager.close(), 'orld-mcp: cleanup');
  ctx.effect(() => ctx.tools.guard(exec => manager.guard(exec)), 'orld-mcp: session gate');
  ctx.commands.register({ name: 'mcp', description: '选择本会话的 MCP 服务；不带参数时打开选择器', input: { hint: 'list | on <ID> | off <ID> | only <ID...> | clear' }, handler: args => manager.command(args) });
  const getAgent = value => {
    if (typeof value !== 'string' || value.length > 200) throw new UserError('请先打开一个会话。');
    const agent = ctx.agents.get(value); if (!agent) throw new UserError('此会话尚无运行中的 Agent，请先创建或恢复会话。', 'no-agent'); return agent;
  };
  const dispatch = async (endpoint, payload, signal) => {
    try {
      const input = object(payload ?? {}); let value;
      switch (endpoint) {
        case 'catalog': value = { ...await manager.catalog(), recommendations: listRecommendations() }; break;
        case 'preview-import': value = manager.previewImport(input); break;
        case 'import': value = await manager.importConfig(input); break;
        case 'recommend': value = await manager.save(await prepareRecommendation(input.id, input.values, config.developerMode?.get?.() ?? config.developerMode)); break;
        case 'save': value = await manager.save(input); break;
        case 'remove': value = await manager.remove(input); break;
        case 'enabled': value = await manager.setEnabled(input); break;
        case 'test': value = await manager.test(input, signal); break;
        case 'selection': value = manager.selection(getAgent(input.sessionId)); break;
        case 'select': {
          const agent = getAgent(input.sessionId);
          if (!Array.isArray(input.ids) || input.ids.length > 32) throw new UserError('请选择有效的 MCP 列表。');
          const ids = input.ids.map(idOf);
          const execution = await ctx.commands.execute(agent, ids.length ? `/mcp only ${ids.join(' ')}` : '/mcp clear', [], signal);
          if (execution?.result.kind !== 'success') throw new UserError(execution?.result.text ?? '无法切换 MCP。');
          value = manager.selection(agent); break;
        }
        default: throw new UserError('接口不存在。', 'not-found');
      }
      return { ok: true, value };
    } catch (error) { return { ok: false, error: safeFailure(error) }; }
  };
  // Exact authenticated routes coexist with DSH's single shared RPC interceptor.
  for (const endpoint of ['catalog', 'preview-import', 'import', 'recommend', 'save', 'remove', 'enabled', 'test', 'selection', 'select']) {
    ctx.effect(() => ctx.connection.fetch.register({
      path: `/api/orld-mcp/${endpoint}`, methods: ['POST'], requestBody: 'buffered',
      async fetch(request) {
        if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return new Response('JSON required', { status: 415 });
        const raw = await request.text(); if (raw.length > 262144) return new Response('Request too large', { status: 413 });
        let envelope;
        try { envelope = object(JSON.parse(raw)); } catch { return new Response('Invalid JSON', { status: 400 }); }
        if (envelope.type !== 'client-request' || envelope.method !== `orld-mcp/${endpoint}` || typeof envelope.rpcId !== 'string' || envelope.rpcId.length > 200) return new Response('Invalid request', { status: 400 });
        const result = await dispatch(endpoint, envelope.payload, request.signal);
        return Response.json({ type: 'server-response', rpcId: envelope.rpcId, result });
      },
    }), `orld-mcp: authenticated ${endpoint}`);
  }
  ctx.on('agent/created', async ({ agent, signal }) => { await manager.serial(() => manager.restore(agent, signal)); });
  ctx.on('agent/disposed', ({ agent }) => { void manager.detach(agent); });
  ctx.on('agent/pre-step', async (_payload, next) => { await manager.chain; return next(); });
  ctx.on('settings/document-updated', (ns) => { if (ns === NS) void manager.serial(() => manager.reconcile()).catch(() => {}); });
  for (const agent of ctx.agents.list()) await manager.restore(agent);
}
