/** Host registration for passive, task-scoped stored-data queries; the Web adapter is a separate row. */
import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-workspace'
import { createDataQueryTool } from './host.ts'
import { DataQueryService } from './service.ts'
import type { QueryConfig } from './types.ts'

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Authorized stored-data reads and lifecycle-owned provider registration. */
    localDataAccess: DataQueryService
  }
}

/** Cordis plugin identifier used in activation diagnostics. */
export const name = 'local-data-access'

/** Existing Host services needed for tool execution and verified workspace membership. */
export const inject = ['tools', 'workspaceRegistry']

/** Deployment-owned query, pagination, output, and cooperative deadline limits. */
export const Config = Schema.object({
  defaultPageSize: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(20).description('Default stored-data search page size.'),
  maxPageSize: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(100).description('Maximum stored-data search page size.'),
  maxFields: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(32).description('Maximum selected fields in one query.'),
  maxRequestBytes: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(65536).description('Maximum serialized query input bytes.'),
  maxResultBytes: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(262144).description('Maximum serialized query result bytes.'),
  timeoutMs: Schema.natural().min(1).max(2147483647).default(10000).description('Cooperative query deadline in milliseconds.'),
  cursorTtlMs: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(300000).description('Continuation cursor lifetime in milliseconds.'),
  maxCursors: Schema.natural().min(1).max(Number.MAX_SAFE_INTEGER).default(256).description('Maximum live continuation cursors owned by this plugin instance.'),
})

/**
 * Provide the query service and tool without installing a data provider or collecting data.
 * @param ctx - Owning Host context with tools and verified workspace registry.
 * @param config - Loader-validated resource limits; default page size cannot exceed its maximum.
 * @returns Nothing; unload removes consumers before draining and closing the service.
 */
export function apply(ctx: Context, config: QueryConfig): void {
  if (config.defaultPageSize > config.maxPageSize) {
    throw new TypeError('data-access: defaultPageSize must not exceed maxPageSize')
  }
  const service = new DataQueryService(config, {
    now: Date.now,
    reportError: () => {
      ctx.logger.error('data-access: provider read failed; the query returned UNAVAILABLE. Review the owning provider before retrying.')
    },
  })
  ctx.effect(() => () => service.close(), 'data-access: close query service')
  ctx.provide('localDataAccess', service)
  ctx.tools.register(createDataQueryTool(service, ctx.workspaceRegistry))
}
