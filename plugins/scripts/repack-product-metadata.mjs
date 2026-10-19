/** Repack pinned plugin display metadata while retaining every runtime and legal file byte. */
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as tar from 'tar';

const plugins = fileURLToPath(new URL('../', import.meta.url));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

/** Read regular package files after rejecting links, traversal and duplicate names. */
export async function readMetadataArchive(file) {
  const files = new Map();
  await tar.t({ file, strict: true, onReadEntry(entry) {
    if (!entry.path.startsWith('package/') || entry.path.split('/').includes('..')
      || !['File', 'Directory'].includes(entry.type)) throw new Error('Unexpected package entry: ' + entry.path);
    if (entry.type !== 'File') return;
    if (files.has(entry.path)) throw new Error('Duplicate package entry: ' + entry.path);
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
  } });
  return files;
}

/**
 * Build one metadata-only archive and compare all entries with the pinned baseline.
 * @param specification - Exact baseline, replacement version and localized display fields.
 * @param options - Output directory; the installed profile is never edited.
 * @returns Installation record and complete changed/added file inventory.
 */
export async function repackProductMetadata(specification, { outputDirectory = plugins } = {}) {
  const baseline = join(plugins, specification.archive);
  if (digest(await readFile(baseline)) !== specification.sha256) throw new Error('Baseline SHA256 differs: ' + specification.name);
  const before = await readMetadataArchive(baseline);
  const manifest = JSON.parse(before.get('package/package.json'));
  if (manifest.name !== specification.name || typeof manifest.exports !== 'object' || manifest.exports === null) {
    throw new Error('Unexpected metadata manifest: ' + specification.name);
  }
  manifest.version = specification.version;
  manifest.description = specification.description;
  manifest.exports['./locale/*.json'] = './locale/*.json';
  if (!Array.isArray(manifest.files)) throw new Error('Missing package file allowlist: ' + specification.name);
  if (!manifest.files.includes('locale')) manifest.files.push('locale');
  const changed = new Map([['package/package.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n')]]);
  for (const [language, meta] of Object.entries(specification.locales)) {
    if (!['en', 'zh'].includes(language) || typeof meta.title !== 'string' || typeof meta.description !== 'string') {
      throw new Error('Unexpected display metadata: ' + language);
    }
    const name = 'package/locale/' + language + '.json';
    const dictionary = before.has(name) ? JSON.parse(before.get(name)) : {};
    dictionary.meta = meta;
    changed.set(name, Buffer.from(JSON.stringify(dictionary, null, 2) + '\n'));
  }
  await mkdir(outputDirectory, { recursive: true });
  const staging = await mkdtemp(join(outputDirectory, '.olda-metadata-stage-'));
  const archive = specification.name.replace(/^@/, '').replaceAll('/', '-') + '-' + specification.version + '.tgz';
  const output = join(outputDirectory, archive);
  try {
    await tar.x({ file: baseline, cwd: staging, strict: true });
    await mkdir(join(staging, 'package/locale'), { recursive: true });
    for (const [path, bytes] of changed) await writeFile(join(staging, path), bytes);
    await tar.c({ file: output, cwd: staging, portable: true, mtime: new Date(0), gzip: { mtime: 0 }, strict: true }, ['package']);
    const after = await readMetadataArchive(output);
    const expected = new Map([...before, ...changed]);
    if (after.size !== expected.size) throw new Error('Package inventory differs: ' + specification.name);
    for (const [path, bytes] of expected) {
      if (!after.get(path)?.equals(bytes)) throw new Error('Unexpected package file change: ' + path);
    }
    return { name: specification.name, version: specification.version, archive,
      sha256: digest(await readFile(output)), baselineArchive: specification.archive, baselineSha256: specification.sha256,
      changedFiles: [...changed.keys()].filter(path => before.has(path)).sort(),
      addedFiles: [...changed.keys()].filter(path => !before.has(path)).sort(),
      preservedFiles: [...before.keys()].filter(path => !changed.has(path)).length };
  } finally {
    const target = resolve(staging);
    if (!target.startsWith(resolve(outputDirectory) + sep) || !target.split(sep).at(-1).startsWith('.olda-metadata-stage-')) {
      throw new Error('Unexpected metadata staging directory');
    }
    await rm(target, { recursive: true, force: true });
  }
}

async function main() {
  const specifications = JSON.parse(await readFile(new URL('../product-metadata.json', import.meta.url), 'utf8'));
  const records = [];
  for (const specification of specifications.plugins) records.push(await repackProductMetadata(specification));
  await writeFile(new URL('../product-metadata-packages.json', import.meta.url), JSON.stringify({ plugins: records }, null, 2) + '\n');
  const catalogPath = new URL('../installation.json', import.meta.url);
  const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
  for (const record of records) {
    const index = catalog.plugins.findIndex(item => item.name === record.name);
    if (index < 0) throw new Error('Missing installation entry: ' + record.name);
    const { name, version, archive, sha256 } = record;
    catalog.plugins[index] = { name, version, archive, sha256 };
  }
  await writeFile(catalogPath, JSON.stringify(catalog, null, 1) + '\n');
  console.log(JSON.stringify({ plugins: records }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
