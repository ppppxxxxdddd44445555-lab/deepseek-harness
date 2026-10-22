/** Build both ERP implementations and the browser directly from their maintained modules. */
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {importDependency, requireDependency, nodePaths} from './dependencies.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/**
 * Build ERP without loading a retained runtime archive.
 * @param outputDirectory Absolute directory for the generated runtime files.
 * @returns Completion after the Host, mock adapter, entry and Client have been written.
 */
export async function buildErp(outputDirectory = join(root, 'lib')) {
  const {build} = await importDependency('esbuild');
  await mkdir(outputDirectory, {recursive: true});
  const common = {absWorkingDir: root, bundle: true, format: 'esm', nodePaths, charset: 'utf8', minify: false};
  await build({...common, entryPoints: ['src/host/index.mjs'], platform: 'node', target: 'node22',
    outfile: join(outputDirectory, 'index.js'), external: ['@deepseek-ai/schemastery', '@deepseek-ai/dsh-storage-domain', '@deepseek-ai/dsh-tools', '@deepseek-ai/dsh-credentials']});
  await build({...common, entryPoints: ['src/host/development.mjs'], platform: 'node', target: 'node22',
    outfile: join(outputDirectory, 'shared-mock.js'), external: ['@deepseek-ai/*']});
  await writeFile(join(outputDirectory, 'entry.js'), await readFile(new URL('../src/entry.mjs', import.meta.url)));
  await build({...common, entryPoints: ['src/client-entry.jsx'], format: 'cjs', platform: 'browser', target: 'chrome120',
    outfile: join(outputDirectory, 'client.js'), external: ['react'], loader: {'.css': 'text'},
    banner: {js: 'window.__ModuleLoader__.load({ id: "@local/dsh-erp", factory(require) { const module = { exports: {} }; const exports = module.exports;'},
    footer: {js: 'return module.exports; }});'}});
  for (const [name, license, output] of [['zod', 'LICENSE', 'zod-LICENSE'], ['jsbarcode', 'MIT-LICENSE.txt', 'jsbarcode-LICENSE']]) {
    await writeFile(join(outputDirectory, output), await readFile(join(dirname(requireDependency.resolve(name + '/package.json')), license)));
  }
}
