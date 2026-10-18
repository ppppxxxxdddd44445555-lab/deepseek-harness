// All records here are fictional. A source marked "amazon" is simulated
// platform evidence, never a claim that Amazon returned this record.
export function createDemoData() {
  const stores = [{ id: 'us', name: 'NorthPeak-US', site: '美国站', currency: 'USD', timeZone: 'America/Los_Angeles' },
    { id: 'uk', name: 'NorthPeak-UK', site: '英国站', currency: 'GBP', timeZone: 'Europe/London' }];
  const defs = [
    ['c1', 'us', 'SP', 'SP-保温杯-核心词-精准', 'enabled', 'manual', 80, 684.20, 4091.52, 184300, 782, 124],
    ['c2', 'us', 'SP', 'SP-保温杯-商品投放', 'enabled', 'manual', 35, 276.40, 1154.90, 79600, 326, 35],
    ['c3', 'us', 'SP', 'SP-保温杯-自动探索', 'enabled', 'auto', 45, 492.30, 1586.13, 148700, 598, 48],
    ['c4', 'us', 'SB', 'SB-品牌词-视频', 'enabled', 'manual', 60, 538.60, 2689.50, 213800, 728, 82],
    ['c5', 'us', 'SP', 'SP-收纳盒-广泛拓词', 'paused', 'manual', 30, 312.80, 642.10, 91400, 388, 23],
    ['c6', 'us', 'SD', 'SD-访客再营销', 'enabled', 'manual', 35, 186.20, 941.76, 108200, 264, 28],
    ['c7', 'uk', 'SP', 'SP-保温杯-核心词-英国', 'enabled', 'manual', 50, 238.50, 1189.30, 92300, 315, 42],
  ];
  const campaigns = defs.map(([id, storeId, adType, name, status, targetingType, budget, spend, sales, impressions, clicks, orders]) =>
    ({ id, storeId, adType, name, status, targetingType, budget, spend, sales, impressions, clicks, orders,
      totalSales: sales * 2.6, currency: stores.find(store => store.id === storeId).currency, version: 1 }));
  const adGroups = campaigns.map((c, index) => ({ ...c, id: 'g' + (index + 1), campaignId: c.id, name:
    c.id === 'c1' ? '保温杯-关键词投放组' : c.id === 'c2' ? '保温杯-商品投放组' : c.id === 'c3' ? '保温杯-自动投放组' : c.name.replace(/^[A-Z]+-/, '') + '-广告组',
    targetingType: ['c2', 'c3', 'c6'].includes(c.id) ? 'product' : 'keyword' }));
  const base = id => { const g = adGroups.find(row => row.id === id); return { storeId: g.storeId, adType: g.adType, campaignId: g.campaignId, adGroupId: id, currency: g.currency }; };
  const keywordDefs = [
    ['k1', 'g1', 'stainless steel water bottle', 'exact', .82, 380, 2320, 430, 70],
    ['k2', 'g1', 'insulated water bottle 24 oz', 'exact', .88, 200, 1260, 240, 38],
    ['k3', 'g1', 'metal water bottle', 'exact', .77, 104.20, 511.52, 112, 16],
    ['k4', 'g4', 'northpeak bottle', 'phrase', .73, 538.60, 2689.50, 728, 82],
    ['k5', 'g5', 'storage bins', 'broad', .85, 312.80, 642.10, 388, 23],
    ['k6', 'g7', 'insulated bottle uk', 'exact', .65, 238.50, 1189.30, 315, 42],
  ];
  const keywords = keywordDefs.map(([id, gid, text, matchType, bid, spend, sales, clicks, orders]) =>
    ({ ...base(gid), id, text, name: text, matchType, bid, spend, sales, clicks, orders, impressions: clicks * 170, status: 'enabled' }));
  const ads = adGroups.map((g, index) => ({ ...base(g.id), id: 'ad' + index, name: index === 4 ? 'NorthPeak 可折叠收纳盒' : 'NorthPeak 24oz 保温杯',
    sku: index === 4 ? 'NP-BIN-GRY' : 'NP-BTL-24-BLK', asin: index === 4 ? 'B0D7BX1R42' : 'B0C8N4P2K7',
    status: g.status, spend: g.spend, sales: g.sales, clicks: g.clicks, orders: g.orders, impressions: g.impressions,
    available: index === 4 ? 428 : 145, dailyUnits: index === 4 ? 8 : 16, breakEvenAcos: 35 }));
  const targets = [
    { ...base('g2'), id: 'pt1', text: 'ASIN · B0D7BX1R42', bid: .72, spend: 146.20, sales: 604.55, clicks: 186, orders: 19 },
    { ...base('g2'), id: 'pt2', text: '类目 · 保温水杯', bid: .68, spend: 130.20, sales: 550.35, clicks: 140, orders: 16 },
    ...['紧密匹配', '宽泛匹配', '同类商品', '关联商品'].map((text, index) => ({ ...base('g3'), id: 'auto' + index, text,
      bid: .60 + index * .05, spend: [196.92, 147.69, 98.46, 49.23][index],
      sales: [702.21, 330.89, 389.95, 163.08][index], clicks: [240, 180, 120, 58][index], orders: [21, 10, 12, 5][index] })),
    { ...base('g6'), id: 'aud1', text: '浏览再营销 · 30天', bid: .80, spend: 186.20, sales: 941.76, clicks: 264, orders: 28 },
  ].map(row => ({ ...row, status: 'enabled', impressions: row.clicks * 210 }));
  const negatives = [
    { ...base('g1'), id: 'n1', text: 'glass water bottle', matchType: 'negativeExact', status: 'enabled' },
    { storeId: 'us', adType: 'SP', campaignId: 'c1', id: 'n2', text: 'kids plastic bottle', matchType: 'negativePhrase', status: 'enabled' },
  ];
  const searchTerms = [
    ['s1', 'stainless steel water bottle', 430, 380, 70, 2320, 'harvest'],
    ['s2', 'insulated water bottle 24 oz', 240, 200, 38, 1260, 'harvest'],
    ['s3', 'water bottle', 240, 210, 30, 1000, 'lower'],
    ['s4', 'kids plastic water bottle', 86, 73.10, 0, 0, 'negative'],
    ['s5', 'sports bottle', 208, 151.60, 18, 586.13, 'observe'],
    ['s6', 'metal water bottle', 112, 104.20, 16, 511.52, 'harvest'],
    ['s7', 'glass water bottle', 64, 57.60, 0, 0, 'negative'],
  ].map(([id, text, clicks, spend, orders, sales, suggestion]) => ({ ...base(id === 's1' || id === 's2' || id === 's6' ? 'g1' : 'g3'),
    id, text, clicks, spend, orders, sales, suggestion, impressions: clicks * 180 }));
  const placements = [
    ['p1', '搜索结果顶部', 401.95, 3240, 424, 98], ['p2', '搜索结果其余位置', 180, 600, 230, 19],
    ['p3', '商品页面', 102.25, 251.52, 128, 7],
  ].map(([id, name, spend, sales, clicks, orders]) => ({ storeId: 'us', adType: 'SP', campaignId: 'c1', currency: 'USD',
    id, name, spend, sales, clicks, orders, impressions: clicks * 165 }));
  for (const collection of [[...keywords, ...targets], placements, searchTerms]) {
    for (const campaign of campaigns) {
      const rows = collection.filter(row => row.campaignId === campaign.id);
      if (!rows.length) continue;
      const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
      let assigned = 0;
      rows.forEach((row, index) => { row.impressions = index === rows.length - 1 ? campaign.impressions - assigned
        : Math.round(campaign.impressions * row.clicks / clicks); assigned += row.impressions; });
    }
  }
  const dates = Array.from({ length: 7 }, (_, index) => '2026-10-' + String(index + 6).padStart(2, '0'));
  const weights = [.10, .115, .13, .14, .155, .17, .19];
  const distribute = (amount, decimals = 2) => {
    const unit = Math.pow(10, decimals), values = weights.slice(0, 6).map(weight => Math.round(amount * weight * unit) / unit);
    values.push(Math.round((amount - values.reduce((a, b) => a + b, 0)) * unit) / unit); return values;
  };
  const daily = campaigns.flatMap(c => {
    const values = Object.fromEntries(['spend', 'sales', 'totalSales', 'clicks', 'orders', 'impressions'].map(key => [key, distribute(c[key], ['clicks', 'orders', 'impressions'].includes(key) ? 0 : 2)]));
    return dates.map((date, index) => ({ date, storeId: c.storeId, campaignId: c.id, adType: c.adType, currency: c.currency,
      ...Object.fromEntries(Object.entries(values).map(([key, list]) => [key, list[index]])) }));
  });
  const logBase = { storeId: 'us', adType: 'SP', campaignId: 'c1', entityId: 'c1', field: 'budget',
    before: 60, after: 80, occurredAt: '2026-10-12T01:32:00Z', status: 'success', method: 'manual', currency: 'USD' };
  const logs = [
    { ...logBase, id: 'local-1', source: 'dsh', actor: '张三', origin: 'DSH', correlationId: 'sample-op-1' },
    { ...logBase, id: 'platform-1', sourceEventId: 'platform-1', source: 'amazon', actor: null, origin: null,
      correlationId: 'sample-op-1', occurredAt: '2026-10-12T01:32:05Z' },
    { ...logBase, id: 'external-1', sourceEventId: 'external-1', source: 'amazon', actor: null, origin: null,
      campaignId: 'c3', adGroupId: 'g3', entityId: 'auto0', field: 'bid', before: .80, after: .65, occurredAt: '2026-10-12T02:15:00Z' },
    { ...logBase, id: 'console-1', sourceEventId: 'console-1', source: 'amazon', actor: '李四（示例）', origin: 'amazon_console',
      campaignId: 'c5', entityId: 'c5', field: 'status', before: 'enabled', after: 'paused', occurredAt: '2026-10-11T07:20:00Z' },
    { ...logBase, id: 'rule-1', source: 'dsh', actor: '张三', method: 'rule', entityId: 'k1', adGroupId: 'g1',
      field: 'bid', before: .80, after: .92, ruleName: '晚高峰竞价增强', occurredAt: '2026-10-12T23:00:00Z' },
    { ...logBase, id: 'failed-1', source: 'dsh', actor: '张三', status: 'failed', before: 80, after: 100,
      error: '示例：接口限流，尚未确认修改成功', occurredAt: '2026-10-12T08:10:00Z' },
  ];
  const performance = Object.entries({ campaigns, adGroups, ads, keywords, targets, searchTerms, placements }).flatMap(([view, rows]) =>
    rows.flatMap(row => {
      const values = Object.fromEntries(['spend', 'sales', 'totalSales', 'clicks', 'orders', 'impressions']
        .filter(key => typeof row[key] === 'number').map(key => [key, distribute(row[key], ['clicks', 'orders', 'impressions'].includes(key) ? 0 : 2)]));
      return dates.map((date, index) => ({ view, entityId: row.id, storeId: row.storeId, date, currency: row.currency,
        ...Object.fromEntries(Object.entries(values).map(([key, list]) => [key, list[index]])) }));
    }));
  return { stores, campaigns, adGroups, ads, keywords, targets, negatives, searchTerms, placements, daily, performance, logs,
    rates: { USD: 1, GBP: 1.25 }, rateDate: '2026-10-12', range: { start: dates[0], end: dates[6] },
    monthlyBudget: 15000, monthlySpend: 5820, monthlyProjection: 15035 };
}

export function emptyData() {
  return { stores: [], campaigns: [], adGroups: [], ads: [], keywords: [], targets: [], negatives: [],
    searchTerms: [], placements: [], daily: [], logs: [], rates: { USD: 1 }, range: null };
}
