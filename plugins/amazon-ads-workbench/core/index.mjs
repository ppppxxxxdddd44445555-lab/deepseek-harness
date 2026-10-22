const TYPES = ['SP', 'SB', 'SD'];
const STATUSES = ['enabled', 'paused', 'archived'];
const ratio = (a, b, percent = false) => a === null || b === null || b === 0 ? null : a / b * (percent ? 100 : 1);
const numeric = value => typeof value === 'number' && Number.isFinite(value);
export function rowsForRange(data, scope = {}, view = 'campaigns', range) {
  if (view === 'products') {
    const groups = new Map();
    for (const row of rowsForRange(data, scope, 'ads', range)) {
      const key = [row.storeId, row.sku || row.id, row.asin || '-'].join('/');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return [...groups].map(([id, ads]) => {
      const first = ads[0], consistent = key => ads.every(row => row[key] === first[key]) ? first[key] : null;
      return { id, name: first.name, storeId: first.storeId, sku: first.sku, asin: first.asin, sourceAds: ads.map(row => row.id),
        adType: [...new Set(ads.map(row => row.adType))].join(' / '), available: consistent('available'), dailyUnits: consistent('dailyUnits'),
        breakEvenAcos: consistent('breakEvenAcos'), status: ads.some(row => row.status === 'enabled') ? 'enabled'
          : ads.every(row => row.status === 'archived') ? 'archived' : ads.some(row => row.status === 'paused') ? 'paused' : undefined,
        ...aggregateMetrics(ads, { currency: first.currency || 'USD' }) };
    });
  }
  const rows = selectRows(data, scope, view);
  if (!range || !data.performance || view === 'negatives' || view === 'logs') return rows;
  return rows.map(row => {
    const facts = data.performance.filter(fact => fact.view === view && fact.entityId === row.id
      && fact.storeId === row.storeId && fact.date >= range.start && fact.date <= range.end);
    return { ...row, ...aggregateMetrics(facts, { currency: row.currency || 'USD' }) };
  });
}

export function aggregateMetrics(rows, { currency = rows[0]?.currency || 'USD', rates = {} } = {}) {
  const factors = rows.map(row => {
    const source = row.currency || currency;
    if (source === currency) return 1;
    if (!numeric(rates[source]) || rates[source] <= 0 || !numeric(rates[currency]) || rates[currency] <= 0)
      throw new Error('A valid exchange rate is required for ' + source + ' to ' + currency);
    return rates[source] / rates[currency];
  });
  const sum = (key, money = false) => rows.length && rows.every(row => numeric(row[key]))
    ? rows.reduce((total, row, index) => total + row[key] * (money ? factors[index] : 1), 0) : null;
  const spend = sum('spend', true), sales = sum('sales', true), totalSales = sum('totalSales', true), directSales = sum('directSales', true), directOrders = sum('directOrders');
  const clicks = sum('clicks'), impressions = sum('impressions'), orders = sum('orders');
  return { currency, spend, sales, totalSales, directSales, directOrders, clicks, impressions, orders,
    acos: ratio(spend, sales, true), roas: ratio(sales, spend), tacos: ratio(spend, totalSales, true),
    cpc: ratio(spend, clicks), ctr: ratio(clicks, impressions, true), cvr: ratio(orders, clicks, true), cpa: ratio(spend, orders) };
}

export function selectRows(data, scope = {}, view = 'campaigns') {
  let rows = data[view] || [];
  if (scope.storeId && scope.storeId !== 'all') rows = rows.filter(row => row.storeId === scope.storeId);
  if (scope.adType) rows = rows.filter(row => (row.adType || (data.campaigns || [])
    .find(campaign => campaign.storeId === row.storeId && campaign.id === row.campaignId)?.adType) === scope.adType);
  if (scope.campaignId) rows = rows.filter(row => (view === 'campaigns' ? row.id : row.campaignId) === scope.campaignId);
  if (scope.adGroupId) rows = rows.filter(row => (view === 'adGroups' ? row.id : row.adGroupId) === scope.adGroupId);
  if (view === 'negatives' && scope.campaignId && !scope.adGroupId) rows = rows.filter(row => !row.adGroupId);
  if (scope.campaignStatus) {
    const ids = new Set((data.campaigns || []).filter(row => row.status === scope.campaignStatus).map(row => row.storeId + '/' + row.id));
    rows = rows.filter(row => ids.has(row.storeId + '/' + (view === 'campaigns' ? row.id : row.campaignId)));
  }
  if (scope.adGroupStatus) {
    const ids = new Set((data.adGroups || []).filter(row => row.status === scope.adGroupStatus).map(row => row.storeId + '/' + row.id));
    rows = rows.filter(row => ids.has(row.storeId + '/' + (view === 'adGroups' ? row.id : row.adGroupId)));
  }
  return rows;
}

export function buildTree(data, scope = {}) {
  const labels = { SP: '商品推广', SB: '品牌推广', SD: '展示型推广' };
  const leaf = (view, scoped) => ({ key: [scoped.storeId, scoped.adType, scoped.campaignId, scoped.adGroupId || '-', view].join('/'),
    kind: 'leaf', view, name: view, scope: scoped, count: ['ads', 'keywords', 'targets', 'negatives'].includes(view)
      ? selectRows(data, scoped, view).length : null, children: [] });
  const makeTypes = scoped => (data.live?['SP']:TYPES).map(adType => {
    const typed = { ...scoped, adType };
    return { key: scoped.storeId + '/' + adType, kind: 'type', adType, name: labels[adType], scope: typed,
      count: selectRows(data, typed, 'campaigns').length, view: 'campaigns', children: STATUSES.map(status => {
        const selected = selectRows(data, { ...typed, campaignStatus: status }, 'campaigns');
        return { key: scoped.storeId + '/' + adType + '/status/' + status, kind: 'campaignStatus', name: 'campaigns',
          status, count: selected.length, view: 'campaigns', scope: { ...typed, campaignStatus: status },
          children: selected.map(campaign => {
            const cs = { ...typed, campaignId: campaign.id };
            return { key: scoped.storeId + '/' + adType + '/' + campaign.id, kind: 'campaign', name: campaign.name,
              targetingType: campaign.targetingType, status: campaign.status, scope: cs, view: 'adGroups', children: [
                ...STATUSES.map(groupStatus => {
                  const groups = selectRows(data, { ...cs, adGroupStatus: groupStatus }, 'adGroups');
                  return { key: scoped.storeId + '/' + adType + '/' + campaign.id + '/groups/' + groupStatus,
                    kind: 'groupStatus', name: 'adGroups', status: groupStatus, count: groups.length,
                    scope: { ...cs, adGroupStatus: groupStatus }, view: 'adGroups',
                    children: groups.map(group => {
                      const gs = { ...cs, adGroupId: group.id };
                      const targetingView = group.targetingType === 'keyword' ? 'keywords' : 'targets';
                      return { key: scoped.storeId + '/' + adType + '/' + campaign.id + '/' + group.id,
                        kind: 'adGroup', name: group.name, targetingType: group.targetingType, scope: gs,
                        view: targetingView, children: ['ads', targetingView, 'negatives', 'searchTerms', 'logs'].map(view => leaf(view, gs)) };
                    }) };
                }),
                ...['negatives', 'searchTerms', 'placements', 'logs'].map(view => leaf(view, cs)),
              ] };
          }) };
      }) };
  });
  if (scope.storeId && scope.storeId !== 'all') return makeTypes({ storeId: scope.storeId });
  return (data.stores || []).map(store => ({ key: store.id, kind: 'store', name: store.name,
    scope: { storeId: store.id }, view: 'campaigns', children: makeTypes({ storeId: store.id }) }));
}

const canonicalValue = value => {
  if (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim())) return Number(value);
  return value;
};
const sameIdentity = (a, b) => ['storeId', 'adType', 'entityId', 'field'].every(key => a[key] === b[key]);
const sameChange = (a, b) => sameIdentity(a, b) && a.before !== undefined && b.before !== undefined
  && a.before !== null && b.before !== null && a.after !== undefined && b.after !== undefined
  && JSON.stringify(canonicalValue(a.before)) === JSON.stringify(canonicalValue(b.before))
  && JSON.stringify(canonicalValue(a.after)) === JSON.stringify(canonicalValue(b.after));

export function mergeLogs(records, { windowMs = 120000 } = {}) {
  const seen = new Map(), unique = [], conflicted = new Set();
  for (const record of records) {
    const eventId = record.sourceEventId || record.id;
    // No stable identity means there is no safe source-level deduplication.
    const key = eventId ? [record.source, record.storeId, record.adType, eventId].join('/') : null;
    if (key && seen.has(key)) {
      const previous = seen.get(key);
      if (JSON.stringify(previous) === JSON.stringify(record)) continue;
      conflicted.add(previous); conflicted.add(record);
    }
    if (key) seen.set(key, record);
    unique.push(record);
  }
  const local = unique.filter(row => row.source === 'dsh'), platform = unique.filter(row => row.source !== 'dsh');
  const consumed = new Set(), pairs = new Map();
  for (const a of local) {
    if (!a.correlationId || a.status !== 'success') continue;
    const candidates = platform.filter(b => a.correlationId === b.correlationId && a.storeId === b.storeId && a.adType === b.adType);
    if (candidates.length === 1 && local.filter(b => b.correlationId === a.correlationId && b.storeId === a.storeId && b.adType === a.adType).length === 1) {
      const b = candidates[0];
      if (sameChange(a, b) && !conflicted.has(a) && !conflicted.has(b)) { pairs.set(a, { b, status: 'confirmed' }); consumed.add(b); }
      else { conflicted.add(a); conflicted.add(b); }
    }
  }
  const eligible = (a, b) => a.status === 'success' && !conflicted.has(a) && !conflicted.has(b)
    && sameChange(a, b) && Math.abs(Date.parse(a.occurredAt) - Date.parse(b.occurredAt)) <= windowMs;
  const candidates = new Map();
  for (const a of local.filter(row => !pairs.has(row))) candidates.set(a, platform.filter(b => !consumed.has(b) && eligible(a, b)));
  const review = new Set();
  for (const [a, matches] of candidates) {
    if (matches.length === 0) continue;
    const b = matches[0], otherLocals = [...candidates].filter(([, values]) => values.includes(b));
    if (matches.length === 1 && otherLocals.length === 1) { pairs.set(a, { b, status: 'inferred' }); consumed.add(b); }
    else { review.add(a); matches.forEach(row => review.add(row)); otherLocals.forEach(([row]) => review.add(row)); }
  }
  const output = unique.filter(row => !consumed.has(row)).map(row => {
    const match = pairs.get(row);
    return { ...row, origin: row.source === 'dsh' ? 'DSH' : row.origin || 'external_unknown',
      actor: row.actor || null, evidence: match ? [row, match.b] : [row],
      linkStatus: conflicted.has(row) ? 'conflict' : match?.status || (review.has(row) ? 'review' : 'unmatched'),
      sources: match ? [row.source, match.b.source] : [row.source] };
  });
  return output.sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
}

export function buildAiContext({ data, scope = {}, view = 'campaigns', range, mode = 'demo', currency = 'USD', selectedIds }) {
  const dated = rowsForRange(data, scope, view, range);
  const rows = view === 'logs' ? mergeLogs(dated) : dated;
  const allowed = ['id', 'name', 'text', 'storeId', 'adType', 'campaignId', 'adGroupId', 'status', 'spend', 'sales',
    'impressions', 'clicks', 'orders', 'budget', 'bid', 'currency', 'field', 'before', 'after', 'occurredAt',
    'actor', 'origin', 'method', 'linkStatus', 'source', 'asin', 'sku', 'available', 'dailyUnits', 'breakEvenAcos', 'sourceAds',
    'productId','brand','material','description','productDimensions','dimensionUnit','testData'];
  const selected = Array.isArray(selectedIds) ? rows.filter(row => selectedIds.includes(row.id)) : rows;
  const rates = data.rates || { [currency]: 1 };
  const exchangeRates = Object.fromEntries([...new Set([currency, ...selected.map(row => row.currency || currency)])]
    .filter(code => rates[code] !== undefined).map(code => [code, rates[code]]));
  const scopeLabels = [data.stores?.find(row => row.id === scope.storeId)?.name || '全部店铺', scope.adType,
    data.campaigns?.find(row => row.storeId === scope.storeId && row.id === scope.campaignId)?.name,
    data.adGroups?.find(row => row.storeId === scope.storeId && row.id === scope.adGroupId)?.name].filter(Boolean);
  return { scope: { ...scope }, scopeLabels, timeZones: (data.stores || []).filter(row => !scope.storeId || scope.storeId === 'all' || row.id === scope.storeId).map(row => row.timeZone),
    view, range, currency, rowCount: selected.length, rowsTruncated: selected.length > 20,
    metrics: aggregateMetrics(selected, { currency, rates }), exchangeRates,
    rows: selected.slice(0, 20).map(row => Object.fromEntries(allowed.filter(key => row[key] !== undefined).map(key => [key, row[key]]))),
    dataSource: { mode, source: mode === 'demo' ? 'fictional_sample_data' : mode === 'live' ? 'amazon_ads_api' : 'not_connected', generatedAt: new Date().toISOString() } };
}
