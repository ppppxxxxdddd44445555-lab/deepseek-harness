import { build } from 'esbuild';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const result = await build({ entryPoints: [fileURLToPath(new URL('ui/entry.jsx', root))], bundle: true,
  write: false, format: 'cjs', platform: 'browser', external: ['react'], jsx: 'transform', loader: { '.css': 'text', '.png': 'dataurl' }, minify: false });
await writeFile(new URL('client.js', root), 'window.__ModuleLoader__.load({id:"@local/dsh-amazon-ads-workbench",factory(require){\n' +
  'var module={exports:{}};var exports=module.exports;\n' + result.outputFiles[0].text + '\nreturn module.exports.default;\n}});\n');
await mkdir(new URL('locale/', root), { recursive: true });
for (const language of ['zh', 'en']) await writeFile(new URL('locale/' + language + '.json', root),
  JSON.stringify({ title: language === 'zh' ? '亚马逊广告工作台' : 'Amazon Ads Workbench',
    description: language === 'zh' ? 'SP广告管理、报表下载和临时AI。支持示例与授权账户，真实写入默认关闭。' : 'SP management, report exports and temporary AI. Demo and authorized accounts; live writes disabled by default.' }, null, 2) + '\n');
console.log('Built client.js from the shared UI entry; React is supplied by DSH.');
