/** Host registration for passive, task-scoped stored-data queries; the Web adapter is a separate row. */
import type { Context } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { DataQueryService } from './service.ts';
import type { QueryConfig } from './types.ts';
declare module '@deepseek-ai/cordis' {
    interface Context {
        /** Authorized stored-data reads and lifecycle-owned provider registration. */
        localDataAccess: DataQueryService;
    }
}
/** Cordis plugin identifier used in activation diagnostics. */
export declare const name = "local-data-access";
/** Existing Host services needed for tool execution and verified workspace membership. */
export declare const inject: string[];
/** Deployment-owned query, pagination, output, and cooperative deadline limits. */
export declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    defaultPageSize: Schema<number, number, "defined">;
    maxPageSize: Schema<number, number, "defined">;
    maxFields: Schema<number, number, "defined">;
    maxRequestBytes: Schema<number, number, "defined">;
    maxResultBytes: Schema<number, number, "defined">;
    timeoutMs: Schema<number, number, "defined">;
    cursorTtlMs: Schema<number, number, "defined">;
    maxCursors: Schema<number, number, "defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    defaultPageSize: Schema<number, number, "defined">;
    maxPageSize: Schema<number, number, "defined">;
    maxFields: Schema<number, number, "defined">;
    maxRequestBytes: Schema<number, number, "defined">;
    maxResultBytes: Schema<number, number, "defined">;
    timeoutMs: Schema<number, number, "defined">;
    cursorTtlMs: Schema<number, number, "defined">;
    maxCursors: Schema<number, number, "defined">;
}>>, "plain">;
/**
 * Provide the query service and tool without installing a data provider or collecting data.
 * @param ctx - Owning Host context with tools and verified workspace registry.
 * @param config - Loader-validated resource limits; default page size cannot exceed its maximum.
 * @returns Nothing; unload removes consumers before draining and closing the service.
 */
export declare function apply(ctx: Context, config: QueryConfig): void;
