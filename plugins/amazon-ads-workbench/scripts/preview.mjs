import { createServer } from 'node:http';
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { AdsService } from '../lib/service.mjs';
import { createRpcHandler } from '../lib/bridge.mjs';
import { makeOfflinePreview } from './offline.mjs';
const root = new URL('../', import.meta.url), output = new URL('output/preview/', root);
await mkdir(output, { recursive: true });
await build({ entryPoints: [fileURLToPath(new URL('ui/preview.jsx', root))], bundle: true,
  outfile: fileURLToPath(new URL('runtime.js', output)), format: 'iife', platform: 'browser', minify: true });
const themeSource = await readFile(new URL('../../.reference/dsh/node_modules/@deepseek-ai/dsh-client-ui-theme/lib/client.js', import.meta.url), 'utf8');
const themeMatch = themeSource.match(/var design_platform_css_default = ("(?:[^"\\]|\\.)*");/);
if (!themeMatch) throw new Error('Installed DSH theme contract not found');
await writeFile(new URL('host-theme.css', output), JSON.parse(themeMatch[1]));
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DSH 亚马逊广告 · 可交互原型</title><link rel="stylesheet" href="/host-theme.css"><style>
html,body{height:100%;margin:0;font-family:system-ui,"Microsoft YaHei",sans-serif}body{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}
.preview-bar{height:34px;box-sizing:border-box;padding:0 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-l2);font-size:10px;color:var(--dsw-alias-label-secondary)}
.preview-bar label{margin-left:10px}.preview-bar select{font:inherit;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l3);border-radius:3px;padding:2px 5px}#app{height:calc(100% - 34px)}
</style></head><body><div class="preview-bar"><span>DSH / 本地可交互原型 · 示例数据</span><div><label>外观 <select id="preview-theme" aria-label="外观"><option value="light">浅色</option><option value="dark">深色</option></select></label><label>语言 <select id="preview-language" aria-label="语言"><option value="zh">中文</option><option value="en">English</option></select></label></div></div><div id="app"></div><script src="/runtime.js"></script><script src="/client.js"></script></body></html>`;
await writeFile(new URL('index.html', output), html);
const offline = makeOfflinePreview(html, JSON.parse(themeMatch[1]), await readFile(new URL('runtime.js', output), 'utf8'), await readFile(new URL('client.js', root), 'utf8'));
await writeFile(new URL('../../output/amazon-ads-prototype/广告工作台-可交互原型.html', import.meta.url), offline);
if (process.argv.includes('--export-only')) { console.log('Exported offline prototype HTML.'); process.exit(0); }
const service = new AdsService({ mode: process.env.DSH_ADS_PREVIEW_MODE === 'empty' ? 'empty' : 'demo' });
const rpcHandler = createRpcHandler((action, args, caller) => service.dispatch(action, args, caller));
const assets = { '/': ['index.html', 'text/html'], '/runtime.js': ['runtime.js', 'text/javascript'], '/host-theme.css': ['host-theme.css', 'text/css'] };
const server = createServer(async (req, res) => {
  try {
    if (req.url === '/api/amazon-ads-workbench') {
      // Local prototype has no authentication; keep it loopback-only and same-origin.
      const origin = req.headers.origin;
      if (origin && origin !== 'http://' + req.headers.host) { res.writeHead(403); res.end(); return; }
      let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 65536) { res.writeHead(413); res.end(); return; } }
      const response = await rpcHandler(new Request('http://127.0.0.1/api/amazon-ads-workbench', { method: req.method, headers: req.headers, ...(req.method === 'POST' ? { body } : {}) }));
      res.writeHead(response.status, Object.fromEntries(response.headers)); res.end(await response.text()); return;
    }
    if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const asset = assets[req.url];
    if (!asset && req.url !== '/client.js') { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': req.url === '/client.js' ? 'text/javascript' : asset[1] + ';charset=utf-8', 'cache-control': 'no-store' });
    res.end(await readFile(req.url === '/client.js' ? new URL('client.js', root) : new URL(asset[0], output)));
  } catch (error) { console.error(error.message); if (!res.headersSent) res.writeHead(500); res.end('Preview failure'); }
});
const port = Number(process.env.DSH_ADS_PREVIEW_PORT || 4318);
server.listen(port, '127.0.0.1', () => console.log('Prototype ready at http://127.0.0.1:' + port));
