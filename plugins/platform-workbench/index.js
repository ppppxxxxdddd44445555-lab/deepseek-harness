/** Host configuration for the optional platform navigation bundle. */
import Schema from '@deepseek-ai/schemastery';

export const inject = ['connection'];
export const Config = Schema.object({
  amazonPanels: Schema.array(String).default(['market-analysis', 'listing-agent', 'amazon-ads-workbench', 'local-dsh-erp', 'erp']).description('Panel ids displayed only under Amazon.'),
  tiktokPanels: Schema.array(String).default([]).description('Panel ids displayed only under TikTok Shop.'),
  sharedPanels: Schema.array(String).default(['oldaai-content-studio', '@local/dsh-selection-agent']).description('Panel ids available in both platforms.'),
});

/**
 * Supply validated navigation rules through the authenticated connection.
 * @param ctx - Host plugin context.
 * @param config - Schema-validated classification rules.
 */
export function apply(ctx, config) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/platform-workbench-config', methods: ['GET'], requestBody: 'buffered',
    fetch: async () => Response.json(config, { headers: { 'cache-control': 'no-store' } }),
  }));
}
