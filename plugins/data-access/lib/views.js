/** Selected-result adapter over owner-provided native projections; it never scans conversation messages. */
import { brandString } from '@deepseek-ai/dsh-brand';
/** Build a provider without copying results into the shared fact source.
 * @param options - Domain declarations and existing native-store reader.
 * @returns A passive provider suitable for lifecycle-owned registration.
 */
export function createResultProvider(options) {
    const memberships = new WeakMap();
    const rowOf = (row) => {
        const evidenceId = brandString(options.dataset + ':' + row.id + ':' + row.revision);
        return { ref: { dataset: options.dataset, id: row.id, revision: row.revision }, visibility: { sessionId: row.sessionId },
            fields: Object.fromEntries(Object.entries(row.fields).filter(([field]) => Object.hasOwn(options.fields, field)).map(([name, value]) => [name, { state: 'present', value, evidence: [evidenceId] }])),
            evidence: [{ id: evidenceId, origin: 'ai_result', source: { provider: brandString(options.dataset), recordId: brandString(row.id) }, scope: {}, contentModifiedAt: row.modifiedAt, retrievedAt: null }] };
    };
    const rowsFor = async (access, signal) => {
        signal.throwIfAborted();
        const members = memberships.get(access) ?? [];
        const rows = await options.readRows(members, signal);
        signal.throwIfAborted();
        return rows.filter(row => members.includes(row.sessionId)).map(rowOf);
    };
    return {
        descriptor: { id: options.dataset, description: options.description, storageCategory: 'native_result', scopeDimensions: [], requiredScope: [], requiresPeriod: false,
            fields: options.fields, filters: { id: { type: 'string' }, sessionId: { type: 'string' } }, freshnessModes: ['stored'] },
        async resolveAccess(context, _requested, signal) {
            signal.throwIfAborted();
            const workspace = options.workspaces.list().find(row => row.id === context.workspaceId && row.sessionIds.includes(context.sessionId));
            if (!workspace)
                return null;
            const members = options.visibility === 'session' ? [context.sessionId] : [...workspace.sessionIds];
            const access = { scope: {}, allowedFields: Object.keys(options.fields), allowedFilters: ['id', 'sessionId'],
                authorizationKey: brandString(JSON.stringify([workspace.id, [...members].sort()])),
                isVisible: record => { const visibility = record.visibility; return typeof visibility === 'object' && visibility !== null && !Array.isArray(visibility) && members.some(id => visibility.sessionId === id); } };
            memberships.set(access, members);
            return access;
        },
        async search(spec, access, signal) {
            const rows = (await rowsFor(access, signal)).filter(row => Object.entries(spec.filters).every(([key, value]) => key === 'id' ? row.ref.id === value : typeof row.visibility === 'object' && row.visibility !== null && !Array.isArray(row.visibility) && row.visibility.sessionId === value))
                .filter(row => !spec.query || Object.values(row.fields).some(cell => 'value' in cell && typeof cell.value === 'string' && cell.value.toLowerCase().includes(spec.query.toLowerCase())));
            const start = spec.cursor ? Number(spec.cursor) : 0;
            return { records: rows.slice(start, start + spec.limit), nextCursor: rows.length > start + spec.limit ? brandString(String(start + spec.limit)) : null };
        },
        async get(spec, access, signal) { return (await rowsFor(access, signal)).find(row => row.ref.id === spec.target?.id && (!spec.target.revision || row.ref.revision === spec.target.revision)) ?? null; },
    };
}
