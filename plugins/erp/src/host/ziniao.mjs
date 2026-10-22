import { execFile } from 'node:child_process';
import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { createHash } from 'node:crypto';
import { dataError, headerKey, normalizeRows, validateContext } from './normalize.mjs';

export const CLI_CONTRACT = Object.freeze({ version: '1.1.3', verification: 'VERIFIED_OFFICIAL_CLI_HELP', doctor: 'text', store: ['store', 'list', '--all', '--format', 'json'], references: ['https://github.com/ziniao-open/skills/blob/main/skills/ziniao-page/SKILL.md', 'https://github.com/ziniao-open/skills/blob/main/skills/ziniao-shared/SKILL.md'] });
const NODE_DEFAULT = 'C:/Users/LEGION/AppData/Local/Programs/DeepSeek Harness/resources/runtime/primary-runtime/dependencies/node/bin/node.exe';
const ENDPOINTS = Object.freeze({ products: '/myinventory/inventory', orders: '/orders-v3/all', fba: '/inventoryplanning/manageinventoryhealth' });
export const AMAZON_UI_ADAPTER = Object.freeze({ verification: 'OFFLINE_SEMANTIC_DOM_TESTED_LIVE_STORE_UNVERIFIED', version: 1, paths: ENDPOINTS, navigation: 'current-page-only', pathsVerifiedLive: false });
const NEXT_SELECTOR = '[data-dsh-erp-pagination-next="1"]';
const abort = signal => signal?.throwIfAborted();
const redact = text => String(text).replace(/(["']?\b(?:api[\s_-]*key|token|authorization|secret|password|cookie)["']?\s*[:=：]\s*)(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\r\n,}]+)/ig, '$1[redacted]');

function processRun(settings) {
  return (args, { signal, timeout = 60000 } = {}) => new Promise((resolve, reject) => {
    const script = /\.(?:m?js|cjs)$/i.test(settings.cliPath);
    execFile(script ? settings.nodePath || NODE_DEFAULT : settings.cliPath, script ? [settings.cliPath, ...args] : args, { shell: false, windowsHide: true, encoding: 'utf8', timeout, signal, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) { const output = String(stdout || stderr || error.message); const isLogin = /not logged in|CLIENT_LOGGED_OUT|尚未登录|未登录/i.test(output); reject(dataError(isLogin ? 'NOT_READY' : 'CLI_FAILED', redact(output).slice(0, 1500))); }
      else resolve(stdout);
    });
  });
}
function decode(value, accept) {
  if (typeof value === 'string') { try { return decode(JSON.parse(value), accept); } catch (error) { if (error.code) throw error; } }
  if (accept(value)) return value;
  if (value && typeof value === 'object') {
    for (const key of ['result', 'data', 'value', 'content', 'text', 'output', 'items']) {
      if (value[key] === undefined) continue;
      const candidates = Array.isArray(value[key]) ? [value[key], ...value[key]] : [value[key]];
      for (const candidate of candidates) { try { return decode(candidate, accept); } catch {} }
    }
  }
  throw dataError('LAYOUT_CHANGED', 'CLI 返回结构不受支持；请核对官方 CLI 版本及页面布局');
}
function doctorBlocks(output) {
  const text = redact(typeof output === 'string' ? output : JSON.stringify(output));
  const checks = [];
  for (const chunk of text.split(/(?=检查[^\n]*[.。…])/)) {
    const name = chunk.split(/\r?\n/)[0].replace(/^检查/, '').replace(/[.。…]+$/, '').trim();
    if (!name || !/配置|API\s*Key|Bridge|客户端|服务端|网络/.test(name)) continue;
    checks.push({ name, ok: /[✓✔]/.test(chunk) && !/[✗✘]|CLIENT_LOGGED_OUT|未登录|尚未登录|不一致|不可连接|未找到|未配置|无效/.test(chunk), message: chunk.trim().slice(0, 700) });
  }
  const bridge = checks.find(check => /Bridge/i.test(check.name));
  if (!checks.some(check => /客户端/.test(check.name)) && bridge && /^[ \t]*[✓✔][ \t]+客户端登录用户\s*[:：]\s*\S+/m.test(bridge.message)) checks.push({ name: '客户端账号', ok: bridge.ok, message: '官方 doctor 在 Bridge 明细中确认了客户端登录用户；未发现账号不一致错误' });
  return checks;
}
function currentProfile(output) {
  try { const data = decode(output, value => !!value && typeof value === 'object' && (typeof value.profile === 'string' || typeof value.profileName === 'string')); return data.profile || data.profileName; } catch {}
  const text = typeof output === 'string' ? output : JSON.stringify(output);
  return text.match(/(?:profile|当前配置|当前\s*profile)\s*[:：=]\s*([\w.-]+)/i)?.[1] || '';
}
function storeRecords(output) {
  const raw = decode(output, value => Array.isArray(value) || (value && typeof value === 'object' && (Array.isArray(value.stores) || Array.isArray(value.list))));
  return (Array.isArray(raw) ? raw : raw.stores || raw.list).map(value => ({
    id: String(value.id ?? value.storeId ?? value.store_id ?? value.browserId ?? ''), name: String(value.name ?? value.storeName ?? value.browserName ?? ''),
    marketplace: value.marketplace ?? value.site ?? value.country ?? null,
    ...(typeof value.opened === 'boolean' ? { opened: value.opened } : typeof value.isOpened === 'boolean' ? { opened: value.isOpened } : {}),
  })).filter(value => value.id);
}
function verifyPage(snapshot, storeId) {
  let url; try { url = new URL(snapshot.url); } catch { throw dataError('LAYOUT_CHANGED', '无法读取当前店铺页面 URL'); }
  if (snapshot.login || snapshot.captcha || /\/ap\/(?:signin|cvf)|captcha|validatecaptcha/i.test(url.pathname)) throw dataError('NOT_READY', '亚马逊登录已失效或遇到验证码，请在紫鸟店铺窗口完成登录后重试');
  if (url.protocol !== 'https:' || url.hostname !== 'sellercentral.amazon.com' || snapshot.marketplace !== 'US') throw dataError('WRONG_MARKETPLACE', '需要已确认的 Seller Central 美国站页面；请切换至 United States 后重试');
  if (snapshot.storeId && String(snapshot.storeId) !== storeId) throw dataError('WRONG_STORE', '页面所属店铺与选择店铺不一致');
}
function recognizedLayout(resource, headers) {
  const text = headers.map(headerKey).join('|');
  if (resource === 'products') return /sku/.test(text) && /productname|itemname|商品|产品|asin/.test(text);
  if (resource === 'orders') return /order|订单/.test(text) && /date|时间/.test(text) && /product|商品|sku|订单详情|orderdetails/.test(text);
  return /sku|asin/.test(text) && /available|fulfillable|inventory|reserved|可售|库存|数量/.test(text);
}

/** Snapshot adapter for semantic HTML / Amazon kat-table grids. Unknown layouts fail closed. */
function browserSnapshot(resource, currentOnly = false) {
  const all = (selector, root = document) => {
    const result = []; const roots = [root];
    for (let i = 0; i < roots.length; i++) { result.push(...roots[i].querySelectorAll(selector)); for (const element of roots[i].querySelectorAll('*')) if (element.shadowRoot) roots.push(element.shadowRoot); }
    return result;
  };
  const txt = element => (element?.innerText ?? element?.textContent ?? '').trim();
  const isVisible = element => !!element && element.getClientRects().length > 0;
  const marker = all('#sc-mkt-picker-nav, #sc-mkt-picker-btn, [data-current-marketplace], [data-selected-marketplace], [data-marketplace-id][aria-selected="true"], select[name="marketplace"] option:checked').filter(isVisible).map(element => [element.getAttribute('data-current-marketplace'), element.getAttribute('data-selected-marketplace'), element.getAttribute('data-marketplace-id'), txt(element)].filter(Boolean).join(' ')).join(' ');
  const marketplace = /ATVPDKIKX0DER|United States|美国|\bUSA\b/.test(marker) ? 'US' : /Canada|加拿大/.test(marker) ? 'CA' : /Mexico|墨西哥/.test(marker) ? 'MX' : null;
  const body = txt(document.body);
  const login = !!document.querySelector('#ap_email, #signInSubmit, input[name="password"]');
  const captcha = !!document.querySelector('#captchacharacters, input[name="guess"]') || /enter the characters you see|输入您看到的字符/i.test(body);
  const dateText = value => {
    const text = String(value || '').trim(); const iso = text.match(/^\d{4}-\d{2}-\d{2}(?:T\S+)?/); if (iso) return iso[0];
    const numeric = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (numeric) return `${numeric[3]}-${numeric[1].padStart(2, '0')}-${numeric[2].padStart(2, '0')}`;
    const named = text.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(\d{4})/i);
    if (!named) return ''; const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(named[1].slice(0, 3).toLowerCase()) + 1;
    return `${named[3]}-${String(month).padStart(2, '0')}-${named[2].padStart(2, '0')}`;
  };
  const rangeInputs = all('input').filter(element => isVisible(element) && (element.type === 'date' || /date|日期|开始时间|结束时间/i.test([element.getAttribute('aria-label'), element.getAttribute('placeholder'), element.name, element.id, txt(element.closest('label'))].filter(Boolean).join(' ')))).map(element => dateText(element.value).slice(0, 10)).filter(Boolean);
  const coverage = rangeInputs.length >= 2 ? { start: rangeInputs[0], end: rangeInputs[1] } : null;
  const result = { url: location.href, title: document.title, marketplace, login, captcha, coverage };
  if (currentOnly) return JSON.stringify(result);
  const match = headers => resource === 'products' ? /sku/i.test(headers.join(' ')) && /product|商品|产品|asin/i.test(headers.join(' ')) : resource === 'orders' ? /order|订单/i.test(headers.join(' ')) && /date|时间/i.test(headers.join(' ')) : /sku|asin/i.test(headers.join(' ')) && /available|inventory|fulfillable|库存|可售/i.test(headers.join(' '));
  const candidates = all('table, [role="table"], [role="grid"], kat-table').filter(isVisible);
  let table; let headers = [];
  for (const candidate of candidates) {
    const candidateHeaders = all('thead th, [role="columnheader"], kat-table-header-cell', candidate).map(txt);
    if (match(candidateHeaders)) { table = candidate; headers = candidateHeaders; break; }
  }
  if (!table) return JSON.stringify({ ...result, headers: [], rows: [], complete: false, pagination: { known: false } });
  const rowElements = all('tbody tr, [role="row"], kat-table-row', table).filter(row => !all('th, [role="columnheader"], kat-table-header-cell', row).length);
  let incompleteRow = false;
  const rows = rowElements.map(row => {
    const cells = all('td, [role="cell"], [role="gridcell"], kat-table-cell', row);
    if (cells.length !== headers.length) {
      if (cells.length === 1 && /^(?:no (?:products|orders|results|data)(?: found| available)?|暂无数据|没有商品|无结果)[.!。]?$/i.test(txt(row))) return null;
      incompleteRow = true; return null;
    }
    const record = Object.fromEntries(headers.map((header, i) => [header, txt(cells[i])]));
    const existing = names => Object.entries(record).find(([key, value]) => names.includes(key.toLowerCase().replace(/[\s_\-/]/g, '')) && String(value).trim())?.[1] || '';
    const text = txt(row);
    const pick = regex => text.match(regex)?.[1]?.trim() || '';
    record.sku ||= existing(['sku', 'sellersku', 'merchantsku']) || pick(/(?:Seller\s*SKU|SKU)\s*[:：]\s*([^\n\r]+)/i);
    record.asin ||= existing(['asin', 'asin1']) || pick(/ASIN\s*[:：]\s*([A-Z0-9]{10})/i);
    record.fnsku ||= existing(['fnsku']) || pick(/FNSKU\s*[:：]\s*([A-Z0-9]+)/i);
    const productLink = [...row.querySelectorAll('a[href]')].find(link => /\/dp\//.test(link.href));
    record.name ||= productLink ? txt(productLink) : existing(['name', 'productname', 'itemname', '商品名称', '产品名称']);
    if(resource==='products'){const picture=[...row.querySelectorAll('img')].find(img=>/\/images\/I\//.test(img.currentSrc||img.src||''));if(picture)record.imageUrl=picture.currentSrc||picture.src;}
    if (resource === 'orders') {
      record.orderId ||= text.match(/\b\d{3}-\d{7}-\d{7}\b/)?.[0] || '';
      const time = row.querySelector('time[datetime]');
      record.ordered ||= dateText(time?.getAttribute('datetime') || existing(['ordered', 'orderdate', 'purchasedate', '订购时间', '订单时间']));
      record.qty ||= pick(/(?:Quantity|Qty|数量)\s*[:：]\s*(\d+)/i);
      const total = pick(/(?:Order total|订单金额)\s*[:：]\s*\$?([\d,.]+)/i); if (total) record.amount = total;
    }
    if (resource === 'products' && typeof record.price === 'string') record.price = record.price.replace(/\s+$/, '');
    return record;
  }).filter(row => row && Object.values(row).some(Boolean));
  const paginationRoots = all('[aria-label*="pagination" i], [aria-label*="分页"], .a-pagination, [data-testid*="pagination"], kat-pagination').filter(isVisible);
  const nextNodes = paginationRoots.flatMap(root => [...root.querySelectorAll('a, button, kat-button, [role="button"]')]).filter(element => /^(?:next(?: page)?|下一页|›|»|>)$/i.test(txt(element)) || /next(?: page)?|下一页/i.test(element.getAttribute('aria-label') || ''));
  const enabled = nextNodes.filter(element => !element.disabled && element.getAttribute('aria-disabled') !== 'true' && !element.hasAttribute('disabled') && !element.closest('.a-disabled'));
  const next = enabled.length === 1 ? enabled[0] : null;
  // This ephemeral marker only identifies a verified pagination control, never a business action.
  for (const previous of all('[data-dsh-erp-pagination-next]')) previous.removeAttribute('data-dsh-erp-pagination-next');
  if (next) next.setAttribute('data-dsh-erp-pagination-next', '1');
  const count = body.match(/(?:of|共)\s*([\d,]+)\s*(?:results|products|orders|条|件)/i)?.[1];
  const reportedTotal = count ? Number(count.replaceAll(',', '')) : null;
  const paginationKnown = nextNodes.length === 1 || (paginationRoots.length > 0 && enabled.length === 0) || (reportedTotal !== null && reportedTotal === rows.length);
  const busy = all('[aria-busy="true"], .loading, [data-testid="loading"]').some(isVisible);
  return JSON.stringify({ ...result, headers, rows, complete: !busy && !incompleteRow, coverage, reportedTotal, pagination: { known: paginationKnown, next: next ? { selector: '[data-dsh-erp-pagination-next="1"]' } : null } });
}
export function snapshotScript(resource) { return `(${browserSnapshot.toString()})(${JSON.stringify(resource)}, false)`; }
const currentScript = `/* DSH_ERP_CURRENT_PAGE */ (${browserSnapshot.toString()})(null, true)`;

export function createZiniaoCollector({ settings = {}, run } = {}) {
  const execute = run || processRun(settings);
  let queue = Promise.resolve();
  async function doctor({ signal } = {}) {
    abort(signal);
    if (!run) {
      if (!settings.cliPath) return { available: false, ready: false, code: 'UNAVAILABLE', message: '未配置官方 ziniao-cli 路径；请安装 CLI 后选择其 scripts/run.js 或可执行文件', checks: [] };
      try { await access(settings.cliPath, constants.F_OK); if (/\.(?:m?js|cjs)$/i.test(settings.cliPath)) await access(settings.nodePath || NODE_DEFAULT, constants.F_OK); }
      catch { return { available: false, ready: false, code: 'UNAVAILABLE', message: 'CLI 或 Node 文件不存在，请检查连接设置中的路径', checks: [] }; }
    }
    try {
      const output = await execute(['doctor'], { signal });
      const checks = doctorBlocks(output);
      const required = [/配置/, /API\s*Key/i, /Bridge/i, /客户端/];
      const ready = required.every(pattern => checks.some(check => pattern.test(check.name) && check.ok)) && checks.every(check => check.ok);
      const message = ready ? '配置、API Key、Bridge 及客户端账号检查通过' : '环境检查未全部通过。请按诊断明细完成官方 CLI 配置、启动并登录 ZClaw；插件不会自动初始化、登录或切换账号';
      return { available: true, ready, code: ready ? 'READY' : 'NOT_READY', message, checks };
    } catch (error) { if (error.name === 'AbortError') throw error; return { available: true, ready: false, code: error.code || 'CLI_FAILED', message: redact(error.message), checks: [] }; }
  }
  async function requireReady(signal) {
    const status = await doctor({ signal });
    if (!status.ready) throw dataError(status.code, status.message);
    if (settings.profile) {
      const profile = currentProfile(await execute(['config', 'show'], { signal }));
      if (!profile || profile !== settings.profile) throw dataError('PROFILE_MISMATCH', '官方 CLI 当前 profile 与插件配置不一致，请由用户在 CLI 中切换后重试；插件不会修改全局 profile');
    }
  }
  async function stores({ signal } = {}) { await requireReady(signal); return storeRecords(await execute([...CLI_CONTRACT.store], { signal })); }
  async function collectNow(resource, inputStore, { range, signal } = {}) {
    abort(signal);
    const storeId = typeof inputStore === 'string' ? inputStore : inputStore?.id;
    let coverage = range ?? null;
    if (resource === 'orders' && !range) {
      const end = new Date(); const start = new Date(end); start.setUTCDate(start.getUTCDate() - 29);
      coverage = { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
    }
    validateContext({ resource, storeId, marketplace: 'US', range: coverage });
    const list = await stores({ signal });
    const store = list.find(value => value.id === storeId);
    if (!store) throw dataError('UNKNOWN_STORE', '所选店铺未出现在当前 profile 的官方店铺列表中');
    if (store.opened === false) throw dataError('NOT_READY', '请先在紫鸟中打开所选店铺窗口，再运行同步');
    const base = ['--store-id', storeId];
    const current = decode(await execute(['page', 'exec', ...base, '--script', currentScript], { signal }), value => !!value && typeof value === 'object' && typeof value.url === 'string');
    verifyPage(current, storeId);
    const targetId = current.targetId || current.target_id; if (targetId) base.push('--target-id', String(targetId));
    const all = []; const seen = new Set(); let pageCount = 0; let expectedTotal = null;
    while (pageCount < 500) {
      abort(signal);
      const snapshot = decode(await execute(['page', 'exec', ...base, '--script', snapshotScript(resource), '--timeout', '60000'], { signal }), value => !!value && typeof value === 'object' && typeof value.url === 'string' && Array.isArray(value.rows));
      verifyPage(snapshot, storeId);
      if (!recognizedLayout(resource, snapshot.headers || [])) throw dataError('LAYOUT_CHANGED', `请先在所选紫鸟店铺打开${{ products: '管理所有库存（商品）', orders: '管理订单', fba: 'FBA 库存' }[resource]}页面。当前表头未识别，未提交缓存；可改用对应 CSV/TSV 报表导入`);
      if (snapshot.complete !== true || snapshot.pagination?.known !== true) throw dataError('PARTIAL_RESULT', '页面仍在加载或无法确认分页终点；保留原缓存');
      if (resource === 'orders' && (!snapshot.coverage || snapshot.coverage.start !== coverage.start || snapshot.coverage.end !== coverage.end)) throw dataError('PARTIAL_RESULT', '无法确认所选订单日期范围。请在店铺页面选择相同范围后重试，或导入对应日期的订单报表');
      const fingerprint = createHash('sha256').update(JSON.stringify(snapshot.rows)).digest('hex');
      if (seen.has(fingerprint)) throw dataError('PARTIAL_RESULT', '分页内容重复，未确认翻页成功；保留原缓存');
      seen.add(fingerprint); pageCount++; all.push(...snapshot.rows);
      if (Number.isInteger(snapshot.reportedTotal) && snapshot.reportedTotal >= 0) {
        if (expectedTotal !== null && expectedTotal !== snapshot.reportedTotal) throw dataError('PARTIAL_RESULT', '分页期间记录总数发生变化，请稍后重试');
        expectedTotal = snapshot.reportedTotal;
      }
      if (!snapshot.pagination.next) {
        if (expectedTotal !== null && all.length < expectedTotal) throw dataError('PARTIAL_RESULT', '实际读取记录数小于页面总数；保留原缓存');
        const rows = normalizeRows(resource, all, { storeId, marketplace: 'US', range: coverage });
        return { resource, storeId, marketplace: 'US', storeName: store.name, rows, complete: true, coverage, source: 'ziniao-cli', fetchedAt: new Date().toISOString(), pages: pageCount };
      }
      if (snapshot.pagination.next.selector !== NEXT_SELECTOR) throw dataError('PARTIAL_RESULT', '下一页定位不属于已验证的分页按钮');
      await execute(['page', 'click', ...base, '--selector', NEXT_SELECTOR, '--timeout', '60000'], { signal });
    }
    throw dataError('PARTIAL_RESULT', '超过安全分页上限，未提交缓存；请缩小时间范围或导入报表');
  }
  return {
    doctor, stores,
    async collect(resource, store, options = {}) { abort(options.signal); const task = queue.then(() => collectNow(resource, store, options)); queue = task.catch(() => {}); return task; },
  };
}
