import type { NativeResult, ResultProviderOptions } from './views.ts';
import type { Json, QueryContext } from './types.ts';
interface MarketSession {
    id: QueryContext['sessionId'];
}
interface MarketReport {
    sessionId: QueryContext['sessionId'];
    requestId: string;
    status: string;
    completedAt: string;
    summary: string;
    items: Json;
    audit?: Json;
}
/** Native projection services used by the market-result adapter. */
export interface MarketResultOwner {
    workspaceRegistry: ResultProviderOptions['workspaces'];
    sessions: {
        get: (id: QueryContext['sessionId']) => MarketSession | undefined;
    };
    sessionProjections: {
        stateOf: (session: MarketSession, key: string) => {
            view?: {
                reports: MarketReport[];
                outcomes?: {
                    requestId: string;
                    brief?: Json;
                }[];
            };
        } | undefined;
    };
}
/** Passive Listing service face; authorization stays with current workspace membership. */
export interface ListingResultOwner {
    /** @param sessionIds - Authorized direct workspace members. @returns Committed, completed copy only. */
    savedResults: (sessionIds: readonly QueryContext['sessionId'][]) => NativeResult[];
}
/** Select completed market results without scanning or returning chat bodies.
 * @param ctx - Market owner services with native projections and current membership.
 * @param projectionKey - Actual registered report projection key.
 * @returns Passive provider with separately selectable conclusion and coverage fields.
 */
export declare function marketResults(ctx: MarketResultOwner, projectionKey: string): import("./types.ts").DatasetProvider;
/** Read versioned Listing drafts through their owning service without reconciliation.
 * @param ctx - Current Host workspace membership service.
 * @param service - Listing owner exposing passive committed results.
 * @returns A native-result provider; generated copy remains outside product facts.
 */
export declare function listingResults(ctx: {
    workspaceRegistry: ResultProviderOptions['workspaces'];
}, service: ListingResultOwner): import("./types.ts").DatasetProvider;
export {};
