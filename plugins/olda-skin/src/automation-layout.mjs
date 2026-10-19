/** Localized draft examples added to the pinned automation client's empty list. */
export const automationExamples = {
  zh: {
    examplesTitle: '从常见电商任务开始',
    examplesHint: '选择示例，配置后启用',
    useExample: '使用示例',
    adsTitle: '广告日报',
    adsDescription: '每天汇总广告花费、销售额与 ACOS',
    adsTime: '每天 09:00',
    adsPrompt: '汇总昨日的亚马逊广告花费、销售额、订单量和 ACOS，比较前一日的变化，列出需要关注的广告活动和优化建议。只使用已授权连接器或工作区文件中的真实数据；数据不足时说明缺失项，不推测数字。',
    stockTitle: '库存提醒',
    stockDescription: '定期检查库存，及时发现缺货风险',
    stockTime: '每天 10:00',
    stockPrompt: '检查工作区商品的库存和近期销量，整理库存不足、缺货及需要补货的商品。只使用已授权连接器或工作区文件中的真实数据，说明判断依据和缺失数据，不修改库存或创建采购单。',
    listingTitle: 'Listing 巡检',
    listingDescription: '每周检查商品文案，整理优化建议',
    listingTime: '每周一 09:00',
    listingPrompt: '检查工作区中商品 Listing 的标题、卖点和描述，整理信息缺失、表述不一致及可优化的内容，按商品列出修改建议。只使用已有商品资料，不编造卖点，不直接发布或修改线上 Listing。',
  },
  en: {
    examplesTitle: 'Start with an ecommerce task',
    examplesHint: 'Choose an example, then configure and enable it',
    useExample: 'Use example',
    adsTitle: 'Advertising report',
    adsDescription: 'Summarize daily ad spend, sales and ACOS',
    adsTime: 'Daily at 09:00',
    adsPrompt: 'Summarize yesterday’s Amazon advertising spend, sales, orders and ACOS. Compare with the previous day and list campaigns that need attention and suggested improvements. Use only real data from authorized connectors or workspace files. Identify missing data instead of estimating figures.',
    stockTitle: 'Inventory alerts',
    stockDescription: 'Check inventory and identify stockout risks',
    stockTime: 'Daily at 10:00',
    stockPrompt: 'Review workspace product inventory and recent sales. List low-stock, out-of-stock and replenishment candidates with supporting data. Use only real data from authorized connectors or workspace files and identify missing information. Do not change inventory or create purchase orders.',
    listingTitle: 'Listing review',
    listingDescription: 'Review product copy and suggest improvements',
    listingTime: 'Mondays at 09:00',
    listingPrompt: 'Review workspace product Listing titles, bullet points and descriptions. List missing information, inconsistencies and suggested improvements by product. Use existing product facts without inventing claims. Do not publish or change live Listings.',
  },
};

/**
 * Build editor seed fields without creating a task or selecting any capabilities.
 * @param id - One of the rendered example identifiers.
 * @param t - The automation client's locale-bound translator.
 * @returns Title, instructions and schedule fields for a new draft.
 */
export function automationExampleDraft(id, t) {
  const prefix = { ads: 'ads', stock: 'stock', listing: 'listing' }[id];
  if (!prefix) throw new Error('Unknown automation example');
  return {
    title: t(`${prefix}Title`), prompt: t(`${prefix}Prompt`),
    rule: { kind: id === 'listing' ? 'weekly' : 'daily', clock: id === 'stock' ? '10:00:00' : '09:00:00', weekdays: [1] },
  };
}

/**
 * Render draft examples using the pinned client's existing React and clock icon.
 * @param props - React module, icon, translator and local editor-opening callback.
 * @returns An accessible section of three draft buttons.
 */
export function AutomationExamples({ React, Icon, t, onChoose }) {
  const h = React.createElement;
  return h('section', { className: 'oa-examples', 'aria-label': t('examplesTitle') },
    h('header', null, h('h3', null, t('examplesTitle')), h('p', null, t('examplesHint'))),
    ...['ads', 'stock', 'listing'].map(id => h('button', {
      type: 'button', key: id, className: 'oa-example', onClick: () => onChoose(id),
    }, h('span', { className: 'oa-example-icon' }, h(Icon, { size: 20 })),
    h('span', { className: 'oa-example-copy' }, h('strong', null, t(`${id}Title`)), h('span', null, t(`${id}Description`)), h('small', null, t(`${id}Time`))),
    h('span', { className: 'oa-example-action' }, t('useExample'), h('span', { 'aria-hidden': true }, ' ↗')))));
}

/**
 * Extend only the verified browser bundle; unknown upstream code fails before packaging.
 * @param source - Pinned browser bundle after brand replacements.
 * @returns Client bundle with locale-owned examples and isolated new-draft seeds.
 */
export function patchAutomationLayout(source) {
  const replace = (from, to) => {
    if (source.split(from).length !== 2) throw new Error('Automation layout: expected one occurrence of ' + from);
    source = source.replace(from, to);
  };
  replace('function Editor({ task, data, api, onSaved, close, t }) {', 'function Editor({ task, preset, data, api, onSaved, close, t }) {');
  replace('const storageKey = "orld-automation-draft:" + (task?.id || "new");', 'const storageKey = "orld-automation-draft:" + (task?.id || (preset ? "example-" + preset : "new"));\n  const seed = preset ? automationExampleDraft(preset, t) : null;');
  replace('title: task?.record.title || "",', 'title: task?.record.title || seed?.title || "",');
  replace('prompt: task?.record.prompt || "",', 'prompt: task?.record.prompt || seed?.prompt || "",');
  replace('rule: initialRule(task?.record, task?.timeZone),', 'rule: { ...initialRule(task?.record, task?.timeZone), ...seed?.rule },');
  replace('task: editor.id ? editor : null,', 'task: editor.id ? editor : null,\n      preset: editor.preset,');
  const boundary = '))), /* @__PURE__ */ import_react.default.createElement("aside", { className: "oa-detail" }, selected ?';
  replace(boundary, ')), !source.length && !legacy && !search && filter === "all" && import_react.default.createElement(AutomationExamples, { React: import_react.default, Icon, t, onChoose: preset => setEditor({ preset }) })), /* @__PURE__ */ import_react.default.createElement("aside", { className: "oa-detail" }, selected ?');
  const declaration = 'function Editor({ task, preset, data, api, onSaved, close, t }) {';
  replace(declaration, `Object.assign(zh, ${JSON.stringify(automationExamples.zh)});\nObject.assign(en, ${JSON.stringify(automationExamples.en)});\n${automationExampleDraft.toString()}\n${AutomationExamples.toString()}\n${declaration}`);
  return source;
}
