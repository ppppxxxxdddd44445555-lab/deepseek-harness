/** Public failures contain stable codes and safe recovery messages. */
import type { QueryErrorCode } from './types.ts';
/** A declared owner or query-service failure; raw provider errors remain private. */
export declare class QueryError extends Error {
    readonly code: QueryErrorCode;
    /** @param code - Stable failure identity.
     * @param options - Private diagnostic cause when present; omitted for ordinary declared failures.
     */
    constructor(code: QueryErrorCode, options?: ErrorOptions);
}
