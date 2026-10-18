/** Development-only product owner shared by page adapters and the passive query service. */
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { brandString } from '@deepseek-ai/dsh-brand';
import { QueryError } from "./errors.js";
const id = z.string().trim().min(1).max(256);
const scopeParser = z.object({ platform: id, site: id, storeId: id }).strict();
const basicParser = z.object({ id, name: id, sku: id }).catchall(z.json());
const listingParser = z.object({
    id, productId: id.nullable(), platform: id, site: id, storeId: id, platformId: id,
    price: z.number().finite().nonnegative().optional(), currency: id,
    inventory: z.number().int().nonnegative().optional(),
    inventoryUnit: id.optional(),
    contentModifiedAt: z.iso.datetime({ offset: true }).nullable(),
}).strict();
const seedParser = z.object({ testData: z.literal(true), products: z.array(basicParser), listings: z.array(listingParser) }).strict();
const basics = {
    name: 'string', sku: 'string', material: 'string', brand: 'string', category: 'string', description: 'string',
    productDimensions: 'json', packageDimensions: 'json', dimensionUnit: 'string', weightUnit: 'string', unit: 'string', currency: 'string',
    cost: 'number', status: 'string', archivedAt: 'string', model: 'string', spu: 'string', barcode: 'string', netWeight: 'number', grossWeight: 'number',
    tags: 'json', images: 'json', imageUrl: 'string', variantDescription: 'string', variantValues: 'json', testData: 'boolean',
};
const listingFields = {
    productId: 'string', platformId: 'string', price: 'number', inventory: 'number', testData: 'boolean',
};
const matches = (scope, candidate) => Object.entries(scope).every(([key, value]) => candidate[key] === value);
const stamp = (now) => new Date(now).toISOString();
const scopeOf = (row) => ({ platform: row.platform, site: row.site, storeId: brandString(row.storeId) });
const different = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
/** In-memory fact owner. Restart reconstructs the fixed seed and discards all development edits. */
export class MemoryProducts {
    options;
    #products;
    #listings;
    #generation = 0;
    #records = new Map();
    #history = new Map();
    #cache;
    #jobs = new Map();
    #verified = new Map();
    #tasks = new Map();
    #closed = false;
    #updates = [];
    #statistics = { sourceReads: 0, refreshRequests: 0, acquisitions: 0, refreshFailures: 0 };
    /** @param input - Explicitly marked fixed development JSON. @param options - Owner permissions and limits. */
    constructor(input, options) {
        this.options = options;
        const seed = seedParser.parse(input);
        if (new Set(seed.products.map(p => p.id)).size !== seed.products.length || new Set(seed.listings.map(p => p.id)).size !== seed.listings.length)
            throw new Error('Duplicate development record id');
        if (seed.listings.some(r => r.productId !== null && !seed.products.some(p => p.id === r.productId)))
            throw new Error('Unknown explicit product pairing');
        this.#products = seed.products.map(p => this.#basic(p));
        this.#listings = seed.listings;
        for (const p of this.#products)
            this.#record('product', p.id, p, {}, 'manual', null);
        for (const row of this.#listings)
            this.#record('platform_listing', row.id, { ...row, testData: true }, scopeOf(row), 'interface', row.contentModifiedAt);
    }
    #basic(row) {
        for (const [key, type] of Object.entries(basics)) {
            const value = row[key];
            if (value === undefined || value === null || value === '')
                continue;
            if (type !== 'json' && typeof value !== type)
                throw new TypeError('Invalid product basic field: ' + key);
            if ((key === 'productDimensions' || key === 'packageDimensions') && !z.object({ length: z.number().positive(), width: z.number().positive(), height: z.number().positive() }).strict().safeParse(value).success)
                throw new TypeError('Invalid product dimensions');
        }
        return { id: row.id, name: row.name, sku: row.sku, ...Object.fromEntries(Object.entries(row).filter(([key]) => Object.hasOwn(basics, key))), testData: true };
    }
    /** @returns A detached page projection of product basics; it contains no analysis or chat history. */
    products() { return structuredClone(this.#products); }
    /** @returns Monotonic in-process version used by page owners to reject stale edits. */
    get version() { return this.#generation; }
    /** Commit validated page-owned basic attributes and invalidate every derived read.
     * @param rows - Full product basic collection after the page owner's domain validation.
     * @returns Nothing; failed validation preserves the prior collection and revisions.
     */
    replaceProducts(rows) {
        if (this.#closed)
            throw new QueryError('UNAVAILABLE');
        const next = z.array(basicParser).parse(rows).map(row => this.#basic(row));
        if (new Set(next.map(row => row.id)).size !== next.length)
            throw new Error('Duplicate product id');
        if (this.#listings.some(row => row.productId !== null && !next.some(p => p.id === row.productId)))
            throw new Error('Paired products must be retained');
        const deleted = next.length !== this.#products.length;
        const changed = next.filter(row => different(row, this.#products.find(p => p.id === row.id)));
        for (const row of changed)
            this.#record('product', row.id, row, {}, 'manual', stamp(this.options.now()));
        for (const row of this.#products)
            if (!next.some(p => p.id === row.id))
                this.#records.delete('product:' + row.id);
        this.#products = next;
        if (changed.length || deleted)
            this.#invalidate();
    }
    /** @returns Detached counters of actual stored reads and simulated acquisition attempts. */
    statistics() { return { ...this.#statistics }; }
    /** @returns A detached, bounded audit of actual acquisition attempts, distinct from consumer requests. */
    updateLog() { return structuredClone(this.#updates); }
    #audit(event) { this.#updates.push(event); this.#updates = this.#updates.slice(-this.options.maxHistory); }
    #invalidate() { this.#generation++; this.#cache = undefined; }
    #record(dataset, recordId, values, scope, origin, modified, verified = null) {
        const key = dataset + ':' + recordId, before = this.#records.get(key);
        const fields = {}, evidence = [];
        const definitions = dataset === 'product' ? basics : listingFields;
        const revision = brandString(createHash('sha256').update(JSON.stringify([dataset, recordId, values, scope, origin, modified, verified])).digest('hex'));
        for (const field of Object.keys(definitions)) {
            const value = values[field];
            if (value === undefined || value === null || value === '') {
                fields[field] = { state: 'missing', reason: 'not_provided', evidence: [] };
                continue;
            }
            const unitKey = field === 'price' || field === 'cost' ? 'currency' : field === 'inventory' ? 'inventoryUnit' : field === 'productDimensions' || field === 'packageDimensions' ? 'dimensionUnit' : field === 'netWeight' || field === 'grossWeight' ? 'weightUnit' : null;
            const unit = unitKey && typeof values[unitKey] === 'string' ? values[unitKey] : undefined;
            if (unitKey && !unit) {
                fields[field] = { state: 'missing', reason: 'unit_not_provided', evidence: [] };
                continue;
            }
            const priorCell = before?.fields[field];
            const priorUnit = priorCell && 'unit' in priorCell ? priorCell.unit : undefined;
            const knownTimes = before?.evidence.filter(row => priorCell?.evidence.includes(row.id) && row.contentModifiedAt !== null).map(row => Date.parse(row.contentModifiedAt)) ?? [];
            const resolvesConflict = priorCell?.state === 'conflict' && modified !== null && knownTimes.length > 0 && knownTimes.every(time => Date.parse(modified) > time);
            if (before && priorUnit === unit && !resolvesConflict && !different(priorCell && 'value' in priorCell ? priorCell.value : undefined, value)) {
                fields[field] = structuredClone(before.fields[field]);
                for (const ref of fields[field].evidence) {
                    const source = before.evidence.find(e => e.id === ref);
                    if (source && !evidence.some(e => e.id === ref))
                        evidence.push(structuredClone(source));
                }
                if (verified && origin === 'interface')
                    for (const source of evidence.filter(e => fields[field].evidence.includes(e.id)))
                        source.retrievedAt = verified;
                continue;
            }
            const eid = brandString('test:' + recordId + ':' + field + ':' + revision);
            evidence.push({ id: eid, origin, source: { provider: brandString('DEVELOPMENT_TEST_DATA'), recordId: brandString(recordId) }, scope: { ...scope }, contentModifiedAt: modified, retrievedAt: verified });
            fields[field] = { state: 'present', value: structuredClone(value), evidence: [eid], ...(unit ? { unit } : {}) };
            if (origin === 'interface' && before?.fields[field] && before.fields[field].state !== 'missing' && different('value' in before.fields[field] ? before.fields[field].value : undefined, value)) {
                const old = before.fields[field], prior = before.evidence.find(e => old.evidence.includes(e.id));
                const previousTime = prior?.contentModifiedAt ? Date.parse(prior.contentModifiedAt) : NaN;
                const incomingTime = modified ? Date.parse(modified) : NaN;
                if (!Number.isFinite(previousTime) || !Number.isFinite(incomingTime) || incomingTime === previousTime) {
                    fields[field] = { state: 'conflict', ...('value' in old ? { value: old.value } : {}), reason: 'content_time_unreliable', conflictRef: brandString('test-conflict:' + revision + ':' + field), evidence: [...old.evidence, eid], ...('unit' in old && old.unit ? { unit: old.unit } : {}) };
                    for (const e of before.evidence.filter(e => old.evidence.includes(e.id)))
                        evidence.push(structuredClone(e));
                }
                else if (incomingTime < previousTime) {
                    fields[field] = structuredClone(old);
                    evidence.pop();
                    evidence.push(...before.evidence.filter(e => old.evidence.includes(e.id)).map(e => structuredClone(e)));
                }
            }
        }
        if (before) {
            const list = this.#history.get(key) ?? [];
            list.push(before);
            this.#history.set(key, list.slice(-this.options.maxHistory));
        }
        this.#records.set(key, { ref: { dataset: brandString(dataset), id: brandString(recordId), revision }, fields, evidence, visibility: { ...scope, ...(dataset === 'product' ? { available: !values.archivedAt } : {}) } });
    }
    #grant(context, requested, platform) {
        const grant = this.options.authorize(context);
        if (!grant)
            return null;
        let scope = {};
        if (platform) {
            const taskKey = context.workspaceId + ':' + context.sessionId;
            const fixed = this.#tasks.get(taskKey) ?? structuredClone(grant.defaultScope);
            this.#tasks.set(taskKey, fixed);
            scope = { ...fixed, ...requested };
            if (!scope.platform || !scope.site || !scope.storeId)
                throw new QueryError('SCOPE_REQUIRED');
            if (!grant.scopes.some(allowed => matches(scope, allowed) && matches(allowed, scope)))
                return null;
        }
        return { scope, allowedFields: grant.fields, allowedFilters: platform ? ['productId', 'platformId'] : ['id', 'sku', 'available'],
            authorizationKey: brandString(grant.key), isVisible: row => !platform || matches(scope, row.visibility) };
    }
    async #read() {
        if (this.#closed)
            throw new QueryError('UNAVAILABLE');
        if (!this.#cache || this.#cache.until <= this.options.now()) {
            this.#statistics.sourceReads++;
            this.#cache = { until: this.options.now() + this.options.cacheTtlMs, records: structuredClone([...this.#records.values()]) };
        }
        return this.#cache.records;
    }
    /** @returns Providers for basic products and scoped platform observations; mounting them never refreshes. */
    providers() {
        return ['product', 'platform_listing'].map(dataset => {
            const platform = dataset === 'platform_listing';
            const definitions = platform ? listingFields : basics;
            return {
                descriptor: { id: brandString(dataset), description: platform ? 'DEVELOPMENT TEST DATA: explicitly paired platform listings' : 'DEVELOPMENT TEST DATA: shared product basics', storageCategory: 'shared_facts',
                    fields: Object.fromEntries(Object.entries(definitions).map(([key, type]) => [key, { type, description: key === 'testData' ? 'Always true in the isolated development source' : key }])),
                    filters: platform ? { productId: { type: 'string' }, platformId: { type: 'string' } } : { id: { type: 'string' }, sku: { type: 'string' }, available: { type: 'boolean' } },
                    scopeDimensions: platform ? ['platform', 'site', 'storeId'] : [], requiredScope: platform ? ['platform', 'site', 'storeId'] : [], requiresPeriod: false, freshnessModes: ['stored', 'verified_since'] },
                resolveAccess: async (context, scope, signal) => { signal.throwIfAborted(); return this.#grant(context, scope, platform); },
                search: async (spec, access, signal) => {
                    signal.throwIfAborted();
                    const records = (await this.#read()).filter(row => row.ref.dataset === dataset && access.isVisible(row))
                        .filter(row => !spec.query || [row.fields.name, row.fields.sku, row.fields.platformId].some(field => field && 'value' in field && String(field.value).toLowerCase().includes(spec.query.toLowerCase())))
                        .filter(row => Object.entries(spec.filters).every(([key, value]) => key === 'id' ? row.ref.id === value : key === 'available' ? (typeof row.visibility === 'object' && row.visibility !== null && !Array.isArray(row.visibility) && row.visibility.available === value) : row.fields[key] && 'value' in row.fields[key] && row.fields[key].value === value));
                    const offset = spec.cursor ? Number(spec.cursor) : 0;
                    if (!Number.isSafeInteger(offset) || offset < 0)
                        throw new QueryError('INVALID_CURSOR');
                    return { records: records.slice(offset, offset + spec.limit), nextCursor: records.length > offset + spec.limit ? brandString(String(offset + spec.limit)) : null };
                },
                get: async (spec, access, signal) => {
                    signal.throwIfAborted();
                    const current = (await this.#read()).find(row => row.ref.dataset === dataset && row.ref.id === spec.target.id);
                    if (!current || !access.isVisible(current))
                        return null;
                    if (!spec.target?.revision || current.ref.revision === spec.target.revision)
                        return current;
                    return this.#history.get(dataset + ':' + spec.target.id)?.find(row => row.ref.revision === spec.target?.revision) ?? null;
                },
            };
        });
    }
    /** Coordinate explicit compatible updates; stored reads never invoke this method.
     * @param input - Narrowing scope and required verification instant; periods are unsupported for listing attributes.
     * @param context - Host identity and individual consumer cancellation.
     * @returns Update outcome; failure preserves the last accepted observation.
     */
    async refresh(input, context) {
        const parsed = z.object({ scope: scopeParser.partial(), after: z.iso.datetime({ offset: true }) }).strict().safeParse(input);
        if (!parsed.success)
            return { status: 'error', error: { code: 'INVALID_REQUEST' } };
        if (this.#closed)
            return { status: 'error', error: { code: 'UNAVAILABLE' } };
        if (context.signal.aborted)
            return { status: 'error', error: { code: 'CANCELLED' } };
        let access;
        try {
            access = this.#grant(context, parsed.data.scope, true);
        }
        catch {
            return { status: 'error', error: { code: 'FORBIDDEN' } };
        }
        if (!access)
            return { status: 'error', error: { code: 'FORBIDDEN' } };
        this.#statistics.refreshRequests++;
        const permissions = JSON.stringify([access.authorizationKey, access.scope, [...access.allowedFields].sort()]);
        if ((this.#verified.get(permissions) ?? -Infinity) >= Date.parse(parsed.data.after))
            return { status: 'current', testData: true };
        const key = JSON.stringify([permissions, parsed.data.after]);
        let job = this.#jobs.get(key);
        if (!job) {
            if (this.#jobs.size >= this.options.maxRefreshes)
                return { status: 'error', error: { code: 'LIMIT_EXCEEDED' } };
            const stop = new AbortController();
            job = { stop, consumers: 0, operation: Promise.resolve({ status: 'error', error: { code: 'UNAVAILABLE' } }) };
            this.#jobs.set(key, job);
            const timer = setTimeout(() => stop.abort(new QueryError('TIMEOUT')), this.options.refreshTimeoutMs);
            const scope = access.scope;
            const acquisition = this.#statistics.acquisitions + 1;
            job.operation = (async () => {
                this.#statistics.acquisitions++;
                this.#audit({ acquisition, phase: 'started', scope: { ...scope }, after: parsed.data.after, at: stamp(this.options.now()) });
                const rows = structuredClone(this.#listings.filter(row => matches(scope, scopeOf(row))));
                const updated = z.array(listingParser).parse(await this.options.collect({ rows, scope, after: parsed.data.after, signal: stop.signal }));
                stop.signal.throwIfAborted();
                if (updated.length !== rows.length || new Set(updated.map(row => row.id)).size !== rows.length || updated.some(row => {
                    const old = rows.find(prior => prior.id === row.id);
                    return !old || row.productId !== old.productId || row.platformId !== old.platformId || !matches(scope, scopeOf(row)) || row.currency !== old.currency
                        || row.inventoryUnit !== old.inventoryUnit;
                }))
                    throw new Error('Simulated response changed identity, scope or units');
                const verified = stamp(this.options.now());
                if (Date.parse(parsed.data.after) > this.options.now())
                    throw new Error('Requested verification lies in the future');
                for (const row of updated)
                    this.#record('platform_listing', row.id, { ...row, testData: true }, scopeOf(row), 'interface', row.contentModifiedAt, verified);
                // Preserve accepted values after a time conflict rather than making the next response the baseline.
                this.#listings = this.#listings.map(row => updated.find(next => next.id === row.id) ? {
                    ...row, ...Object.fromEntries(['price', 'inventory'].flatMap(field => {
                        const cell = this.#records.get('platform_listing:' + row.id)?.fields[field];
                        return cell && 'value' in cell ? [[field, cell.value]] : [];
                    })),
                } : row);
                this.#invalidate();
                this.#verified.delete(permissions);
                this.#verified.set(permissions, this.options.now());
                while (this.#verified.size > this.options.maxHistory)
                    this.#verified.delete(this.#verified.keys().next().value);
                this.#audit({ acquisition, phase: 'updated', scope: { ...scope }, after: parsed.data.after, at: stamp(this.options.now()) });
                return { status: 'updated', testData: true };
            })().catch(() => {
                this.#statistics.refreshFailures++;
                this.#audit({ acquisition, phase: 'failed', scope: { ...scope }, after: parsed.data.after, at: stamp(this.options.now()) });
                return { status: 'error', error: { code: stop.signal.aborted ? (stop.signal.reason instanceof QueryError && stop.signal.reason.code === 'TIMEOUT' ? 'TIMEOUT' : 'CANCELLED') : 'UPDATE_FAILED' } };
            }).finally(() => { clearTimeout(timer); if (this.#jobs.get(key) === job)
                this.#jobs.delete(key); });
        }
        job.consumers++;
        const shared = job;
        let onCancel = () => { };
        const cancelled = new Promise(resolve => {
            onCancel = () => resolve({ status: 'error', error: { code: shared.stop.signal.aborted && shared.stop.signal.reason instanceof QueryError && shared.stop.signal.reason.code === 'TIMEOUT' ? 'TIMEOUT' : shared.stop.signal.aborted && this.#closed ? 'UNAVAILABLE' : 'CANCELLED' } });
            context.signal.addEventListener('abort', onCancel, { once: true });
            shared.stop.signal.addEventListener('abort', onCancel, { once: true });
            if (context.signal.aborted || shared.stop.signal.aborted)
                onCancel();
        });
        try {
            return await Promise.race([shared.operation, cancelled]);
        }
        finally {
            context.signal.removeEventListener('abort', onCancel);
            shared.stop.signal.removeEventListener('abort', onCancel);
            shared.consumers--;
            if (shared.consumers === 0)
                shared.stop.abort();
        }
    }
    /** Abort acquisitions, then retain the owner until underlying collectors settle.
     * @returns Completion after every actual simulated collector call has settled.
     */
    async close() { this.#closed = true; for (const job of this.#jobs.values())
        job.stop.abort(); await Promise.allSettled([...this.#jobs.values()].map(job => job.operation)); this.#cache = undefined; this.#tasks.clear(); this.#verified.clear(); }
}
