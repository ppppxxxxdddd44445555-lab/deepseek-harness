import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import test from 'node:test';

test('ecommerce template cards open editable previews without creating projects on cancel', { skip: !process.env.DSH_PROJECT_TEST_URL, timeout: 90000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1100 }, locale: 'zh-CN' });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.DSH_PROJECT_TEST_URL);
    const navigation = page.getByRole('navigation', { name: '当前平台', exact: true });
    await navigation.getByRole('button', { name: '市场分析', exact: true }).click();
    await page.locator('.ma-page [contenteditable="true"]').waitFor();
    await page.getByRole('button', { name: '更多功能', exact: true }).click();
    await page.getByRole('menuitem', { name: '项目', exact: true }).click();
    const root = page.locator('.dshpc-root');
    await root.locator('.dshpc-template-card').first().waitFor();
    assert.equal(await root.locator('.dshpc-template-card').count(), 5);
    const existing = await root.locator('.dshpc-project-card').count();
    const output = [];
    const capture = process.env.OLDA_UI_CAPTURE_DIR;
    if (capture) {
      await mkdir(capture, { recursive: true });
      await page.screenshot({ path: join(capture, 'ecommerce-project-templates.png'), animations: 'disabled' });
    }
    for (let index = 0; index < 5; index++) {
      const card = root.locator('.dshpc-template-card').nth(index);
      const name = await card.locator('strong').innerText();
      const description = await card.locator('small').innerText();
      await card.click();
      const dialog = page.getByRole('dialog', { name: '新建项目', exact: true });
      await dialog.waitFor();
      const nameInput = dialog.getByRole('textbox', { name: '项目名称', exact: true });
      assert.equal(await nameInput.inputValue(), name);
      const goal = dialog.getByRole('textbox', { name: '项目目标', exact: true });
      const initial = await goal.inputValue();
      assert.ok(initial.includes('待填写'));
      await goal.fill('测试目标；取消后不创建项目');
      assert.equal(await goal.inputValue(), '测试目标；取消后不创建项目');
      await dialog.getByText('查看模板内容', { exact: true }).click();
      const sections = await dialog.locator('.dshpc-template-preview > div').evaluateAll(nodes => nodes.map(node => ({ label: node.querySelector('strong').textContent, items: [...node.querySelectorAll('li')].map(item => item.textContent) })));
      assert.deepEqual(sections.map(section => section.items.length), [5, 4, 5]);
      output.push({ name, description, goal: initial, sections });
      await page.setViewportSize({ width: 390, height: 844 });
      const bounds = await dialog.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390);
      await dialog.getByRole('button', { name: '保存', exact: true }).scrollIntoViewIfNeeded();
      await page.setViewportSize({ width: 1600, height: 1100 });
      if (capture && index === 0) await page.screenshot({ path: join(capture, 'ecommerce-template-preview.png'), animations: 'disabled' });
      await dialog.getByRole('button', { name: '取消', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await root.locator('.dshpc-project-card').count(), existing);
    }
    const expected = new URL('./expected/project-templates-zh.json', import.meta.url);
    if (process.env.UPDATE_PROJECT_TEMPLATE_OUTPUT === '1') await writeFile(expected, JSON.stringify(output, null, 2) + '\n');
    assert.deepEqual(output, JSON.parse(await readFile(expected, 'utf8')));
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
