'use strict';

/** Canonical multiselection of placement paths from the supplied snapshot adapter. */
function createCategorySelection(Categories) {
  if (!Categories || typeof Categories.selection !== 'function') throw new TypeError('A category snapshot adapter is required');
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const siteKey = value => String(value ?? 'US').trim().toUpperCase();
  const placement = value => typeof value === 'string' && /^pl_[A-Za-z0-9_-]+$/.test(value);

  function canonical(value, site) {
    if (!isRecord(value) || !placement(value.id) || siteKey(value.site) !== siteKey(site) || value.site == null) return null;
    const selected = Categories.selection(siteKey(site), value.id);
    if (!selected || selected.site !== siteKey(site) || selected.taxonomy !== 'Amazon' || selected.dataKind !== 'public-snapshot') return null;
    const required = ['id', 'categoryId', 'name', 'url', 'source', 'dataKind'];
    function matches(left, right) {
      return isRecord(left) && required.every(key => left[key] === right[key]) &&
        (left.nameZh === undefined || left.nameZh === right.nameZh);
    }
    if (!matches(value, selected) || value.taxonomy !== selected.taxonomy ||
        !Array.isArray(value.path) || value.path.length !== selected.path.length ||
        value.path.some((part, index) => !matches(part, selected.path[index]))) return null;
    for (const key of ['sourceUpdatedAt', 'retrievedAt']) {
      if (value[key] !== undefined && value[key] !== selected[key]) return null;
    }
    return selected;
  }

  function normalize(values, site = 'US') {
    if (!Array.isArray(values)) return [];
    const seen = new Set(), candidates = [];
    for (const value of values) {
      const selected = canonical(value, site);
      if (!selected || seen.has(selected.id)) continue;
      seen.add(selected.id);
      candidates.push(selected);
    }
    return candidates.filter(selected => !selected.path.slice(0, -1).some(parent => seen.has(parent.id)));
  }

  function validate(values, site = 'US') {
    if (!Array.isArray(values)) return [{ field: 'categories', message: '类目选择必须为列表。' }];
    const errors = [];
    values.forEach((value, index) => {
      if (!canonical(value, site)) errors.push({ field: 'categories', index, message: '请选择当前站点下的有效快照类目路径。' });
    });
    return errors;
  }

  function isCovered(values, id, site = 'US') {
    const target = Categories.selection(siteKey(site), id);
    if (!target) return false;
    const selected = new Set(normalize(values, site).map(value => value.id));
    return target.path.slice(0, -1).some(parent => selected.has(parent.id));
  }

  function toggle(values, id, checked, site = 'US') {
    if (typeof checked !== 'boolean') throw new TypeError('Selection checked state must be boolean');
    const selected = Categories.selection(siteKey(site), id);
    if (!selected) throw new Error('Invalid category selection or unavailable site');
    const current = normalize(values, site);
    if (!checked) return current.filter(value => value.id !== selected.id);
    return normalize([...current, selected], site);
  }

  return Object.freeze({ normalize, toggle, isCovered, validate });
}

module.exports = { createCategorySelection };
