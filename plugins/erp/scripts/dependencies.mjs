// Prefer the source project's npm dependencies. Workspace fallback is only for
// the current offline authoring environment; it is not a runtime dependency.
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {dirname,join,delimiter} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
export const nodePaths=[join(root,'node_modules'),join(root,'../../node_modules')];
if(process.env.DSH_PLUGIN_DEPENDENCIES)nodePaths.push(...process.env.DSH_PLUGIN_DEPENDENCIES.split(delimiter));
if(existsSync(join(root,'.build/vendor/node_modules')))nodePaths.push(join(root,'.build/vendor/node_modules'));
for(let directory=dirname(root),i=0;i<4;i++,directory=dirname(directory)){
 const candidate=join(directory,'warehouse-system','node_modules');
 if(existsSync(candidate)&&!nodePaths.includes(candidate))nodePaths.push(candidate);
}
const resolvers=nodePaths.map(p=>createRequire(join(dirname(p),'package.json')));
function resolve(name){let cause;for(const r of resolvers)try{return r.resolve(name);}catch(e){cause=e;}throw cause;}
export const requireDependency=Object.assign(name=>{let cause;for(const r of resolvers)try{return r(name);}catch(e){cause=e;}throw cause;},{resolve});
export const importDependency=name=>import(pathToFileURL(resolve(name)).href);
