/** Model-facing adapter deriving read ownership from the actual Host execution. */
import { type ToolDefinition } from '@deepseek-ai/dsh-tools';
import type { Workspace } from '@deepseek-ai/dsh-workspace';
import type { DataQueryService } from './service.ts';
import type { MemoryProducts } from './products.ts';
type QueryService = Pick<DataQueryService, 'query' | 'failure'>;
type Workspaces = {
    list: () => readonly Pick<Workspace, 'id' | 'sessionIds'>[];
};
/**
 * Define a passive query tool with Host-owned session and workspace identity.
 * @param service - Query owner performing strict parsing and authorized projection.
 * @param workspaceRegistry - Header-validated current-session memberships.
 * @returns The definition to register in the owning plugin context.
 */
export declare function createDataQueryTool(service: QueryService, workspaceRegistry: Workspaces): ToolDefinition;
/** Define the separately enabled development refresh operation; registering data_query does not register this tool.
 * @param service - Development owner coordinating compatible acquisitions and their commits.
 * @param workspaceRegistry - Current direct native Session memberships.
 * @returns A definition to register only in an explicit development composition.
 */
export declare function createDataRefreshTool(service: Pick<MemoryProducts, 'refresh'>, workspaceRegistry: Workspaces): ToolDefinition;
export {};
