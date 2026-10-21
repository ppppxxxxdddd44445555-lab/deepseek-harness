'use strict';

const count = (id, label) => ({ id, label, min: 0, integer: true });
const number = (id, label, unit) => ({ id, label, min: 0, ...(unit ? { unit } : {}) });
const percent = (id, label) => ({ ...number(id, label, '%'), max: 100 });
const stars = (id, label) => ({ ...number(id, label), max: 5 });

const FILTER_GROUPS = [
  { id: 'demand', label: '市场需求指标', fields: [
    count('monthlySales', '月均销量'), number('monthlyRevenue', '月均销售额'),
    number('reviewCount', '平均评分数'), number('bsr', '平均 BSR'),
    number('price', '平均价格'), stars('rating', '平均星级'),
    number('weightLbs', '平均重量', 'lbs'), number('volumeCubicInches', '平均体积', 'in³'),
    percent('grossMarginPercent', '平均毛利率'), number('headBsr', '头部 Listing 平均 BSR'),
    count('headMonthlySales', '头部 Listing 月均销量'), number('headMonthlyRevenue', '头部 Listing 月均销售额'),
    count('productCount', '商品总数'),
  ] },
  { id: 'competition', label: '市场竞争指标', fields: [
    count('brandCount', '品牌数量'), count('sellerCount', '卖家数量'),
    number('sellersPerListing', '平均卖家数'), percent('productConcentrationPercent', '商品集中度'),
    percent('brandConcentrationPercent', '品牌集中度'), percent('sellerConcentrationPercent', '卖家集中度'),
    percent('aPlusPercent', 'A+ 数量占比'), percent('fbaPercent', 'FBA 占比'),
    percent('fbmPercent', 'FBM 占比'), percent('amazonPercent', 'Amazon 自营占比'),
  ] },
  { id: 'volatility', label: '市场波动指标', fields: [
    percent('newProductPercent', '新品数量占比'), count('newProductCount', '新品数量'),
    number('newProductReviewCount', '新品平均评分数'), number('newProductPrice', '新品平均价格'),
    stars('newProductRating', '新品平均星级'), count('newProductMonthlySales', '新品月均销量'),
    number('newProductMonthlyRevenue', '新品月均销售额'),
  ] },
];

const DEFAULT_MARKET_OPTIONS = Object.freeze({ newProductAge: '180d', listingSample: 100, headListings: 10 });

function isEmpty(value) {
  return value === undefined || value === null || (typeof value === 'string' && !value.trim());
}

function normalizeBound(value, field) {
  if (isEmpty(value)) return undefined;
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim()))) {
    throw new TypeError(field.label + '必须填写有效数字');
  }
  const result = Number(value);
  if (!Number.isFinite(result)) throw new TypeError(field.label + '必须填写有限数字');
  if (field.integer && !Number.isInteger(result)) throw new RangeError(field.label + '必须填写整数');
  if (result < field.min) throw new RangeError(field.label + '范围不低于 ' + field.min);
  if (field.max !== undefined && result > field.max) throw new RangeError(field.label + '范围不高于 ' + field.max);
  return result;
}

function normalizeMarketFilters(input) {
  if (input === null || input === undefined) return {};
  if (typeof input !== 'object' || Array.isArray(input)) throw new TypeError('筛选范围格式错误');
  const output = {};
  for (const group of FILTER_GROUPS) {
    for (const field of group.fields) {
      const range = input[field.id];
      if (range === undefined || range === null) continue;
      if (typeof range !== 'object' || Array.isArray(range)) throw new TypeError(field.label + '范围格式错误');
      const min = normalizeBound(range.min, field);
      const max = normalizeBound(range.max, field);
      if (min !== undefined && max !== undefined && min > max) throw new RangeError(field.label + '最小值不能大于最大值，请检查范围');
      if (min !== undefined || max !== undefined) output[field.id] = {
        ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}),
      };
    }
  }
  if (!isEmpty(input.sellerLocation) && input.sellerLocation !== 'any') {
    if (!['CN', 'US', 'other'].includes(input.sellerLocation)) throw new RangeError('卖家所在地选项无效');
    output.sellerLocation = input.sellerLocation;
  }
  return output;
}

function normalizeMarketOptions(input = {}) {
  const newProductAge = isEmpty(input.newProductAge) ? DEFAULT_MARKET_OPTIONS.newProductAge : input.newProductAge;
  if (!['90d', '180d', '365d'].includes(newProductAge)) throw new RangeError('新品定义选项无效');
  const listingSample = isEmpty(input.listingSample) ? DEFAULT_MARKET_OPTIONS.listingSample : Number(input.listingSample);
  if ((!isEmpty(input.listingSample) && !['number', 'string'].includes(typeof input.listingSample)) || ![50, 100, 200].includes(listingSample)) throw new RangeError('Listing 样本数量选项无效');
  const headListings = isEmpty(input.headListings) ? DEFAULT_MARKET_OPTIONS.headListings : Number(input.headListings);
  if ((!isEmpty(input.headListings) && !['number', 'string'].includes(typeof input.headListings)) || ![10, 20, 50].includes(headListings)) throw new RangeError('头部 Listing 数量选项无效');
  const manualCategoryText = input.manualCategoryText === undefined ? '' : input.manualCategoryText;
  if (typeof manualCategoryText !== 'string' || manualCategoryText.length > 10000 ||
      manualCategoryText.split(/\r?\n/).filter(line => line.trim()).length > 20 ||
      manualCategoryText.split(/\r?\n/).some(line => line.length > 500)) throw new RangeError('手动类目最多20行，每行不超过500字');
  return { newProductAge, listingSample, headListings, filters: normalizeMarketFilters(input.filters),
    ...(manualCategoryText.trim() ? { manualCategoryText: manualCategoryText.trim() } : {}) };
}

module.exports = { FILTER_GROUPS, DEFAULT_MARKET_OPTIONS, normalizeMarketFilters, normalizeMarketOptions };
