import test from 'node:test';
import assert from 'node:assert/strict';
import { createZiniaoCollector, snapshotScript } from '../src/host/ziniao.mjs';
import { normalizeRows } from '../src/host/normalize.mjs';

const healthy = '检查配置文件...\n  ✓ profile: erp\n检查 API Key...\n  ✓ 有效\n检查服务端连通性...\n  ✓ 正常\n检查 ZClaw Bridge...\n  ✓ ZClaw Bridge 连通正常\n检查客户端...\n  ✓ 客户端账号与当前 profile 一致\n检查 Skills...\n  ⚠ 尚未安装 Skills\n';
const store = { id: 'us1', name: 'US Shop', marketplace: 'US', opened: true };
const page = (sku, more = false) => ({ url: 'https://sellercentral.amazon.com/myinventory/inventory', title: 'Manage All Inventory', marketplace: 'US', headers: ['SKU', 'Product name', 'Price'], rows: [{ sku, name: 'Mug', price: '12.99' }], pagination: { known: true, next: more ? { selector: '[data-dsh-erp-pagination-next="1"]' } : null }, complete: true });
function harness(pages, options = {}) {
  const calls = [];
  let read = 0;
  const run = async (args) => {
    calls.push(args);
    if (args[0] === 'doctor') return options.diagnostics ?? healthy;
    if (args[0] === 'config') return { profile: 'erp' };
    if (args[0] === 'store') return { stores: [store] };
    if (args[0] === 'page' && args[1] === 'exec') {
      if (args[args.indexOf('--script') + 1].includes('DSH_ERP_CURRENT_PAGE')) return { url: 'https://sellercentral.amazon.com/myinventory/inventory', marketplace: 'US' };
      return pages[read++];
    }
    return { targetId: 'tab-us' };
  };
  return { collector: createZiniaoCollector({ settings: { profile: 'erp', cliPath: 'configured/run.js' }, run }), calls };
}
test('Missing CLI gives actionable unavailable status without commands or fake authentication', async () => {
  const collector = createZiniaoCollector({ settings: { cliPath: '' } });
  const result = await collector.doctor();
  assert.equal(result.available, false);
  assert.equal(result.ready, false);
  assert.equal(result.code, 'UNAVAILABLE');
  assert.match(result.message, /CLI/);
});
test('CLI 1.2.0 store results use data.items without losing stable IDs',async()=>{
 const collector=createZiniaoCollector({settings:{},run:async args=>args[0]==='doctor'?healthy:{ok:true,data:{items:[{storeId:'us1',storeName:'US Shop',platformName:'亚马逊-美国'}],total:1}}});
 assert.deepEqual((await collector.stores()).map(s=>[s.id,s.name]),[['us1','US Shop']]);
});
test('Doctor checks individual authentication results and blocks store calls on partial readiness', async () => {
  const { collector, calls } = harness([], { diagnostics: '检查配置文件...\n  ✗ 未找到配置文件\n检查 API Key...\n  ✗ 未配置\n检查 ZClaw Bridge...\n  ✓ 连通正常\n' });
  assert.equal((await collector.doctor()).ready, false);
  await assert.rejects(collector.stores(), { code: 'NOT_READY' });
  assert.equal(calls.some(args => args[0] === 'store'), false);
});
test('Official CLI 1.1.3 client identity inside the Bridge block is required, not an invented standalone check', async () => {
  const valid = '检查配置文件...\n  ✓ 配置有效\n检查 API Key...\n  ✓ API Key 有效\n检查 ZClaw Bridge...\n  ✓ 客户端登录用户: alice\n  ✓ ZClaw Bridge 连通正常\n检查 Skills...\n  ⚠ 尚未安装 Skills\n';
  const { collector } = harness([], { diagnostics: valid });
  assert.equal((await collector.doctor()).ready, true);
  const missingIdentity = harness([], { diagnostics: valid.replace('  ✓ 客户端登录用户: alice\n', '') }).collector;
  assert.equal((await missingIdentity.doctor()).ready, false);
});
test('Doctor and command failure messages mask credential JSON, quoted values and full-width separators', async () => {
  const keys = ['apiKey', 'api_key', 'api-key', 'token', 'authorization', 'secret', 'password', 'cookie'];
  for (const [i, key] of keys.entries()) {
    const secret = `fixture-credential-${i}-end`;
    for (const assignment of [`"${key}":"${secret}"`, `'${key}'='${secret} with spaces'`, `${key}： ${secret}`, `${key} = Bearer ${secret}`, `${key}: session=${secret}; other=fixture`]) {
      const { collector } = harness([], { diagnostics: `检查 API Key...\n  ✗ 环境配置错误 {${assignment}}\n` });
      const result = JSON.stringify(await collector.doctor());
      assert.equal(result.includes(secret), false);
      assert.equal(result.includes('[redacted]'), true);
    }
    const failing = createZiniaoCollector({ settings: { cliPath: 'configured' }, run: async () => { throw new Error(JSON.stringify({ [key]: `${secret} with spaces` })); } });
    assert.equal(JSON.stringify(await failing.doctor()).includes(secret), false);
  }
  const credential = 'fixture-escaped-credential';
  const { collector } = harness([], { diagnostics: `检查 API Key...\n  ✗ ${JSON.stringify({ password: `${credential} \\" quoted` })}\n` });
  assert.equal(JSON.stringify(await collector.doctor()).includes(credential), false);
});
test('Collector paginates and deduplicates snapshots while only using fixed read/navigation commands', async () => {
  const { collector, calls } = harness([page('A', true), { ...page('A'), rows: [{ sku: 'A', name: 'Mug', price: '12.99' }, { sku: 'B', name: 'Cup', price: '' }] }]);
  const result = await collector.collect('products', 'us1');
  assert.equal(result.complete, true);
  assert.equal(result.rows.length, 2);
  assert.equal(result.pages, 2);
  assert.equal(result.rows[1].price, null);
  assert.equal(result.rows[0].storeId, 'us1');
  assert.ok(calls.some(args => args[0] === 'page' && args[1] === 'click'));
  assert.ok(calls.every(args => ['doctor', 'config', 'store', 'page'].includes(args[0])));
  assert.ok(calls.every(args => !args.includes('--profile')));
  assert.ok(calls.filter(args => args[0] === 'page').every(args => args.includes('--store-id') && args[args.indexOf('--store-id') + 1] === 'us1'));
  assert.ok(!calls.some(args => args.includes('input') || args.includes('open') || args.includes('login') || args.includes('use') || args.includes('api')));
});
test('Login, wrong marketplace, changed headers and incomplete pagination fail without complete results', async () => {
  for (const candidate of [
    { ...page('A'), url: 'https://sellercentral.amazon.com/ap/signin', login: true },
    { ...page('A'), marketplace: 'CA' },
    { ...page('A'), headers: ['Something else'] },
    { ...page('A'), pagination: { known: false } },
  ]) {
    const { collector } = harness([candidate]);
    await assert.rejects(collector.collect('products', 'us1'), e => ['NOT_READY', 'WRONG_MARKETPLACE', 'LAYOUT_CHANGED', 'PARTIAL_RESULT'].includes(e.code));
  }
});
test('Partial second page and repeated page loops reject instead of publishing previous pages', async () => {
  const first = page('A', true);
  const second = { ...page('B'), complete: false };
  await assert.rejects(harness([first, second]).collector.collect('products', 'us1'), { code: 'PARTIAL_RESULT' });
  await assert.rejects(harness([first, first]).collector.collect('products', 'us1'), { code: 'PARTIAL_RESULT' });
});
test('Unknown store is rejected before any navigation and abort signals cancel immediately', async () => {
  const { collector, calls } = harness([page('A')]);
  await assert.rejects(collector.collect('products', 'other'), { code: 'UNKNOWN_STORE' });
  assert.equal(calls.some(args => args[0] === 'page'), false);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(collector.collect('products', 'us1', { signal: controller.signal }), { name: 'AbortError' });
});
test('Configured profile mismatch is actionable and never switches the global active profile', async () => {
  const calls = [];
  const collector = createZiniaoCollector({ settings: { cliPath: 'x', profile: 'erp' }, run: async (args) => { calls.push(args); return args[0] === 'doctor' ? healthy : { profile: 'someone-else' }; } });
  await assert.rejects(collector.stores(), { code: 'PROFILE_MISMATCH' });
  assert.equal(calls.some(args => args.includes('use')), false);
});
test('Orders preserve a verified current custom date filter and reject an unconfirmed range', async () => {
  const range = { start: '2026-09-01', end: '2026-09-07' }; const calls = [];
  const run = async args => {
    calls.push(args);
    if (args[0] === 'doctor') return healthy;
    if (args[0] === 'store') return { ok: true, data: [{ storeId: 'us1', storeName: 'US Shop' }] };
    if (args[0] === 'page' && args[1] === 'exec') return { ok: true, data: JSON.stringify({ url: 'https://sellercentral.amazon.com/orders-v3/all', marketplace: 'US', coverage: range, headers: ['Order date', 'Order details', 'Product name'], rows: [{ orderId: '111-1111111-1111111', ordered: '2026-09-03', sku: 'A', qty: '1', amount: '20.00' }], complete: true, pagination: { known: true, next: null } }) };
    return {};
  };
  const result = await createZiniaoCollector({ settings: {}, run }).collect('orders', 'us1', { range });
  assert.equal(result.rows.length, 1);
  assert.deepEqual(result.coverage, range);
  assert.equal(calls.some(args => args[0] === 'page' && args[1] === 'visit'), false);
  const { collector } = harness([{ ...page('A'), url: 'https://sellercentral.amazon.com/orders-v3/all', headers: ['Order date', 'Order details', 'Product name'], coverage: null }]);
  await assert.rejects(collector.collect('orders', 'us1', { range }), { code: 'PARTIAL_RESULT' });
});
test('Collection does not navigate or open/close existing store tabs', async () => {
  const { collector, calls } = harness([page('A')]);
  await collector.collect('products', 'us1');
  assert.equal(calls.some(args => args.includes('visit') || args.includes('open') || args.includes('close')), false);
});
test('Real browser snapshot reads semantic table field values and leaves Amazon business controls untouched', { skip: !process.env.DSH_PLAYWRIGHT_MODULE }, async () => {
  const { chromium } = await import(process.env.DSH_PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({ executablePath: process.env.DSH_BROWSER_EXECUTABLE || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const tab = await browser.newPage();
    await tab.setContent('<button id="sc-mkt-picker-btn">United States</button><table><thead><tr><th>SKU</th><th>Product name</th><th>Price</th></tr></thead><tbody><tr><td>TEST-SKU</td><td>Mug</td><td>$12.00</td></tr></tbody></table><nav aria-label="pagination"><button disabled>Next</button></nav><button id="submit-business" onclick="window.businessWrites++">Save listing</button>');
    await tab.evaluate(() => { window.businessWrites = 0; });
    const captured = JSON.parse(await tab.evaluate(snapshotScript('products')));
    assert.equal(captured.marketplace, 'US');
    assert.equal(captured.pagination.known, true);
    assert.equal(captured.pagination.next, null);
    const normalized = normalizeRows('products', captured.rows, { storeId: 'us1' });
    assert.equal(normalized[0].sku, 'TEST-SKU');
    assert.equal(normalized[0].price, 12);
    assert.equal(await tab.evaluate(() => window.businessWrites), 0);
    await tab.setContent('<button id="sc-mkt-picker-btn">United States</button><label>Start date<input aria-label="Start date" value="10/01/2026"></label><label>End date<input aria-label="End date" value="10/14/2026"></label><table><thead><tr><th>Order date</th><th>Order details</th><th>Product name</th><th>SKU</th><th>Quantity</th><th>Order total</th></tr></thead><tbody><tr><td>Oct 2, 2026</td><td>111-1111111-1111111</td><td>Mug</td><td>MUG</td><td>2</td><td>$20.00</td></tr></tbody></table><nav aria-label="pagination"><button disabled>Next page</button></nav>');
    const orderPage = JSON.parse(await tab.evaluate(snapshotScript('orders')));
    assert.deepEqual(orderPage.coverage, { start: '2026-10-01', end: '2026-10-14' });
    const orders = normalizeRows('orders', orderPage.rows, { storeId: 'us1' });
    assert.equal(orders[0].ordered, '2026-10-02');
    assert.equal(orders[0].items[0].qty, 2);
    assert.equal(orders[0].amount, 20);
    await tab.setContent('<button id="sc-mkt-picker-btn">United States</button><table><thead><tr><th>SKU</th><th>Available</th><th>Reserved</th><th>Unfulfillable</th><th>Inbound</th></tr></thead><tbody><tr><td>MUG</td><td>10</td><td>1</td><td></td><td>5</td></tr></tbody></table><nav aria-label="pagination"><button disabled>Next</button></nav>');
    const fbaPage = JSON.parse(await tab.evaluate(snapshotScript('fba')));
    const fba = normalizeRows('fba', fbaPage.rows, { storeId: 'us1' });
    assert.equal(fba[0].available, 10);
    assert.equal(fba[0].unfulfillable, null);
    assert.equal(fbaPage.pagination.known, true);
    await tab.setContent('<button id="sc-mkt-picker-btn">United States</button><table><thead><tr><th>SKU</th><th>Product name</th><th>Price</th></tr></thead><tbody><tr><td colspan="3">No products found</td></tr></tbody></table><nav aria-label="pagination"><button disabled>Next</button></nav>');
    const empty = JSON.parse(await tab.evaluate(snapshotScript('products')));
    assert.deepEqual(empty.rows, []);
    assert.equal(empty.complete, true);
    await tab.setContent('<button id="sc-mkt-picker-btn">United States</button><div id="shadow-table"></div>');
    await tab.evaluate(() => { document.querySelector('#shadow-table').attachShadow({ mode: 'open' }).innerHTML = '<table><thead><tr><th>SKU</th><th>Product name</th><th>Price</th></tr></thead><tbody><tr><td>SHADOW-SKU</td><td>Mug</td><td>12.00</td></tr></tbody></table><nav aria-label="pagination"><button disabled>Next</button></nav>'; });
    const shadow = JSON.parse(await tab.evaluate(snapshotScript('products')));
    assert.equal(normalizeRows('products', shadow.rows, { storeId: 'us1' })[0].sku, 'SHADOW-SKU');
  } finally { await browser.close(); }
});
