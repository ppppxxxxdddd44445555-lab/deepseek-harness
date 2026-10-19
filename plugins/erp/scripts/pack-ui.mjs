/** Package the browser update over the pinned release while retaining its Host bytes and configuration. */
import {readFile,writeFile,mkdir,mkdtemp,copyFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,resolve,sep} from 'node:path';
import './build-client.mjs';

const repository=fileURLToPath(new URL('../../../',import.meta.url));
const source=fileURLToPath(new URL('../',import.meta.url));
const baseline=join(repository,'plugins/local-dsh-erp-1.0.0.tgz');
const digest=createHash('sha256').update(await readFile(baseline)).digest('hex');
if(digest!=='7fce02ab09c74ca56d5d58f3c020d2c9e98890cd31c72b17370618df57605276')throw Error('ERP baseline archive does not match the pinned release');
const entries=execFileSync('tar',['-tzf',baseline],{encoding:'utf8'}).trim().split(/\r?\n/);
if(entries.some(name=>!name.startsWith('package/')||name.split('/').includes('..')))throw Error('ERP baseline contains an unexpected archive path');
const artifacts=join(repository,'.artifacts');
await mkdir(artifacts,{recursive:true});
const staging=await mkdtemp(join(artifacts,'olda-erp-release-'));
try{
 execFileSync('tar',['-xzf',baseline,'-C',staging]);
 const directory=join(staging,'package');
 const manifest=JSON.parse(await readFile(join(directory,'package.json'),'utf8'));
 manifest.version='1.0.1-olda.2';
 manifest.engines.dsh='0.2.1-alpha.4';
 const maintained=JSON.parse(await readFile(join(source,'package.json'),'utf8'));
 manifest.peerDependencies=maintained.peerDependencies;
 manifest.peerDependenciesMeta=maintained.peerDependenciesMeta;
 manifest.files=[...new Set([...manifest.files,'ui'])];
 await writeFile(join(directory,'package.json'),JSON.stringify(manifest,null,2)+'\n');
 await copyFile(join(source,'lib/client.js'),join(directory,'lib/client.js'));
 await mkdir(join(directory,'ui'),{recursive:true});
 for(const name of ['README.md','README.zh.md'])await copyFile(join(source,'ui',name),join(directory,'ui',name));
 const output=join(repository,'plugins/local-dsh-erp-'+manifest.version+'.tgz');
 execFileSync('tar',['-czf',output,'-C',staging,'package']);
 const before=execFileSync('tar',['-xOf',baseline,'package/lib/index.js'],{maxBuffer:16*1024*1024});
 const after=execFileSync('tar',['-xOf',output,'package/lib/index.js'],{maxBuffer:16*1024*1024});
 if(!before.equals(after))throw Error('ERP Host changed while packaging the UI release');
 console.log('Packaged '+output+'; Host implementation retained.');
 manifest.version='1.0.0+dsh.0.2.1-alpha.4';
 await writeFile(join(directory,'package.json'),JSON.stringify(manifest,null,2)+'\n');
 await writeFile(join(directory,'lib/client.js'),execFileSync('tar',['-xOf',baseline,'package/lib/client.js'],{maxBuffer:16*1024*1024}));
 execFileSync('tar',['-czf',join(repository,'plugins/local-dsh-erp-'+manifest.version+'.tgz'),'-C',staging,'package']);
 console.log('Packaged the original UI for rollback on the current DSH version.');
}finally{
 const target=resolve(staging);
 if(!target.startsWith(resolve(artifacts)+sep)||!target.split(sep).at(-1).startsWith('olda-erp-release-'))throw Error('Unexpected ERP package staging path');
 await rm(target,{recursive:true,force:true});
}
