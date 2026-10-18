import type { DatasetProvider, QueryConfig, QueryContext, QueryErrorCode, QueryFailure, QueryResult, QueryRuntime } from './types.ts';
/** One service instance owns registrations, continuation tokens, and pending reads. */
export declare class DataQueryService {
    #private;
    readonly config: QueryConfig;
    readonly runtime: QueryRuntime;
    /** @param config - Fully resolved resource limits.
     * @param runtime - Instance-owned clock and private diagnostic sink.
     */
    constructor(config: QueryConfig, runtime: QueryRuntime);
    /** Build a safe failure without any business payload.
     * @param code - Stable failure identity.
     * @returns A failure timestamped with this instance's clock.
     */
    failure(code: QueryErrorCode): QueryFailure;
    /** Register one owner; disposal removes visibility immediately and drains its actual calls.
     * @param provider - Read-only owner implementation with validated declarations.
     * @returns An idempotent asynchronous unregister/abort/drain disposer.
     */
    register(provider: DatasetProvider): () => Promise<void>;
    /** Execute one model/consumer request; the caller identity is never parsed from input.
     * @param input - Untrusted action JSON.
     * @param context - Actual Host identity and cancellation.
     * @returns Only authorized selected fields, a bounded capability catalog, or a safe failure.
     */
    query(input: unknown, context: QueryContext): Promise<QueryResult>;
    /** Stop accepting queries and retain resources until all owner operations settle.
     * @returns Completion after cancellation and draining of actual provider calls.
     */
    close(): Promise<void>;
}
