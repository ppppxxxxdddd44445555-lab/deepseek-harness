/** Brand-only model operations over the same durable owner used by the ERP page. */
import {createHash} from 'node:crypto';
import {defineTool} from '@deepseek-ai/dsh-tools';
import {z} from 'zod';
import {BusinessError} from './business.mjs';

const requestSchema = z.discriminatedUnion('action', [
  z.object({action: z.literal('list')}).strict(),
  z.object({
    action: z.literal('create'), name: z.string().trim().min(1).max(256),
    owner: z.string().max(256), description: z.string().max(4000),
    status: z.enum(['启用', '停用', '不可用']).default('启用'),
    expectedRevision: z.number().int().nonnegative(), requestId: z.string().min(1).max(128),
  }).strict(),
]);

function brandFields(brand) {
  return Object.fromEntries(['id', 'name', 'owner', 'description', 'status']
    .filter(key => brand[key] !== undefined).map(key => [key, brand[key]]));
}

/**
 * Define bounded business writes without exposing settings, scripts, or arbitrary collections.
 * @param service ERP owner with validated read/mutate operations and durable-write failure reporting.
 * @returns Tool whose successful writes are visible to the ERP page; errors retain ERP codes.
 */
export function createBrandTool(service) {
  return defineTool({
    name: 'erp_brand_manage',
    description: 'List ERP brands with the current revision, or create a brand explicitly requested by the user. '
      + 'Ask for missing owner/description; never invent them. Use list before create for expectedRevision. '
      + 'Reuse requestId for a retry of the same creation. This tool cannot edit settings or other ERP collections.',
    parameters: {
      action: {type: 'string', enum: ['list', 'create'], required: true},
      name: {type: 'string', description: 'Brand name, required for create; at most 256 characters.'},
      owner: {type: 'string', description: 'User-provided owner, required for create; use empty only if explicitly requested.'},
      description: {type: 'string', description: 'User-provided brand description, required for create.'},
      status: {type: 'string', enum: ['启用', '停用', '不可用'], description: 'Defaults to 启用 for create.'},
      expectedRevision: {type: 'number', description: 'Revision returned by list; required for create.'},
      requestId: {type: 'string', description: 'Unique creation request identifier; keep unchanged when retrying.'},
    },
    output: {schema: {type: 'json'}, render: (_args, value) => [{type: 'text', text: JSON.stringify(value)}]},
    isConcurrencySafe: args => args.action === 'list',
    presentCall: args => ({card: 'generic', kind: args.action === 'list' ? 'read' : 'edit', title: 'ERP brands'}),
    async execute(args, execution) {
      execution.signal.throwIfAborted();
      const parsed = requestSchema.safeParse(args);
      if (!parsed.success) throw new BusinessError('validation', '品牌参数无效：请提供名称、所有者、说明、当前版本和请求标识；不支持其他业务或配置操作。');
      const input = parsed.data;
      const current = await service.dispatch('read', {}, execution.signal);
      if (input.action === 'list') return {revision: current.business.revision, brands: current.business.brands.map(brandFields)};
      const id = 'brand-' + createHash('sha256').update(input.requestId).digest('hex');
      const record = {id, name: input.name, owner: input.owner, description: input.description, status: input.status};
      const check = snapshot => {
        const brand = snapshot.business.brands.find(row => row.id === id);
        if (!brand || Object.keys(record).some(key => brand[key] !== record[key])) {
          throw new BusinessError('request-conflict', '请求标识已被其他操作使用：请核对品牌列表，并为新的新增操作使用新的请求标识。');
        }
        return {revision: snapshot.business.revision, brand: brandFields(brand)};
      };
      if (current.business.brands.some(row => row.id === id)) return check(current);
      const saved = await service.dispatch('mutate', {
        expectedRevision: input.expectedRevision, requestId: input.requestId,
        operation: {type: 'upsert', collection: 'brands', record},
      }, execution.signal);
      return check(saved);
    },
  });
}

/**
 * Register the brand tool as a plugin-owned effect.
 * @param ctx Host context carrying the normal tool dispatcher.
 * @param service ERP owner shared with authenticated page RPC.
 * @returns Disposer withdrawing the tool before the ERP service closes.
 */
export function registerBrandTool(ctx, service) {
  return ctx.effect(() => ctx.tools.register(createBrandTool(service)), 'ERP: brand tool');
}
