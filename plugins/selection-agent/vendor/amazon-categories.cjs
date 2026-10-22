/* Amazon US public category snapshot adapter.
 * Data is acquired separately in category-snapshot.json and inlined as AmazonCategorySnapshot.
 * Placement IDs preserve multiple paths of one canonical Amazon category; they are not browse node IDs.
 * No sample category tree, invented numeric IDs, inferred children, product counts or generated translations.
 */
(function (root, factory) {
  let snapshot;
  let loadState;
  if (typeof module === 'object' && module.exports) {
    try { snapshot = require('./category-snapshot.json'); }
    catch (error) {
      loadState = { status: error && error.code === 'MODULE_NOT_FOUND' ? 'missing' : 'load-failed',
        error: error && error.code ? String(error.code) : 'SNAPSHOT_READ_FAILED' };
    }
    let regionalSnapshots;
    try { regionalSnapshots = require('./regional-category-snapshots.json'); }
    catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
    module.exports = factory(regionalSnapshots ? { US: snapshot, ...regionalSnapshots } : snapshot, loadState);
  } else {
    root.AmazonCategories = factory(root.AmazonCategorySnapshots || root.AmazonCategorySnapshot);
  }
})(typeof globalThis === 'object' ? globalThis : this, function createAmazonCategories(snapshot, loadState) {
  'use strict';

  // Retained local UI translations only. Unlisted source names remain English.
  const translations = {
    'Home & Kitchen': '家居与厨房',
    'Beauty & Personal Care': '美容与个人护理',
    'Electronics': '电子产品',
    'Clothing, Shoes & Jewelry': '服装、鞋靴与珠宝',
    'Sports & Outdoors': '运动与户外',
    'Pet Supplies': '宠物用品',
    'Tools & Home Improvement': '工具与家居装修',
    'Toys & Games': '玩具与游戏',
    'Baby Products': '母婴用品',
    'Health & Household': '健康与家庭用品',
    'Patio, Lawn & Garden': '庭院、草坪与园艺',
    'Automotive': '汽车用品',
    'Office Products': '办公用品',
    'Arts, Crafts & Sewing': '艺术、手工与缝纫',
    'Industrial & Scientific': '工业与科学用品',
    'Cell Phones & Accessories': '手机与配件',
    'Grocery & Gourmet Food': '食品与美食',
    'Appliances': '家用电器',
    'Musical Instruments': '乐器',
    'Books': '图书',
    'Video Games': '电子游戏',
    'Amazon Devices & Accessories': '亚马逊设备与配件',
    'Handmade Products': '手工制品',
    'CDs & Vinyl': 'CD 与黑胶唱片',
    'Movies & TV': '影视',
    'Software': '软件',
    'Kitchen & Dining': '厨房与餐饮',
    'Building Supplies': '建筑用品',
    'Building Materials': '建筑材料',
    'HVAC': '暖通空调',
    'Ducting': '导管',
    'Furnace Parts & Accessories': '炉子零件与配件',
    'Heaters & Accessories': '暖气与配件',
    'HVAC Controls': '暖通空调控制',
    'Registers, Grilles & Vents': '通风口、格栅与排气口',
    'Thermostats & Accessories': '温控器及配件',
    'Home Thermostats & Accessories': '温控器及配件',
    'Home Thermostat Accessories': '家用温控器配件',
    'Household Thermostats': '家用温控器',
    'Thermostats': '温控器',
    'Accessories': '配件',
    'Nonprogrammable': '不可编程',
    'Programmable': '可编程',
    'Ventilation Fans': '通风机',
    'Weatherproofing': '防风雨',
    'Job Site Lighting': '工作现场照明',
    'Ladders': '梯子',
    'Material Handling': '材料搬运',
    'Scaffolding & Accessories': '脚手架与配件'
  };
  const siteKey = value => String(value ?? '').trim().toUpperCase();
  if (snapshot && !snapshot.site && typeof snapshot === 'object') {
    const sources = new Map(Object.entries(snapshot).map(([site, data]) => [siteKey(site), data]));
    const catalogs = new Map();
    function catalog(site) {
      const key = siteKey(site);
      if (!sources.has(key)) return missing;
      if (!catalogs.has(key)) catalogs.set(key, createAmazonCategories(sources.get(key)));
      return catalogs.get(key);
    }
    const missing = createAmazonCategories(null);
    return Object.freeze(Object.fromEntries(['roots', 'children', 'find', 'path', 'search', 'searchPage', 'selection', 'metadata']
      .map(method => [method, (site, ...args) => catalog(site)[method](site, ...args)])));
  }
  const snapshotSite = siteKey(snapshot?.site || 'US');
  const nodeKey = value => String(value ?? '').trim();
  const clone = value => JSON.parse(JSON.stringify(value));
  const isPlacement = value => typeof value === 'string' && /^pl_[A-Za-z0-9_-]+$/.test(value);
  const isText = value => typeof value === 'string' && value.trim().length > 0;
  const index = new Map();
  const childIds = new Map();
  let orderedNodes = [];
  let rootIds = [];
  let state = loadState ? { ...loadState } : { status: snapshot == null ? 'missing' : 'ready', error: null };
  let info = { source: null, sourceUpdatedAt: null, retrievedAt: null, stats: {} };
  let unloadedBranchCount = 0;

  function invalid(reason) {
    state = { status: 'invalid', error: reason };
    index.clear();
    childIds.clear();
    orderedNodes = [];
    rootIds = [];
    unloadedBranchCount = 0;
  }

  function initialize(raw) {
    if (!raw || typeof raw !== 'object' || siteKey(raw.site) !== snapshotSite
      || !Array.isArray(raw.roots) || !raw.roots.length
      || !Array.isArray(raw.nodes) || !raw.nodes.length || !isText(raw.source)) {
      invalid('SNAPSHOT_SCHEMA_INVALID');
      return;
    }
    info = {
      source: raw.source,
      sourceUpdatedAt: isText(raw.sourceUpdatedAt) ? raw.sourceUpdatedAt : null,
      retrievedAt: isText(raw.retrievedAt) ? raw.retrievedAt : null,
      stats: raw.stats && typeof raw.stats === 'object' && !Array.isArray(raw.stats) ? clone(raw.stats) : {}
    };
    rootIds = raw.roots.slice();
    const rootSet = new Set(rootIds);
    if (rootSet.size !== rootIds.length || rootIds.some(id => !isPlacement(id))) {
      invalid('SNAPSHOT_ROOTS_INVALID');
      return;
    }
    for (const node of raw.nodes) {
      if (!node || !isPlacement(node.id) || index.has(node.id)
        || !isText(node.categoryId) || !isText(node.name)
        || typeof node.hasChildren !== 'boolean'
        || (node.parentId !== null && !isPlacement(node.parentId))) {
        invalid('SNAPSHOT_NODE_INVALID');
        return;
      }
      const normalized = {
        id: node.id, categoryId: node.categoryId, name: node.name,
        nameZh: Object.prototype.hasOwnProperty.call(translations, node.name) ? translations[node.name] : '',
        parentId: node.parentId, hasChildren: node.hasChildren, isRoot: rootSet.has(node.id),
        url: typeof node.url === 'string' ? node.url : '',
        site: snapshotSite, taxonomy: 'Amazon', idType: 'placement',
        source: info.source, dataKind: 'public-snapshot'
      };
      index.set(node.id, normalized);
      orderedNodes.push(normalized);
      childIds.set(node.id, []);
    }
    for (const node of orderedNodes) {
      if (node.isRoot) {
        if (node.parentId !== null) { invalid('SNAPSHOT_ROOT_PARENT_INVALID'); return; }
      } else {
        if (!index.has(node.parentId)) { invalid('SNAPSHOT_PARENT_MISSING'); return; }
        childIds.get(node.parentId).push(node.id);
      }
    }
    if (rootIds.some(id => !index.has(id))) { invalid('SNAPSHOT_ROOT_MISSING'); return; }
    for (const node of orderedNodes) {
      const childCount = childIds.get(node.id).length;
      if (!node.hasChildren && childCount) { invalid('SNAPSHOT_LEAF_HAS_CHILDREN'); return; }
      if (node.hasChildren && !childCount) unloadedBranchCount += 1;
    }
    const reachable = new Set();
    const pending = rootIds.slice();
    while (pending.length) {
      const id = pending.pop();
      if (reachable.has(id)) { invalid('SNAPSHOT_CYCLE'); return; }
      reachable.add(id);
      for (const childId of childIds.get(id)) pending.push(childId);
    }
    if (reachable.size !== index.size) { invalid('SNAPSHOT_UNREACHABLE_NODE'); return; }
  }

  if (state.status === 'ready') {
    try { initialize(snapshot); }
    catch (_) { invalid('SNAPSHOT_INITIALIZATION_FAILED'); }
  }

  const available = site => state.status === 'ready' && siteKey(site) === snapshotSite;
  const copyNode = node => node ? { ...node } : null;
  const pathEntry = node => ({
    id: node.id, categoryId: node.categoryId, name: node.name, nameZh: node.nameZh,
    url: node.url, source: node.source, dataKind: node.dataKind
  });

  function roots(site) {
    return available(site) ? rootIds.map(id => copyNode(index.get(id))) : [];
  }
  function find(site, id) {
    return available(site) ? copyNode(index.get(nodeKey(id))) : null;
  }
  function children(site, id) {
    return available(site) ? (childIds.get(nodeKey(id)) || []).map(key => copyNode(index.get(key))) : [];
  }
  function path(site, id) {
    if (!available(site)) return [];
    const result = [];
    let node = index.get(nodeKey(id));
    while (node) {
      result.push(pathEntry(node));
      node = node.parentId === null ? null : index.get(node.parentId);
    }
    result.reverse();
    return result;
  }
  function pageNumber(value, fallback, maximum) {
    if (value == null) return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(maximum, Math.floor(number))) : fallback;
  }
  function searchPage(site, query, offset = 0, limit = 100) {
    const term = String(query ?? '').trim().toLowerCase();
    const start = pageNumber(offset, 0, Number.MAX_SAFE_INTEGER);
    const pageLimit = pageNumber(limit, 100, 500);
    const page = { items: [], total: 0, offset: start, limit: pageLimit };
    if (!available(site) || !term) return page;
    for (const node of orderedNodes) {
      if (![node.id, node.categoryId, node.name, node.nameZh].some(value => value.toLowerCase().includes(term))) continue;
      if (page.total >= start && page.items.length < pageLimit) {
        page.items.push({ ...node, path: path(site, node.id) });
      }
      page.total += 1;
    }
    return page;
  }
  function search(site, query, limit = 100) {
    return searchPage(site, query, 0, limit).items;
  }
  function selection(site, id) {
    const node = find(site, id);
    if (!node) return null;
    return {
      ...pathEntry(node), path: path(site, node.id), site: snapshotSite, taxonomy: 'Amazon',
      sourceUpdatedAt: info.sourceUpdatedAt, retrievedAt: info.retrievedAt
    };
  }
  function metadata(site) {
    const requestedSite = siteKey(site);
    const supportedSite = requestedSite === snapshotSite;
    const ready = supportedSite && state.status === 'ready';
    const status = supportedSite ? state.status : 'unsupported-site';
    const limitations = [];
    if (!supportedSite) limitations.push('当前站点类目快照尚未接入，未使用其他站点数据替代。');
    else if (status === 'missing') limitations.push('类目快照尚未加载，请检查快照文件或 HTML 打包数据。');
    else if (status === 'load-failed') limitations.push('类目快照加载失败，未使用旧示例类目作为替代。');
    else if (status === 'invalid') limitations.push('类目快照结构校验失败，未将无效路径用于选品。');
    else {
      limitations.push('数据来自第三方公开目录快照，不代表 Amazon 官方接口实时完整分类。');
      limitations.push('保留来源原文名称；现有中文仅为本地辅助翻译，未提供实时商品数量。');
      if (info.stats.complete === false || info.stats.completeTraversal === false || unloadedBranchCount) {
        limitations.push('快照遍历或来源数量审计尚未完成，完整性以获取审计记录为准。');
      }
    }
    return {
      site: requestedSite, taxonomy: 'Amazon', availability: ready ? 'snapshot' : 'unavailable',
      status, error: supportedSite ? state.error || null : null,
      sourceSite: ready ? snapshotSite : null, source: ready ? info.source : null,
      dataKind: ready ? 'public-snapshot' : null,
      sourceUpdatedAt: ready ? info.sourceUpdatedAt : null, retrievedAt: ready ? info.retrievedAt : null,
      rootsCount: ready ? rootIds.length : 0, nodesCount: ready ? orderedNodes.length : 0,
      unloadedBranchCount: ready ? unloadedBranchCount : 0, stats: ready ? clone(info.stats) : {},
      limitations
    };
  }

  return Object.freeze({ roots, children, find, path, search, searchPage, selection, metadata });
});
