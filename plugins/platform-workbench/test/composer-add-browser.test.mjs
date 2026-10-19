import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const url = process.env.DSH_PLATFORM_TEST_URL;
const captures = process.env.OLDA_UI_CAPTURE_DIR;
test('Add separates materials and capabilities from slash commands across viewport sizes', { skip: !url, timeout: 120000 }, async () => {
const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: process.env.DSH_PLATFORM_BROWSER_CHANNEL ?? 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 }, locale: 'zh-CN' });
  page.setDefaultTimeout(12000);
  const errors = [];
  const capture = async name => {
    if (!captures) return;
    await mkdir(captures, { recursive: true });
    await page.screenshot({ path: join(captures, name), animations: 'disabled' });
  };
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const switcher = page.getByRole('button', { name: '切换业务平台', exact: true });
  await switcher.waitFor(); await switcher.click(); await page.getByRole('menuitem', { name: /^亚马逊 Amazon / }).click();
  const editor = page.locator('.ecw-home [role="textbox"]');
  await editor.waitFor();
  await page.waitForFunction(() => document.activeElement?.matches('.ecw-home [role="textbox"]'));
  const original = await editor.innerText();
  const trigger = page.locator('.ecw-add-trigger');
  await trigger.waitFor({ timeout: 15000 });
  const rootMenu = page.locator('.ecw-add-menu');
  const submenu = page.locator('.ecw-add-submenu');
  const menu = page.locator('.ecw-add-menu, .ecw-add-submenu');
  const catalogFailure = menu.getByText('加载失败，请重试', { exact: true });
  const catalogReady = async () => {
    await menu.locator('.ecw-add-results, .ecw-add-state:not(:has(.ecw-add-spinner))').first().waitFor();
    if (await catalogFailure.count()) throw new Error('Catalog failed to load');
  };
  const open = async () => { if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.click(); await rootMenu.waitFor({ state: 'attached' }); };
  const close = async () => { if (await trigger.getAttribute('aria-expanded') === 'true') await page.keyboard.press('Escape'); };
  const expectCompactRoot = async height => {
    const box = await rootMenu.boundingBox();
    assert.ok(box.height < 200, 'category card keeps its content height');
    if (height !== undefined) assert.equal(box.height, height, 'submenu height never stretches the category card');
    return box;
  };
  try {
    await editor.fill('');
    await open();
    const initialRoot = await expectCompactRoot();
    assert.deepEqual(await menu.locator('[data-add-kind]').allTextContents(), JSON.parse(await readFile(new URL('expected/add-menu-zh.json', import.meta.url), 'utf8')));
    assert.equal(await menu.getByText('专家', { exact: true }).count(), 0);
    await menu.getByRole('menuitem', { name: '技能', exact: true }).click();
    const skillSearch = menu.getByRole('searchbox', { name: '搜索技能', exact: true });
    await skillSearch.waitFor();
    await catalogReady();
    const currentRoot = await expectCompactRoot(initialRoot.height);
    const skillBox = await submenu.boundingBox();
    const skillAnchor = await rootMenu.locator('[data-add-kind="skills"]').boundingBox();
    await capture('composer-add-skills.png');
    assert.ok(skillBox.x >= currentRoot.x + currentRoot.width, `skill card opens independently beside the category card: ${JSON.stringify({ currentRoot, skillBox })}`);
    assert.ok(Math.abs(skillBox.y - skillAnchor.y) < 2, 'skill card aligns with the selected row when space permits');
    const skillRows = menu.locator('.ecw-add-result');
    const skillCount = await skillRows.count();
    assert.ok(skillCount > 0, 'the composed profile provides invocable skills');
    if (skillCount) {
      const skillName = await skillRows.first().locator('.ecw-add-copy > span').innerText();
      await skillSearch.fill(skillName);
      assert.ok(await skillRows.count() >= 1);
      await skillSearch.press('ArrowDown');
      assert.equal(await skillRows.first().evaluate(element => document.activeElement === element), true);
      await page.keyboard.press('Enter');
      await rootMenu.waitFor({ state: 'hidden' });
      assert.match(await editor.innerText(), new RegExp(skillName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      await editor.fill('');
    } else await close();
    await open(); await menu.getByRole('menuitem', { name: '连接器', exact: true }).click();
    await menu.getByRole('searchbox', { name: '搜索连接器', exact: true }).waitFor();
    await catalogReady();
    await expectCompactRoot(initialRoot.height);
    await capture('composer-add-desktop.png');
    const hadDark = await page.locator('body').evaluate(element => element.hasAttribute('data-ds-dark-theme'));
    try {
      const inks = await page.locator('body').evaluate(element => {
        const row = document.querySelector('.ecw-add-item');
        element.removeAttribute('data-ds-dark-theme'); const light = getComputedStyle(row).color;
        element.setAttribute('data-ds-dark-theme', ''); const dark = getComputedStyle(row).color;
        return { light, dark };
      });
      assert.notEqual(inks.light, inks.dark);
      await capture('composer-add-dark.png');
    } finally { await page.locator('body').evaluate((element, dark) => element.toggleAttribute('data-ds-dark-theme', dark), hadDark); }
    await close();
    assert.equal(await trigger.evaluate(element => document.activeElement === element), true);
    await open(); await menu.getByRole('menuitem', { name: '技能', exact: true }).hover();
    await skillSearch.waitFor();
    await page.mouse.click(1240, 32);
    await rootMenu.waitFor({ state: 'hidden' });
    await open(); await menu.getByRole('menuitem', { name: '连接器', exact: true }).click();
    await trigger.click();
    await rootMenu.waitFor({ state: 'hidden' });
    let selected = [], failRead = true, failWrite = true;
    const fixtureRoute = async route => {
      const request = route.request().postDataJSON();
      const action = request.method.split('/').at(-1);
      let result;
      if (action === 'catalog') {
        result = failRead ? { ok: false, error: { code: 'fixture-read', message: 'Fixture unavailable' } }
          : { ok: true, value: { servers: [{ id: 'fixture', name: 'Fixture connector', enabled: true }] } };
        failRead = false;
      } else if (action === 'selection') result = { ok: true, value: { selected, running: false } };
      else if (action === 'select') {
        if (failWrite) { failWrite = false; result = { ok: false, error: { code: 'fixture-write', message: 'Fixture refused' } }; }
        else { selected = request.payload.ids; result = { ok: true, value: { selected, running: false } }; }
      } else { await route.continue(); return; }
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ type: 'server-response', rpcId: request.rpcId, result }) });
    };
    const routePattern = new URL('api/orld-mcp/', url).href + '**';
    await page.route(routePattern, fixtureRoute);
    try {
      await open(); await menu.getByRole('menuitem', { name: '连接器', exact: true }).click();
      await catalogFailure.waitFor();
      await menu.getByRole('button', { name: '重试', exact: true }).click(); await catalogReady();
      const connector = menu.getByRole('menuitemcheckbox', { name: 'Fixture connector', exact: true });
      await connector.click(); await page.getByRole('alert').filter({ hasText: '操作失败，请重试' }).waitFor();
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
      assert.equal(await connector.getAttribute('aria-checked'), 'false');
      await connector.click();
      await menu.getByRole('menuitemcheckbox', { name: 'Fixture connector', checked: true }).waitFor();
      assert.deepEqual(selected, ['fixture']);
      await close();
    } finally { await page.unroute(routePattern, fixtureRoute); }
    await open(); await menu.getByRole('menuitem', { name: '模式', exact: true }).click();
    const originalMode = await menu.getByRole('menuitemradio', { checked: true }).innerText();
    const otherMode = menu.getByRole('menuitemradio', { checked: false });
    const targetMode = await otherMode.innerText();
    try {
      await otherMode.click();
      await page.waitForFunction(() => document.querySelector('.ecw-add-trigger')?.getAttribute('aria-busy') === 'false');
      assert.equal(await menu.getByRole('menuitemradio', { checked: true }).innerText(), targetMode);
    } finally {
      await page.waitForFunction(() => document.querySelector('.ecw-add-trigger')?.getAttribute('aria-busy') === 'false');
      if (await menu.getByRole('menuitemradio', { checked: true }).innerText() !== originalMode) await menu.getByRole('menuitemradio', { checked: false }).click();
      await page.waitForFunction(() => document.querySelector('.ecw-add-trigger')?.getAttribute('aria-busy') === 'false');
      assert.equal(await menu.getByRole('menuitemradio', { checked: true }).innerText(), originalMode);
    }
    await close();
    await open(); await menu.getByRole('menuitem', { name: '添加文件', exact: true }).click();
    await expectCompactRoot(initialRoot.height);
    assert.ok((await submenu.boundingBox()).height < 120, 'short file options do not reserve catalog space');
    await capture('composer-add-files.png');
    assert.equal(await menu.getByRole('menuitem', { name: '上传本地文件', exact: true }).evaluate(element => document.activeElement === element), true);
    const picker = page.waitForEvent('filechooser');
    await menu.getByRole('menuitem', { name: '上传本地文件', exact: true }).click();
    const chooser = await picker; assert.equal(chooser.isMultiple(), true);
    await open(); await menu.getByRole('menuitem', { name: '添加文件', exact: true }).click();
    await menu.getByRole('menuitem', { name: '引用工作区文件', exact: true }).click();
    await page.getByRole('listbox').waitFor();
    await page.keyboard.press('Escape');
    await editor.fill('/');
    await page.getByRole('listbox').waitFor();
    assert.ok(await page.getByRole('listbox').getByText('压缩', { exact: true }).count());
    await page.keyboard.press('Escape'); await editor.fill('');
    for (const width of [861, 760]) {
      await page.setViewportSize({ width, height: 960 });
      await open(); await menu.getByRole('menuitem', { name: '技能', exact: true }).click();
      await skillSearch.waitFor(); await catalogReady();
      const bounds = await submenu.boundingBox();
      assert.ok(bounds.x >= 12 && bounds.x + bounds.width <= width - 12 && bounds.y >= 12 && bounds.y + bounds.height <= 948);
      assert.equal(await rootMenu.isVisible(), width > 860);
      await close();
    }
    await page.setViewportSize({ width: 1280, height: 960 });
    await open(); await menu.getByRole('menuitem', { name: '技能', exact: true }).hover();
    await rootMenu.getByRole('menuitem', { name: '技能', exact: true }).focus();
    await page.setViewportSize({ width: 760, height: 960 });
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '搜索技能');
    await close();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.ecw-nav-heading').first().waitFor({ state: 'detached' });
    await open(); await menu.getByRole('menuitem', { name: '技能', exact: true }).click();
    await skillSearch.waitFor();
    await catalogReady();
    const box = await submenu.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 844);
    assert.equal(await rootMenu.isVisible(), false, 'narrow windows show one menu level');
    await capture('composer-add-mobile.png');
    await menu.getByRole('button', { name: '技能', exact: true }).click();
    await menu.getByRole('menuitem', { name: '添加文件', exact: true }).waitFor();
    await close();
    assert.deepEqual(errors, []);
  } finally { if (await trigger.count()) await close(); await editor.fill(original); }
} finally { await browser.close(); }
});
