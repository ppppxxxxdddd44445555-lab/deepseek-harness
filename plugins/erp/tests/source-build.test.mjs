/** Source builds retain the released browser and storage definitions in a clean output directory. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {buildErp} from '../scripts/source-build.mjs';
import {readMetadataArchive} from '../../scripts/repack-product-metadata.mjs';

test('clean ERP source build retains released behavior and durable tables', async () => {
  const output = await mkdtemp(join(tmpdir(), 'olda-erp-source-'));
  try {
    await buildErp(output);
    const baseline = await readMetadataArchive(fileURLToPath(new URL('../../local-dsh-erp-1.0.1-olda.6+dsh.0.3.0-beta.1.tgz', import.meta.url)));
    const dependency = createRequire(new URL('../package.json', import.meta.url));
    const {transform} = dependency('esbuild');
    const normalize = code => {
      const styles = /var olda_default = (["'])(?:\\.|(?!\1)[^\\])*\1;/g;
      assert.equal([...code.matchAll(styles)].length, 1);
      return transform(code.replace(styles, 'var olda_default = "styles-verified-in-browser";').replaceAll('../../.dsh-local/profiles/web/node_modules/jsbarcode/', '../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/'), {minifyWhitespace: true, minifySyntax: true, legalComments: 'none'}).then(result => result.code);
    };
    const actualClient = await normalize(await readFile(join(output, 'client.js'), 'utf8'));
    const releasedClient = await normalize(baseline.get('package/lib/client.js').toString());
    let difference = 0;
    while (difference < actualClient.length && actualClient[difference] === releasedClient[difference]) difference++;
    assert.ok(actualClient === releasedClient, JSON.stringify({difference, actual: actualClient.slice(difference - 80, difference + 180), expected: releasedClient.slice(difference - 80, difference + 180)}));
    const application = createRequire(new URL('../../../apps/cli/package.json', import.meta.url));
    const load = async source => {
      for (const name of ['@deepseek-ai/schemastery', '@deepseek-ai/dsh-storage-domain', '@deepseek-ai/dsh-tools']) {
        source = source.replaceAll(JSON.stringify(name), JSON.stringify(pathToFileURL(application.resolve(name)).href));
      }
      return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
    };
    const released = await load(baseline.get('package/lib/index.js').toString());
    const built = await load(await readFile(join(output, 'index.js'), 'utf8'));
    assert.equal(built.storageSpec.name, released.storageSpec.name);
    assert.equal(built.storageSpec.version, released.storageSpec.version);
    assert.deepEqual(Object.keys(built.storageSpec.tables), Object.keys(released.storageSpec.tables));
    assert.equal(await readFile(join(output, 'entry.js'), 'utf8'), await readFile(new URL('../src/entry.mjs', import.meta.url), 'utf8'));
    assert.ok((await readFile(join(output, 'shared-mock.js'), 'utf8')).includes('createDevelopmentTables'));
  } finally {
    assert.equal(dirname(output), tmpdir());
    await rm(output, {recursive: true, force: true});
  }
});
