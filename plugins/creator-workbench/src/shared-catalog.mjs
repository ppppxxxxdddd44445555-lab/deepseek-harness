/** Shared facts are projected into the page but never persisted as a private catalog. */
const catalogKeys=['shops','products','creators','shopCatalog','catalogSync'];

/** Remove shared catalog projections before saving collaboration-owned state.
 * @param state - Existing collaboration aggregate.
 * @returns Detached aggregate containing task/history state and no shared fact copies.
 */
export function withoutSharedCatalog(state){
 const result=structuredClone(state);
 for(const key of catalogKeys)result.db[key]=[];
 return result;
}

/** Delete explicitly marked demo snapshots and backups from the legacy demo domain.
 * @param table - Existing demo-domain workspace table.
 * @returns Number of removed mock records; formal records are retained.
 */
export async function purgeDemoRecords(table){
 let removed=0;
 for(const [key,value] of [...table.entries()])if(value.mode==='demo'&&await table.delete(key))removed++;
 return removed;
}
