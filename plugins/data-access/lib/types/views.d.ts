import type { Workspace } from '@deepseek-ai/dsh-workspace';
import type { DatasetId, DatasetProvider, FieldDefinition, Json, QueryContext, RecordId, RevisionId } from './types.ts';
/** One saved domain result, kept in its native Session or owning store. */
export interface NativeResult {
    id: RecordId;
    sessionId: QueryContext['sessionId'];
    revision: RevisionId;
    modifiedAt: string | null;
    fields: Record<string, Json>;
}
/** Domain owners supply explicit fields and a passive authorized projection reader. */
export interface ResultProviderOptions {
    dataset: DatasetId;
    description: string;
    fields: Record<string, FieldDefinition>;
    visibility: 'session' | 'workspace';
    workspaces: {
        list: () => readonly Pick<Workspace, 'id' | 'sessionIds'>[];
    };
    /** @param sessionIds - Currently authorized direct workspace members. @param signal - Cooperative read cancellation. @returns Saved domain results only. */
    readRows: (sessionIds: readonly QueryContext['sessionId'][], signal: AbortSignal) => Promise<NativeResult[]>;
}
/** Build a provider without copying results into the shared fact source.
 * @param options - Domain declarations and existing native-store reader.
 * @returns A passive provider suitable for lifecycle-owned registration.
 */
export declare function createResultProvider(options: ResultProviderOptions): DatasetProvider;
