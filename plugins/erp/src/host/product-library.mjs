/**
 * Read basic product data for local GUI consumers; Session reads use product-query.
 * @param service - ERP owner dispatching durable read operations.
 * @returns Read-only active catalog and identity lookup.
 */
export function createProductLibrary(service) {
  const project = p => ({ id: p.id, name: p.name, sku: p.sku, status: p.status, category: p.category,
    brand: p.brand, material: p.material, description: p.description,
    images: structuredClone(p.images || []), archived: !!p.archivedAt });
  return {
    /** List active product identities and confirmed basic fields without modifying ERP. */
    async list(signal) {
      const state = await service.dispatch('read', {}, signal);
      return state.business.products.filter(p => !p.archivedAt && p.status !== '停用').map(project);
    },
    /** Read one product, including its archive flag, for existing association checks. */
    async get(id, signal) {
      const state = await service.dispatch('read', {}, signal);
      const product = state.business.products.find(p => p.id === id);
      return product ? project(product) : null;
    },
  };
}
