/** Prepare the app-local skill-manager isolation layer without touching shared skills. */
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as tar from 'tar';
import { patchSkillIsolation } from '../src/skill-isolation.mjs';

const repository = fileURLToPath(new URL('../../../', import.meta.url));
const baseline = join(repository, 'plugins/local-dsh-skill-manager-1.0.0-olda.1+dsh.0.2.1-alpha.4.tgz');
const digest = value => createHash('sha256').update(value).digest('hex');
if (digest(await readFile(baseline)) !== '80429d807716038ea01e30bd141f68d49dc06f02c71a6d938f83a1f5b811e458') throw new Error('Skill manager baseline differs');
const files = new Map();
await tar.t({ file: baseline, strict: true, onReadEntry(entry) {
  if (!entry.path.startsWith('package/') || entry.path.includes('\\') || entry.path.split('/').includes('..') || !['File', 'Directory'].includes(entry.type)) throw new Error('Unsupported skill-manager entry');
  if (entry.type === 'Directory') return;
  if (files.has(entry.path)) throw new Error('Duplicate skill-manager entry');
  const chunks = [];
  entry.on('data', chunk => chunks.push(chunk));
  entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
} });
const before = new Map(files);
files.set('package/lib/registry.js', Buffer.from(patchSkillIsolation(files.get('package/lib/registry.js').toString('utf8'))));
const patch = files.get('package/cordis.patch.yml').toString('utf8');
const row = "      name: '@local/dsh-skill-manager/registry'";
if (patch.split(row).length !== 2) throw new Error('Skill manager registry row differs');
files.set('package/cordis.patch.yml', Buffer.from(patch.replace(row, row + '\n      config:\n        includeOriginalSkills: false')));
const manifest = JSON.parse(files.get('package/package.json'));
manifest.version = '1.0.0-olda.2+dsh.0.2.1-alpha.4';
files.set('package/package.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
const changed = [...files].filter(([name, bytes]) => !bytes.equals(before.get(name))).map(([name]) => name).sort();
if (JSON.stringify(changed) !== JSON.stringify(['package/cordis.patch.yml', 'package/lib/registry.js', 'package/package.json'])) throw new Error('Unexpected skill-manager changes');
const buildRoot = join(repository, '.dsh-build/skill-removal');
await mkdir(buildRoot, { recursive: true });
const stage = await mkdtemp(join(buildRoot, 'stage-'));
for (const [name, bytes] of files) {
  const target = resolve(stage, name);
  if (!target.startsWith(stage + sep)) throw new Error('Skill-manager entry escaped staging');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);
}
const archive = join(repository, 'plugins/local-dsh-skill-manager-' + manifest.version + '.tgz');
await tar.c({ file: archive, cwd: stage, portable: true, gzip: true, mtime: new Date(0), strict: true }, ['package']);
const report = { archive, stage, changed, sha256: digest(await readFile(archive)) };
await writeFile(join(buildRoot, 'package-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
