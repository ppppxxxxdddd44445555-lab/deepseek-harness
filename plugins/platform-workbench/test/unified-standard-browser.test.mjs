import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const url = process.env.DSH_PLATFORM_TEST_URL;
test('Standard runs without preset controls in the composer and both settings surfaces', { skip: !url, timeout: 60000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 960 }, locale: 'zh-CN' });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.getByRole('button', { name: '切换业务平台', exact: true }).click();
    await page.getByRole('menuitem', { name: /^亚马逊 Amazon / }).click();
    await page.locator('.ecw-home [role="textbox"]').waitFor();
    assert.equal(await page.getByRole('button', { name: '标准模式', exact: true }).count(), 0);
    if (process.env.OLDA_UI_CAPTURE_DIR) {
      await mkdir(process.env.OLDA_UI_CAPTURE_DIR, { recursive: true });
      await page.screenshot({ path: join(process.env.OLDA_UI_CAPTURE_DIR, 'unified-standard-composer.png'), animations: 'disabled' });
    }
    await page.getByRole('button', { name: '设置', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Agent 预设', exact: true }).count(), 0);
    await page.getByRole('button', { name: '内置插件', exact: true }).click();
    await page.getByRole('searchbox', { name: '搜索插件', exact: true }).waitFor();
    const standard = page.locator('[data-plugin-scope="preset"][data-preset-id="standard"]');
    await standard.waitFor();
    assert.equal(await page.locator('[data-plugin-scope="preset"]').count(), 1);
    assert.equal(await page.getByRole('button', { name: '选择要查看的 Agent 预设', exact: true }).count(), 0);
    assert.equal(await standard.getByRole('alert').count(), 0);
    assert.doesNotMatch(await standard.innerText(), /presetStandardName|Invalid config|加载失败/);
    assert.ok(await standard.locator('li').count() > 10);
    await standard.getByText('tool-presentation', { exact: true }).waitFor();
    if (process.env.OLDA_UI_CAPTURE_DIR) {
      await mkdir(process.env.OLDA_UI_CAPTURE_DIR, { recursive: true });
      await page.screenshot({ path: join(process.env.OLDA_UI_CAPTURE_DIR, 'unified-standard-settings.png'), animations: 'disabled' });
    }
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
