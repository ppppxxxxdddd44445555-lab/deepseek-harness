import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { convertLegacy } from '../lib/legacy.js';
const [source, destination] = process.argv.slice(2);
if (!source || !destination) {
  console.error('Usage: node scripts/migrate-prototype.mjs <prototype-snapshot.json> <import.txt>');
  process.exitCode = 1;
} else {
  try {
    if (resolve(source) === resolve(destination)) throw new Error('输出路径不能覆盖原快照。');
    const output = convertLegacy(await readFile(source, 'utf8'));
    await writeFile(destination, output, { encoding: 'utf8', flag: 'wx' });
    console.log('迁移文本已创建。请在插件中手动导入 TXT，并核实其中的产品资料。');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
