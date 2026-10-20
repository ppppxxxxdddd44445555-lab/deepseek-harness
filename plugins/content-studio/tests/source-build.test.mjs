/** Rebuilding the renderer retains the current native controls and shared-product integration. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, mkdir, copyFile, appendFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {buildClient} from '../scripts/build-client.mjs';

test('clean Studio renderer rebuild matches the maintained client artifact', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'olda-studio-source-'));
  try {
    const output = join(directory, 'client.js');
    const source = join(directory, 'source');
    await mkdir(source);
    for (const name of ['prototype-source.html', 'controller.mjs', 'actions.mjs', 'mount.mjs', 'entry.mjs']) {
      await copyFile(new URL('../src/client/' + name, import.meta.url), join(source, name));
    }
    await buildClient(output, source);
    const actual = await readFile(output);
    const expected = await readFile(new URL('../client.js', import.meta.url));
    let difference = 0;
    while (difference < actual.length && actual[difference] === expected[difference]) difference++;
    assert.ok(actual.equals(expected), JSON.stringify({difference,
      actual: actual.subarray(Math.max(0, difference - 80), difference + 160).toString(),
      expected: expected.subarray(Math.max(0, difference - 80), difference + 160).toString()}));
    await appendFile(join(source, 'controller.mjs'), '\nconst sourceRebuildMarker = "studio-source-edit-propagates";\n');
    await buildClient(output, source);
    assert.ok((await readFile(output, 'utf8')).includes('studio-source-edit-propagates'));
  } finally {
    assert.equal(dirname(directory), tmpdir());
    await rm(directory, {recursive: true, force: true});
  }
});
