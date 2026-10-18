/** Owner-authorized, bounded reads with field projection and no acquisition methods. */
import { createHash, randomUUID } from 'node:crypto';
import { brandString } from '@deepseek-ai/dsh-brand';
import { assertNever } from '@deepseek-ai/dsh-util-values';
import { QueryError } from "./errors.js";
import { descriptorParser, requestParser } from "./schema.js";
/** Keep consumer cancellation distinct from internal timeout/provider removal. */
function abortFailure(signal) {
    return signal.reason instanceof QueryError ? signal.reason : new QueryError('CANCELLED');
}
/** Await cancellation without abandoning the actual operation's settlement handlers. */
async function interruptible(operation, signal) {
    if (signal.aborted)
        throw abortFailure(signal);
    let interrupt = () => { };
    const cancelled = new Promise((_resolve, reject) => {
        interrupt = () => reject(abortFailure(signal));
        signal.addEventListener('abort', interrupt, { once: true });
    });
    try {
        return await Promise.race([operation, cancelled]);
    }
    finally {
        signal.removeEventListener('abort', interrupt);
    }
}
/** Stable request hashing never exposes private provider cursors or authority keys. */
function canonical(value) {
    if (Array.isArray(value))
        return '[' + value.map(canonical).join(',') + ']';
    if (value !== null && typeof value === 'object') {
        return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
    }
    return JSON.stringify(value);
}
/** One service instance owns registrations, continuation tokens, and pending reads. */
export class DataQueryService {
    config;
    runtime;
    #entries = new Map();
    #cursors = new Map();
    #pending = new Set();
    #stop = new AbortController();
    #parser;
    #closed = false;
    /** @param config - Fully resolved resource limits.
     * @param runtime - Instance-owned clock and private diagnostic sink.
     */
    constructor(config, runtime) {
        this.config = config;
        this.runtime = runtime;
        this.#parser = requestParser(config);
    }
    /** Build a safe failure without any business payload.
     * @param code - Stable failure identity.
     * @returns A failure timestamped with this instance's clock.
     */
    failure(code) {
        return { status: 'error', readAt: new Date(this.runtime.now()).toISOString(), error: { code, message: new QueryError(code).message } };
    }
    /** Register one owner; disposal removes visibility immediately and drains its actual calls.
     * @param provider - Read-only owner implementation with validated declarations.
     * @returns An idempotent asynchronous unregister/abort/drain disposer.
     */
    register(provider) {
        if (this.#closed)
            throw new Error('Data query service is closed');
        const parsed = descriptorParser.parse(provider.descriptor);
        const id = brandString(parsed.id);
        if (this.#entries.has(id))
            throw new Error('Dataset already registered');
        const descriptor = { ...parsed, id };
        const entry = { provider, descriptor, stop: new AbortController(), pending: new Set() };
        this.#entries.set(id, entry);
        return async () => {
            if (this.#entries.get(id) === entry)
                this.#entries.delete(id);
            entry.stop.abort(new QueryError('UNAVAILABLE'));
            for (const [key, item] of this.#cursors)
                if (item.entry === entry)
                    this.#cursors.delete(key);
            await Promise.allSettled([...entry.pending]);
        };
    }
    /** Execute one model/consumer request; the caller identity is never parsed from input.
     * @param input - Untrusted action JSON.
     * @param context - Actual Host identity and cancellation.
     * @returns Only authorized selected fields, a bounded capability catalog, or a safe failure.
     */
    async query(input, context) {
        const readAt = new Date(this.runtime.now()).toISOString();
        const allocated = new Set();
        let delivered = false;
        let timer;
        try {
            let size;
            try {
                size = Buffer.byteLength(JSON.stringify(input));
            }
            catch (error) {
                throw new QueryError('INVALID_REQUEST', { cause: error });
            }
            if (size > this.config.maxRequestBytes)
                throw new QueryError('LIMIT_EXCEEDED');
            const parsed = this.#parser.safeParse(input);
            if (!parsed.success)
                throw new QueryError('INVALID_REQUEST');
            if (this.#closed)
                throw new QueryError('UNAVAILABLE');
            if (context.signal.aborted)
                throw new QueryError('CANCELLED');
            if (context.workspaceId === null)
                throw new QueryError('SCOPE_REQUIRED');
            const deadline = new AbortController();
            timer = setTimeout(() => deadline.abort(new QueryError('TIMEOUT')), this.config.timeoutMs);
            const signal = AbortSignal.any([context.signal, deadline.signal, this.#stop.signal]);
            const result = await this.#run(parsed.data, context, signal, readAt, allocated);
            if (signal.aborted)
                throw abortFailure(signal);
            if (Buffer.byteLength(JSON.stringify(result)) > this.config.maxResultBytes)
                throw new QueryError('LIMIT_EXCEEDED');
            delivered = true;
            return result;
        }
        catch (error) {
            if (!(error instanceof QueryError))
                this.runtime.reportError(error);
            const code = error instanceof QueryError ? error.code : 'UNAVAILABLE';
            return { status: 'error', readAt, error: { code, message: new QueryError(code).message } };
        }
        finally {
            if (timer !== undefined)
                clearTimeout(timer);
            if (!delivered)
                for (const key of allocated)
                    this.#cursors.delete(key);
        }
    }
    /** Stop accepting queries and retain resources until all owner operations settle.
     * @returns Completion after cancellation and draining of actual provider calls.
     */
    async close() {
        this.#closed = true;
        this.#stop.abort(new QueryError('UNAVAILABLE'));
        for (const entry of this.#entries.values())
            entry.stop.abort(new QueryError('UNAVAILABLE'));
        this.#entries.clear();
        this.#cursors.clear();
        await Promise.allSettled([...this.#pending]);
    }
    async #call(entry, signal, invoke) {
        const joined = AbortSignal.any([signal, entry.stop.signal]);
        if (joined.aborted)
            throw abortFailure(joined);
        const operation = Promise.resolve().then(() => {
            if (joined.aborted)
                throw abortFailure(joined);
            return invoke(joined);
        });
        this.#pending.add(operation);
        entry.pending.add(operation);
        const remove = () => { this.#pending.delete(operation); entry.pending.delete(operation); };
        void operation.then(remove, remove);
        return interruptible(operation, joined);
    }
    async #access(entry, context, scope, signal) {
        const allowed = await this.#call(entry, signal, joined => entry.provider.resolveAccess(context, scope, joined));
        if (allowed === null)
            return null;
        for (const key of Object.keys(scope)) {
            if (allowed.scope[key] !== scope[key])
                throw new QueryError('FORBIDDEN');
        }
        return allowed;
    }
    #resolveRead(parsed) {
        const scope = {};
        if (parsed.scope?.platform !== undefined)
            scope.platform = parsed.scope.platform;
        if (parsed.scope?.site !== undefined)
            scope.site = parsed.scope.site;
        if (parsed.scope?.storeId !== undefined)
            scope.storeId = brandString(parsed.scope.storeId);
        return {
            action: parsed.action, dataset: brandString(parsed.dataset),
            purpose: parsed.purpose, fields: [...parsed.fields], scope,
            filters: parsed.action === 'search' ? parsed.filters ?? {} : {},
            freshness: parsed.freshness ?? { mode: 'stored' },
            limit: parsed.action === 'search' ? parsed.page?.limit ?? this.config.defaultPageSize : 1,
            ...(parsed.period ? { period: parsed.period } : {}),
            ...(parsed.action === 'search' && parsed.query ? { query: parsed.query } : {}),
            ...(parsed.action === 'get' ? { target: { id: brandString(parsed.target.id),
                    ...(parsed.target.revision ? { revision: brandString(parsed.target.revision) } : {}) } } : {}),
        };
    }
    async #run(parsed, context, signal, readAt, allocated) {
        if (parsed.action === 'discover') {
            const datasets = [];
            const entries = parsed.dataset ? [this.#entries.get(brandString(parsed.dataset))] : [...this.#entries.values()];
            if (parsed.dataset && !entries[0])
                throw new QueryError('UNAVAILABLE');
            for (const entry of entries) {
                if (!entry)
                    continue;
                const access = await this.#access(entry, context, {}, signal);
                if (!access)
                    continue;
                const { id, description, storageCategory } = entry.descriptor;
                const summary = { id, description, storageCategory };
                if (parsed.dataset) {
                    const fields = Object.fromEntries(Object.entries(entry.descriptor.fields).filter(([key]) => access.allowedFields.includes(key)));
                    const filters = Object.fromEntries(Object.entries(entry.descriptor.filters).filter(([key]) => access.allowedFilters.includes(key)));
                    Object.assign(summary, { fields, filters, scopeDimensions: entry.descriptor.scopeDimensions,
                        requiredScope: entry.descriptor.requiredScope, requiresPeriod: entry.descriptor.requiresPeriod,
                        freshnessModes: entry.descriptor.freshnessModes });
                }
                datasets.push(summary);
            }
            return { status: 'complete', readAt, datasets: structuredClone(datasets) };
        }
        const spec = this.#resolveRead(parsed);
        const dataset = spec.dataset;
        const entry = this.#entries.get(dataset);
        if (!entry)
            throw new QueryError('UNAVAILABLE');
        const descriptor = entry.descriptor;
        const scope = spec.scope;
        for (const key of Object.keys(scope)) {
            if (!descriptor.scopeDimensions.includes(key))
                throw new QueryError('INVALID_REQUEST');
        }
        for (const field of parsed.fields)
            if (!Object.hasOwn(descriptor.fields, field))
                throw new QueryError('INVALID_REQUEST');
        const freshness = spec.freshness;
        if (!descriptor.freshnessModes.includes(freshness.mode))
            throw new QueryError('UNSUPPORTED_QUERY');
        const filters = spec.filters;
        for (const [key, value] of Object.entries(filters)) {
            const definition = descriptor.filters[key];
            if (!definition || typeof value !== definition.type)
                throw new QueryError('INVALID_REQUEST');
        }
        if (descriptor.requiresPeriod && !parsed.period)
            throw new QueryError('SCOPE_REQUIRED');
        const access = await this.#access(entry, context, scope, signal);
        if (!access)
            throw new QueryError('FORBIDDEN');
        if (descriptor.requiredScope.some(key => !access.scope[key]))
            throw new QueryError('SCOPE_REQUIRED');
        if (parsed.fields.some(key => !access.allowedFields.includes(key)))
            throw new QueryError('FORBIDDEN');
        if (Object.keys(filters).some(key => !access.allowedFilters.includes(key)))
            throw new QueryError('FORBIDDEN');
        spec.scope = { ...access.scope };
        const fingerprint = this.#fingerprint(spec, access, context);
        if (parsed.action === 'search' && parsed.page?.cursor) {
            const key = brandString(parsed.page.cursor);
            const item = this.#cursors.get(key);
            if (!item || item.entry !== entry || item.expiresAt <= this.runtime.now() || item.fingerprint !== fingerprint) {
                throw new QueryError('INVALID_CURSOR');
            }
            spec.cursor = item.providerCursor;
        }
        let records;
        let providerCursor = null;
        if (parsed.action === 'get') {
            const record = await this.#call(entry, signal, joined => entry.provider.get(spec, access, joined));
            if (!record || !access.isVisible(record) || record.ref.id !== spec.target.id
                || (spec.target.revision !== undefined && record.ref.revision !== spec.target.revision))
                throw new QueryError('NOT_FOUND');
            records = [record];
        }
        else {
            const page = await this.#call(entry, signal, joined => entry.provider.search(spec, access, joined));
            if (page.records.length > spec.limit)
                throw new QueryError('LIMIT_EXCEEDED');
            records = page.records.filter(record => access.isVisible(record));
            providerCursor = page.nextCursor;
        }
        if (signal.aborted || entry.stop.signal.aborted)
            throw abortFailure(signal.aborted ? signal : entry.stop.signal);
        const result = this.#project(records, spec, descriptor, readAt);
        if (parsed.action === 'search') {
            result.page = { nextCursor: providerCursor === null ? null : this.#continuation(entry, fingerprint, providerCursor, allocated) };
        }
        return result;
    }
    #fingerprint(spec, access, context) {
        const binding = {
            sessionId: context.sessionId, workspaceId: context.workspaceId, authorization: access.authorizationKey,
            dataset: spec.dataset, scope: { ...spec.scope }, fields: [...spec.fields].sort(),
            filters: { ...spec.filters }, query: spec.query ?? null,
            period: spec.period ? { ...spec.period } : null, freshness: { ...spec.freshness }, limit: spec.limit,
        };
        return createHash('sha256').update(canonical(binding)).digest('hex');
    }
    #continuation(entry, fingerprint, providerCursor, allocated) {
        for (const [key, item] of this.#cursors)
            if (item.expiresAt <= this.runtime.now())
                this.#cursors.delete(key);
        if (this.#cursors.size >= this.config.maxCursors)
            throw new QueryError('LIMIT_EXCEEDED');
        const key = brandString(randomUUID());
        this.#cursors.set(key, { entry, fingerprint, providerCursor, expiresAt: this.runtime.now() + this.config.cursorTtlMs });
        allocated.add(key);
        return key;
    }
    #project(records, spec, descriptor, readAt) {
        const evidence = new Map();
        let complete = true;
        const projected = records.map(record => {
            if (record.ref.dataset !== spec.dataset)
                throw new Error('Provider returned a different dataset');
            const sources = new Map(record.evidence.map(item => [item.id, item]));
            const fields = {};
            for (const name of spec.fields) {
                const original = record.fields[name] ?? { state: 'missing', reason: 'not_collected', evidence: [] };
                let cell;
                switch (original.state) {
                    case 'missing':
                        cell = { state: 'missing', reason: original.reason, evidence: [...original.evidence] };
                        break;
                    case 'present':
                        cell = { state: 'present', value: structuredClone(original.value), evidence: [...original.evidence], ...(original.unit ? { unit: original.unit } : {}) };
                        break;
                    case 'stale':
                        cell = { state: 'stale', reason: original.reason, value: structuredClone(original.value), evidence: [...original.evidence], ...(original.unit ? { unit: original.unit } : {}) };
                        break;
                    case 'conflict':
                        cell = { state: 'conflict', reason: original.reason, conflictRef: original.conflictRef, evidence: [...original.evidence],
                            ...('value' in original ? { value: structuredClone(original.value) } : {}), ...(original.unit ? { unit: original.unit } : {}) };
                        break;
                    default: assertNever(original, 'data query field state');
                }
                if (cell.state === 'present' && cell.evidence.length === 0)
                    throw new Error('Provider returned an unsupported value without evidence');
                for (const id of cell.evidence) {
                    const source = sources.get(id);
                    if (!source)
                        throw new Error('Provider omitted referenced evidence');
                    if (Object.entries(spec.scope).some(([key, value]) => source.scope[key] !== value)) {
                        throw new Error('Provider returned evidence from a different or unknown scope');
                    }
                    if (spec.period && (!source.period || source.period.start !== spec.period.start
                        || source.period.end !== spec.period.end || source.period.granularity !== spec.period.granularity)) {
                        throw new Error('Provider returned evidence from a different or unknown period');
                    }
                    if (descriptor.storageCategory === 'shared_facts'
                        && (source.origin !== 'interface' && source.origin !== 'manual'
                            || source.origin === 'manual' && descriptor.id !== 'product'))
                        throw new Error('Provider returned an unsupported fact origin');
                    const safe = {
                        id: source.id, origin: source.origin,
                        source: { provider: source.source.provider, recordId: source.source.recordId, ...(source.source.metric ? { metric: source.source.metric } : {}) },
                        scope: { ...(source.scope.platform ? { platform: source.scope.platform } : {}), ...(source.scope.site ? { site: source.scope.site } : {}), ...(source.scope.storeId ? { storeId: source.scope.storeId } : {}) },
                        contentModifiedAt: source.contentModifiedAt, retrievedAt: source.retrievedAt,
                        ...(source.period ? { period: { start: source.period.start, end: source.period.end, granularity: source.period.granularity } } : {}),
                    };
                    const previous = evidence.get(id);
                    if (previous && JSON.stringify(previous) !== JSON.stringify(safe))
                        throw new Error('Provider returned conflicting evidence identities');
                    evidence.set(id, safe);
                }
                if (cell.state === 'present' && spec.freshness.mode === 'verified_since') {
                    const selected = cell.evidence.map(id => evidence.get(id));
                    const cutoff = Date.parse(spec.freshness.after);
                    const unknown = selected.some(item => item.origin !== 'interface' || item.retrievedAt === null || !Number.isFinite(Date.parse(item.retrievedAt))
                        || Object.entries(spec.scope).some(([key, value]) => item.scope[key] !== value)
                        || spec.period !== undefined && JSON.stringify(item.period) !== JSON.stringify(spec.period));
                    const old = selected.some(item => item.retrievedAt !== null && Date.parse(item.retrievedAt) < cutoff);
                    if (unknown || old)
                        cell = { ...cell, state: 'stale', reason: unknown ? 'verification_time_unknown' : 'verification_too_old' };
                }
                if (cell.state !== 'present')
                    complete = false;
                fields[name] = cell;
            }
            return { ref: { dataset: record.ref.dataset, id: record.ref.id, revision: record.ref.revision }, fields };
        });
        return { status: complete ? 'complete' : 'partial', readAt, resolvedScope: { ...spec.scope }, records: projected, evidence: [...evidence.values()] };
    }
}
