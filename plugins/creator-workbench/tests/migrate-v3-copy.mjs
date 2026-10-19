import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';
const source='C:/Users/LEGION/.dsh/storages/olda_creator_demo.json',root=new URL('../',import.meta.url),target=new URL('.test-data/desktop-v3-copy.json',root);
await mkdir(new URL('.test-data/',root),{recursive:true});const raw=await readFile(source,'utf8'),envelope=JSON.parse(raw),before=structuredClone(envelope.tables.workspace.state);let copy=structuredClone(before),backup;
const service=await createService({read:async()=>copy,write:async v=>{copy=structuredClone(v);envelope.tables.workspace.state=copy;await writeFile(target,JSON.stringify(envelope));},backup:async v=>{backup=structuredClone(v);envelope.tables.workspace['backup-v'+v.schemaVersion]=backup;}},{demo:before.mode==='demo',presentation:present});
assert.equal(copy.schemaVersion,3);assert.deepEqual(copy.db.deals,before.db.deals);assert.deepEqual(copy.db.messages,before.db.messages);assert.deepEqual(backup,before);assert.ok(Array.isArray(copy.db.aiTasks)&&Array.isArray(copy.db.shopCatalog));
for(const route of ['dashboard','co','co/list','co/void','store-products','ai-creators']){const v=await service.dispatch('view',{route});assert.doesNotMatch(v.html,/负责人|follow-inbox-grid/);}
const afterRaw=await readFile(source,'utf8');assert.equal(createHash('sha256').update(raw).digest('hex'),createHash('sha256').update(afterRaw).digest('hex'));
await service.close();const report={passed:true,source:'desktop live domain read-only copy',originalBusinessVersion:before.schemaVersion,migratedBusinessVersion:copy.schemaVersion,dealsRetained:copy.db.deals.length,messagesRetained:copy.db.messages.length,idsAndContentsUnchanged:true,backupPreserved:true,renderedRoutes:6,formalDataModified:false};
await writeFile(new URL('verification/v3/migration-copy-report.json',root),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
