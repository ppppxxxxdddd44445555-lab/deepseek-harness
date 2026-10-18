import { zipSync, strToU8 } from 'fflate';
import { aggregateMetrics, rowsForRange } from './index.mjs';
import { buildDownloadReports } from './downloads.mjs';

export const reportLabels = { sales: '花费与销售表现', traffic: '曝光与点击', types: '广告类型分布', placements: '广告位表现', funnel: '转化漏斗', budget: '本月预算进度', campaigns: '广告活动', adGroups: '广告组', ads: '推广商品', keywords: '关键词', targets: '商品投放', negatives: '否定投放', searchTerms: '搜索词', logs: '操作日志' };
const fields = {
  source: ['数据来源', '识别信息'], storeName: ['店铺', '识别信息'], currency: ['币种', '识别信息'], originalCurrency: ['原币种', '识别信息'], exchangeRate: ['换算汇率', '识别信息'],
  id: ['记录ID', '识别信息'], campaignName: ['广告活动', '识别信息'], adGroupName: ['广告组', '识别信息'], name: ['名称', '识别信息'], text: ['关键词或搜索词', '识别信息'], asin: ['ASIN', '识别信息'], sku: ['SKU', '识别信息'], adType: ['广告类型', '识别信息'], matchType: ['匹配方式', '识别信息'],
  date: ['日期', '时间信息'], rangeStart: ['统计开始日期', '时间信息'], rangeEnd: ['统计结束日期', '时间信息'], month: ['预算月份', '时间信息'], occurredAt: ['变更时间 (UTC)', '时间信息'], rateDate: ['汇率日期', '时间信息'],
  status: ['状态', '投放设置'], budget: ['日预算', '投放设置'], bid: ['竞价', '投放设置'], strategy: ['竞价策略', '投放设置'], adjustment: ['竞价调整 (%)', '投放设置'],
  impressions: ['曝光量', '效果指标'], clicks: ['点击量', '效果指标'], spend: ['广告花费', '效果指标'], sales: ['广告销售额', '效果指标'], orders: ['广告订单', '效果指标'], ctr: ['CTR (%)', '效果指标'], cpc: ['CPC', '效果指标'], acos: ['ACOS (%)', '效果指标'], roas: ['ROAS', '效果指标'], cvr: ['CVR (%)', '效果指标'],
  monthlyBudget: ['月度预算', '投放设置'], monthlySpend: ['月度已花费', '效果指标'], monthlyProjection: ['预计月末花费', '效果指标'],
  actor: ['发起人', '日志信息'], origin: ['发起平台', '日志信息'], field: ['修改字段', '日志信息'], before: ['修改前', '日志信息'], after: ['修改后', '日志信息'], method: ['执行方式', '日志信息'], error: ['错误信息', '日志信息'],
};
const metricKeys = ['impressions', 'clicks', 'spend', 'sales', 'orders', 'ctr', 'cpc', 'acos', 'roas', 'cvr'];
const layouts = {
  sales: ['date', 'spend', 'sales', 'acos', 'roas'], traffic: ['date', 'impressions', 'clicks', 'ctr', 'cpc'], types: ['adType', ...metricKeys],
  funnel: metricKeys, budget: ['month', 'monthlyBudget', 'monthlySpend', 'monthlyProjection'],
  campaigns: ['id', 'name', 'adType', 'status', 'budget', 'strategy', ...metricKeys],
  adGroups: ['id', 'name', 'campaignName', 'status', 'bid', ...metricKeys],
  ads: ['id', 'name', 'campaignName', 'adGroupName', 'sku', 'asin', 'status', ...metricKeys],
  keywords: ['id', 'text', 'campaignName', 'adGroupName', 'matchType', 'status', 'bid', ...metricKeys],
  targets: ['id', 'text', 'asin', 'campaignName', 'adGroupName', 'status', 'bid', ...metricKeys],
  negatives: ['id', 'text', 'campaignName', 'adGroupName', 'matchType', 'status'],
  searchTerms: ['id', 'text', 'campaignName', 'adGroupName', 'matchType', ...metricKeys],
  placements: ['id', 'name', 'campaignName', 'adjustment', ...metricKeys],
  logs: ['id', 'occurredAt', 'campaignName', 'adGroupName', 'field', 'before', 'after', 'origin', 'actor', 'method', 'status', 'error'],
};

/** Return fields supported by a report, including localized labels and units. */
export function columnDefinitions(reportId) {
  return [...new Set(['source', 'storeName', 'currency', ...(reportId === 'budget' ? [] : ['rangeStart', 'rangeEnd']), ...(layouts[reportId] || []), 'originalCurrency', 'exchangeRate', 'rateDate'])]
    .map(key => ({ key, label: fields[key][0], group: fields[key][1] }));
}

const keyOf = row => row.storeId + '/' + row.id;
const validDate = value => { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const date = new Date(value + 'T00:00:00Z'); return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value; };
const moneyKeys = ['budget', 'bid', 'monthlyBudget', 'monthlySpend', 'monthlyProjection'];

/** Build configurable reports without mutating the cached source data. */
export function configuredReports(data, options) {
  const { scope = {}, range, currency = 'USD', campaignKeys = [], groupKeys = [], adTypes = [], aggregation = 'day', currencyMode = 'convert', recordMode = 'all', context, sample = true } = options;
  if (!range || !validDate(range.start) || !validDate(range.end) || range.start > range.end) throw new Error('INVALID_RANGE');
  if (!['day', 'week', 'month', 'period'].includes(aggregation)) throw new Error('INVALID_AGGREGATION');
  if (recordMode !== 'all' && !context) throw new Error('NO_CONTEXT');
  const campaignAllowed = row => (!scope.storeId || scope.storeId === 'all' || row.storeId === scope.storeId)
    && (!scope.adType || row.adType === scope.adType) && (!adTypes.length || adTypes.includes(row.adType))
    && (!scope.campaignId || row.id === scope.campaignId) && (!campaignKeys.length || campaignKeys.includes(keyOf(row)));
  const campaigns = data.campaigns.filter(campaignAllowed);
  const campaignSet = new Set(campaigns.map(keyOf));
  const groups = data.adGroups.filter(row => campaignSet.has(row.storeId + '/' + row.campaignId)
    && (!scope.adGroupId || row.id === scope.adGroupId) && (!groupKeys.length || groupKeys.includes(keyOf(row))));
  const groupFilter = Boolean(scope.adGroupId || groupKeys.length);
  const groupSet = new Set(groups.map(keyOf));
  const filtered = { ...data, campaigns: groupFilter ? campaigns.filter(row => groups.some(group => group.storeId === row.storeId && group.campaignId === row.id)) : campaigns, adGroups: groups };
  for (const view of ['ads', 'keywords', 'targets', 'negatives', 'searchTerms', 'placements', 'logs']) {
    filtered[view] = (data[view] || []).filter(row => campaignSet.has(row.storeId + '/' + row.campaignId)
      && (!groupFilter || groupSet.has(row.storeId + '/' + row.adGroupId)));
  }
  if (groupFilter) {
    const facts = data.performance.filter(row => row.view === 'adGroups' && groupSet.has(row.storeId + '/' + row.entityId));
    const replacement = new Map();
    for (const fact of facts) {
      const group = groups.find(row => row.storeId === fact.storeId && row.id === fact.entityId);
      const key = [fact.storeId, group.campaignId, fact.date].join('/');
      if (!replacement.has(key)) replacement.set(key, []);
      replacement.get(key).push(fact);
    }
    filtered.performance = [...data.performance.filter(row => row.view !== 'campaigns'), ...[...replacement.values()].map(rows => ({ view: 'campaigns', entityId: groups.find(group => group.storeId === rows[0].storeId && group.id === rows[0].entityId).campaignId, storeId: rows[0].storeId, date: rows[0].date, ...aggregateMetrics(rows) }))];
  }
  const stores = data.stores.filter(store => filtered.campaigns.some(row => row.storeId === store.id));
  const partitions = currencyMode === 'separate' ? [...new Set(stores.map(store => store.currency))] : [currency];
  const combined = new Map();
  for (const targetCurrency of partitions) {
    const localScope = { storeId: scope.storeId || 'all' };
    let local = filtered;
    if (currencyMode === 'separate') {
      const storeSet = new Set(stores.filter(store => store.currency === targetCurrency).map(store => store.id));
      local = { ...filtered };
      for (const key of ['campaigns', 'adGroups', 'ads', 'keywords', 'targets', 'negatives', 'searchTerms', 'placements', 'logs', 'performance']) local[key] = filtered[key].filter(row => storeSet.has(row.storeId));
    }
    const sourceCurrencies = [...new Set(local.campaigns.map(row => row.currency))];
    let reports = buildDownloadReports(local, { scope: localScope, range, currency: targetCurrency });
    for (const id of ['adGroups', 'ads', 'keywords', 'targets', 'negatives', 'logs']) reports.push({ id, rows: rowsForRange(local, localScope, id, range) });
    if (scope.adType || scope.campaignId || scope.adGroupId || campaignKeys.length || groupKeys.length || adTypes.length) reports.find(row => row.id === 'budget').rows = [];
    reports = reports.map(report => ({ ...report, rows: (report.id === 'logs' && context?.view === 'logs' && recordMode !== 'all' ? context.rows.filter(row => local.campaigns.some(campaign => campaign.storeId === row.storeId && campaign.id === row.campaignId)) : report.rows)
      .filter(row => report.id !== 'logs' || row.occurredAt.slice(0, 10) >= range.start && row.occurredAt.slice(0, 10) <= range.end) }));
    const dailySpend = new Map(reports.find(report => report.id === 'sales').rows.map(row => [row.date, row.spend]));
    for (const report of reports) {
      if (['sales', 'traffic'].includes(report.id) && aggregation !== 'day') {
        const buckets = new Map();
        for (const row of report.rows) {
          let date = row.date;
          if (aggregation === 'period') date = range.start + ' ~ ' + range.end;
          if (aggregation === 'month') date = date.slice(0, 7);
          if (aggregation === 'week') { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); date = d.toISOString().slice(0, 10); }
          if (!buckets.has(date)) buckets.set(date, []);
          buckets.get(date).push(report.id === 'traffic' ? { ...row, spend: dailySpend.get(row.date) } : row);
        }
        report.rows = [...buckets].map(([date, rows]) => ({ date, ...aggregateMetrics(rows, { currency: targetCurrency }) }));
      }
      report.rows = report.rows.map(row => {
        const nativeCurrency = data.stores.find(store => store.id === row.storeId)?.currency || (sourceCurrencies.length === 1 ? sourceCurrencies[0] : row.currency) || targetCurrency;
        const factor = nativeCurrency === targetCurrency ? 1 : data.rates[nativeCurrency] / data.rates[targetCurrency];
        const changed = { ...row };
        // Monthly store plans and log change amounts retain their own currency.
        const keepNative = report.id === 'budget' || report.id === 'logs';
        if (!keepNative) {
          if (!['sales', 'traffic', 'types', 'funnel', 'campaigns', 'searchTerms', 'placements'].includes(report.id) && report.id !== 'negatives') Object.assign(changed, aggregateMetrics([row], { currency: targetCurrency, rates: data.rates }));
          for (const key of moneyKeys) if (typeof row[key] === 'number') changed[key] = row[key] * factor;
        }
        const store = data.stores.find(store => store.id === row.storeId);
        const campaign = data.campaigns.find(item => item.storeId === row.storeId && item.id === row.campaignId);
        const group = data.adGroups.find(item => item.storeId === row.storeId && item.id === row.adGroupId);
        return { ...changed, source: sample ? '示例数据' : '广告数据', storeName: store?.name || (scope.storeId === 'all' ? '全部店铺' : data.stores.find(store => store.id === scope.storeId)?.name),
          campaignName: campaign?.name, adGroupName: group?.name, currency: keepNative ? nativeCurrency : targetCurrency,
          originalCurrency: !row.storeId && sourceCurrencies.length > 1 ? sourceCurrencies.join(' / ') : nativeCurrency,
          exchangeRate: !row.storeId && sourceCurrencies.length > 1 ? null : keepNative ? 1 : factor, rateDate: data.rateDate,
          rangeStart: report.id === 'budget' ? undefined : range.start, rangeEnd: report.id === 'budget' ? undefined : range.end };
      });
      if (recordMode !== 'all') {
        if (report.id !== context.view) continue;
        const allowed = new Set(recordMode === 'selected' ? context.selectedKeys : context.rows.map(keyOf));
        report.rows = report.rows.filter(row => allowed.has(keyOf(row)));
      }
      if (!combined.has(report.id)) combined.set(report.id, { id: report.id, rows: [] });
      combined.get(report.id).rows.push(...report.rows);
    }
  }
  return [...combined.values()];
}

/** Return selected report fields with required sample/source identification. */
export function selectedColumns(reportId, value) {
  const supported = columnDefinitions(reportId).map(field => field.key);
  const chosen = Array.isArray(value) ? [...new Set(value)].filter(key => supported.includes(key)) : supported;
  if (!chosen.includes('source')) chosen.unshift('source');
  if (!chosen.includes('currency')) chosen.push('currency');
  return chosen;
}

/** Format preview and CSV numbers consistently without floating-point display residue. */
export function exportValue(value, key) {
  if (typeof value !== 'number') return value;
  if (!Number.isFinite(value)) return null;
  const digits = ['impressions', 'clicks', 'orders'].includes(key) ? 0 : ['exchangeRate', 'before', 'after'].includes(key) ? 6 : key === 'bid' ? 4 : 2;
  return Number(value.toFixed(digits));
}

/** Encode exactly the selected column order, retaining numeric percentages and blank missing data. */
export function encodeReport(report, columns, { language = 'zh', fields: definitions = columnDefinitions(report.id) } = {}) {
  if (!columns.length) throw new Error('NO_COLUMNS');
  const cell = value => { const raw = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value); return '"' + (typeof value === 'string' && /^\s*[=+\-@]/.test(raw) ? "'" + raw : raw).replaceAll('"', '""') + '"'; };
  const headings = columns.map(key => language === 'en' ? key : definitions.find(field => field.key === key)?.label || key);
  return '\ufeff' + [headings.map(cell).join(','), ...report.rows.map(row => columns.map(key => cell(exportValue(row[key], key))).join(','))].join('\r\n') + '\r\n';
}

/** Describe files before encoding so previews do not build large archives. */
export function exportFilePlan(reports, { range, sample = true, currencyMode = 'convert' } = {}) {
  const files = [];
  for (const report of reports.filter(report => report.rows.length)) {
    const groups = currencyMode === 'separate' ? [...new Set(report.rows.map(row => row.currency))] : [null];
    for (const currency of groups) {
      const rows = report.rows.filter(row => !currency || row.currency === currency);
      const month = report.id === 'budget' ? rows[0].month : [range?.start, range?.end].filter(Boolean).join('_');
      const name = ['dsh', sample ? 'sample' : 'ads', report.id, currency, month].filter(Boolean).join('-') + '.csv';
      files.push({ name, report: { ...report, rows } });
    }
  }
  return files;
}

/** Create a CSV or ZIP, keeping independent report schemas and currencies. */
export function createExportFiles(reports, { columns = {}, language = 'zh', range, sample = true, currencyMode = 'convert' } = {}) {
  const files = Object.fromEntries(exportFilePlan(reports, { range, sample, currencyMode }).map(({ name, report }) => [name,
    strToU8(encodeReport(report, columns[report.id] || columnDefinitions(report.id).map(field => field.key), { language }))]));
  const names = Object.keys(files);
  if (!names.length) throw new Error('NO_REPORTS');
  return names.length === 1 ? { bytes: files[names[0]], extension: 'csv', filename: names[0], files: names }
    : { bytes: zipSync(files), extension: 'zip', filename: ['dsh', sample ? 'sample' : 'ads', 'reports', range?.start, range?.end].filter(Boolean).join('-') + '.zip', files: names };
}

/** Validate saved browser templates and discard fields unsupported by this version. */
export function sanitizeTemplate(value) {
  if (!value || typeof value !== 'object') throw new Error('INVALID_TEMPLATE');
  const columns = {};
  for (const id of Object.keys(reportLabels)) if (Array.isArray(value.columns?.[id])) columns[id] = selectedColumns(id, value.columns[id]);
  return { columns, language: value.language === 'en' ? 'en' : 'zh', reports: Array.isArray(value.reports) ? value.reports.filter(id => id in reportLabels) : [] };
}
