/** Public failures contain stable codes and safe recovery messages. */
import type { QueryErrorCode } from './types.ts'

const messages: Record<QueryErrorCode, string> = {
  INVALID_REQUEST: 'Correct the request using the registered dataset fields and filters.',
  UNSUPPORTED_QUERY: 'Choose a supported operation or freshness requirement.',
  SCOPE_REQUIRED: 'Establish the actual task workspace and required data scope first.',
  FORBIDDEN: 'The requested scope or fields are not available to this caller.',
  NOT_FOUND: 'No visible record matches this reference.',
  AMBIGUOUS: 'Select one established record reference before continuing.',
  UNAVAILABLE: 'The requested data provider is unavailable; no data was substituted.',
  TIMEOUT: 'The read deadline was reached; narrow the query or retry.',
  CANCELLED: 'The read was cancelled; no late result will be delivered.',
  INVALID_CURSOR: 'Restart the search with the current fields and scope.',
  LIMIT_EXCEEDED: 'Narrow the query to fit the configured resource limits.',
}

/** A declared owner or query-service failure; raw provider errors remain private. */
export class QueryError extends Error {
  /** @param code - Stable failure identity.
   * @param options - Private diagnostic cause when present; omitted for ordinary declared failures.
   */
  constructor(readonly code: QueryErrorCode, options?: ErrorOptions) {
    super(messages[code], options)
    this.name = 'QueryError'
  }
}
