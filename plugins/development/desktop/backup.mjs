import {readdir,mkdir,copyFile,writeFile,lstat} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';

/** Copy cold user data only. Dependencies and junctions are restored by the plugin manager. */
export async function backupData(source,destination){
 source=resolve(source);destination=resolve(destination);
 if(!relative(source,destination).startsWith('..'))throw Error('Backup destination must be outside the active data directory.');
 await mkdir(destination,{recursive:false});const skipped=[];
 async function copy(path,target,label){
  const stat=await lstat(path).catch(e=>{if(e.code==='ENOENT')return null;throw e;});if(!stat)return;
  if(stat.isSymbolicLink()){skipped.push(label);return;}
  if(stat.isDirectory()){await mkdir(target,{recursive:true});for(const entry of await readdir(path)){const name=label+'/'+entry;if(entry==='node_modules'){skipped.push(name);continue;}await copy(join(path,entry),join(target,entry),name);}}
  else if(stat.isFile())await copyFile(path,target);
 }
 for(const name of ['home','electron'])await copy(join(source,name),join(destination,name),name);
 await writeFile(join(destination,'backup.json'),JSON.stringify({completedAt:new Date().toISOString(),source,skipped,restore:'Stop the development client; restore home and electron together. Recreate plugin dependency links with the desktop plugin CLI.'},null,2)+'\n');
 return destination;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log('Test data backup: '+await backupData(process.argv[2],process.argv[3]));
