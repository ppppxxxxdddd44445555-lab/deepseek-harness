/** Public read-only data-provider interfaces; no persistence format is declared here. */
import type { Branded } from '@deepseek-ai/dsh-brand';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
import type { WorkspaceId as HostWorkspaceId } from '@deepseek-ai/dsh-workspace';
/** A dataset identifier admitted by registration or model-input parsing. */
export type DatasetId = Branded<'LocalDataDatasetId'>;
/** A stable, provider-owned record identifier. */
export type RecordId = Branded<'LocalDataRecordId'>;
/** An exact provider-owned historical revision. */
export type RevisionId = Branded<'LocalDataRevisionId'>;
/** A query-bound continuation token owned by this service instance. */
export type CursorId = Branded<'LocalDataCursorId'>;
/** An evidence identifier shared by a selected field and its source metadata. */
export type EvidenceId = Branded<'LocalDataEvidenceId'>;
/** An identifier of the owner or interface supplying a source record. */
export type SourceProviderId = Branded<'LocalDataSourceProviderId'>;
/** An original record identifier in the source provider's namespace. */
export type SourceRecordId = Branded<'LocalDataSourceRecordId'>;
/** A provider-owned reference to the conflict underlying a disputed field. */
export type ConflictId = Branded<'LocalDataConflictId'>;
/** An owner-established store identity used to narrow an authorized query. */
export type StoreId = Branded<'LocalDataStoreId'>;
/** An owner policy identity binding continuation tokens to effective access. */
export type AuthorizationKey = Branded<'LocalDataAuthorizationKey'>;
/** An opaque continuation returned to its data provider, never to the model. */
export type ProviderCursorId = Branded<'LocalDataProviderCursorId'>;
/** A real workspace identifier obtained from the Host registry. */
export type WorkspaceId = HostWorkspaceId;
/** Values admitted into model-visible fields and private owner metadata. */
export type Json = null | boolean | number | string | Json[] | {
    [key: string]: Json;
};
/** Platform selectors narrow access; they never grant it. */
export type QueryScope = {
    platform?: string;
    site?: string;
    storeId?: StoreId;
};
/** A metric interval includes start and excludes end. */
export type Period = {
    start: string;
    end: string;
    granularity: 'day' | 'week' | 'month';
};
/** Actual execution identity, supplied by the Host rather than model arguments. */
export interface QueryContext {
    sessionId: NonNullable<ToolExecution['agent']>['session']['id'];
    workspaceId: WorkspaceId | null;
    signal: AbortSignal;
}
/** Tunable resource limits supplied by validated plugin configuration. */
export interface QueryConfig {
    defaultPageSize: number;
    maxPageSize: number;
    maxFields: number;
    maxRequestBytes: number;
    maxResultBytes: number;
    timeoutMs: number;
    cursorTtlMs: number;
    maxCursors: number;
}
/** Time and diagnostics are explicit dependencies for every service instance. */
export interface QueryRuntime {
    /** @returns Current Unix time in milliseconds; shared by read stamps and cursor expiry. */
    now: () => number;
    /** Report an unexpected failure without including it in a model result.
     * @param error - Private diagnostic cause.
     */
    reportError: (error: unknown) => void;
}
/** Model-facing value definition; domain owners retain interpretation and validation. */
export type FieldDefinition = {
    type: 'string' | 'number' | 'boolean' | 'json';
    description: string;
};
/** Equality filters accept only the declared primitive type. */
export type FilterDefinition = {
    type: 'string' | 'number' | 'boolean';
};
/** Data-owner declarations are validated atomically at registration. */
export interface DatasetDescriptor {
    id: DatasetId;
    description: string;
    storageCategory: 'shared_facts' | 'native_result';
    scopeDimensions: (keyof QueryScope)[];
    requiredScope: (keyof QueryScope)[];
    requiresPeriod: boolean;
    fields: Record<string, FieldDefinition>;
    filters: Record<string, FilterDefinition>;
    freshnessModes: ('stored' | 'verified_since')[];
}
/** A stable identity with an exact selected revision. */
export type RecordRef = {
    dataset: DatasetId;
    id: RecordId;
    revision: RevisionId;
};
/** Evidence includes no raw response, instructions, credentials, or private owner metadata. */
export type Evidence = {
    id: EvidenceId;
    origin: 'interface' | 'manual' | 'ai_result' | 'file' | 'status';
    source: {
        provider: SourceProviderId;
        recordId: SourceRecordId;
        metric?: string;
    };
    scope: QueryScope;
    period?: Period;
    contentModifiedAt: string | null;
    retrievedAt: string | null;
};
/** Values are data; field states prevent missing or disputed information becoming facts. */
export type FieldValue = {
    state: 'present';
    value: Json;
    evidence: EvidenceId[];
    unit?: string;
} | {
    state: 'missing';
    reason: string;
    evidence: EvidenceId[];
} | {
    state: 'stale';
    value: Json;
    reason: string;
    evidence: EvidenceId[];
    unit?: string;
} | {
    state: 'conflict';
    value?: Json;
    reason: string;
    conflictRef: ConflictId;
    evidence: EvidenceId[];
    unit?: string;
};
/** Provider-owned data, including private visibility metadata never returned to a consumer. */
export interface DataRecord {
    ref: RecordRef;
    fields: Record<string, FieldValue>;
    evidence: Evidence[];
    visibility: Json;
}
/** Authorization belongs to the domain owner and is re-evaluated on every query/page. */
export interface ReadAccess {
    scope: QueryScope;
    allowedFields: readonly string[];
    allowedFilters: readonly string[];
    /** Change this key whenever the owner's effective access policy changes. */
    authorizationKey: AuthorizationKey;
    /** Check the actual caller's record permission before projection.
     * @param record - Owner data including private visibility metadata.
     * @returns Whether this record may be disclosed.
     */
    isVisible: (record: DataRecord) => boolean;
}
/** A parsed and default-resolved read, before a provider cursor is supplied. */
export interface ReadSpec {
    action: 'search' | 'get';
    dataset: DatasetId;
    purpose: string;
    fields: string[];
    scope: QueryScope;
    period?: Period;
    query?: string;
    filters: Record<string, string | number | boolean>;
    target?: {
        id: RecordId;
        revision?: RevisionId;
    };
    freshness: {
        mode: 'stored';
    } | {
        mode: 'verified_since';
        after: string;
    };
    limit: number;
    cursor?: ProviderCursorId;
}
/** Read-only provider methods; synchronization, writes, and scheduling do not belong here. */
export interface DatasetProvider {
    descriptor: DatasetDescriptor;
    /** Resolve actual caller access without collection, writes, or implicit global fallback.
     * @param context - Verified Host execution identity.
     * @param requested - Selectors that narrow existing access.
     * @param signal - Cancellation to honor or forward.
     * @returns Allowed fields/filters and resolved scope, or null when the dataset is not visible.
     */
    resolveAccess: (context: QueryContext, requested: QueryScope, signal: AbortSignal) => Promise<ReadAccess | null>;
    /** Search within owner-authorized rows before pagination; the service also checks visibility.
     * @param spec - Validated, default-resolved search and private provider cursor when present.
     * @param access - Owner authorization for this actual caller.
     * @param signal - Cancellation to honor or forward.
     * @returns At most spec.limit records and an owner continuation over authorized rows only.
     */
    search: (spec: ReadSpec, access: ReadAccess, signal: AbortSignal) => Promise<{
        records: DataRecord[];
        nextCursor: ProviderCursorId | null;
    }>;
    /** Read the requested exact target/revision without upgrading historical references.
     * @param spec - Validated read; target is present when action is get.
     * @param access - Owner authorization for this actual caller.
     * @param signal - Cancellation to honor or forward.
     * @returns The exact visible record or null; the service also checks visibility and identity.
     */
    get: (spec: ReadSpec, access: ReadAccess, signal: AbortSignal) => Promise<DataRecord | null>;
}
/** Stable machine-readable failures do not include business data or raw exception details. */
export type QueryErrorCode = 'INVALID_REQUEST' | 'UNSUPPORTED_QUERY' | 'SCOPE_REQUIRED' | 'FORBIDDEN' | 'NOT_FOUND' | 'AMBIGUOUS' | 'UNAVAILABLE' | 'TIMEOUT' | 'CANCELLED' | 'INVALID_CURSOR' | 'LIMIT_EXCEEDED';
/** Error responses never contain records, evidence, or private diagnostics. */
export type QueryFailure = {
    status: 'error';
    readAt: string;
    error: {
        code: QueryErrorCode;
        message: string;
    };
};
/** Every returned record contains exactly the explicitly requested business fields. */
export type QueryData = {
    status: 'complete' | 'partial';
    readAt: string;
    resolvedScope: QueryScope;
    records: {
        ref: RecordRef;
        fields: Record<string, FieldValue>;
    }[];
    evidence: Evidence[];
    page?: {
        nextCursor: CursorId | null;
    };
};
/** Discovery contains allowed capabilities, never business rows. */
export type QueryDiscovery = {
    status: 'complete';
    readAt: string;
    datasets: {
        id: DatasetId;
        description: string;
        storageCategory: DatasetDescriptor['storageCategory'];
        fields?: Record<string, FieldDefinition>;
        filters?: Record<string, FilterDefinition>;
        scopeDimensions?: (keyof QueryScope)[];
        requiredScope?: (keyof QueryScope)[];
        requiresPeriod?: boolean;
        freshnessModes?: DatasetDescriptor['freshnessModes'];
    }[];
};
/** The complete model-visible read outcome; partial is distinct from empty and failure. */
export type QueryResult = QueryFailure | QueryData | QueryDiscovery;
