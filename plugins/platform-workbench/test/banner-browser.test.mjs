import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import test from 'node:test';

const url = process.env.DSH_PLATFORM_TEST_URL;
const pages = [
  ['亚马逊广告工作台', '.ads-top', '.ads-headline strong'],
  ['跨境 ERP', '.derp-header', '.derp-brand'],
  ['Listing 创作', '.la-topbar', '.la-heading > strong'],
  ['选品工作台', '.dsa-app-header', 'h1'],
  ['市场分析', '.ma-banner', 'h1'],
  ['内容工作室', '.plugin-header', '.plugin-identity strong'],
  ['Agent 团队', '.at-workspace-bar', '[aria-current="page"]'],
  ['自动化任务', '.oa-page-header', 'h1'],
  ['项目', '.dshpc-home-head', 'h1', true],
  ['案例中心', '.cc-head', 'h1', true],
  ['技能管理', '.sm-page-header', 'h1', 'settings'],
  ['连接器', '.om-page-head', 'h1', 'settings'],
];

test('business banners share desktop dimensions and retain reachable controls in narrow windows', { skip: !url, timeout: 180000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1100 }, locale: 'zh-CN' });
    page.setDefaultTimeout(12000);
    await page.goto(url);
    await page.locator('.ecw-navigation').waitFor();
    await page.getByRole('navigation', { name: '当前平台', exact: true }).getByRole('button', { name: '市场分析', exact: true }).click();
    await page.locator('.ma-page [contenteditable="true"]').waitFor();
    if (process.env.DSH_BANNER_STYLES) await page.addStyleTag({ content: await readFile(process.env.DSH_BANNER_STYLES, 'utf8') });
    const navigate = async ([name, selector, , more]) => {
      if (more === 'settings') {
        await page.getByRole('button', { name: '设置', exact: true }).click();
        await page.getByRole('button', { name: '连接与扩展', exact: true }).click();
        await page.getByRole('button', { name, exact: true }).click();
      } else if (more) {
        await page.getByRole('button', { name: '更多功能', exact: true }).click();
        await page.getByRole('menuitem', { name, exact: true }).click();
      } else await page.getByRole('navigation', { name: '当前平台', exact: true }).getByRole('button', { name, exact: true }).click();
      const header = page.locator(selector).first();
      await header.waitFor();
      return header;
    };
    const theme = async name => {
      await page.getByRole('button', { name: '设置', exact: true }).first().click();
      await page.getByRole('button', { name: '通用设置', exact: true }).click();
      await page.getByRole('button', { name, exact: true }).click();
      await page.getByRole('button', { name: '关闭', exact: true }).click();
      await page.waitForFunction(dark => document.body.hasAttribute('data-ds-dark-theme') === dark, name === '深色');
    };
    const output = [];
    for (const row of pages) {
      const [name, , title] = row;
      const header = await navigate(row);
      const current = await header.evaluate((element, titleSelector) => {
        const heading = element.querySelector(titleSelector);
        return {
          title: heading.textContent.trim(),
          height: Math.round(element.getBoundingClientRect().height),
          titleSize: getComputedStyle(heading).fontSize,
          controls: [...element.querySelectorAll('button,select,input')]
            .filter(node => node.getBoundingClientRect().width > 0 && !node.matches('.derp-brand,.la-workspace-link'))
            .map(node => ({ label: node.getAttribute('aria-label') || node.textContent.trim(), height: Math.round(node.getBoundingClientRect().height) })),
        };
      }, title);
      assert.equal(current.height, 76, name + ' banner height');
      assert.equal(current.titleSize, '17px', name + ' title size');
      assert.ok(current.controls.every(control => control.height === 36), name + ' control heights');
      output.push({ page: name, ...current });
      if (name === '亚马逊广告工作台') {
        await header.getByRole('combobox', { name: '时间范围', exact: true }).selectOption({ label: '最近3天' });
        await header.getByRole('combobox', { name: '时间范围', exact: true }).selectOption({ label: '最近7天' });
        await header.getByRole('button', { name: '刷新', exact: true }).click();
        const assistant = header.getByRole('button', { name: '广告助理', exact: true });
        await assistant.click();
        await page.waitForFunction(() => document.querySelector('.ads-ai-toggle')?.getAttribute('aria-expanded') === 'true');
        await assistant.click();
      }
      if (name === '跨境 ERP') {
        const input = header.getByRole('textbox', { name: '全局搜索', exact: true });
        await input.fill('库存');
        assert.equal(await input.inputValue(), '库存');
        await input.fill('');
      }
      if (name === '技能管理') {
        const add = header.getByRole('button', { name: '＋ 添加技能', exact: true });
        await add.click();
        await page.waitForFunction(() => document.querySelector('.sm-add-wrap button')?.getAttribute('aria-expanded') === 'true');
        await add.click();
      }
      if (process.env.OLDA_UI_CAPTURE_DIR) {
        await mkdir(process.env.OLDA_UI_CAPTURE_DIR, { recursive: true });
        await page.screenshot({ path: join(process.env.OLDA_UI_CAPTURE_DIR, 'banner-' + pages.findIndex(row => row[0] === name) + '.png'), animations: 'disabled' });
      }
      await page.setViewportSize({ width: 390, height: 844 });
      const narrow = await header.boundingBox();
      assert.ok(narrow.x >= -1 && narrow.x + narrow.width <= 391, name + ' narrow banner fits viewport');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, name + ' page width');
      const bounds = await header.locator('button,select,input').evaluateAll(nodes => nodes.filter(node => node.getBoundingClientRect().width > 0).map(node => {
        const rect = node.getBoundingClientRect(); return { left: rect.left, right: rect.right };
      }));
      assert.ok(bounds.every(rect => rect.left >= 0 && rect.right <= 390), name + ' narrow controls fit viewport');
      await page.setViewportSize({ width: 1600, height: 1100 });
    }
    const expected = new URL('./expected/banners.json', import.meta.url);
    if (process.env.UPDATE_BANNER_OUTPUT === '1') await writeFile(expected, JSON.stringify(output, null, 2) + '\n');
    assert.deepEqual(output, JSON.parse(await readFile(expected, 'utf8')));
    try {
      await theme('深色');
      for (const row of pages) {
        const header = await navigate(row);
        const colors = await header.evaluate((element, titleSelector) => ({
          background: getComputedStyle(element).backgroundColor,
          ink: getComputedStyle(element.querySelector(titleSelector)).color,
          height: Math.round(element.getBoundingClientRect().height),
        }), row[2]);
        assert.equal(colors.height, 76, row[0] + ' dark banner height');
        assert.equal(colors.background, 'rgb(36, 36, 34)', row[0] + ' dark background');
        assert.notEqual(colors.ink, colors.background, row[0] + ' dark title');
        if (process.env.OLDA_UI_CAPTURE_DIR) await page.screenshot({ path: join(process.env.OLDA_UI_CAPTURE_DIR, 'banner-dark-' + pages.indexOf(row) + '.png'), animations: 'disabled' });
      }
    } finally { await theme('浅色'); }
  } finally { await browser.close(); }
});
