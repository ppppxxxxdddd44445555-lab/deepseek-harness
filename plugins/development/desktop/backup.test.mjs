import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('cold backup copies user data without following dependency junction cycles',async()=>{
 const {backupData}=await import('./backup.mjs');
 const root=await mkdtemp(join(tmpdir(),'olda-backup-test-'));
 try{const source=join(root,'source'),destination=join(root,'backup');await mkdir(join(source,'home','node_modules'),{recursive:true});await mkdir(join(source,'electron'));await writeFile(join(source,'home','settings.json'),'settings');await writeFile(join(source,'electron','state.json'),'state');await symlink(source,join(source,'home','node_modules','cycle'),process.platform==='win32'?'junction':'dir');await backupData(source,destination);assert.equal(await readFile(join(destination,'home','settings.json'),'utf8'),'settings');assert.equal(await readFile(join(destination,'electron','state.json'),'utf8'),'state');const manifest=JSON.parse(await readFile(join(destination,'backup.json'),'utf8'));assert.ok(manifest.skipped.includes('home/node_modules'));}finally{await rm(root,{recursive:true,force:true});}
});
