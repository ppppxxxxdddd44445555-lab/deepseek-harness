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
      await page.getByRole('menuitem', { name: platform === 'amazon' ? /^亚马逊 Amazon / : /^TikTok Shop / }).click();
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
    assert.equal(await nav.getByRole('button', { name: 'AI 对话', exact: true }).count(), 0);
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

    const settings = page.locator('[data-composer-settings]');
    assert.equal(await settings.getByRole('button', { name: '选择工作区', exact: true }).count(), 1);
    assert.equal(await settings.getByRole('button', { name: /^访问模式，/ }).count(), 1);
    await settings.getByRole('button', { name: /^访问模式，/ }).click();
    await page.getByRole('menu').waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('menu').waitFor({ state: 'detached' });
    assert.equal(await page.getByRole('button', { name: /^标准模式$/ }).count(), 0);
    for (const name of [/^选择工作区$/, /^选择模型，/]) {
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
    assert.ok((await page.locator('.ecw-home [data-composer-card]').boundingBox()).width <= 740, 'welcome input stays capped on wide screens');
    assert.equal(await page.locator('.ecw-home-shortcuts').count(), 0);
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
    const card = await page.locator('.ecw-home [data-composer-card]').boundingBox();
    const modelRow = await page.locator('.ecw-home [data-composer-model-row]').boundingBox();
    const send = await page.getByRole('button', { name: '发送消息', exact: true }).boundingBox();
    assert.ok(modelRow.y >= card.y + card.height, 'model choice has its own row below the mobile input');
    assert.ok(send.x >= card.x && send.x + send.width <= card.x + card.width, 'send remains inside the narrow input');
    await capture('home-mobile.png');
    assert.deepEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
  }
});

test('platform menu keeps branded choices aligned, selected and reachable in both themes', { skip: !url, timeout: 120000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1202, height: 956 } });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const switcher = page.getByRole('button', { name: '切换业务平台', exact: true });
    await switcher.waitFor();
    await page.locator('[data-composer-card]').waitFor();
    await page.waitForTimeout(700);
    for (const theme of ['浅色', '深色']) {
      await page.getByRole('button', { name: '设置', exact: true }).click();
      await page.getByRole('button', { name: '通用设置', exact: true }).click();
      await page.getByRole('button', { name: theme, exact: true }).click();
      await page.getByRole('button', { name: '关闭', exact: true }).click();
      for (const width of [1202, 1280, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : width === 1280 ? 720 : 956 });
        for (const platform of ['amazon', 'tiktok']) {
          await switcher.click();
          const menu = page.locator('.ecw-platform-menu');
          await menu.getByRole('menuitem', { name: platform === 'amazon' ? /^亚马逊 Amazon / : /^TikTok Shop / }).click();
          await page.locator(`.ecw-switch [data-platform-brand="${platform}"]`).waitFor();
          await page.waitForFunction(() => document.activeElement?.matches('.ecw-home [role="textbox"]'));
          await switcher.click();
          assert.equal(await menu.locator('[data-platform-brand]').count(), 2);
          assert.equal(await menu.locator('.ecw-platform-check').count(), 1);
          const checkShape = await menu.locator('.ecw-platform-check').evaluate(el => CSS.supports('corner-shape', 'round') ? getComputedStyle(el).cornerShape : 'round');
          assert.ok(['round', 'superellipse(1)'].includes(checkShape), 'check marker stays circular under the global corner treatment');
          assert.equal(await menu.locator('[data-platform-selected="true"] [data-platform-brand]').getAttribute('data-platform-brand'), platform);
          const b = await menu.boundingBox(), viewport = page.viewportSize();
          assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= viewport.width + 1 && b.y + b.height <= viewport.height + 1, 'menu fits viewport');
          const icons = await menu.locator('[data-platform-brand]').evaluateAll(nodes => nodes.map(el => { const b = el.getBoundingClientRect(); return { x: b.x, width: b.width, height: b.height }; }));
          assert.ok(Math.abs(icons[0].x - icons[1].x) < 1, 'brand icons share a column');
          assert.ok(icons.every(icon => icon.width === 26 && icon.height === 26));
          if (captures) {
            await mkdir(captures, { recursive: true });
            await page.screenshot({ path: join(captures, `switch-${platform}-${theme === '浅色' ? 'light' : 'dark'}-${width}.png`), animations: 'disabled' });
          }
          await page.keyboard.press('Escape');
          assert.equal(await switcher.getAttribute('aria-expanded'), 'false');
          assert.equal(await switcher.evaluate(el => el === document.activeElement), true);
          await switcher.press('Enter');
          await page.getByRole('menuitem').first().waitFor();
          await page.keyboard.press('ArrowDown');
          assert.equal(await page.getByRole('menuitem').evaluateAll(nodes => nodes.some(el => el === document.activeElement)), true);
          await page.keyboard.press('Escape');
          await switcher.click();
          await page.mouse.click(width - 16, 600);
          assert.equal(await switcher.getAttribute('aria-expanded'), 'false');
        }
      }
      await page.setViewportSize({ width: 1202, height: 956 });
    }
    await page.getByRole('button', { name: '设置', exact: true }).click();
    await page.getByRole('button', { name: '通用设置', exact: true }).click();
    await page.getByRole('button', { name: '浅色', exact: true }).click();
    await page.getByRole('button', { name: '关闭', exact: true }).click();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('manual desktop collapse keeps platform and navigation icons centered inside the rail', { skip: !url, timeout: 60000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1202, height: 956 } });
    await page.goto(url);
    const trigger = page.getByRole('button', { name: '切换业务平台', exact: true });
    await trigger.waitFor();
    await page.locator('.ecw-switch-label').waitFor();
    for (const platform of ['amazon', 'tiktok']) {
      await trigger.click();
      await page.getByRole('menuitem', { name: platform === 'amazon' ? /^亚马逊 Amazon / : /^TikTok Shop / }).click();
      await page.getByRole('button', { name: '收起侧边栏', exact: true }).click();
      await page.locator('.ecw-switch-label').waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.querySelector('[data-slot="sidebar"]').firstElementChild.getBoundingClientRect().width <= 56);
      const geometry = await page.locator('[data-slot="sidebar"]').evaluate(sidebar => {
        const rect = node => { const b = node.getBoundingClientRect(); return { x: b.x, width: b.width, right: b.right }; };
        return { rail: rect(sidebar.firstElementChild), controls: [...sidebar.querySelectorAll('.ecw-switch,.ecw-nav-row')].map(node => ({ button: rect(node), icon: rect(node.querySelector('svg')) })) };
      });
      for (const { button, icon } of geometry.controls) {
        assert.ok(icon.x >= button.x && icon.right <= button.right, 'icon fits its control');
        assert.ok(button.x >= geometry.rail.x && button.right <= geometry.rail.right, 'control fits the sidebar: ' + JSON.stringify({ rail: geometry.rail, button, icon }));
        assert.ok(Math.abs(icon.x + icon.width / 2 - geometry.rail.x - geometry.rail.width / 2) <= 1, 'collapsed icons share the rail center');
      }
      await trigger.click();
      const menu = page.locator('.ecw-platform-menu');
      await menu.waitFor();
      const b = await menu.boundingBox();
      assert.ok(b.x >= 0 && b.x + b.width <= 1202, 'collapsed switcher menu remains reachable');
      await page.keyboard.press('Escape');
      if (captures) {
        await mkdir(captures, { recursive: true });
        await page.mouse.move(800, 500);
        await page.screenshot({ path: join(captures, `collapsed-${platform}.png`), animations: 'disabled' });
      }
      await page.getByRole('button', { name: '打开侧边栏', exact: true }).click();
      await page.locator('.ecw-switch-label').waitFor();
    }
  } finally { await browser.close(); }
});
