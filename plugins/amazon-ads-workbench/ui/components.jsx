import React, { useState, useEffect, useRef } from 'react';
import { viewLabels, statusLabels } from './locale.js';

export const number = value => value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
export const money = (value, currency = 'USD') => value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
export const percent = value => value == null || !Number.isFinite(value) ? '—' : value.toFixed(2) + '%';
export const decimal = value => value == null || !Number.isFinite(value) ? '—' : value.toFixed(2);
export function Icon({ name = 'chart' }) {
  const paths = { chart: 'M4 19V9m6 10V5m6 14v-7m4 10H2', tree: 'M4 3v16h4m-4-8h4m4-6h8v4h-8zm0 10h8v4h-8z',
    ai: 'm12 2 2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6Z M20 2v4m-2-2h4',
    refresh: 'M20 8a8 8 0 1 0 0 8m0-12v5h-5', close: 'm5 5 14 14M19 5 5 19', settings: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6M9 15v6',
    down: 'm6 9 6 6 6-6', arrow: 'M4 12h15m-6-6 6 6-6 6', export: 'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6', check: 'm5 12 4 4 10-10', history: 'M4 3v6h6M4 9a8 8 0 1 1 1 9m7-12v6l4 2' };
  return <svg className="ads-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.chart}/></svg>;
}
export function Tag({ children, tone = 'blue' }) { return <span className="ads-tag" data-tone={tone}>{children}</span>; }
export function State({ status, t }) { return <Tag tone={status === 'enabled' || status === 'success' ? 'green' : status === 'failed' ? 'amber' : 'muted'}>{t(statusLabels[status] || '未知')}</Tag>; }
export function Panel({ title, children, actions }) { return <section className="ads-panel"><header className="ads-panel-head"><h2>{title}</h2>{actions && <div className="ads-panel-actions">{actions}</div>}</header>{children}</section>; }
export function Modal({ title, onClose, children, footer, t }) {
  const ref = useRef();
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => dialog.close(); }, []);
  return <dialog ref={ref} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current && (e.clientX < ref.current.getBoundingClientRect().left || e.clientX > ref.current.getBoundingClientRect().right)) onClose(); }}>
    <div className="ads-modal-head"><h2>{title}</h2><button className="ads-quiet" aria-label={t('关闭')} onClick={onClose}><Icon name="close"/></button></div>{children}
    {footer && <div className="ads-modal-foot">{footer}</div>}</dialog>;
}
export function Tree({ nodes, selectedKey, onSelect, open, setOpen, search, lookupText = () => '', t }) {
  const query = search.trim().toLowerCase();
  const nodeLabel = node => node.kind === 'leaf' || node.kind === 'campaignStatus' || node.kind === 'groupStatus' ? t(viewLabels[node.name] || node.name) :
    node.kind === 'type' ? t(node.name) : node.name;
  const ownMatch = node => nodeLabel(node).toLowerCase().includes(query) || lookupText(node).toLowerCase().includes(query);
  const matches = node => !query || ownMatch(node) || node.children.some(matches);
  const branch = (list, root = false, inheritedMatch = false) => <ul className="ads-tree-list" data-root={root}>{list.filter(node => inheritedMatch || matches(node)).map(node => {
    const expanded = query ? inheritedMatch || ownMatch(node) || node.children.some(matches) || open.has(node.key) : open.has(node.key);
    return <li key={node.key} className="ads-tree-item"><div className="ads-tree-node" data-selected={selectedKey === node.key}>
      {node.children.length > 0 ? <button className="ads-expand" aria-label={(expanded ? t('收起全部') : t('展开全部')) + ' ' + nodeLabel(node)} aria-expanded={expanded} onClick={() => setOpen(old => { const next = new Set(old); next.has(node.key) ? next.delete(node.key) : next.add(node.key); return next; })}>{expanded ? '⊟' : '⊞'}</button> : <span style={{ width: 19, flexShrink: 0 }}/>}
      <button className="ads-tree-link" data-kind={node.kind} data-node-key={node.key} aria-current={selectedKey === node.key ? 'page' : undefined} onClick={() => onSelect(node)}>
        {(node.kind === 'type' || node.kind === 'campaignStatus') && <span className="ads-type" data-type={node.scope.adType}>{node.scope.adType}</span>}
        {(node.kind === 'campaignStatus' || node.kind === 'groupStatus') && <span className="ads-state-icon" data-status={node.status} aria-label={t(statusLabels[node.status])}>{node.status === 'enabled' ? '✓' : node.status === 'paused' ? 'Ⅱ' : '▤'}</span>}
        <span className="ads-tree-label">{node.kind === 'campaign' && <span className="ads-muted">[{t(node.targetingType === 'auto' ? '自动' : '手动')}] </span>}
          {node.kind === 'adGroup' && <span className="ads-muted">[{t(node.targetingType === 'keyword' ? '词' : '品')}] </span>}
          {nodeLabel(node)}{node.count != null && <span className="ads-tree-count">({node.count})</span>}</span>
      </button></div>{expanded && node.children.length > 0 && branch(node.children, false, Boolean(query && (inheritedMatch || ownMatch(node))))}</li>;
  })}</ul>;
  return branch(nodes, true);
}
export function Trend({ rows, fields, labels, format = number, t }) {
  const [hover, setHover] = useState(null), w = 620, h = 220, left = 55, right = 14, top = 15, bottom = 33;
  const plotW = w - left - right, plotH = h - top - bottom;
  const maxima = fields.map(key => Math.max(1, ...rows.map(row => row[key] || 0)) * 1.12);
  const x = index => left + plotW * (index + .5) / Math.max(1, rows.length);
  const y = (value, series) => top + plotH * (1 - value / maxima[series]);
  return <><div className="ads-legend">{labels.map((label, index) => <span key={label}><i data-tone={index ? 'green' : 'blue'}/>{label}</span>)}</div>
    <svg className="ads-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={labels.join(' / ')}>
      {[0, 1, 2, 3].map(index => <g key={index}><line x1={left} x2={w - right} y1={top + plotH * index / 3} y2={top + plotH * index / 3} className="ads-chart-grid"/>
        <text x={left - 8} y={top + plotH * index / 3 + 3} textAnchor="end">{format(maxima[0] * (1 - index / 3))}</text>
        <text x={w - 2} y={top + plotH * index / 3 + 3} textAnchor="end" style={{ fontSize: 8 }}>{number(maxima[1] * (1 - index / 3))}</text></g>)}
      {rows.map((row, index) => <g key={row.date}><rect className="ads-chart-a ads-chart-bars" x={x(index) - plotW / rows.length * .18} y={y(row[fields[0]] || 0, 0)} width={plotW / rows.length * .36} height={top + plotH - y(row[fields[0]] || 0, 0)} rx="2"/>
        <text x={x(index)} y={h - 10} textAnchor="middle">{row.date.slice(5)}</text></g>)}
      <path className="ads-chart-b" fill="none" style={{ fill: 'none' }} strokeWidth="2" d={rows.map((row, index) => `${index ? 'L' : 'M'}${x(index)},${y(row[fields[1]] || 0, 1)}`).join(' ')}/>
      {rows.map((row, index) => <g key={index}><circle cx={x(index)} cy={y(row[fields[1]] || 0, 1)} r="3" className="ads-chart-b"/>
        <rect className="ads-chart-hit" x={left + plotW * index / rows.length} y={top} width={plotW / rows.length} height={plotH} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}/></g>)}
    </svg><div className="ads-chart-tooltip">{hover != null && rows[hover] ? rows[hover].date + ' · ' + labels.map((label, index) => label + ' ' + (index ? number(rows[hover][fields[index]]) : format(rows[hover][fields[index]]))).join(' · ') : ' '}</div></>;
}
export function Metrics({ metrics, t, currency }) {
  const specs = [[t('广告花费'), money(metrics.spend, currency)], [t('广告销售额'), money(metrics.sales, currency)], ['ACOS', percent(metrics.acos)],
    ['ROAS', decimal(metrics.roas)], [t('广告订单'), number(metrics.orders)], ['TACOS', percent(metrics.tacos)]];
  return <div className="ads-metrics">{specs.map(([label, value]) => <div className="ads-metric" key={label}><label>{label}</label><strong>{value}</strong><small>{label === 'TACOS' ? t('广告花费') + ' / ' + t('总销售额') : t('报告期间')}</small></div>)}</div>;
}
