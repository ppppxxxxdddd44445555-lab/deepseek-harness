import React, { useEffect, useMemo, useState } from 'react';
import { configuredReports, reportLabels, columnDefinitions, exportValue, exportFilePlan, createExportFiles, selectedColumns, sanitizeTemplate } from '../core/export-config.mjs';
import { Icon, Panel, Tag } from './components.jsx';

const TEMPLATE_KEY = 'dsh-amazon-ads-export-templates-v1';
const groups = ['识别信息', '时间信息', '投放设置', '效果指标', '日志信息'];
const keyOf = row => row.storeId + '/' + row.id;

/** Configure scoped exports, ordered fields, reusable templates and matching data previews. */
export function Downloads({ data, scope, range, currency, demo, t, notify, context }) {
  const [stage, setStage] = useState('scope');
  const [storeId, setStoreId] = useState(scope.storeId || 'all');
  const [adTypes, setAdTypes] = useState(scope.adType ? [scope.adType] : []);
  const [campaignKeys, setCampaignKeys] = useState(scope.campaignId ? [scope.storeId + '/' + scope.campaignId] : []);
  const [groupKeys, setGroupKeys] = useState(scope.adGroupId ? [scope.storeId + '/' + scope.adGroupId] : []);
  const [dates, setDates] = useState(range), [datePreset, setDatePreset] = useState('current');
  const [aggregation, setAggregation] = useState('day'), [currencyMode, setCurrencyMode] = useState('convert');
  const [targetCurrency, setTargetCurrency] = useState(currency), [recordMode, setRecordMode] = useState('all');
  const [selection, setSelection] = useState(['sales']), [activeId, setActiveId] = useState('sales');
  const [columns, setColumns] = useState({}), [language, setLanguage] = useState('zh');
  const [campaignSearch, setCampaignSearch] = useState(''), [groupSearch, setGroupSearch] = useState('');
  const [templateName, setTemplateName] = useState(''), [templates, setTemplates] = useState({}), [chosenTemplate, setChosenTemplate] = useState('');
  const [storageError, setStorageError] = useState(''), [downloadError, setDownloadError] = useState('');
  useEffect(() => {
    try { const raw = localStorage.getItem(TEMPLATE_KEY); if (raw) { const loaded = JSON.parse(raw); if (loaded && typeof loaded === 'object' && !Array.isArray(loaded)) setTemplates(Object.fromEntries(Object.entries(loaded).map(([name, value]) => [name, sanitizeTemplate(value)]))); } }
    catch (error) { setStorageError(t('无法读取模板，可继续配置并下载')); }
  }, []);
  useEffect(() => { setStoreId(scope.storeId || 'all'); setDates(range); setDatePreset('current'); setTargetCurrency(currency); setAdTypes(scope.adType ? [scope.adType] : []); setCampaignKeys(scope.campaignId ? [scope.storeId + '/' + scope.campaignId] : []); setGroupKeys(scope.adGroupId ? [scope.storeId + '/' + scope.adGroupId] : []); }, [scope.storeId, scope.adType, scope.campaignId, scope.adGroupId, range.start, range.end, currency]);
  const { reports, rangeError } = useMemo(() => {
    try { return { reports: configuredReports(data, { scope: { storeId }, range: dates, currency: targetCurrency, campaignKeys, groupKeys, adTypes, aggregation, currencyMode, recordMode, context, sample: demo }), rangeError: '' }; }
    catch (error) { return { reports: [], rangeError: t(error.message === 'NO_CONTEXT' ? '请先在表格中筛选或选择记录' : '请选择有效的开始和结束日期') }; }
  }, [data, storeId, dates, targetCurrency, campaignKeys, groupKeys, adTypes, aggregation, currencyMode, recordMode, context, demo]);
  const available = reports.filter(report => report.rows.length);
  const chosen = available.filter(report => selection.includes(report.id));
  const active = reports.find(report => report.id === activeId) || chosen[0] || available[0];
  const definitions = columnDefinitions(active?.id || activeId);
  const ordered = selectedColumns(active?.id || activeId, columns[active?.id || activeId]);
  const campaigns = data.campaigns.filter(row => (storeId === 'all' || row.storeId === storeId) && (!adTypes.length || adTypes.includes(row.adType)));
  const adGroups = data.adGroups.filter(row => campaigns.some(campaign => campaign.storeId === row.storeId && campaign.id === row.campaignId) && (!campaignKeys.length || campaignKeys.includes(row.storeId + '/' + row.campaignId)));
  const toggle = (list, value, checked) => checked ? [...new Set([...list, value])] : list.filter(item => item !== value);
  const setActiveColumns = next => setColumns(previous => ({ ...previous, [active?.id || activeId]: next }));
  const changePreset = value => {
    setDatePreset(value);
    if (value === 'custom') return;
    if (value === 'current') { setDates(range); return; }
    const end = new Date(data.range.end + 'T00:00:00Z'); end.setUTCDate(end.getUTCDate() - Number(value) + 1);
    setDates({ start: end.toISOString().slice(0, 10), end: data.range.end });
  };
  const saveTemplate = () => {
    const name = templateName.trim(); if (!name) return;
    const next = { ...templates, [name]: sanitizeTemplate({ columns, language, reports: selection }) };
    try { localStorage.setItem(TEMPLATE_KEY, JSON.stringify(next)); setTemplates(next); setChosenTemplate(name); setStorageError(''); notify(t('模板已保存')); }
    catch (error) { setStorageError(t('模板保存失败，当前配置仍可下载')); }
  };
  const download = () => {
    try {
      setDownloadError('');
      const result = createExportFiles(chosen, { columns: Object.fromEntries(chosen.map(report => [report.id, selectedColumns(report.id, columns[report.id])])), language, range: dates, sample: demo, currencyMode });
      const blob = new Blob([result.bytes], { type: result.extension === 'zip' ? 'application/zip' : 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob), anchor = document.createElement('a'); anchor.href = url; anchor.download = result.filename;
      document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      notify(t('已生成下载文件'));
    } catch (error) { setDownloadError(t('文件生成失败，请检查范围和表头后重试')); }
  };
  const previewFile = exportFilePlan(chosen, { range: dates, sample: demo, currencyMode }).map(file => file.name);
  const missingColumns = chosen.some(report => selectedColumns(report.id, columns[report.id]).every(key => ['source', 'currency'].includes(key)));
  const totals = chosen.reduce((sum, report) => sum + report.rows.length, 0);
  const categoryRows = [
    ['概览报表', ['sales', 'traffic', 'types', 'funnel', 'budget']],
    ['投放明细', ['campaigns', 'adGroups', 'ads', 'keywords', 'targets', 'negatives', 'searchTerms', 'placements']],
    ['变更记录', ['logs']],
  ];
  const steps = [['scope', '范围设置'], ['columns', '表头配置'], ['preview', '数据预览']];
  const storeName = data.stores.find(store => store.id === storeId)?.name || t('全部店铺');
  return <div className="ads-download-center ads-export-studio">
    <div className="ads-studio-overview"><div><Icon name="export"/><span>{t('报表导出')}</span>{demo && <Tag>{t('示例数据')}</Tag>}</div><span>{storeName}<span className="ads-studio-context-divider"/>{currencyMode === 'separate' ? t('按原币种分开文件') : targetCurrency}</span></div>
    <div className="ads-studio-layout">
      <details className="ads-studio-library" open>
        <summary><div><span>{t('报表目录')}</span><small>{reports.length}</small></div><span className="ads-studio-library-caret">⌄</span></summary>
        <div className="ads-studio-library-body">
          <div className="ads-studio-select-all"><label className="ads-row"><input type="checkbox" aria-label={t('选择全部报表')} checked={available.length > 0 && chosen.length === available.length} ref={node => { if (node) node.indeterminate = chosen.length > 0 && chosen.length < available.length; }} onChange={e => setSelection(e.target.checked ? available.map(report => report.id) : [])}/>{t('全选')}</label><small>{t('已选择')} {chosen.length}</small></div>
          <div className="ads-studio-report-list">{categoryRows.map(([category, ids]) => <div className="ads-studio-report-group" key={category}><h3>{t(category)}</h3>{ids.map(id => reports.find(report => report.id === id)).filter(Boolean).map(report => <div className="ads-studio-report" key={report.id} data-active={active?.id === report.id} data-selected={selection.includes(report.id) && report.rows.length > 0}>
            <input type="checkbox" aria-label={t(reportLabels[report.id])} checked={report.rows.length > 0 && selection.includes(report.id)} disabled={!report.rows.length} onChange={e => { setSelection(toggle(selection, report.id, e.target.checked)); if (e.target.checked) setActiveId(report.id); }}/>
            <button className="ads-studio-report-name" aria-label={t('配置表头') + ' ' + t(reportLabels[report.id])} title={t(reportLabels[report.id])} aria-pressed={active?.id === report.id} onClick={() => { setActiveId(report.id); setStage('columns'); }}><span>{t(reportLabels[report.id])}</span><small>{report.rows.length} {t('条记录')}</small></button>
          </div>)}</div>)}</div>
        </div>
      </details>
      <div className="ads-studio-editor">
        <div className="ads-studio-editor-head"><div><span className="ads-studio-sheet-icon"><Icon name="chart"/></span><div><h2>{t(reportLabels[active?.id] || '下载范围')}</h2><p>{t('独立配置每份报表的字段与顺序')}</p></div></div><span className="ads-studio-ready"><i/>{active?.rows.length || 0} {t('条记录')}</span></div>
        <div className="ads-studio-step-tabs" role="tablist" aria-label={t('导出配置')} onKeyDown={e => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return; e.preventDefault(); const index = steps.findIndex(([key]) => key === stage); const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (index + (e.key === 'ArrowRight' ? 1 : 2)) % 3; setStage(steps[next][0]); e.currentTarget.querySelectorAll('[role=tab]')[next].focus(); }}>
          {steps.map(([key, label], index) => <button key={key} id={'ads-export-tab-' + key} role="tab" aria-selected={stage === key} aria-controls={'ads-export-panel-' + key} tabIndex={stage === key ? 0 : -1} onClick={() => setStage(key)}><span>{index + 1}</span>{t(label)}</button>)}
        </div>
        <div className="ads-studio-pane" id="ads-export-panel-scope" role="tabpanel" aria-labelledby="ads-export-tab-scope" hidden={stage !== 'scope'}>
    <Panel title={t('范围设置')}>
      <div className="ads-export-fields">
        <label className="ads-field"><span>{t('店铺')}</span><select aria-label={t('下载店铺')} value={storeId} onChange={e => { setStoreId(e.target.value); setCampaignKeys([]); setGroupKeys([]); }}>{[{ id: 'all', name: t('全部店铺') }, ...data.stores].map(store => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>
        <label className="ads-field"><span>{t('日期范围')}</span><select aria-label={t('下载日期范围')} value={datePreset} onChange={e => changePreset(e.target.value)}>{[['current', '沿用当前日期'], ['7', '最近7天'], ['14', '最近14天'], ['30', '最近30天'], ['custom', '自定义日期']].map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}</select></label>
        <label className="ads-field"><span>{t('开始日期')}</span><input type="date" aria-label={t('下载开始日期')} value={dates.start} onChange={e => { setDates({ ...dates, start: e.target.value }); setDatePreset('custom'); }}/></label>
        <label className="ads-field"><span>{t('结束日期')}</span><input type="date" aria-label={t('下载结束日期')} value={dates.end} onChange={e => { setDates({ ...dates, end: e.target.value }); setDatePreset('custom'); }}/></label>
        <label className="ads-field"><span>{t('记录范围')}</span><select aria-label={t('记录范围')} value={recordMode} onChange={e => setRecordMode(e.target.value)}><option value="all">{t('指定范围全部记录（含分页外）')}</option><option value="filtered" disabled={!context}>{t('进入下载中心前的筛选结果')}</option><option value="selected" disabled={!context?.selectedKeys.length}>{t('进入下载中心前选中的记录')}</option></select></label>
        <label className="ads-field"><span>{t('趋势汇总方式')}</span><select aria-label={t('趋势汇总方式')} value={aggregation} onChange={e => setAggregation(e.target.value)}>{[['day', '按日'], ['week', '按周（周一开始）'], ['month', '按月'], ['period', '整个期间']].map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}</select></label>
        <label className="ads-field"><span>{t('币种处理')}</span><select aria-label={t('币种处理')} value={currencyMode} onChange={e => setCurrencyMode(e.target.value)}><option value="convert">{t('统一换算')}</option><option value="separate">{t('按原币种分开文件')}</option></select></label>
        <label className="ads-field"><span>{t('目标币种')}</span><select aria-label={t('目标币种')} value={targetCurrency} disabled={currencyMode === 'separate'} onChange={e => setTargetCurrency(e.target.value)}>{Object.keys(data.rates).map(code => <option key={code}>{code}</option>)}</select></label>
      </div>
      <div className="ads-export-types"><span>{t('广告类型')}</span>{['SP', 'SB', 'SD'].map(type => <label className="ads-row" key={type}><input type="checkbox" checked={adTypes.includes(type)} onChange={e => { setAdTypes(toggle(adTypes, type, e.target.checked)); setCampaignKeys([]); setGroupKeys([]); }}/>{type}</label>)}<small className="ads-muted">{t('不勾选表示全部')}</small></div>
      <details className="ads-studio-entity-filter"><summary><span>{t('指定广告活动与广告组')}</span><small>{campaignKeys.length ? campaignKeys.length + ' ' + t('个活动') : t('全部活动')} / {groupKeys.length ? groupKeys.length + ' ' + t('个广告组') : t('全部广告组')}</small></summary>
      <div className="ads-export-scope-grid">{[['广告活动多选', campaignSearch, setCampaignSearch, campaigns, campaignKeys, next => { setCampaignKeys(next); setGroupKeys([]); }], ['广告组多选', groupSearch, setGroupSearch, adGroups, groupKeys, setGroupKeys]].map(([label, search, setSearch, items, values, setValues]) => <fieldset className="ads-export-selector" key={label}><legend>{t(label)} · {values.length || t('全部')}</legend><input aria-label={t(label)} placeholder={t('搜索名称')} value={search} onChange={e => setSearch(e.target.value)}/><div>{items.filter(row => row.name.toLowerCase().includes(search.toLowerCase())).map(row => <label className="ads-row" key={keyOf(row)}><input type="checkbox" checked={values.includes(keyOf(row))} onChange={e => setValues(toggle(values, keyOf(row), e.target.checked))}/><span>{row.name} <small className="ads-muted">{data.stores.find(store => store.id === row.storeId)?.name}</small></span></label>)}</div><button className="ads-quiet" onClick={() => setValues([])}>{t('清除选择')}</button></fieldset>)}</div>
      </details>
      <p className="ads-small ads-muted">{t('已加载数据期间')}：{data.range.start} — {data.range.end} · {t('仅导出已加载数据')} · {t('示例汇率')}：1 GBP = {data.rates.GBP / data.rates.USD} USD · {data.rateDate}</p>
      <p className="ads-small ads-muted">{t('月度预算按月度计划导出，日志按UTC变更时间筛选；趋势汇总方式仅用于趋势报表。')}</p>
      {recordMode !== 'all' && <div className="ads-info">{t('来源表格')}：{t(reportLabels[context?.view] || context?.view || '')} · {t('仅导出来源表格对应报表')}</div>}
      {rangeError && <div className="ads-info ads-warning" role="alert">{rangeError}</div>}

    </Panel>

        </div>
        <div className="ads-studio-pane" id="ads-export-panel-columns" role="tabpanel" aria-labelledby="ads-export-tab-columns" hidden={stage !== 'columns'}>
    <Panel title={t('表头配置')}>
      <div className="ads-export-fields">
        <label className="ads-field"><span>{t('当前配置报表')}</span><select aria-label={t('当前配置报表')} value={active?.id || activeId} onChange={e => setActiveId(e.target.value)}>{reports.map(report => <option key={report.id} value={report.id}>{t(reportLabels[report.id])}</option>)}</select></label>
        <label className="ads-field"><span>{t('表头语言')}</span><select aria-label={t('表头语言')} value={language} onChange={e => setLanguage(e.target.value)}><option value="zh">{t('中文表头')}</option><option value="en">{t('英文字段名')}</option></select></label>
        <label className="ads-field"><span>{t('常用表头模板')}</span><select aria-label={t('常用表头模板')} value={chosenTemplate} onChange={e => { const name = e.target.value; setChosenTemplate(name); if (templates[name]) { setColumns(templates[name].columns); setLanguage(templates[name].language); setSelection(templates[name].reports); } }}><option value="">{t('选择模板')}</option>{Object.keys(templates).map(name => <option key={name}>{name}</option>)}</select></label>
        <label className="ads-field"><span>{t('模板名称')}</span><input aria-label={t('模板名称')} maxLength={40} value={templateName} onChange={e => setTemplateName(e.target.value)}/></label>
      </div>
      <div className="ads-row ads-export-buttons"><button onClick={saveTemplate} disabled={!templateName.trim()}>{t('保存模板')}</button><button onClick={() => setActiveColumns(definitions.map(field => field.key))}>{t('恢复默认表头')}</button><button onClick={() => setActiveColumns(['source', 'currency'])}>{t('清除可选表头')}</button></div>
      {storageError && <div className="ads-info ads-warning">{storageError}</div>}
      <div className="ads-export-column-layout"><div>{groups.filter(group => definitions.some(field => field.group === group)).map(group => <fieldset className="ads-export-selector" key={group}><legend>{t(group)}</legend><div className="ads-export-field-checks">{definitions.filter(field => field.group === group).map(field => <label className="ads-row" key={field.key}><input type="checkbox" aria-label={t('导出字段') + ' ' + t(field.label)} disabled={['source', 'currency'].includes(field.key)} checked={ordered.includes(field.key)} onChange={e => setActiveColumns(toggle(ordered, field.key, e.target.checked))}/>{t(field.label)}</label>)}</div></fieldset>)}</div>
        <div><h3>{t('已选表头顺序')} ({ordered.length})</h3><ol className="ads-export-column-order">{ordered.map((key, index) => <li key={key}><span>{language === 'en' ? key : t(definitions.find(field => field.key === key)?.label || key)}</span><button aria-label={t('上移') + ' ' + key} disabled={index === 0} onClick={() => { const next = [...ordered]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; setActiveColumns(next); }}>↑</button><button aria-label={t('下移') + ' ' + key} disabled={index === ordered.length - 1} onClick={() => { const next = [...ordered]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; setActiveColumns(next); }}>↓</button></li>)}</ol></div>
      </div>
    </Panel>

        </div>
        <div className="ads-studio-pane" id="ads-export-panel-preview" role="tabpanel" aria-labelledby="ads-export-tab-preview" hidden={stage !== 'preview'}>
    <Panel title={t('数据预览')} actions={<Tag>{t('前10行预览')}</Tag>}>
      <p className="ads-small">{t(reportLabels[active?.id] || '')} · {active?.rows.length || 0} {t('条记录')} · {ordered.length} {t('列')}</p>
      <div className="ads-table-wrap ads-export-preview"><table><thead><tr>{ordered.map(key => <th key={key}>{language === 'en' ? key : t(definitions.find(field => field.key === key)?.label || key)}</th>)}</tr></thead><tbody>{active?.rows.slice(0, 10).map((row, index) => <tr key={index}>{ordered.map(key => <td key={key}>{row[key] == null ? '' : typeof row[key] === 'object' ? JSON.stringify(row[key]) : String(exportValue(row[key], key))}</td>)}</tr>)}</tbody></table></div>
      {!active?.rows.length && <div className="ads-empty">{t('暂无可下载数据')}</div>}
      <div className="ads-export-filenames">{previewFile.map(name => <code key={name}>{name}</code>)}</div>
      <p className="ads-small ads-muted">{t('金额单位见币种列；月度计划和日志变更金额保留原币。')}</p>

    </Panel>
        </div>
      </div>
    </div>
      <div className="ads-studio-download-dock"><div className="ads-studio-task-summary"><span className="ads-studio-download-mark"><Icon name="export"/></span><div><strong>{chosen.length} {t('份报表')}<span>{totals} {t('条记录')}</span></strong><small>{previewFile.length > 1 ? 'ZIP' : 'CSV'} · {dates.start} — {dates.end}</small></div></div><div className="ads-studio-dock-actions">{stage !== 'preview' && <button onClick={() => setStage('preview')}>{t('查看预览')}</button>}<button className="ads-primary" disabled={!chosen.length || Boolean(rangeError) || missingColumns} onClick={download}><Icon name="export"/>{t('下载所选')}</button></div></div>
      {missingColumns && <div className="ads-info ads-warning">{t('每份报表至少选择一个内容字段')}</div>}
      {downloadError && <div className="ads-info ads-warning" role="alert">{downloadError}</div>}
  </div>;
}
