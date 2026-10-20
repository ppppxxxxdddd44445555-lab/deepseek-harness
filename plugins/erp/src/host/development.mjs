/** Isolated ERP adapter: existing page/domain rules over the shared development product owner. */
import { emptyBusiness } from './business.mjs';
import { createService } from './service.mjs';
import { registerRpc } from './rpc.mjs';
import { registerBrandTool } from './brand-tool.mjs';

/** The shared source owns product basics; ERP-only notes/events remain in its own memory.
 * @param source - Shared product owner provided independently of Client page lifecycle.
 * @returns In-memory ERP tables; no production storage domain is opened.
 */
export function createDevelopmentTables(source) {
  const state = new Map([['business', emptyBusiness()]]);
  const table = name => ({
    get() {
      const value = structuredClone(state.get(name));
      if (name !== 'business') return value;
      return { ...value, revision: value.revision + source.version,
        products: source.products().map(row => ({ ...value.products.find(p => p.id === row.id), ...row })) };
    },
    async put(_key, value) {
      const next = structuredClone(value);
      if (name === 'business') {
        source.replaceProducts(next.products.map(row => ({ ...row,
          ...((row.productDimensions || row.packageDimensions) ? { dimensionUnit: 'cm' } : {}),
          ...((row.netWeight != null || row.grossWeight != null) ? { weightUnit: 'kg' } : {}),
        })));
        next.revision = value.revision - source.version;
      }
      state.set(name, next);
    },
  });
  return { business: table('business'), cache: table('cache'), settings: table('settings') };
}

/** Required services are supplied only by the explicitly enabled development composition. */
export const inject = ['connection', 'localProductData', 'tools'];

/** Mount the existing ERP RPC/page workflow with no connector and no automatic synchronization.
 * @param ctx - Development Host context with a separately owned product service.
 * @returns Nothing; RPC is withdrawn before dependent work is drained on unload.
 */
export function apply(ctx) {
  const service = createService({ tables: createDevelopmentTables(ctx.localProductData), collectorFactory: () => {
    throw Object.assign(new Error('Development data only: external connectors are disabled.'), { code: 'development-only' });
  } });
  const pending = new Set();
  ctx.effect(() => async () => { await service.dispose(); await Promise.allSettled([...pending]); }, 'ERP development: service');
  registerRpc(ctx, { dispatch(method, payload, signal) {
    const operation = service.dispatch(method, payload, signal).then(value => method === 'read' || method === 'mutate'
      ? { ...value, runtime: { ...value.runtime, testData: true } } : value);
    pending.add(operation);
    operation.then(() => pending.delete(operation), () => pending.delete(operation));
    return operation;
  } });
  registerBrandTool(ctx, service);
}
