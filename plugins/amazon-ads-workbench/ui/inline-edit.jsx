import React, { useState, useEffect, useRef } from 'react';
import { money } from './components.jsx';

export const strategyLabels = { fixed: '固定竞价', down: '动态竞价-只降低', upDown: '动态竞价-提高和降低' };

export function InlineEdit({ row, field, label, t, onSave, options, suggestion }) {
  const value = row[field], percentage = field === 'adjustment';
  const format = input => options ? input : percentage ? String(input) : Number(input).toFixed(2);
  const [input, setInput] = useState(format(value)), [pending, setPending] = useState(false), [error, setError] = useState('');
  const saving = useRef(false);
  useEffect(() => { setInput(format(value)); setError(''); }, [value]);
  const dirty = options ? input !== value : input.trim() === '' || Number(input) !== value;
  const reset = () => { setInput(format(value)); setError(''); };
  async function save() {
    if (saving.current || !dirty) return;
    const next = options ? input : Number(input);
    if (!options && (!input.trim() || !Number.isFinite(next) || next < (percentage ? 0 : .01) || next > (percentage ? 900 : 1000000) || (percentage && !Number.isInteger(next)))) {
      setError(t(percentage ? '请输入0–900的整数' : '请输入大于0的金额')); return;
    }
    saving.current = true; setPending(true); setError('');
    try { await onSave(row, field, next); }
    catch (err) { setError(t(err.message === 'STALE_DRAFT' ? '数据已变化，请刷新后重试' : '保存失败，请重试')); }
    finally { saving.current = false; setPending(false); }
  }
  const name = label + ' · ' + (row.name || row.text);
  return <div className="ads-inline" data-dirty={dirty}>
    <div className="ads-inline-top"><div className={'ads-inline-box' + (options ? ' ads-inline-select' : '')}>
      {!options && !percentage && <span className="ads-inline-unit">{new Intl.NumberFormat('en-US',{style:'currency',currency:row.currency||'USD'}).formatToParts(0).find(part=>part.type==='currency')?.value}</span>}
      {options ? <select value={input} aria-label={name} disabled={pending || row.status === 'archived'} onChange={e => { setInput(e.target.value); setError(''); }}>{Object.entries(options).map(([key, text]) => <option key={key} value={key}>{t(text)}</option>)}</select>
        : <input type="number" value={input} min={percentage ? 0 : .01} max={percentage ? 900 : 1000000} step={percentage ? 1 : .01} aria-label={name}
          disabled={pending || row.status === 'archived'} onChange={e => { setInput(e.target.value); setError(''); }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') { e.preventDefault(); reset(); } }}/>}
      {percentage && <span className="ads-inline-unit">%</span>}
    </div>{dirty && <div className="ads-inline-actions"><button className="ads-inline-save" disabled={pending} onClick={save}>{t(pending ? t("保存中") : t("保存"))}</button><button className="ads-quiet" disabled={pending} onClick={reset}>{t('取消')}</button></div>}</div>
    {dirty && <small className="ads-cell-sub">{t('原值')} {options ? t(options[value]) : percentage ? value + '%' : money(value, row.currency)}</small>}
    {error && <small className="ads-inline-error" role="alert">{error}</small>}
    {suggestion != null && <div className="ads-inline-suggestion"><span>{t('示例建议')} {money(suggestion, row.currency)}</span><button className="ads-quiet" disabled={pending} onClick={() => { setInput(format(suggestion)); setError(''); }}>{t('应用')}</button></div>}
  </div>;
}

export function StatusSwitch({ row, t, onSave }) {
  const [pending, setPending] = useState(false), [error, setError] = useState('');
  if (row.status === 'archived') return <span className="ads-muted">{t('已归档')}</span>;
  return <div className="ads-status-control"><button type="button" role="switch" aria-checked={row.status === 'enabled'}
    aria-label={t('投放状态') + ' · ' + (row.name || row.text)} className="ads-status-switch" disabled={pending}
    onClick={async () => { setPending(true); setError(''); try { await onSave(row, 'status', row.status === 'enabled' ? 'paused' : 'enabled'); }
      catch (err) { setError(t('保存失败，请重试')); } finally { setPending(false); } }}><span/></button>
    <span className="ads-cell-sub">{t(pending ? t("保存中") : row.status === 'enabled' ? t("投放中") : t("已暂停"))}</span>
    {error && <small className="ads-inline-error" role="alert">{error}</small>}</div>;
}
