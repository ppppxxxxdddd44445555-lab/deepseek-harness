'use strict';

module.exports = function createMarketPanel(React, Fields, Regions = require('./core.cjs').REGIONS, Categories) {
  const h = React.createElement;
  const defaults = Fields.DEFAULT_MARKET_OPTIONS;
  return function MarketPanel({ t, form, onChange, onSelectCategory }) {
    function text(key, fallback) {
      const value = t(key);
      return value !== undefined && value !== null && value !== key ? value : fallback;
    }
    function field(key, fallback, node, full = false) {
      return h('label', { className: 'ma-field' + (full ? ' ma-field-full' : '') }, h('span', null, text(key, fallback)), node);
    }
    function select(key, options, testId) {
      return h('select', {
        value: form[key] ?? defaults[key], 'data-testid': testId,
        onChange: event => onChange(key, event.target.value),
      }, options.map(([value, label]) => h('option', { key: value, value }, label)));
    }
    function updateRange(id, bound, value) {
      const filters = form.filters || {};
      onChange('filters', { ...filters, [id]: { ...filters[id], [bound]: value } });
    }
    function rangeField(item) {
      const label = text('filter.' + item.id, item.label);
      return h('div', { key: item.id, className: 'ma-range-field' },
        h('span', { className: 'ma-range-label' }, label),
        h('div', { className: 'ma-range-inputs' }, ['min', 'max'].map((bound, index) => [
          index ? h('span', { key: 'separator', className: 'ma-range-separator', 'aria-hidden': true }, '～') : null,
          h('span', { key: bound, className: 'ma-range-bound' },
            h('input', {
              type: 'number', name: item.id + '-' + bound, 'data-filter':item.id, 'data-bound':bound, min: item.min, max: item.max,
              step: item.integer ? 1 : 'any', value: form.filters?.[item.id]?.[bound] ?? '',
              placeholder: text('filter.' + bound, bound === 'min' ? '最小值' : '最大值'),
              'aria-label': label + ' · ' + text('filter.' + bound, bound === 'min' ? '最小值' : '最大值'),
              onChange: event => updateRange(item.id, bound, event.target.value),
            }),
            item.unit && h('span', { className: 'ma-range-unit' }, item.unit)),
        ])));
    }
    function filterGroup(group) {
      const sellerOptions = { any: '不限', CN: '中国', US: '美国', other: '其他' };
      const sellerLocation = group.id === 'competition' && field('filter.sellerLocation', '卖家所在地',
        h('select', { value: form.filters?.sellerLocation || 'any', onChange: event => onChange('filters', { ...(form.filters || {}), sellerLocation: event.target.value }) },
          Object.entries(sellerOptions).map(([value, label]) => h('option', { key: value, value }, text('sellerLocation.' + value, label)))));
      return h('details', { key: group.id, className: 'ma-filter-group' },
        h('summary', null, h('span', null, text('filterGroup.' + group.id, group.label)), h('span', { className: 'ma-filter-chevron', 'aria-hidden': true }, '⌄')),
        h('div', { className: 'ma-filter-grid' }, group.fields.map(rangeField), sellerLocation));
    }
    const categories=Array.isArray(form.categories)?form.categories:[];
    const categoryLabel=item=>item.path.map(part=>part.name+(part.nameZh?'（'+part.nameZh+'）':'')).join(' > ');
    const categoryPath=categories.length?categories.map(categoryLabel).join('\n'):Array.isArray(form.category?.path)?form.category.path.join(' > '):'';
    const categorySummary=categories.length?text('categoryChosenCount','已选 {count} 个类目，点击继续选择').replace('{count}',categories.length):categoryPath || text('market.categoryHint','请选择一个或多个类目');
    const categoryMetadata=Categories?.metadata(form.region || 'US');
    const categoryAvailable=categoryMetadata?.availability==='snapshot';
    return h('div', { className: 'ma-market-panel' },
      h('div', { className: 'ma-form-grid' },
        field('market.region', '选择站点', select('region', Regions.map(region => [region.id, text('region.' + region.id, region.label)]), 'analysis-region')),
        field('market.period', '选择月份', select('period', ['7d', '30d', '90d', '180d', '365d', 'all', 'custom'].map(value => [value, text('period.' + value, value)]), 'analysis-period')),
        form.period === 'custom' && field('customStart', '开始日期', h('input', { type: 'date', value: form.startDate || '', required: true, 'data-testid': 'analysis-start', onChange: event => onChange('startDate', event.target.value) })),
        form.period === 'custom' && field('customEnd', '结束日期', h('input', { type: 'date', value: form.endDate || '', required: true, 'data-testid': 'analysis-end', onChange: event => onChange('endDate', event.target.value) })),
        field('market.newProductAge', '新品定义', select('newProductAge', [
          ['90d', text('newProduct.90d', '三个月内上架')], ['180d', text('newProduct.180d', '半年内上架')], ['365d', text('newProduct.365d', '一年内上架')],
        ])),
        field('market.listingSample', 'Listing 样本数量', select('listingSample', [50, 100, 200].map(value => [value, text('sample.top', '前') + value + text('sample.rank', '名')]))),
        field('market.headListings', '头部 Listing 数量', select('headListings', [10, 20, 50].map(value => [value, text('sample.top', '前') + value + text('sample.rank', '名')]))),
        field('market.category', '类目', h('div',{className:'ma-category-field'},categoryAvailable&&h('button', {
          type: 'button', className: 'ma-category-trigger' + (categoryPath ? ' has-category' : ''),
          onClick: onSelectCategory, title: categoryPath || text('market.categoryHint', '请选择类目'),
          'data-testid': 'choose-category',disabled:!categoryAvailable,
        }, h('span', null, categorySummary), h('span', { 'aria-hidden': true }, '⌄')),
        (!categoryAvailable||form.manualCategoryText)&&h('textarea',{rows:3,maxLength:10000,'data-testid':'manual-category',value:form.manualCategoryText || '',placeholder:text('manualCategoryHint','每行一个类目名称、链接或 ID，最多20个'),onChange:event=>onChange('manualCategoryText',event.target.value),'aria-label':text('manualCategory','手动填写类目')}),
        h('small',{className:'ma-category-source-label'},categoryAvailable?(categoryMetadata.stats.complete===false?text('categoryPartial','当前站点公开快照 · 部分类目数据不完整'):text('categoryOffline','当前站点公开快照 · 支持离线多选')):text('manualCategoryNote','该站点没有类目目录，请手动填写；内容由用户提供，尚未核验。')),
        categories.length>0&&h('div',{className:'ma-confirmed-categories'},categories.map(item=>h('div',{className:'ma-confirmed-category',key:item.id,'data-selected-placement':item.id},h('span',null,categoryLabel(item)),h('button',{type:'button','aria-label':text('removeCategory','移除类目')+' '+item.name,onClick:()=>onChange('categories',categories.filter(selected=>selected.id!==item.id))},'×')))))),
        field('query', '分析对象', h('input', {
          name: 'analysis-query', value: form.query || '', maxLength: 500,
          placeholder: text('market.queryHint', '关键词或商品链接（选填）'), 'data-testid': 'analysis-query',
          onChange: event => onChange('query', event.target.value),
        }), true),
        field('subtype', '分析方向', select('subtype', require('./core.cjs').ANALYSES[0].subtypes.map(item=>[item.id,text('subtype.market.'+item.id,item.label)]), 'analysis-subtype')),
        field('brand', '品牌', h('input',{value:form.brand||'',maxLength:120,onChange:event=>onChange('brand',event.target.value),placeholder:text('brandHint','例如 Anker')})),
        field('seller', '卖家', h('input',{value:form.seller||'',maxLength:120,onChange:event=>onChange('seller',event.target.value),placeholder:text('sellerHint','例如 AnkerDirect')})),
        field('notes', '补充要求', h('textarea',{value:form.notes||'',rows:2,maxLength:4000,'data-testid':'analysis-notes',placeholder:text('notesHint','例如：重点看价格带、增长机会和差评痛点'),onChange:event=>onChange('notes',event.target.value)}),true)),
      h('details', { className: 'ma-advanced-filter' },
        h('summary', null, h('span', null, text('market.advanced', '高级过滤条件')), h('span', { className: 'ma-filter-chevron', 'aria-hidden': true }, '⌄')),
        h('div', { className: 'ma-filter-groups' }, Fields.FILTER_GROUPS.map(filterGroup))));
  };
};
