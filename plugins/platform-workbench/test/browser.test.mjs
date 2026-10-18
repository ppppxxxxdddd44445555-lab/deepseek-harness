import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const url = process.env.DSH_PLATFORM_TEST_URL;
const captures = process.env.OLDA_UI_CAPTURE_DIR;

test('OLDA home preserves native controls and platform drafts across desktop and mobile layouts', { skip: !url, timeout: 120000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
  try {
    const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const switcher = page.getByRole('button', { name: '切换业务平台', exact: true });
    await switcher.waitFor();
    const nav = page.getByRole('navigation', { name: '当前平台', exact: true });
    const composer = page.locator('.ecw-home [role="textbox"]');
    const openHome = async platform => {
      await switcher.click();
      await page.getByRole('menuitem', { name: platform === 'amazon' ? /^Amazon / : /^TikTok Shop / }).click();
      await page.locator(`section[data-platform-workbench="${platform}"]`).waitFor();
      await page.getByRole('heading', { name: '今天想推进什么工作？', exact: true }).waitFor();
      await composer.waitFor();
    };
    const capture = async name => {
      if (!captures) return;
      await mkdir(captures, { recursive: true });
      await page.screenshot({ path: join(captures, name), animations: 'disabled' });
    };
    const theme = async name => {
      await page.getByRole('button', { name: '设置', exact: true }).click();
      await page.getByRole('button', { name: '通用设置', exact: true }).click();
      await page.getByRole('button', { name, exact: true }).click();
      await page.getByRole('button', { name: '关闭', exact: true }).click();
    };

    const configUrl = new URL('api/platform-workbench-config', url).href;
    assert.equal((await page.request.get(configUrl)).status(), 200);
    const anonymous = await browser.newContext();
    try { assert.equal((await anonymous.request.get(configUrl)).status(), 401); }
    finally { await anonymous.close(); }

    await openHome('tiktok');
    assert.equal(await nav.getByRole('button', { name: 'AI 对话', exact: true }).count(), 1);
    assert.equal(await nav.getByRole('button', { name: '市场分析', exact: true }).count(), 0);
    assert.equal(await nav.getByRole('button', { name: '内容工作室', exact: true }).count(), 1);
    assert.equal(await page.getByRole('button', { name: '发送消息', exact: true }).count(), 1);
    const tiktokDraft = await composer.innerText();
    await composer.fill('TK navigation draft');
    await nav.getByRole('button', { name: '内容工作室', exact: true }).click();
    await openHome('tiktok');
    assert.match(await composer.innerText(), /TK navigation draft/);
    await composer.fill(tiktokDraft);

    await openHome('amazon');
    assert.doesNotMatch(await composer.innerText(), /TK navigation draft/);
    const amazonDraft = await composer.innerText();
    await composer.fill('AMZ navigation draft');
    await nav.getByRole('button', { name: '跨境 ERP', exact: true }).click();
    await openHome('amazon');
    assert.match(await composer.innerText(), /AMZ navigation draft/);
    await composer.fill(amazonDraft);

    for (const name of [/^选择工作区$/, /^标准模式$/, /^选择模型，/]) {
      const control = page.getByRole('button', { name });
      await control.click();
      assert.equal(await control.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await control.getAttribute('aria-expanded'), 'false');
    }
    await nav.getByRole('button', { name: '更多功能', exact: true }).click();
    await page.getByRole('menuitem', { name: '项目', exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '设置', exact: true }).click();
    await page.getByRole('button', { name: '连接与扩展', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: '连接器', exact: true }).count(), 1);
    assert.equal(await page.getByRole('button', { name: '技能管理', exact: true }).count(), 1);
    await page.getByRole('button', { name: '关闭', exact: true }).click();

    await theme('浅色');
    assert.match(await page.title(), /OLDA AI$/);
    assert.equal(await page.locator('.ecw-home-shortcuts').count(), 1);
    await capture('home-light.png');
    await theme('深色');
    await capture('home-dark.png');
    await theme('浅色');
    await page.setViewportSize({ width: 1280, height: 720 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await capture('home-laptop.png');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.ecw-nav-heading').first().waitFor({ state: 'detached' });
    await page.getByRole('heading', { name: '今天想推进什么工作？', exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.getByRole('button', { name: '发送消息', exact: true }).isVisible(), true);
    await capture('home-mobile.png');
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
  }
});
