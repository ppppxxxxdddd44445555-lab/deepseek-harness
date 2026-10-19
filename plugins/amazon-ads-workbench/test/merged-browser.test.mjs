import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile, mkdir, mkdtemp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = new URL('../', import.meta.url), repo = new URL('../../', root);
const workspaceRequire = createRequire(new URL('node_modules/.pnpm/node_modules/package.json', repo));
const { chromium } = workspaceRequire('playwright');

test('merged browser keeps exports and temporary chat alongside campaign management', async t => {
  const runtime = await build({ entryPoints: [fileURLToPath(new URL('ui/preview.jsx', root))], bundle: true,
    write: false, format: 'iife', platform: 'browser', loader: { '.png': 'dataurl' },
    nodePaths: [fileURLToPath(new URL('node_modules/.pnpm/node_modules', repo))] });
  const client = await readFile(new URL('client.js', root), 'utf8');
  const theme = (await Promise.all(['base.css', 'design-platform.css', 'wordmark.css', 'product/business.css']
    .map(file => readFile(new URL('packages/client/ui-theme/src/styles/' + file, repo), 'utf8')))).join('\n');
  const html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<style>' + theme + '\nhtml,body,#app{margin:0;height:100%;}body{font-family:var(--dsw-font-family,system-ui)}</style>'
    + '<body data-olda-appearance="active"><select id="preview-theme" hidden><option>light</option><option>dark</option></select>'
    + '<select id="preview-language" hidden><option>zh</option><option>en</option></select><div id="app"></div>'
    + '<script>window.__dshAdsOffline=true</script><script src="/runtime.js"></script><script src="/client.js"></script></body></html>';
  const server = createServer((req, res) => {
    res.setHeader('content-type', req.url === '/' ? 'text/html;charset=utf-8' : 'text/javascript;charset=utf-8');
    res.end(req.url === '/runtime.js' ? runtime.outputFiles[0].text : req.url === '/client.js' ? client : html);
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => { server.closeAllConnections(); server.close(error => error ? reject(error) : resolve()); }));
  const browser = await chromium.launch({ headless: true }); t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  await page.locator('.ads-metrics').waitFor();
  assert.equal(await page.locator('.ads-crumb').innerText(), 'OLDA AI / Amazon Ads');
  assert.equal(await page.getByRole('button', { name: '问AI', exact: true }).count(), 0);
  assert.equal(await page.locator('.ads-ai-toggle').count(), 1);
  const parent = new URL('output/merge-verification/', root); await mkdir(parent, { recursive: true });
  const output = pathToFileURL((await mkdtemp(fileURLToPath(new URL('run-', parent)))) + '/');
  console.log('Browser evidence: ' + fileURLToPath(output));
  await page.screenshot({ path: fileURLToPath(new URL('dashboard-light.png', output)), fullPage: true });

  await page.getByRole('button', { name: '下载中心', exact: true }).click();
  await page.locator('.ads-export-studio').waitFor();
  assert.equal(await page.locator('.ads-studio-report').count(), 14);
  await page.getByRole('checkbox', { name: '选择全部报表' }).check();
  await page.getByRole('tab', { name: '数据预览', exact: false }).click();
  assert.ok(await page.locator('[role="tabpanel"] tbody tr').count() > 0);
  await page.screenshot({ path: fileURLToPath(new URL('downloads-light.png', output)), fullPage: true });

  await page.getByRole('button', { name: '广告活动', exact: true }).first().click();
  await page.getByRole('button', { name: /新建广告活动/ }).click();
  await page.getByRole('dialog').waitFor();
  assert.ok((await page.getByRole('dialog').innerText()).includes('广告活动'));
  await page.screenshot({ path: fileURLToPath(new URL('campaign-wizard-light.png', output)), fullPage: true });
  await page.getByRole('dialog').getByRole('button', { name: '关闭', exact: true }).click();
  await page.locator('.ads-ai-toggle').click();
  await page.getByRole('textbox', { name: '请输入问题' }).fill('检查当前广告数据');
  await page.getByRole('button', { name: '发送', exact: true }).click();
  await page.locator('.ads-ai-message[data-role="assistant"]').waitFor();
  await page.locator('.ads-ai-toggle').click(); await page.locator('.ads-ai-toggle').click();
  assert.equal(await page.locator('.ads-ai-message').count(), 0);
  assert.equal(await page.getByRole('textbox', { name: '请输入问题' }).inputValue(), '');
  await page.locator('.ads-ai-toggle').click();
  await page.getByRole('button', { name: '全局看板', exact: true }).click();
  await page.evaluate(() => document.body.setAttribute('data-ds-dark-theme', ''));
  await page.screenshot({ path: fileURLToPath(new URL('dashboard-dark.png', output)), fullPage: true });
  await page.setViewportSize({ width: 480, height: 900 });
  await page.reload(); await page.locator('.ads-metrics').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('button', { name: '下载中心', exact: true }).click();
  await page.locator('.ads-export-studio').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: fileURLToPath(new URL('downloads-mobile.png', output)), fullPage: true });
  assert.deepEqual(errors, []);
});
