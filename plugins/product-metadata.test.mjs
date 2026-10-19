import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { readMetadataArchive, repackProductMetadata } from './scripts/repack-product-metadata.mjs';

const specifications = JSON.parse(await readFile(new URL('./product-metadata.json', import.meta.url), 'utf8'));

test('branded plugin metadata preserves runtime, configuration, copyright and every other file byte', async t => {
  const outputDirectory = await mkdtemp(join(tmpdir(), 'olda-plugin-meta-'));
  t.after(() => rm(outputDirectory, { recursive: true, force: true }));
  for (const specification of specifications.plugins) {
    const record = await repackProductMetadata(specification, { outputDirectory });
    const before = await readMetadataArchive(fileURLToPath(new URL(specification.archive, import.meta.url)));
    const after = await readMetadataArchive(join(outputDirectory, record.archive));
    const manifest = JSON.parse(after.get('package/package.json'));
    const oldManifest = JSON.parse(before.get('package/package.json'));
    assert.equal(manifest.description, specification.description);
    assert.equal(manifest.version, specification.version);
    assert.equal(manifest.exports['./locale/*.json'], './locale/*.json');
    const restored = structuredClone(manifest);
    restored.version = oldManifest.version;
    restored.description = oldManifest.description;
    restored.exports = oldManifest.exports;
    restored.files = oldManifest.files;
    assert.deepEqual(restored, oldManifest, specification.name + ' leaves all other manifest fields unchanged');
    const allowed = new Set(['package/package.json', 'package/locale/zh.json', 'package/locale/en.json']);
    for (const [path, bytes] of before) {
      if (!allowed.has(path)) assert.deepEqual(after.get(path), bytes, specification.name + ': ' + path);
    }
    assert.deepEqual([...after.keys()].filter(path => !before.has(path)).sort(), record.addedFiles);
    for (const language of ['zh', 'en']) {
      const path = 'package/locale/' + language + '.json';
      const dictionary = JSON.parse(after.get(path));
      assert.deepEqual(dictionary.meta, specification.locales[language]);
      assert.doesNotMatch(JSON.stringify(dictionary.meta), /DeepSeek Harness|\bDSH\b/);
      if (before.has(path)) {
        const previous = JSON.parse(before.get(path));
        delete dictionary.meta;
        delete previous.meta;
        assert.deepEqual(dictionary, previous, 'existing runtime locale keys are retained');
      }
    }
    const repeated = await repackProductMetadata(specification, { outputDirectory });
    assert.equal(repeated.sha256, record.sha256, 'unchanged metadata inputs produce the same archive');
  }
});

test('changed baseline bytes are rejected before producing any archive', async t => {
  const outputDirectory = await mkdtemp(join(tmpdir(), 'olda-plugin-meta-reject-'));
  t.after(() => rm(outputDirectory, { recursive: true, force: true }));
  await assert.rejects(repackProductMetadata({ ...specifications.plugins[0], sha256: '0'.repeat(64) }, { outputDirectory }), /SHA256/);
  assert.deepEqual(await readdir(outputDirectory), []);
});
