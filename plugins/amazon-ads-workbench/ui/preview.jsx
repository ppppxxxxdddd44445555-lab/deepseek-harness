// Preview only: renders the built native client with the same App and RPC envelope.
// It does not verify a running DSH instance, and never calls a model.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { dictionaries } from './locale.js';
import { aggregateMetrics } from '../core/index.mjs';
import { AdsService } from '../lib/service.mjs';
const root = createRoot(document.getElementById('app'));
let locale = 'zh', plugin, main, props, request = 0;
const t = key => dictionaries[locale][key] || key;
let previewGeneration = 0;
let state = { messages: [], busy: false }, listeners = new Set();
const update = patch => { state = { ...state, ...patch }; listeners.forEach(fn => fn()); };
const assistant = { demo: true, getSnapshot: () => state, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { previewGeneration++; update({ messages: [], busy: false }); },
  close() { assistant.reset(); },
  async send(question, contextArgs) {
    const generation = previewGeneration;
    const result = await rpc('/api', 'amazon-ads-workbench', { action: 'context', args: contextArgs });
    if (generation !== previewGeneration) return;
    if (!result.ok) throw new Error('PREVIEW_CONTEXT_FAILED');
    const context = result.value;
    update({ messages: [...state.messages, { role: 'user', text: question }], busy: true });
    const metrics = aggregateMetrics(context.rows, { currency: context.currency, rates: { USD: 1, GBP: 1.25 } });
    const waste = context.rows.filter(row => row.spend > 25 && row.orders === 0);
    const logs = context.rows.filter(row => row.field);
    const money = value => value == null ? '—' : value.toFixed(2);
    const answer = locale === 'zh' ? '演示分析，未调用模型。\n\n当前范围：' + context.scopeLabels.join(' › ') + '\n当前页面：' + t({ campaigns: '广告活动', adGroups: '广告组', keywords: '关键词', searchTerms: '搜索词', logs: '操作日志', ads: '广告' }[context.view] || context.view)
      + '，共 ' + context.rowCount + ' 条记录。\n\n'
      + (logs.length ? logs.map(row => `${row.actor || '平台未提供'} · ${row.origin || '外部来源未确认'} · ${row.field} ${row.before} → ${row.after}`).join('\n')
        : '花费 ' + money(metrics.spend) + ' ' + context.currency + '，广告销售额 ' + money(metrics.sales) + '，ACOS ' + (metrics.acos == null ? '—' : metrics.acos.toFixed(2) + '%') + '。\n'
          + (waste.length ? waste.length + ' 个搜索词有花费且无订单，可先检查相关性与点击样本，再生成否定草案。' : '可结合转化、广告位、搜索词与日志继续排查。没有足够前期数据，暂不判断变化原因。'))
      + '\n\n这里只展示问答流程。在 DSH 中安装后，此侧栏会使用宿主默认模型进行临时问答，关闭即清空；本版广告数据仍为虚构示例。'
      : 'Demo analysis; no model was called.\n\nScope: ' + JSON.stringify(context.scope) + '\nRows: ' + context.rowCount + '\nSpend: ' + money(metrics.spend) + ' ' + context.currency + '\nACOS: ' + (metrics.acos == null ? '—' : metrics.acos.toFixed(2) + '%') + '\n\nIn DSH the sidebar uses temporary model calls and clears on close. Advertising data remains fictional in this version.';
    update({ messages: [...state.messages, { role: 'assistant', text: answer }], busy: false });
  },
};
const rpc = async (path, method, payload, signal) => {
  if (window.__dshAdsOffline) {
    signal?.throwIfAborted();
    try { return { ok: true, value: await offlineService.dispatch(payload.action, payload.args, 'ui') }; }
    catch (error) { return { ok: false, error: { message: error.message } }; }
  }
  const response = await fetch(path + '/' + method, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', method, rpcId: 'preview-' + ++request, payload }), signal });
  const result = await response.json(); return result.result;
};
const offlineService = window.__dshAdsOffline ? new AdsService() : null;
const disposers = [];
const previewPanel = { activePanelId: 'amazon-ads-workbench' };
const ctx = { locale: { register: () => () => {}, bind: () => t }, connection: { rpc: { call: rpc } }, sessions: {}, layout: { panelInfo: { subscribe: () => () => {}, getSnapshot: () => previewPanel }, selectPanel: () => {} },
  effect(fn) { const dispose = fn(); if (typeof dispose === 'function') disposers.push(dispose); },
  slots: { inject(name, fn) { return fn(); }, register(options, component) { if (options.name === 'main') { main = component; props = options.inject(); } return () => {}; } },
};
function render() { root.render(React.createElement(main, { ...props, t, assistant })); }
window.__ModuleLoader__ = { load({ factory }) { plugin = factory(name => { if (name !== 'react') throw new Error('Unexpected client import: ' + name); return React; }); plugin.apply(ctx); render(); } };
document.getElementById('preview-theme').onchange = e => { document.body.toggleAttribute('data-ds-dark-theme', e.target.value === 'dark'); };
document.getElementById('preview-language').onchange = e => { locale = e.target.value; render(); };
window.addEventListener('beforeunload', () => disposers.forEach(dispose => dispose()));
window.__previewErrors = [];
window.addEventListener('error', e => window.__previewErrors.push(e.message));
window.addEventListener('unhandledrejection', e => window.__previewErrors.push(String(e.reason)));
