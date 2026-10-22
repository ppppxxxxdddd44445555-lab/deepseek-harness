// This module only owns children of the React-provided host.root.
// Copy keys are registered by the Client in the selection-agent-methods locale namespace.
const COPY_TEMPLATES = [
  '已选 {count} 个类目，点击继续选择', '{level} 级 · {path}', '移除类目 {path}',
  '使用 Amazon 美国类目目录作为选品方向参考；目标市场为 TikTok Shop {site}。',
  '{field} 下限边界', '{field} 上限边界', '{field} 下限', '{field} 上限', '{field} 等于',
  '减少{field}', '增加{field}', '{field}比较方式', '移除{field}',
  '当前市场使用 {currency}，美元价格预设已清空，请按该币种填写价格条件。',
  '{count} 个关键词', '{count} 个产品',
  '目标市场：TikTok Shop {site} · 参考来源：Amazon 美国（US）类目目录',
  '站点：{code}（{site} / Amazon）', '选择类目 {path}', 'ID：{id}', '目录入口：{id}',
  '当前浏览：{path}', '已选（{count}）', '移除 {path}', '确认选择（{count}）',
  '{start}–{end} / {total} 条路径', '第 {level} 级', '{site}站类目尚未加载，可暂不限定类目。',
  '{field}条件格式无效。', '{field}必须填写有效数字。', '{field}边界选项无效。',
  '{field}不能为负。', '{field}必须为正整数。', '{field}相等条件不能同时设置范围。',
  '{field}下限不能高于上限，且范围必须包含有效值。', '{field}范围内没有有效的正整数。',
  '{field}不能低于 0，当前范围没有有效值。',
];
const COPY_PATTERNS = COPY_TEMPLATES.map(key => {
  const parameters = [];
  const source = key.split(/(\{\w+\})/).map(part => {
    if (/^\{\w+\}$/.test(part)) { parameters.push(part.slice(1, -1)); return '(.+?)'; }
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('');
  return { key, parameters, expression: new RegExp('^' + source + '$') };
});

export function createTextTranslator(translate) {
  return function text(value) {
    const source = String(value == null ? '' : value);
    for (const pattern of COPY_PATTERNS) {
      const match = pattern.expression.exec(source);
      if (!match) continue;
      const params = {};
      pattern.parameters.forEach((name, index) => { params[name] = translate(match[index + 1]); });
      return translate(pattern.key, params);
    }
    return translate(source);
  };
}

export function formatConditionSummary(methods, conditions, currency, translate) {
  const parts = [];
  for (const [key, spec] of Object.entries(methods.CONDITION_FIELDS)) {
    const range = conditions && conditions[key];
    const active = value => value !== null && value !== undefined && value !== '';
    if (!range || !['min', 'max', 'eq'].some(part => active(range[part]))) continue;
    const number = value => String(value) + (spec.unit === '%' ? '%' : key === 'price' ? ' ' + (currency || translate('币种待核对')) : '');
    const bounds = [];
    if (active(range.eq)) bounds.push('= ' + number(range.eq));
    else {
      if (active(range.min)) bounds.push((range.minInclusive === false ? '>' : '≥') + ' ' + number(range.min));
      if (active(range.max)) bounds.push((range.maxInclusive === false ? '<' : '≤') + ' ' + number(range.max));
    }
    parts.push(translate(spec.label) + ' ' + bounds.join(' ' + translate('且') + ' '));
  }
  return parts.join('; ') || translate('不主动增加数值限制');
}

export function createMethodsUI(options) {
  if (!options || !options.root || !options.root.ownerDocument) throw new TypeError('A component-owned DOM root is required');
  const document = options.root.ownerDocument;
  const methods = options.methods;
  const categories = options.categories;
  const translate = options.translate || (key => key);
  const t = createTextTranslator(translate);
  const currentPlatform = () => options.getPlatform?.() === 'TikTok' ? 'TikTok' : 'Amazon';
  const requestFrame = callback => {
    const view = document.defaultView;
    if (view && view.requestAnimationFrame) view.requestAnimationFrame(callback);
    else callback();
  };
  let disposed = false;
  let generation = 0;
  let modal = null;
  let submitting = false;
  let activeRefresh = null;
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const host = {
    root: options.root,
    openModal: mountModal,
    closeModal: close,
    toast: message => { if (!disposed && options.toast) options.toast(t(message)); },
  };
  function localize(element) {
    if (!element || !document.createTreeWalker) return;
    // Options without a value must retain their original domain identity.
    element.querySelectorAll('option:not([value])').forEach(option => { option.value = option.textContent; });
    const walker = document.createTreeWalker(element, 4);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('textarea,script,style,[data-locale-raw]')) continue;
      const value = textSources.get(node) ?? node.nodeValue;
      textSources.set(node, value);
      if (value.trim()) node.nodeValue = value.replace(value.trim(), t(value.trim()));
    }
    element.querySelectorAll('[aria-label],[placeholder],[title]').forEach(control => {
      const sources = attributeSources.get(control) || {};
      for (const attr of ['aria-label', 'placeholder', 'title']) {
        if (control.hasAttribute(attr)) {
          sources[attr] ??= control.getAttribute(attr);
          control.setAttribute(attr, t(sources[attr]));
        }
      }
      attributeSources.set(control, sources);
    });
  }
  function close() {
    generation += 1;
    activeRefresh = null;
    const previous = modal;
    modal = null;
    if (!previous) return;
    previous.spec.onClose?.();
    if (previous.external) options.closeModal?.();
    else previous.layer.remove();
    if (previous.returnFocus?.isConnected) previous.returnFocus.focus({ preventScroll: true });
  }
  function focusable(element) {
    return Array.from(element.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')).filter(control => control.getClientRects().length && !control.closest('[inert]'));
  }
  function mountModal(spec) {
    if (disposed) return null;
    close();
    if (options.openModal) {
      modal = { external: true, spec };
      return options.openModal({ ...spec, title: t(spec.title), subtitle: t(spec.subtitle) });
    }
    const returnFocus = document.activeElement;
    const layer = document.createElement('div');
    layer.className = 'selection-modal-layer';
    layer.innerHTML = '<section class="selection-modal" role="dialog" aria-modal="true" aria-labelledby="selection-modal-title" style="max-width:' + Number(spec.width || 710) + 'px"><header class="selection-modal-header"><div><h2 id="selection-modal-title">' + esc(t(spec.title)) + '</h2><p>' + esc(t(spec.subtitle)) + '</p></div><button type="button" class="selection-modal-close" data-selection-close aria-label="' + esc(t('关闭')) + '">×</button></header><div class="selection-modal-body">' + spec.body + '</div><footer class="selection-modal-footer">' + spec.footer + '</footer></section>';
    options.root.appendChild(layer);
    const element = layer.firstElementChild;
    modal = { layer, element, spec, returnFocus };
    layer.addEventListener('click', event => { if (event.target.closest('[data-selection-close]')) close(); });
    layer.addEventListener('pointerdown', event => { if (event.target === layer) close(); });
    layer.addEventListener('keydown', event => {
      if (event.defaultPrevented || element.inert) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
      if (event.key !== 'Tab') return;
      const controls = focusable(element), first = controls[0], last = controls.at(-1);
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    localize(element);
    spec.onMount?.(element);
    focusable(element)[0]?.focus();
    return element;
  }
  async function loadPreferences() {
    try { return options.loadPreferences ? await options.loadPreferences() : null; }
    catch (_) { host.toast('最近配置加载失败，将使用默认值。'); return null; }
  }
  async function savePreferences(saved) {
    if (!options.savePreferences || disposed) return { ok: true, persisted: false };
    try {
      const result = await options.savePreferences(saved);
      if (result === false || result?.ok === false) throw new Error('preferences-save-rejected');
      host.toast('最近配置已保存。');
      return { ok: true, persisted: true };
    } catch (error) {
      host.toast('草稿已填入；最近配置保存失败。');
      return { ok: false, persisted: false, error };
    }
  }
  async function submit(text, onAccepted) {
    if (disposed || submitting) return;
    submitting = true;
    const captured = modal;
    if (captured?.element) captured.element.querySelectorAll('[data-methods-action="generate"],#generate-tools,#generate-benchmark').forEach(button => { button.disabled = true; });
    try {
      const result = await options.stagePrompt(text);
      if (result === false || result?.ok === false) throw new Error('staging-rejected');
      if (disposed || modal !== captured) return;
      const preferences = await onAccepted?.();
      if (!disposed && modal === captured) close();
      return { ok: true, preferences };
    } catch (_) {
      if (!disposed && modal === captured) host.toast('提示词未能填入，请重试。');
    } finally {
      submitting = false;
      if (modal === captured && captured?.element) captured.element.querySelectorAll('[data-methods-action="generate"],#generate-tools,#generate-benchmark').forEach(button => { button.disabled = false; });
    }
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (letter) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[letter];
    });
  }
  function emptyRange() { return { min: null, max: null, minInclusive: true, maxInclusive: true, eq: null }; }
  function numberText(value) { return value == null || !Number.isFinite(value) ? '' : String(value); }
  function openMethods(savedPreferences) {
    var session = methods.createDraftSession(savedPreferences);
    const sidebarPlatform = currentPlatform();
    const saved = session.getConfig();
    const sidebarSite = methods.marketInfo(sidebarPlatform, saved.site)?.name || '美国';
    if (saved.platform !== sidebarPlatform || saved.site !== sidebarSite) {
      session.update(methods.changeMarket(saved, sidebarPlatform, sidebarSite));
    }
    var details = {};
    var categoryLayer = null;
    var refreshCategories = null;
    var errorsShown = false;
    var dialog;
    var pane;
    function current() { return session.getConfig(); }
    function modeFor(cfg) { return methods.MODES.find(function (mode) { return mode.id === cfg.modeId; }); }
    function adjusted(cfg) { return JSON.stringify(cfg.conditions) !== JSON.stringify(modeFor(cfg).conditions); }
    function categoryName(node) { return node.name + (node.nameZh ? ' (' + node.nameZh + ')' : ''); }
    function categoryPath(node) { return (node.path || []).map(categoryName).join(' > '); }
    function categoryControl(cfg) {
      var site = methods.marketInfo(cfg.platform, cfg.site);
      if (cfg.platform === 'Amazon' && categories.metadata(site.code).availability !== 'snapshot') {
        return '<div class="field"><label for="methods-manual-category">手动填写类目</label><textarea id="methods-manual-category" class="input" rows="3" maxlength="10000" data-config="manualCategoryText" placeholder="每行一个类目名称、链接或 ID，最多20个">' + esc(cfg.manualCategoryText || '') + '</textarea><div class="helper">该站点没有类目目录，请手动填写；内容由用户提供，尚未核验。</div><div class="error-text" data-error="manualCategoryText"></div></div>';
      }

      return '<div class="field"><div class="ms-section-top"><label for="methods-category" style="margin:0">类目 <span style="font-weight:400">· 可多选</span></label><button type="button" class="ms-small-link" data-methods-action="clear-categories">清空</button></div><button id="methods-category" type="button" class="input ms-category-trigger" data-methods-action="choose-category" aria-haspopup="dialog"><span class="' + (cfg.categories.length ? 'category-path' : 'placeholder') + '">' + (cfg.categories.length ? '已选 ' + cfg.categories.length + ' 个类目，点击继续选择' : '选择一个或多个亚马逊类目，不选择则不限定') + '</span><span aria-hidden="true">⌄</span></button>' +
        '<div class="ms-selected-categories">' + cfg.categories.map(function (category) { return '<div class="ms-category-tag" data-selected-category="' + esc(category.id) + '"><span>' + esc(category.path.length + ' 级 · ' + categoryPath(category)) + '</span><button type="button" data-remove-selected-category="' + esc(category.id) + '" aria-label="移除类目 ' + esc(categoryPath(category)) + '">×</button></div>'; }).join('') + '</div>' +
        (cfg.platform === 'TikTok' ? '<div class="helper">使用 Amazon 美国类目目录作为选品方向参考；目标市场为 TikTok Shop ' + esc(cfg.site) + '。</div>' : '') + '<div class="error-text" data-error="categories"></div></div>';
    }
    function currentCurrency() { var cfg = current(); return methods.currencyFor(cfg.platform, cfg.site); }
    function chips(values, selected, group) {
      return values.map(function (value) {
        var checked = selected.indexOf(value) >= 0;
        return '<button type="button" class="chip ' + (checked ? 'active' : '') + '" data-' + group + '="' + esc(value) + '" aria-pressed="' + checked + '">' +
          (checked ? '<span class="ms-chip-check" aria-hidden="true">✓</span>' : '') + esc(value) + '</button>';
      }).join('');
    }
    function metricRow(key, range) {
      var spec = methods.CONDITION_FIELDS[key];
      var eq = range.eq !== null && range.eq !== undefined && range.eq !== '';
      var step = spec.integer ? '1' : key === 'rating' ? '0.1' : 'any';
      var unit = '<span class="ms-unit">' + esc(key === 'price' ? currentCurrency() || '币种待核对' : spec.unit) + '</span>';
      function input(part, label) {
        return '<input type="number" class="input" data-condition="' + key + '" data-part="' + part + '" aria-label="' + esc(spec.label + ' ' + label) + '" placeholder="不限制" value="' + esc(numberText(range[part])) + '" step="' + step + '"' + (key === 'price' && !currentCurrency() ? ' disabled title="该市场计价币种尚未核对，暂不使用价格条件"' : '') + '>';
      }
      function boundary(part) {
        var low = part === 'min';
        var inclusive = range[part + 'Inclusive'] !== false;
        return '<select class="input ms-bound-select" data-condition="' + key + '" data-part="' + part + 'Inclusive" aria-label="' + esc(spec.label + ' ' + (low ? '下限边界' : '上限边界')) + '">' +
          '<option value="inclusive"' + (inclusive ? ' selected' : '') + '>' + (low ? '≥ 不低于' : '≤ 不高于') + '</option>' +
          '<option value="strict"' + (!inclusive ? ' selected' : '') + '>' + (low ? '> 高于' : '< 低于') + '</option></select>';
      }
      var controls;
      if (eq) controls = '<div class="ms-eq-control">' + (spec.integer ? '<button type="button" class="ms-step" data-step="-1" data-step-key="' + key + '" aria-label="减少' + esc(spec.label) + '">−</button>' : '') + input('eq', '等于') +
        (spec.integer ? '<button type="button" class="ms-step" data-step="1" data-step-key="' + key + '" aria-label="增加' + esc(spec.label) + '">+</button>' : '') + unit + '</div>';
      else controls = '<div class="range-pair"><div class="ms-bound">' + boundary('min') + input('min', '下限') + unit + '</div><div class="ms-bound">' + boundary('max') + input('max', '上限') + unit + '</div></div>';
      return '<div class="ms-condition-row" data-condition-row="' + key + '"><div class="ms-row-heading"><span class="label">' + esc(spec.label) + '</span><div class="ms-row-tools"><select class="input ms-cond-kind" data-condition-kind="' + key + '" aria-label="' + esc(spec.label) + '比较方式"><option value="range"' + (!eq ? ' selected' : '') + '>范围</option><option value="eq"' + (eq ? ' selected' : '') + '>等于</option></select><button type="button" class="ms-remove-condition" data-remove-condition="' + key + '" aria-label="移除' + esc(spec.label) + '">×</button></div></div>' + controls + '<div class="error-text" data-error="conditions.' + key + '"></div></div>';
    }
    function renderProduct(cfg) {
      var mode = modeFor(cfg);
      var detail = !!details[cfg.modeId];
      var conditionKeys = Object.keys(methods.CONDITION_FIELDS).filter(function (key) { return Object.prototype.hasOwnProperty.call(cfg.conditions, key); });
      var addOptions = Object.keys(methods.CONDITION_FIELDS).filter(function (key) { return !Object.prototype.hasOwnProperty.call(cfg.conditions, key); });
      return '<div class="ms-section-top"><h3 class="section-title">选品模式</h3><span class="helper" style="margin:0">13 种调研方向</span></div><div class="ms-mode-grid">' + methods.MODES.map(function (item) {
        return '<button type="button" class="ms-mode ' + (item.id === cfg.modeId ? 'active' : '') + '" data-mode="' + item.id + '" aria-pressed="' + (item.id === cfg.modeId) + '">' + item.name + '</button>';
      }).join('') + '</div><div class="ms-condition-card"><div class="ms-card-heading"><strong>' + esc(mode.name) + '<span class="ms-adjusted" data-adjusted' + (!adjusted(cfg) ? ' hidden' : '') + '>已调整</span></strong><button type="button" class="ms-small-link" data-methods-action="details" aria-expanded="' + detail + '">' + (detail ? '收起详情 ↑' : '详情 ↓') + '</button></div><p class="ms-summary-text" data-summary>' + esc(formatConditionSummary(methods, cfg.conditions, currentCurrency(), translate)) + '</p>' +
        (detail ? '<div class="ms-detail">' + conditionKeys.map(function (key) { return metricRow(key, cfg.conditions[key]); }).join('') + '<div class="ms-detail-bottom"><select class="input ms-add-condition" data-add-condition aria-label="添加条件"><option value="">＋ 添加条件</option>' + addOptions.map(function (key) { return '<option value="' + key + '">' + methods.CONDITION_FIELDS[key].label + '</option>'; }).join('') + '</select><button type="button" class="ms-small-link" data-methods-action="restore">恢复本模式默认</button></div></div>' : '') +
        (cfg.conditions.rankGrowth ? '<div class="ms-metric-note">排名增长率需先明确来源、公式与比较周期，当前预设仅用于提出核验要求。</div>' : '') +
        '<div class="ms-metric-note" data-price-note' + (!cfg.priceNeedsReview ? ' hidden' : '') + '>' + (currentCurrency() ? '当前市场使用 ' + esc(currentCurrency()) + '，美元价格预设已清空，请按该币种填写价格条件。' : '该市场已确认开放，计价币种尚未核对，暂不使用价格条件；其他调研条件可继续填写。') + '</div></div>';
    }
    function renderBody() {
      var cfg = current();
      var fields = cfg.method === 'keyword' ? methods.KEYWORD_FIELDS : methods.PRODUCT_FIELDS;
      return '<div class="modal-tabs" role="tablist" aria-label="选品方法"><button type="button" class="ms-tab ' + (cfg.method === 'keyword' ? 'active' : '') + '" role="tab" aria-selected="' + (cfg.method === 'keyword') + '" data-method="keyword">关键词选品</button><button type="button" class="ms-tab ' + (cfg.method === 'product' ? 'active' : '') + '" role="tab" aria-selected="' + (cfg.method === 'product') + '" data-method="product">产品条件</button></div>' +
        '<p class="ms-top-note">' + (cfg.method === 'keyword' ? '从方向和种子词出发，找到值得继续验证的需求。' : '选择一个调研方向，调整条件后再生成提示词。') + '</p>' +
        '<div class="form-grid"><div class="field"><label>平台</label><div class="helper">' + esc(methods.platformLabel(cfg.platform)) + '</div></div><div class="field"><label for="methods-site">站点 / 国家</label><select id="methods-site" class="input" data-config="site">' + methods.SITES[cfg.platform].map(function (site) { return '<option value="' + esc(site.name) + '"' + (site.name === cfg.site ? ' selected' : '') + '>' + esc(site.name) + '</option>'; }).join('') + '</select><div class="error-text" data-error="site"></div></div></div>' +
        categoryControl(cfg) +
        (cfg.method === 'keyword' ? '<div class="field"><label for="methods-seeds">种子词 <span style="font-weight:400">· 可留空</span></label><textarea id="methods-seeds" class="input" rows="3" data-config="seeds" placeholder="方向 / 大词 / 具体词，可多个（给具体词＝验证型，可不填）">' + esc(cfg.seeds) + '</textarea><div class="helper">用逗号或换行分隔；词组内部的空格会保留。</div><div class="error-text" data-error="seeds"></div></div>' : renderProduct(cfg)) +
        '<div class="form-grid"><div class="field"><label for="methods-sort">排序</label><select id="methods-sort" class="input" data-config="sort">' + (cfg.method === 'keyword' ? methods.KEYWORD_SORTS : ['月销量降序']).map(function (sort) { return '<option value="' + esc(sort) + '"' + (sort === cfg.sort ? ' selected' : '') + '>' + esc(sort) + '</option>'; }).join('') + '</select><div class="error-text" data-error="sort"></div></div><div class="field"><label for="methods-count">结果数量</label><select id="methods-count" class="input" data-config="count">' + Array.from(new Set([10, 20, 50, cfg.count])).map(function (count) { return '<option value="' + count + '"' + (count === cfg.count ? ' selected' : '') + '>' + count + ' ' + (cfg.method === 'keyword' ? '个关键词' : '个产品') + '</option>'; }).join('') + '</select><div class="error-text" data-error="count"></div></div></div>' +
        '<div class="field"><div class="ms-section-top"><h3 class="section-title">输出字段 <span style="font-weight:400" data-fields-count>' + cfg.fields.length + '/' + fields.length + '</span></h3><div class="ms-output-actions"><button type="button" class="ms-small-link" data-methods-action="all-fields">全选</button><span>|</span><button type="button" class="ms-small-link" data-methods-action="no-fields">清空</button></div></div><div class="ms-chip-list" data-fields-list>' + chips(fields, cfg.fields, 'output-field') + '</div><div class="error-text" data-error="fields"></div><div class="helper">按所选字段组织报告，证据来源和获取时间会始终保留。</div></div>' +
        '<div class="ms-error-summary" data-methods-errors role="alert" hidden></div>';
    }
    function closeCategoryPicker(restoreFocus) {
      if (!categoryLayer) return;
      categoryLayer.remove(); categoryLayer = null;
      refreshCategories = null;
      dialog.inert = false; dialog.removeAttribute('aria-hidden');
      if (restoreFocus !== false && dialog.isConnected) pane.querySelector('[data-methods-action="choose-category"]').focus();
    }
    function openCategoryPicker() {
      var tree = categories;
      if (!tree) return host.toast('类目数据尚未加载，请重新打开原型。');
      var cfg = current();
      var site = methods.SITES[cfg.platform].find(function (item) { return item.name === cfg.site; });
      var siteCode = cfg.platform === 'TikTok' ? 'US' : site.code;
      var selected = methods.normalizeCategories(cfg.categories, cfg);
      var browsed = selected.find(function (category) { return tree.find(siteCode, category.id); });
      var selectedId = browsed ? browsed.id : null;
      var changed = false;
      var query = '';
      var searchOffset = 0;
      var searchPageSize = 100;
      categoryLayer = document.createElement('div'); categoryLayer.className = 'amazon-category-layer';
      var siteCaption = cfg.platform === 'TikTok' ? '目标市场：TikTok Shop ' + cfg.site + ' · 参考来源：Amazon 美国（US）类目目录' : '站点：' + siteCode + '（' + cfg.site + ' / Amazon）';
      categoryLayer.innerHTML = '<section class="amazon-category-dialog" role="dialog" aria-modal="true" aria-labelledby="amazon-category-title"><header class="amazon-category-header"><div><h2 id="amazon-category-title">选择类目</h2><p>' + esc(siteCaption) + '</p></div><button type="button" class="amazon-category-close" data-category-action="cancel" aria-label="关闭类目选择">×</button></header><div class="amazon-category-content"><input type="search" class="amazon-category-search" data-category-search aria-label="搜索类目节点名称或 ID" placeholder="搜索已加载节点名称或 ID"><div class="amazon-category-current"><div><div class="amazon-category-guide">勾选框用于多选，点击类目名称展开下级。</div><span data-category-current></span></div></div><div class="amazon-category-workspace"><div data-category-browser class="amazon-category-columns"></div><aside class="amazon-category-selection" aria-label="已选类目"><div class="amazon-category-selection-heading"><h3 data-category-count></h3><button type="button" data-category-action="clear">清空</button></div><div class="amazon-category-selected-list" data-category-selected-list></div></aside></div><p class="amazon-category-note">支持跨分支选择不同层级；未提供中文译名的类目保留原文。</p></div><footer class="amazon-category-footer"><button type="button" class="btn btn-secondary" data-category-action="cancel">取消</button><button type="button" class="btn btn-primary" data-category-action="confirm">确认选择</button></footer></section>';
      host.root.appendChild(categoryLayer);
      if (tree.metadata(siteCode).stats?.complete === false) categoryLayer.querySelector('.amazon-category-note').textContent = '当前站点公开快照 · 部分类目数据不完整';
      dialog.inert = true; dialog.setAttribute('aria-hidden', 'true');
      function contains(parent, child) { return parent.taxonomy === child.taxonomy && parent.site === child.site && parent.path.length <= child.path.length && parent.path.every(function (part, index) { return child.path[index].id === part.id; }); }
      function status(node) {
        var choice = tree.selection(siteCode, node.id);
        var ancestor = selected.find(function (category) { return contains(category, choice); });
        return { checked: !!ancestor, covered: !!ancestor && ancestor.id !== choice.id, partial: !ancestor && selected.some(function (category) { return contains(choice, category); }) };
      }
      function row(node, searchResult) {
        var label = searchResult ? node.path.map(categoryName).join(' > ') : categoryName(node);
        var state = status(node);
        var hasLoadedChildren = tree.children(siteCode, node.id).length > 0;
        var missingChildren = !hasLoadedChildren && node.hasChildren;
        var identifier = /^\d+$/.test(node.categoryId) ? 'ID：' + node.categoryId : '目录入口：' + node.categoryId;
        return '<div class="amazon-category-choice ' + (node.id === selectedId ? 'active' : '') + '"><input type="checkbox" data-category-toggle="' + esc(node.id) + '" data-category-name="' + esc(node.name) + '" data-category-partial="' + state.partial + '" aria-label="选择类目 ' + esc(label) + '"' + (state.checked ? ' checked' : '') + (state.covered ? ' disabled title="由已选上级覆盖，取消上级后可选择子类"' : '') + '><button type="button" class="amazon-category-node" data-category-node="' + esc(node.id) + '" data-category-name="' + esc(node.name) + '" data-category-id="' + esc(node.categoryId) + '" aria-pressed="' + (node.id === selectedId) + '" title="' + (hasLoadedChildren ? '点击名称展开下级类目' : missingChildren ? '查看下级类目数据状态' : '当前目录中的末级类目') + '"><span>' + esc(label) + '<small>' + esc(identifier) + (missingChildren ? ' · 暂无下级数据' : '') + '</small></span>' + (hasLoadedChildren ? '<span class="chevron" aria-hidden="true">›</span>' : '') + '</button></div>';
      }
      function render(moveToEnd) {
        var path = selectedId ? tree.path(siteCode, selectedId) : [];
        categoryLayer.querySelector('[data-category-current]').textContent = path.length ? '当前浏览：' + path.map(categoryName).join(' > ') : '浏览类目，勾选需要的父类或子类';
        categoryLayer.querySelector('[data-category-count]').textContent = '已选（' + selected.length + '）';
        categoryLayer.querySelector('[data-category-selected-list]').innerHTML = selected.length ? selected.map(function (category) { return '<div class="amazon-category-selected-item" data-category-selected-id="' + esc(category.id) + '" data-category-name="' + esc(category.name) + '"><span>' + esc(category.path.length + ' 级 · ' + categoryPath(category)) + '</span><button type="button" data-category-remove="' + esc(category.id) + '" aria-label="移除 ' + esc(categoryPath(category)) + '">×</button></div>'; }).join('') : '<div class="amazon-category-empty">尚未选择类目</div>';
        var confirm = categoryLayer.querySelector('[data-category-action="confirm"]');
        confirm.disabled = !selected.length && !changed;
        confirm.textContent = selected.length ? '确认选择（' + selected.length + '）' : '确认不限定类目';
        var browser = categoryLayer.querySelector('[data-category-browser]');
        var previousScroll = browser.scrollLeft;
        var scrollTops = Array.from(browser.querySelectorAll('.amazon-category-items')).map(function (column) { return column.scrollTop; });
        var previousResults = browser.querySelector('[data-category-results-items]');
        var resultScrollTop = previousResults && previousResults.dataset.categoryQuery === query && previousResults.dataset.categoryOffset === String(searchOffset) ? previousResults.scrollTop : 0;
        if (query.trim()) {
          var page = tree.searchPage(siteCode, query, searchOffset, searchPageSize);
          var hits = page.items;
          browser.className = 'amazon-category-results';
          browser.innerHTML = '<div class="amazon-category-search-items" data-category-results-items data-category-query="' + esc(query) + '" data-category-offset="' + searchOffset + '">' + (hits.length ? hits.map(function (item) { return row(item, true); }).join('') : '<div class="amazon-category-empty">没有匹配的类目。</div>') + '</div>' + (page.total ? '<div class="amazon-category-search-nav"><span>' + (searchOffset + 1) + '–' + (searchOffset + hits.length) + ' / ' + page.total + ' 条路径</span><div><button type="button" data-category-action="search-prev"' + (!searchOffset ? ' disabled' : '') + '>上一页</button><button type="button" data-category-action="search-next"' + (searchOffset + searchPageSize >= page.total ? ' disabled' : '') + '>下一页</button></div></div>' : '');
          browser.querySelector('[data-category-results-items]').scrollTop = resultScrollTop;
        } else {
          browser.className = 'amazon-category-columns';
          var groups = [tree.roots(siteCode)];
          path.forEach(function (item) { var children = tree.children(siteCode, item.id); if (children.length) groups.push(children); });
          var browsedNode = selectedId ? tree.find(siteCode, selectedId) : null;
          var unloadedNode = browsedNode && browsedNode.hasChildren && !tree.children(siteCode, selectedId).length ? browsedNode : null;
          if (unloadedNode) groups.push([]);
          browser.innerHTML = groups.map(function (nodes, index) {
            var unloaded = unloadedNode && index === groups.length - 1;
            return '<section class="amazon-category-column"><h3>' + (unloaded ? '下级类目' : '第 ' + (index + 1) + ' 级') + '</h3><div class="amazon-category-items">' + (nodes.length ? nodes.map(function (item) { return row(item, false); }).join('') : unloaded ? '<div class="amazon-category-empty" data-category-unloaded><strong>' + esc(categoryName(unloadedNode)) + '</strong><p>暂无已加载的下级类目数据。</p><p>可勾选当前类目作为选品范围。</p></div>' : '<div class="amazon-category-empty">' + esc(cfg.site) + '站类目尚未加载，可暂不限定类目。</div>') + '</div></section>';
          }).join('');
        }
        browser.querySelectorAll('[data-category-toggle]').forEach(function (control) { control.indeterminate = control.dataset.categoryPartial === 'true'; });
        browser.querySelectorAll('.amazon-category-items').forEach(function (column, index) { column.scrollTop = scrollTops[index] || 0; });
        localize(categoryLayer);
        requestFrame(function () { if (categoryLayer) browser.scrollLeft = moveToEnd ? browser.scrollWidth : previousScroll; });
      }
      function toggle(id) {
        var choice = tree.selection(siteCode, id); if (!choice) return;
        var state = status(choice); if (state.covered) return;
        selected = state.checked ? selected.filter(function (category) { return category.id !== id; }) : methods.normalizeCategories(selected.concat([choice]), cfg);
        changed = true; render(false);
        var control = Array.from(categoryLayer.querySelectorAll('[data-category-toggle]')).find(function (item) { return item.dataset.categoryToggle === id; });
        if (control && !control.disabled) control.focus({ preventScroll: true });
      }
      categoryLayer.addEventListener('click', function (event) {
        var button = event.target.closest('button'); if (!button) return;
        if (button.hasAttribute('data-category-node')) {
          selectedId = button.dataset.categoryNode; query = ''; searchOffset = 0;
          categoryLayer.querySelector('[data-category-search]').value = ''; render(true);
          var active = Array.from(categoryLayer.querySelectorAll('[data-category-node]')).find(function (item) { return item.dataset.categoryNode === selectedId; });
          if (active) active.focus({ preventScroll: true });
          return;
        }
        var action = button.dataset.categoryAction;
        if (action === 'search-prev' || action === 'search-next') { searchOffset = Math.max(0, searchOffset + (action === 'search-next' ? searchPageSize : -searchPageSize)); render(false); var nextPageControl = categoryLayer.querySelector('[data-category-action="' + action + '"]:not([disabled])') || categoryLayer.querySelector('[data-category-search]'); nextPageControl.focus(); return; }
        if (button.hasAttribute('data-category-remove')) { selected = selected.filter(function (category) { return category.id !== button.dataset.categoryRemove; }); changed = true; render(false); categoryLayer.querySelector('[data-category-action="clear"]').focus(); return; }
        if (action === 'cancel') return closeCategoryPicker();
        if (action === 'clear') { selected = []; changed = true; return render(false); }
        if (action === 'confirm') {
          if (!selected.length && !changed) return;
          session.update({ categories: methods.normalizeCategories(selected, cfg) });
          closeCategoryPicker(false); rerender(); pane.querySelector('[data-methods-action="choose-category"]').focus();
        }
      });
      categoryLayer.addEventListener('change', function (event) { if (event.target.hasAttribute('data-category-toggle')) toggle(event.target.dataset.categoryToggle); });
      categoryLayer.addEventListener('input', function (event) { if (event.target.hasAttribute('data-category-search')) { query = event.target.value; searchOffset = 0; render(false); } });
      categoryLayer.addEventListener('pointerdown', function (event) { if (event.target === categoryLayer) closeCategoryPicker(); });
      categoryLayer.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeCategoryPicker(); return; }
        if (event.key !== 'Tab') return;
        var controls = Array.from(categoryLayer.querySelectorAll('button:not([disabled]),input:not([disabled])')).filter(function (item) { return item.getClientRects().length; });
        var first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      });
      refreshCategories = function () { render(false); localize(categoryLayer); };
      render(true); localize(categoryLayer); categoryLayer.querySelector('[data-category-search]').focus();
    }
    function rerender() {
      var previous = document.activeElement;
      var attribute;
      var value;
      if (previous && pane.contains(previous)) {
        ['data-methods-action', 'data-method', 'data-mode', 'data-category', 'data-output-field', 'data-condition-kind', 'data-add-condition', 'id'].some(function (name) {
          if (!previous.hasAttribute(name)) return false;
          attribute = name; value = previous.getAttribute(name); return true;
        });
      }
      pane.innerHTML = renderBody(); localize(pane);
      if (errorsShown) showErrors(methods.validate(current()));
      if (attribute) {
        var replacement = Array.from(pane.querySelectorAll('[' + attribute + ']')).find(function (element) { return element.getAttribute(attribute) === value; });
        if (replacement) replacement.focus({ preventScroll: true });
      }
    }
    function refreshDerived() {
      var cfg = current();
      var summary = pane.querySelector('[data-summary]');
      if (summary) summary.textContent = formatConditionSummary(methods, cfg.conditions, currentCurrency(), translate);
      var flag = pane.querySelector('[data-adjusted]');
      if (flag) flag.hidden = !adjusted(cfg);
      var priceNote = pane.querySelector('[data-price-note]');
      if (priceNote) priceNote.hidden = !cfg.priceNeedsReview;
      if (errorsShown) showErrors(methods.validate(cfg));
    }
    function showErrors(errors) {
      pane.querySelectorAll('[data-error]').forEach(function (element) { element.textContent = ''; });
      pane.querySelectorAll('[aria-invalid]').forEach(function (element) { element.removeAttribute('aria-invalid'); });
      var box = pane.querySelector('[data-methods-errors]');
      box.hidden = !errors.length;
      box.textContent = errors.length ? t('请调整参数后重试：') + errors.map(function (error) { return t(error.message); }).join(' ') : '';
      errors.forEach(function (error) {
        var target = Array.from(pane.querySelectorAll('[data-error]')).find(function (element) { return element.dataset.error === error.field; });
        if (target) target.textContent = t(error.message);
        var controls = error.field.indexOf('conditions.') === 0 ? pane.querySelectorAll('[data-condition="' + error.field.split('.')[1] + '"]') : pane.querySelectorAll('[data-config="' + error.field + '"]');
        controls.forEach(function (control) { control.setAttribute('aria-invalid', 'true'); });
      });
    }
    function generate() {
      var cfg = current();
      var errors = methods.validate(cfg);
      errorsShown = true;
      showErrors(errors);
      if (errors.length) {
        var first = pane.querySelector('[aria-invalid="true"]') || pane.querySelector('[data-methods-errors]');
        first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (first.focus) first.focus({ preventScroll: true });
        return null;
      }
      return { cfg: cfg, text: methods.generatePrompt(cfg) };
    }
    function commitCaptured(cfg) {
      var captured = methods.createDraftSession(session.getSaved());
      captured.switchMethod(cfg.method);
      if (cfg.method === 'product') captured.switchMode(cfg.modeId);
      captured.update(cfg);
      var saved = captured.accept();
      return savePreferences(saved);
    }
    async function act(action) {
      var cfg = current();
      if (action === 'cancel') return host.closeModal();
      if (action === 'choose-category') return openCategoryPicker();
      if (action === 'details') { details[cfg.modeId] = !details[cfg.modeId]; return rerender(); }
      if (action === 'restore') { session.restoreMode(); return rerender(); }
      if (action === 'clear-categories') { session.update({ categories: [] }); return rerender(); }
      if (action === 'all-fields' || action === 'no-fields') {
        session.update({ fields: action === 'all-fields' ? (cfg.method === 'keyword' ? methods.KEYWORD_FIELDS : methods.PRODUCT_FIELDS).slice() : [] });
        return rerender();
      }
      if (action === 'generate') {
        var result = generate();
        if (!result) return;
        return submit(result.text, function () { return commitCaptured(result.cfg); });
      }
    }
    function onClick(event) {
      var button = event.target.closest('button');
      if (!button || !dialog.contains(button)) return;
      if (button.hasAttribute('data-methods-action')) return act(button.dataset.methodsAction);
      var cfg = current();
      if (button.hasAttribute('data-remove-selected-category')) {
        var removedIndex = cfg.categories.findIndex(function (category) { return category.id === button.dataset.removeSelectedCategory; });
        session.update({ categories: cfg.categories.filter(function (category) { return category.id !== button.dataset.removeSelectedCategory; }) });
        rerender();
        var remaining = pane.querySelectorAll('[data-remove-selected-category]');
        (remaining[Math.min(removedIndex, remaining.length - 1)] || pane.querySelector('[data-methods-action="choose-category"]')).focus({ preventScroll: true });
        return;
      }
      if (button.hasAttribute('data-method')) {
        session.switchMethod(button.dataset.method); errorsShown = false;
        return rerender();
      }
      if (button.hasAttribute('data-mode')) { session.switchMode(button.dataset.mode); return rerender(); }
      if (button.hasAttribute('data-output-field')) {
        var field = button.dataset.outputField;
        var chosen = new Set(cfg.fields); if (chosen.has(field)) chosen.delete(field); else chosen.add(field);
        var ordered = (cfg.method === 'keyword' ? methods.KEYWORD_FIELDS : methods.PRODUCT_FIELDS).filter(function (label) { return chosen.has(label); });
        session.update({ fields: ordered }); return rerender();
      }
      if (button.hasAttribute('data-remove-condition')) {
        delete cfg.conditions[button.dataset.removeCondition]; session.update({ conditions: cfg.conditions }); return rerender();
      }
      if (button.hasAttribute('data-step')) {
        var key = button.dataset.stepKey;
        cfg.conditions[key].eq = Math.max(1, Number(cfg.conditions[key].eq || 1) + Number(button.dataset.step));
        session.update({ conditions: cfg.conditions }); rerender();
      }
    }
    function onInput(event) {
      var control = event.target;
      var cfg = current();
      if (control.hasAttribute('data-config')) {
        var key = control.dataset.config; var patch = {};
        if (key === 'platform' || key === 'site') {
          var targetPlatform = key === 'platform' ? control.value : cfg.platform;
          var targetSites = methods.SITES[targetPlatform];
          var targetSite = key === 'site' ? control.value : targetSites.some(function (site) { return site.name === cfg.site; }) ? cfg.site : targetSites[0].name;
          session.update(methods.changeMarket(cfg, targetPlatform, targetSite));
          return rerender();
        }
        patch[key] = key === 'count' ? Number(control.value) : control.value;
        session.update(patch); return refreshDerived();
      }
      if (control.hasAttribute('data-condition')) {
        var condition = control.dataset.condition; var part = control.dataset.part;
        cfg.conditions[condition][part] = part.endsWith('Inclusive') ? control.value === 'inclusive' : control.validity.badInput ? NaN : control.value === '' ? null : Number(control.value);
        session.update({ conditions: cfg.conditions }); return refreshDerived();
      }
    }
    function onChange(event) {
      var control = event.target;
      var cfg = current();
      if (control.hasAttribute('data-condition-kind')) {
        var key = control.dataset.conditionKind;
        cfg.conditions[key] = emptyRange();
        if (control.value === 'eq') cfg.conditions[key].eq = methods.CONDITION_FIELDS[key].integer ? 1 : 0;
        session.update({ conditions: cfg.conditions }); return rerender();
      }
      if (control.hasAttribute('data-add-condition') && control.value) {
        cfg.conditions[control.value] = emptyRange(); session.update({ conditions: cfg.conditions }); return rerender();
      }
      if (control.hasAttribute('data-config') || control.hasAttribute('data-condition')) onInput(event);
    }
    function onKeydown(event) {
      var tab = event.target.closest('[data-method]');
      if (!tab || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      var next = current().method === 'keyword' ? 'product' : 'keyword';
      session.switchMethod(next); errorsShown = false;
      rerender(); pane.querySelector('[data-method="' + next + '"]').focus();
    }
    var footer = '<div class="ms-footer"><span class="ms-footer-note">仅生成草稿，由你发送</span><div class="ms-footer-actions"><button type="button" class="btn btn-ghost" data-methods-action="cancel">取消</button><button type="button" class="btn btn-primary" data-methods-action="generate">生成提示词</button></div></div>';
    return host.openModal({ title: '选品方法', subtitle: '把选品思路变成可执行的调研草稿', width: 710,
      body: '<div class="selection-methods">' + renderBody() + '</div>', footer: footer,
      onMount: function (element) {
        dialog = element; pane = dialog.querySelector('.selection-methods');
        activeRefresh = function () { rerender(); if (refreshCategories) refreshCategories(); localize(dialog); };
        dialog.addEventListener('click', onClick); dialog.addEventListener('input', onInput);
        dialog.addEventListener('change', onChange); dialog.addEventListener('keydown', onKeydown);
      }, onClose: function () { closeCategoryPicker(false); if (dialog) { dialog.removeEventListener('click', onClick); dialog.removeEventListener('input', onInput); dialog.removeEventListener('change', onChange); dialog.removeEventListener('keydown', onKeydown); } } });
  }

  function siteOptions(platform, selected = '美国') {
    return methods.SITES[platform].map(site => '<option value="' + esc(site.name) + '"' + (site.name === selected ? ' selected' : '') + '>' + esc(site.name) + '</option>').join('');
  }
  function wireMarkets(dialog, prefix) {
    const platform = { value: currentPlatform() };
    const site = dialog.querySelector('#' + prefix + '-site');
    return { platform, site };
  }
  function currencyInstruction(platform, site) {
    const currency = methods.currencyFor(platform, site);
    return currency ? '价格、销售额等金额使用当前市场币种 ' + currency + '，并核对实际来源的币种，不直接比较不同币种。' : '该市场已确认开放，平台计价币种尚未核对。金额保留数据来源原币种，不推定默认美元或当地法币，不直接比较不同币种。';
  }
  function simpleForm(kind) {
    if (disposed) return;
    const tools = kind === 'tools';
    const platform = currentPlatform();
    let scene = '产品';
    return mountModal({
      title: tools ? '选品工具' : '对标选品',
      subtitle: tools ? '选择调研场景，生成一份可编辑的提示词' : '从一个已知产品出发，梳理同款与差异化机会',
      width: tools ? 600 : 620,
      body: (tools ? '<div class="field"><label>场景</label><div class="ms-chip-list">' + ['产品', '关键词', '市场', '评论', '合规', '其他'].map(value => '<button type="button" class="chip ' + (scene === value ? 'active' : '') + '" aria-pressed="' + (scene === value) + '" data-scene="' + value + '">' + value + '</button>').join('') + '</div></div>' : '<div class="field"><label for="benchmark-link">参考商品链接或商品编号</label><input class="input" id="benchmark-link" placeholder="粘贴参考链接 / ASIN"></div>') +
        '<div class="form-grid"><div class="field"><label>平台</label><div class="helper">' + esc(methods.platformLabel(platform)) + '</div></div><div class="field"><label for="' + kind + '-site">站点</label><select class="input" id="' + kind + '-site">' + siteOptions(platform) + '</select></div></div>' +
        (tools ? '' : '<div class="field"><label for="benchmark-note">想验证的问题</label><textarea class="input" id="benchmark-note" placeholder="例如：同价位替代、差评机会、规格差异"></textarea></div>') + '<div class="error-text" data-simple-error role="alert" hidden></div>',
      footer: '<div class="ms-footer-actions"><button type="button" class="btn btn-ghost" data-simple-cancel>取消</button><button type="button" class="btn btn-primary" id="generate-' + (tools ? 'tools' : 'benchmark') + '">生成提示词</button></div>',
      onMount(dialog) {
        const controls = wireMarkets(dialog, kind);
        const error = dialog.querySelector('[data-simple-error]');
        dialog.querySelector('[data-simple-cancel]').addEventListener('click', close);
        dialog.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => {
          scene = button.dataset.scene;
          dialog.querySelectorAll('[data-scene]').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
        }));
        dialog.querySelector('.btn-primary').addEventListener('click', () => {
          const platform = controls.platform.value, site = controls.site.value;
          error.hidden = true;
          if (!methods.marketInfo(platform, site)) { error.hidden = false; error.textContent = t('请选择当前平台已确认开放的站点'); return; }
          const link = tools ? '' : dialog.querySelector('#benchmark-link').value.trim();
          if (!tools && !link) { error.hidden = false; error.textContent = t('请填写参考商品链接或编号'); dialog.querySelector('#benchmark-link').focus(); return; }
          const prompt = tools
            ? '请在 ' + methods.platformLabel(platform) + ' ' + site + '市场开展' + scene + '调研。围绕我的具体需求，说明需求、竞争、风险和下一步建议。所有产品与指标附真实来源、统计周期和获取时间；缺失信息标为待验证，估算数据注明估算，不编造产品或数据。\n\n' + currencyInstruction(platform, site) + '\n\n我的具体需求：'
            : '请对 ' + methods.platformLabel(platform) + ' ' + site + '站商品 ' + link + ' 开展对标调研。比较同款、替代品及规格差异，结合需求、竞争、差评与供应链分析可验证的改进机会。\n重点问题：' + (dialog.querySelector('#benchmark-note').value.trim() || '需求与差异化空间') + '。\n' + currencyInstruction(platform, site) + '\n所有判断附来源和时间，缺失信息标明待验证。仅明确识别出的产品可以保存到候选库，正式入库另行查重并确认。';
          submit(prompt);
        });
        activeRefresh = () => { localize(dialog); };
      },
    });
  }
  async function open() {
    if (disposed) return;
    close();
    const token = generation;
    const preferences = await loadPreferences();
    if (disposed || token !== generation) return;
    return openMethods(preferences);
  }
  return {
    open,
    async openTools() { if (!disposed) return simpleForm('tools'); },
    async openBenchmark() { if (!disposed) return simpleForm('benchmark'); },
    close,
    refreshLocale() { if (!disposed) activeRefresh?.(); },
    destroy() { if (disposed) return; close(); disposed = true; },
  };
}
