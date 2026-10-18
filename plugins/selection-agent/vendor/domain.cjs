(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SelectionDomain = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const COLUMNS = [
    ['itemId', '商品编号'], ['addedAt', '加入时间'], ['status', '状态'],
    ['platform', '平台'], ['keywords', '关键词'], ['category', '品类'],
    ['price', '价格'], ['bsr', 'BSR'], ['sales', '销量/月'], ['revenue', '销售额/月'],
    ['weight', '重量'], ['size', '尺寸'], ['fulfillment', '配送'],
    ['source', '来源'], ['task', '关联任务'], ['updatedAt', '缓存更新']
  ].map(([id, label]) => ({ id, label, defaultVisible: id !== 'updatedAt' }));

  const RANGES = [
    { key: 'price', label: '价格' }, { key: 'sales', label: '月销量' },
    { key: 'revenue', label: '月销售额' }, { key: 'bsr', label: 'BSR' },
    { key: 'weight', label: '重量' }
  ];

  const textValue = value => String(value == null ? '' : value).normalize('NFKC').trim().toLowerCase();
  const hasValue = value => value != null && String(value).trim() !== '';
  const identityValue = value => textValue(value).replace(/\s+/g, ' ');

  function normalizeList(value) {
    const input = Array.isArray(value) ? value.join(',') : value;
    return [...new Set(String(input == null ? '' : input).split(/[,，\n\r]+/).map(textValue).filter(Boolean))];
  }

  function dateBoundary(value, endOfDay) {
    if (!hasValue(value)) return null;
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return NaN;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const calendarCheck = new Date(Date.UTC(year, month - 1, day));
    if (calendarCheck.getUTCFullYear() !== year || calendarCheck.getUTCMonth() !== month - 1 || calendarCheck.getUTCDate() !== day) return NaN;
    const localMidnight = Date.UTC(year, month - 1, day) - 8 * 60 * 60 * 1000;
    return localMidnight + (endOfDay ? 24 * 60 * 60 * 1000 - 1 : 0);
  }

  function validateFilter(filter = {}) {
    const errors = [];
    for (const range of RANGES) {
      const minField = range.key + 'Min';
      const maxField = range.key + 'Max';
      let valid = true;
      for (const field of [minField, maxField]) {
        if (!hasValue(filter[field])) continue;
        const number = Number(filter[field]);
        if (!Number.isFinite(number) || number < 0 || typeof filter[field] === 'boolean') {
          errors.push({ field, message: `${range.label}请填写不小于 0 的数字` });
          valid = false;
        }
      }
      if (valid && hasValue(filter[minField]) && hasValue(filter[maxField]) && Number(filter[minField]) > Number(filter[maxField])) {
        errors.push({ field: minField, message: `${range.label}最小值不能大于最大值` });
      }
    }
    for (const field of ['dateFrom', 'dateTo']) {
      if (hasValue(filter[field]) && !Number.isFinite(dateBoundary(filter[field], false))) {
        errors.push({ field, message: '请选择有效日期' });
      }
    }
    const from = dateBoundary(filter.dateFrom, false);
    const to = dateBoundary(filter.dateTo, true);
    if (from != null && to != null && Number.isFinite(from) && Number.isFinite(to) && from > to) {
      errors.push({ field: 'dateFrom', message: '开始日期不能晚于结束日期' });
    }
    const monetaryRange = ['priceMin', 'priceMax', 'revenueMin', 'revenueMax'].some(key => hasValue(filter[key]));
    if (monetaryRange && (!hasValue(filter.currency) || filter.currency === '全部')) errors.push({ field: 'currency', message: '按价格或销售额筛选时，请先选择币种' });
    return errors;
  }

  function filterCandidates(candidates, filter = {}) {
    const errors = validateFilter(filter);
    if (errors.length) {
      const error = new RangeError(errors[0].message);
      error.errors = errors;
      throw error;
    }
    const categories = normalizeList(filter.categories);
    const include = normalizeList(filter.include);
    const exclude = normalizeList(filter.exclude);
    const search = textValue(filter.search);
    const from = dateBoundary(filter.dateFrom, false);
    const to = dateBoundary(filter.dateTo, true);
    const activeRanges = RANGES.filter(range => hasValue(filter[range.key + 'Min']) || hasValue(filter[range.key + 'Max']));
    return candidates.filter(candidate => {
      const titleAndTags = textValue([candidate.title, ...(Array.isArray(candidate.keywords) ? candidate.keywords : normalizeList(candidate.keywords))].join(' '));
      if (exclude.some(word => titleAndTags.includes(word))) return false;
      if (include.length && !include.some(word => titleAndTags.includes(word))) return false;
      if (categories.length && !categories.some(word => textValue(candidate.category).includes(word))) return false;
      if (search && !textValue([candidate.title, candidate.id, candidate.itemId, titleAndTags].join(' ')).includes(search)) return false;
      for (const field of ['status', 'platform', 'fulfillment', 'currency']) {
        if (hasValue(filter[field]) && filter[field] !== '全部' && identityValue(candidate[field]) !== identityValue(filter[field])) return false;
      }
      if (hasValue(filter.sessionId) && (candidate.source !== 'Agent 调研' || identityValue(candidate.sessionId) !== identityValue(filter.sessionId))) return false;
      if (from != null || to != null) {
        const addedTime = Date.parse(candidate.addedAt);
        if (!Number.isFinite(addedTime) || (from != null && addedTime < from) || (to != null && addedTime > to)) return false;
      }
      for (const range of activeRanges) {
        const rawValue = candidate[range.key];
        if (!hasValue(rawValue)) return false;
        const value = Number(rawValue);
        if (!Number.isFinite(value)) return false;
        const minimum = filter[range.key + 'Min'];
        const maximum = filter[range.key + 'Max'];
        if (hasValue(minimum) && value < Number(minimum)) return false;
        if (hasValue(maximum) && value > Number(maximum)) return false;
      }
      return true;
    });
  }

  return {COLUMNS, normalizeList, validateFilter, filterCandidates};
});
