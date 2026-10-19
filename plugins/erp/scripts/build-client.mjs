/** Build the ERP browser entry without rebuilding its installed Host implementation. */
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {importDependency,nodePaths} from './dependencies.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const {build}=await importDependency('esbuild');
await mkdir(new URL('../lib/',import.meta.url),{recursive:true});
await build({absWorkingDir:root,entryPoints:['src/client-entry.jsx'],bundle:true,platform:'browser',format:'cjs',outfile:'lib/client.js',nodePaths,external:['react'],loader:{'.css':'text'},target:'chrome120',charset:'utf8',minify:false,banner:{js:'window.__ModuleLoader__.load({ id: "@local/dsh-erp", factory(require) { const module = { exports: {} }; const exports = module.exports;'},footer:{js:'return module.exports; }});'}});
console.log('Built ERP browser entry.');
