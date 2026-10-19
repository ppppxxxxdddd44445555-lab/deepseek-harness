/** Package the pinned project plugin with ecommerce template creation and locale data. */
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as tar from 'tar';
import { patchProjectTemplates } from '../src/project-templates.mjs';

const repository = fileURLToPath(new URL('../../../', import.meta.url));
const baseline = join(repository, 'plugins/local-dsh-project-center-0.1.3-olda.1+dsh.0.2.1-alpha.4.tgz');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
if (digest(await readFile(baseline)) !== '1693b5d6d5accdf5e004d1b047f7001093e3b0250e383f8a0fb5045faeba0a5d') throw new Error('Project baseline digest differs');
const files = new Map();
await tar.t({ file: baseline, strict: true, onReadEntry(entry) {
  if (!entry.path.startsWith('package/') || entry.path.includes('\\') || entry.path.split('/').includes('..') || !['File', 'Directory'].includes(entry.type)) throw new Error('Unsupported project archive entry');
  if (entry.type === 'Directory') return;
  if (files.has(entry.path)) throw new Error('Duplicate project archive entry');
  const chunks = [];
  entry.on('data', chunk => chunks.push(chunk));
  entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
} });
const patched = patchProjectTemplates(files);
const manifest = JSON.parse(files.get('package/package.json'));
if (manifest.name !== '@local/dsh-project-center') throw new Error('Project package name differs');
manifest.version = '0.1.3-olda.2+dsh.0.2.1-alpha.4';
patched.set('package/package.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
new vm.Script(patched.get('package/client.js').toString('utf8'));
const changed = [...patched].filter(([name, bytes]) => !bytes.equals(files.get(name))).map(([name]) => name).sort();
const expected = ['package/client.js', 'package/lib/service.js', 'package/locale/en.json', 'package/locale/zh.json', 'package/package.json'];
if (JSON.stringify(changed) !== JSON.stringify(expected)) throw new Error('Unexpected project package changes');
const buildRoot = join(repository, '.dsh-build/project-templates');
await mkdir(buildRoot, { recursive: true });
const stage = await mkdtemp(join(buildRoot, 'stage-'));
for (const [name, bytes] of patched) {
  const target = resolve(stage, name);
  if (!target.startsWith(stage + sep)) throw new Error('Project archive escaped stage');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
}
const archive = join(repository, 'plugins/local-dsh-project-center-' + manifest.version + '.tgz');
await tar.c({ file: archive, cwd: stage, gzip: true, portable: true, mtime: new Date(0), strict: true }, ['package']);
const report = { archive, baseline, version: manifest.version, changed, stage, sha256: digest(await readFile(archive)) };
await writeFile(join(buildRoot, 'package-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ archive, version: manifest.version, changed }));
