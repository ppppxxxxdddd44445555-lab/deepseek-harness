// Repack a plugin archive with exact runtime declarations; no version exemptions.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync, readFileSync, writeFileSync, statSync, readdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename, dirname } from 'node:path';

const runtime = '0.2.1-alpha.4';
const source = process.argv[2]; // e:/codex项目/.../dist/local-dsh-listing-agent-0.2.0.tgz
const pluginsDir = 'e:/deepseek-harness/plugins';
const name = basename(source).replace(/\.tgz$/, ''); // local-dsh-listing-agent-0.2.0
const work = mkdtempSync(join(tmpdir(), 'dsh-repack-'));
const extractDir = join(work, 'x');
rmSync(extractDir, { recursive: true, force: true });
execFileSync('tar', ['-xzf', source, '-C', work]);
// npm archives contain a single package/ root
const entries = readdirSync(work).filter(entry => entry !== 'x');
if (entries.length !== 1) throw new Error(`unexpected archive layout: ${entries.join()}`);
const pkgDir = join(work, entries[0]);
const manifestPath = join(pkgDir, 'package.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.version = `${manifest.version}+dsh.${runtime}`;
manifest.engines.dsh = runtime;
for (const key of Object.keys(manifest.peerDependencies ?? {})) manifest.peerDependencies[key] = runtime;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

const compatibleName = `${name}-dsh-${runtime}.tgz`;
const compatiblePath = join(pluginsDir, 'compatible', compatibleName);
execFileSync('tar', ['-czf', compatiblePath, '-C', work, entries[0]]);
const bytes = readFileSync(compatiblePath);
const sha256 = createHash('sha256').update(bytes).digest('hex');

const rootCopy = join(pluginsDir, basename(source));
copyFileSync(source, rootCopy);

const catalogPath = join(pluginsDir, 'installation.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const entry = catalog.plugins.find(plugin => plugin.name === manifest.name);
if (!entry) throw new Error(`catalog entry missing for ${manifest.name}`);
const stale = [...new Set([
  join(pluginsDir, entry.archive),
  join(pluginsDir, `local-dsh-listing-agent-0.1.1.tgz`),
  join(pluginsDir, 'compatible', `local-dsh-listing-agent-0.1.1-dsh-${runtime}.tgz`),
])].filter(path => basename(path) !== basename(source) && basename(path) !== compatibleName && statSync(path, { throwIfNoEntry: false }));
for (const path of stale) rmSync(path, { force: true });
entry.version = manifest.version;
entry.archive = `compatible/${compatibleName}`;
entry.sha256 = sha256;
writeFileSync(catalogPath, JSON.stringify(catalog, null, 1) + '\n');
console.log(JSON.stringify({ name: manifest.name, version: entry.version, archive: entry.archive, sha256, removed: stale.map(path => basename(path)) }, null, 2));
