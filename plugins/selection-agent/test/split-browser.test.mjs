import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const url = process.env.DSH_PLATFORM_TEST_URL;
test('research and candidates keep usable widths during dragging and viewport changes', { skip: !url, timeout: 60000 }, async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, locale: 'zh-CN' });
    await page.goto(url);
    await page.getByRole('button', { name: '切换业务平台', exact: true }).click();
    await page.getByRole('menuitem', { name: /^亚马逊 Amazon / }).click();
    await page.getByRole('button', { name: '选品工作台', exact: true }).click();
    const root = page.locator('.dsa-workbench');
    const split = root.getByRole('separator');
    const research = root.locator('[data-region="research"]');
    const candidates = root.locator('[data-region="candidates"]');
    await split.waitFor();
    async function checkWidths() {
      const left = await research.boundingBox(), right = await candidates.boundingBox();
      assert.ok(left.width >= 519, `research width ${left.width}`);
      assert.ok(right.width >= 479, `candidate width ${right.width}`);
      const overflow = await root.evaluate(node => node.scrollWidth > node.clientWidth + 1);
      assert.equal(overflow, false);
    }
    await split.focus();
    await page.keyboard.press('Home');
    await checkWidths();
    await page.keyboard.press('End');
    await checkWidths();
    const handle = await split.boundingBox();
    await page.mouse.move(handle.x + 2, handle.y + 30);
    await page.mouse.down();
    await page.mouse.move(400, handle.y + 30, { steps: 12 });
    await page.mouse.up();
    await checkWidths();
    if (process.env.DSH_SPLIT_SCREENSHOT) await page.screenshot({ path: process.env.DSH_SPLIT_SCREENSHOT });
    await page.setViewportSize({ width: 1390, height: 1000 });
    await split.focus();
    await page.keyboard.press('End');
    await checkWidths();
    await page.keyboard.press('Home');
    await checkWidths();
    await page.setViewportSize({ width: 1280, height: 1000 });
    await root.getByRole('button', { name: '调研对话', exact: true }).waitFor();
    assert.equal(await split.isVisible(), false);
    assert.equal(await research.isVisible(), true);
    await root.getByRole('button', { name: '候选产品', exact: true }).click();
    assert.equal(await candidates.isVisible(), true);
    assert.equal(await research.isVisible(), false);
    await page.setViewportSize({ width: 1600, height: 1000 });
    await split.waitFor();
    await checkWidths();
  } finally { await browser.close(); }
});
