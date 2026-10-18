import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = new URL('../', import.meta.url);
async function walk(dir) {
  const files = [];
  for (const name of await readdir(dir)) {
    if (['node_modules', '.runtime'].includes(name)) continue;
    const path = new URL(name, dir);
    if ((await stat(path)).isDirectory()) files.push(...await walk(new URL(name + '/', dir)));
    else if (/\.(?:m?js)$/.test(name)) files.push(path);
  }
  return files;
}
const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
for (const target of Object.values(manifest.exports)) await stat(new URL(target, root));
await stat(new URL(manifest.dsh.bundle.patch, root));
for (const file of await walk(root)) {
  const result = spawnSync(process.execPath, ['--check', fileURLToPath(file)], { encoding: 'utf8' });
  if (result.status !== 0) { process.stderr.write(result.stderr); process.exit(1); }
}
for (const locale of ['zh', 'en']) JSON.parse(await readFile(new URL(`locale/${locale}.json`, root), 'utf8'));
console.log('JavaScript syntax, exports, patch target and locale JSON checked.');
