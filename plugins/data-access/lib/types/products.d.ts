import { z } from 'zod';
import type { DatasetProvider, QueryContext, QueryScope } from './types.ts';
declare const basicParser: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    sku: z.ZodString;
}, z.core.$catchall<z.ZodJSONSchema>>;
declare const listingParser: z.ZodObject<{
    id: z.ZodString;
    productId: z.ZodNullable<z.ZodString>;
    platform: z.ZodString;
    site: z.ZodString;
    storeId: z.ZodString;
    platformId: z.ZodString;
    price: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodString;
    inventory: z.ZodOptional<z.ZodNumber>;
    inventoryUnit: z.ZodOptional<z.ZodString>;
    contentModifiedAt: z.ZodNullable<z.ZodISODateTime>;
}, z.core.$strict>;
/** An explicitly paired platform observation; null productId preserves unresolved identity. */
export type DevelopmentListing = z.infer<typeof listingParser>;
/** Product page input; only registered basic attributes enter the shared owner. */
export type ProductBasics = z.infer<typeof basicParser>;
/** Host-owned permissions; selectors supplied by a model cannot expand these grants. */
export interface ProductGrant {
    key: string;
    defaultScope: QueryScope;
    scopes: readonly QueryScope[];
    fields: readonly string[];
}
/** Explicit dependencies and deployment limits for the development owner. */
export interface ProductOptions {
    now: () => number;
    cacheTtlMs: number;
    maxRefreshes: number;
    maxHistory: number;
    refreshTimeoutMs: number;
    /** @param context - Verified current Host identity. @returns Owner grant or null. */
    authorize: (context: QueryContext) => ProductGrant | null;
    /** Simulate an interface response; no real connector belongs in this development owner.
     * @param request - Scoped rows and cancellation owned by one shared acquisition.
     * @returns Updated observations, validated before any commit.
     */
    collect: (request: {
        rows: DevelopmentListing[];
        scope: QueryScope;
        after: string;
        signal: AbortSignal;
    }) => Promise<DevelopmentListing[]>;
}
/** Explicit refresh outcome, separate from stored query completeness and field age. */
export type RefreshResult = {
    status: 'updated' | 'current';
    testData: true;
} | {
    status: 'error';
    error: {
        code: 'UPDATE_FAILED' | 'CANCELLED' | 'TIMEOUT' | 'FORBIDDEN' | 'INVALID_REQUEST' | 'LIMIT_EXCEEDED' | 'UNAVAILABLE';
    };
};
/** Instance-local acquisition audit; it contains no business values or raw provider exceptions. */
export type RefreshAudit = {
    acquisition: number;
    phase: 'started' | 'updated' | 'failed';
    scope: QueryScope;
    after: string;
    at: string;
};
/** In-memory fact owner. Restart reconstructs the fixed seed and discards all development edits. */
export declare class MemoryProducts {
    #private;
    readonly options: ProductOptions;
    /** @param input - Explicitly marked fixed development JSON. @param options - Owner permissions and limits. */
    constructor(input: unknown, options: ProductOptions);
    /** @returns A detached page projection of product basics; it contains no analysis or chat history. */
    products(): ProductBasics[];
    /** @returns Monotonic in-process version used by page owners to reject stale edits. */
    get version(): number;
    /** Commit validated page-owned basic attributes and invalidate every derived read.
     * @param rows - Full product basic collection after the page owner's domain validation.
     * @returns Nothing; failed validation preserves the prior collection and revisions.
     */
    replaceProducts(rows: ProductBasics[]): void;
    /** @returns Detached counters of actual stored reads and simulated acquisition attempts. */
    statistics(): {
        sourceReads: number;
        refreshRequests: number;
        acquisitions: number;
        refreshFailures: number;
    };
    /** @returns A detached, bounded audit of actual acquisition attempts, distinct from consumer requests. */
    updateLog(): RefreshAudit[];
    /** @returns Providers for basic products and scoped platform observations; mounting them never refreshes. */
    providers(): DatasetProvider[];
    /** Coordinate explicit compatible updates; stored reads never invoke this method.
     * @param input - Narrowing scope and required verification instant; periods are unsupported for listing attributes.
     * @param context - Host identity and individual consumer cancellation.
     * @returns Update outcome; failure preserves the last accepted observation.
     */
    refresh(input: unknown, context: QueryContext): Promise<RefreshResult>;
    /** Abort acquisitions, then retain the owner until underlying collectors settle.
     * @returns Completion after every actual simulated collector call has settled.
     */
    close(): Promise<void>;
}
export {};
