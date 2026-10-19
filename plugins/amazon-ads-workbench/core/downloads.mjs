import { aggregateMetrics, rowsForRange } from './index.mjs';

/** Build dashboard export datasets for the selected scope, dates and display currency. */
export function buildDownloadReports(data, { scope, range, currency }) {
  const view = scope.adGroupId ? 'adGroups' : 'campaigns';
  const campaigns = rowsForRange(data, scope, view, range);
  const ids = new Set(campaigns.map(row => row.storeId + '/' + row.id));
  const facts = (data.performance || []).filter(row => row.view === view && ids.has(row.storeId + '/' + row.entityId)
    && (!range || row.date >= range.start && row.date <= range.end));
  const aggregate = rows => aggregateMetrics(rows, { currency, rates: data.rates });
  const daily = [...new Set(facts.map(row => row.date))].sort().map(date => ({ date, ...aggregate(facts.filter(row => row.date === date)) }));
  const metrics = aggregate(campaigns);
  const moneyFields = rows => rows.map(row => ({ ...row, ...aggregate([row]) }));
  const adTypes = data.live ? [...new Set(campaigns.map(row => row.adType))] : ['SP', 'SB', 'SD'];
  const types = adTypes.map(adType => ({ adType, ...aggregate(campaigns.filter(row => row.adType === adType)) }));
  const monthly = scope.storeId === 'us' && !scope.adType && !scope.campaignId && !scope.adGroupId && data.monthlyBudget != null
    ? [{ currency: 'USD', month: data.range.end.slice(0, 7), monthlyBudget: data.monthlyBudget, monthlySpend: data.monthlySpend, monthlyProjection: data.monthlyProjection }] : [];
  return [
    { id: 'sales', rows: daily.map(({ date, currency, spend, sales, acos, roas }) => ({ date, currency, spend, sales, acos, roas })) },
    { id: 'traffic', rows: daily.map(({ date, currency, impressions, clicks, ctr, cpc }) => ({ date, currency, impressions, clicks, ctr, cpc })) },
    { id: 'types', rows: campaigns.length ? types : [] },
    { id: 'placements', rows: moneyFields(rowsForRange(data, scope, 'placements', range)) },
    { id: 'funnel', rows: campaigns.length ? [{ currency, impressions: metrics.impressions, clicks: metrics.clicks, orders: metrics.orders, ctr: metrics.ctr, cvr: metrics.cvr, cpc: metrics.cpc }] : [] },
    { id: 'budget', rows: monthly },
    { id: 'campaigns', rows: moneyFields([...campaigns].sort((a, b) => b.sales - a.sales)) },
    { id: 'searchTerms', rows: moneyFields(rowsForRange(data, scope, 'searchTerms', range).sort((a, b) => b.spend - a.spend)) },
  ];
}

/** Encode selected reports as one UTF-8 CSV with source and reporting-period columns. */
export function reportsToCsv(reports, { scope, range, source } = {}) {
  const rows = reports.flatMap(report => report.rows.map(row => ({ source, report: report.id, scopeStore: scope?.storeId,
    rangeStart: report.id === 'budget' ? undefined : range?.start, rangeEnd: report.id === 'budget' ? undefined : range?.end, ...row })));
  if (!rows.length) throw new Error('NO_REPORTS');
  const keys = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const cell = value => {
    const raw = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
    const safe = typeof value === 'string' && /^\s*[=+\-@]/.test(raw) ? "'" + raw : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return '\ufeff' + [keys.map(cell).join(','), ...rows.map(row => keys.map(key => cell(row[key])).join(','))].join('\r\n') + '\r\n';
}
