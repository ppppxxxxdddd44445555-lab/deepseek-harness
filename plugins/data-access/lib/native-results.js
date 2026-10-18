/** Domain adapters read existing saved-result projections; none copies output into product facts. */
import { createResultProvider } from "./views.js";
import { brandString } from '@deepseek-ai/dsh-brand';
/** Select completed market results without scanning or returning chat bodies.
 * @param ctx - Market owner services with native projections and current membership.
 * @param projectionKey - Actual registered report projection key.
 * @returns Passive provider with separately selectable conclusion and coverage fields.
 */
export function marketResults(ctx, projectionKey) {
    return createResultProvider({ dataset: brandString('market_report'), description: 'Saved market conclusions in this Session; cross-task platform scope is not established. AI results, not platform facts.', visibility: 'session', workspaces: ctx.workspaceRegistry,
        fields: { summary: { type: 'string', description: 'AI conclusion' }, items: { type: 'json', description: 'Saved candidate conclusions' }, request: { type: 'json', description: 'Original recorded research request, including region and period when present' }, audit: { type: 'json', description: 'Declared coverage and limitations' }, completedAt: { type: 'string', description: 'Result completion time' } },
        async readRows(sessionIds, signal) {
            const rows = [];
            for (const sessionId of sessionIds) {
                signal.throwIfAborted();
                const session = ctx.sessions.get(sessionId);
                if (!session)
                    continue;
                const state = ctx.sessionProjections.stateOf(session, projectionKey);
                for (const report of state?.view?.reports ?? []) {
                    if (report.status !== 'completed' || report.sessionId !== sessionId)
                        continue;
                    const request = state?.view?.outcomes?.find(outcome => outcome.requestId === report.requestId)?.brief;
                    rows.push({ id: brandString(sessionId + ':' + report.requestId), sessionId, revision: brandString(report.completedAt), modifiedAt: report.completedAt,
                        fields: { summary: report.summary, items: report.items, completedAt: report.completedAt, ...(request ? { request } : {}), ...(report.audit ? { audit: report.audit } : {}) } });
                }
            }
            return rows;
        },
    });
}
/** Read versioned Listing drafts through their owning service without reconciliation.
 * @param ctx - Current Host workspace membership service.
 * @param service - Listing owner exposing passive committed results.
 * @returns A native-result provider; generated copy remains outside product facts.
 */
export function listingResults(ctx, service) {
    return createResultProvider({ dataset: brandString('listing_result'), description: 'Saved completed Listing copy in this Session; cross-task platform scope is not established. AI output, not product facts.', visibility: 'session', workspaces: ctx.workspaceRegistry,
        fields: { taskId: { type: 'string', description: 'Original Listing task' }, productId: { type: 'string', description: 'Task product snapshot id' }, site: { type: 'string', description: 'Original task site' }, content: { type: 'json', description: 'Saved copy and its checks' } },
        async readRows(sessionIds, signal) { signal.throwIfAborted(); return service.savedResults(sessionIds); }, });
}
