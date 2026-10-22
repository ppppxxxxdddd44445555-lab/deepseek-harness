import React, { useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import css from './style.css';
import inlineCss from './inline-edit.css';
import { dictionaries, viewLabels, statusLabels, linkLabels } from './locale.js';
import { aggregateMetrics, buildTree, rowsForRange, selectRows, mergeLogs } from '../core/index.mjs';
import { createTemporaryAssistant } from './session.mjs';
import { AssistantModelPicker } from './model-picker.jsx';
import { Downloads } from './downloads.jsx';
import { Icon, Tag, State, Panel, Modal, Tree, Trend, Metrics, money, number, percent, decimal } from './components.jsx';
import { InlineEdit, StatusSwitch, strategyLabels } from './inline-edit.jsx';
import {ReviewDialog,ColumnsDialog,rollbackReason} from './review-dialogs.jsx';
import {AccountPanel,LiveConfirmation,failureText} from './live-panels.jsx';
import {ZiniaoPanel} from './ziniao-panel.jsx';
import liveCss from './live.css';
import reviewCss from './review.css';
import { CampaignWizard, ManageDialog } from './manage-dialogs.jsx';
import manageCss from './manage-dialogs.css';
import comparisonCss from './comparison-table.css';
import { EntityDataTable, PortfolioDetails } from './entity-data-table.jsx';
import { ProductDetails } from './product-images.jsx';
import { projectTableRow, tableColumns, tableExportRows } from '../core/table-model.mjs';

const PANEL = 'amazon-ads-workbench', NS = '@local/dsh-amazon-ads-workbench';
const NAV = ['dashboard', 'campaigns', 'keywords', 'searchTerms', 'products', 'strategy', 'logs', 'connection', 'downloads'];
const MODULES = ['sales', 'traffic', 'types', 'placements', 'funnel', 'budget', 'campaigns', 'searchTerms'];
const moduleLabels = { sales: '花费与销售表现', traffic: '曝光与点击', types: '广告类型分布', placements: '广告位表现',
  funnel: '转化漏斗', budget: '本月预算进度', campaigns: '活动排行榜', searchTerms: '搜索词排行榜' };
const matchLabels = { exact: '精准', phrase: '词组', broad: '广泛', negativeExact: '否定精准', negativePhrase: '否定词组' };
const suggestionLabels = { harvest: '收割精准', lower: '评估降价', negative: '评估否定', observe: '继续观察' };
const initialOpen = ['us/SP', 'us/SP/status/enabled', 'us/SP/c1', 'us/SP/c1/groups/enabled', 'us/SP/c1/g1', 'us/SB'];
const originLabel = (origin, t) => origin === 'DSH' ? 'DSH' : t(origin === 'amazon_console' ? '亚马逊后台' : '外部来源未确认');
const fieldLabel = (field, t) => t({ budget: '日预算', bid: '竞价', defaultBid: '默认竞价', status: '状态', adjustment: '广告位加价', biddingStrategy: '竞价策略', create: '新建对象' }[field] || field);
const changeValue = (value, field, currency, t) => field === 'adjustment' ? value + '%' : field === 'biddingStrategy' ? t(strategyLabels[value] || '未知') : field === 'status' ? t(statusLabels[value] || '未知') : typeof value === 'number' ? money(value, currency) : value ?? '—';
const stamp = value => value ? value.slice(0, 19).replace('T', ' ') : '—';
const flatten = nodes => nodes.flatMap(node => [node, ...flatten(node.children)]);

export function App({ t, rpc: hostRpc, assistant, renderFactorySlot, panelInfo }) {
  const [confirmation,setConfirmation]=useState(null),[accountOpen,setAccountOpen]=useState(false),confirmationRef=useRef(null);
  useEffect(()=>()=>{confirmationRef.current?.reject(Error('USER_CANCELLED'));},[]);
  const confirmPlan=plan=>new Promise((resolve,reject)=>{const pending={plan,resolve,reject};confirmationRef.current=pending;setConfirmation(pending);});
  const rpc=async(action,args={},signal)=>{
    if(snapshot?.mode==='live' && ['manage','simulate'].includes(action)){
      const plan=action==='manage'?await hostRpc('prepare',args,signal):await hostRpc('plan',{planId:args.draftId},signal);
      const receipt=await confirmPlan(plan);
      if(receipt.status!=='success')throw Error(receipt.status==='unknown'?'OUTCOME_UNKNOWN':receipt.status==='partial'?'PARTIAL_SUCCESS':receipt.reason||'AMAZON_REJECTED');
      return receipt.result||{};
    }
    return hostRpc(action,args,signal);
  };
  const [snapshot, setSnapshot] = useState(null), [error, setError] = useState(''), [view, setView] = useState('dashboard');
  const [storeId, setStoreId] = useState('us'), [scope, setScope] = useState({ storeId: 'us' }), [selectedKey, setSelectedKey] = useState('');
  const [days, setDays] = useState('7'), [treeVisible, setTreeVisible] = useState(() => window.innerWidth > 720), [treeWidth, setTreeWidth] = useState(320);
  const [open, setOpen] = useState(new Set(initialOpen)), [treeSearch, setTreeSearch] = useState('');
  const [aiOpen, setAiOpen] = useState(false), [query, setQuery] = useState(''), [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(new Set()), [page, setPage] = useState(0), [sort, setSort] = useState('spend'), [segment, setSegment] = useState('all');
  const [rawLogs, setRawLogs] = useState(false), [origin, setOrigin] = useState('all'), [actor, setActor] = useState('all'), [logRange, setLogRange] = useState('all');
  const [detail, setDetail] = useState(null), [edit, setEdit] = useState(null), [busy, setBusy] = useState(false), [toast, setToast] = useState('');
  const [modules, setModules] = useState(MODULES), [hiddenModules, setHiddenModules] = useState(new Set()), [modulesOpen, setModulesOpen] = useState(false);
  const [exportContext, setExportContext] = useState(null);
  const [management, setManagement] = useState(null);
  const [pendingNavigation,setPendingNavigation]=useState(null);
  const [review,setReview]=useState(null),[columnOpen,setColumnOpen]=useState(false);
  const [columnsConfig,setColumnsConfig]=useState(()=>{try{return JSON.parse(localStorage.getItem('ads-columns-v2'))||{};}catch(error){return {};}});
  const saveColumns=config=>{const next={...columnsConfig,[view]:config};setColumnsConfig(next);try{localStorage.setItem('ads-columns-v2',JSON.stringify(next));}catch(error){setToast(t("表头已应用，本浏览器无法保存设置"));}};
  const reviewComplete=async()=>{await refresh();setReview(null);setSelected(new Set());setToast(live?'设置已保存，可在操作日志查看。':'演示修改已保存，可在操作日志查看');};
  const showReview=(kind,row,entityType=view,selectedRows=[])=>setReview({kind,row,entityType,selectedRows});
  const refresh = async signal => { try { setError(''); const next = await rpc('snapshot', {}, signal); setSnapshot(next); }
    catch (err) { if (!signal?.aborted) setError(t('连接失败，点击刷新重试')); } };
  useEffect(() => { const controller = new AbortController(); refresh(controller.signal); return () => controller.abort(); }, []);
  useEffect(() => { setQuery(''); setStatus('all'); setSelected(new Set()); setPage(0); setSegment('all'); }, [view, scope, days]);
  useEffect(() => { setPage(0); setSelected(new Set()); }, [query, status, segment, origin, actor, rawLogs, logRange]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); }, [toast]);
  const data = snapshot?.data, demo = snapshot?.mode === 'demo', live=snapshot?.mode==='live', ziniao=snapshot?.mode==='ziniao';
  useEffect(()=>{if(data?.stores.length && !data.stores.some(s=>s.id===storeId) && storeId!=='all'){const first=data.stores[0].id;setStoreId(first);setScope({storeId:first});}},[live,data?.stores,storeId]);
  const range = data?.range ? { start: days === '3' ? new Date(Date.parse(data.range.end)-2*86400000).toISOString().slice(0,10) : data.range.start, end: data.range.end } : null;
  const currency = storeId === 'all' ? 'USD' : data?.stores.find(store => store.id === storeId)?.currency || 'USD';
  const nodes = useMemo(() => data && !ziniao && (!live || data.stores.length) ? buildTree(data, { storeId }) : [], [data, storeId, ziniao]);
  const allNodes = useMemo(() => flatten(nodes), [nodes]);
  const scopeNames = data ? [data.stores.find(row => row.id === scope.storeId)?.name || t('全部店铺'), scope.adType,
    data.campaigns.find(row => row.id === scope.campaignId && row.storeId === scope.storeId)?.name,
    data.adGroups.find(row => row.id === scope.adGroupId && row.storeId === scope.storeId)?.name].filter(Boolean) : [];
  const navigate = (nextView, nextScope = scope, key = '', discard = false) => { if(!discard && document.querySelector('.ads-inline[data-dirty="true"]')){setPendingNavigation({nextView,nextScope,key});return;}if (nextView === 'downloads' && view !== 'downloads') setExportContext(['campaigns','adGroups','ads','keywords','targets','negatives','searchTerms','placements','logs'].includes(view) ? { view, rows: [...rows], selectedKeys: rows.filter(row => selected.has(row.id)).map(row => row.storeId + '/' + row.id) } : null);setView(nextView); setScope(nextScope); setSelectedKey(key || allNodes.find(node=>node.view===nextView && JSON.stringify(node.scope)===JSON.stringify(nextScope))?.key || ''); };
  const changeStore = id => { setStoreId(id); setScope({ storeId: id }); setSelectedKey(''); setOpen(new Set(id === 'all' ? data.stores.map(row => row.id) : initialOpen.map(key => key.replace(/^us\//, id + '/')))); };
  const effectiveView = ['dashboard', 'strategy', 'downloads'].includes(view) ? (scope.adGroupId ? 'adGroups' : 'campaigns') : view;
  let rows = data ? rowsForRange(data, scope, effectiveView, range) : [];
  if (view === 'logs') rows = (rawLogs ? rows.map(row => ({ ...row, origin: row.source === 'dsh' ? 'DSH' : row.origin || 'external_unknown', evidence: [row] })) : mergeLogs(rows))
    .filter(row => (origin === 'all' || row.origin === origin) && (actor === 'all' || (row.actor || '-') === actor)
      && (logRange === 'all' || !range || row.occurredAt.slice(0, 10) >= range.start && row.occurredAt.slice(0, 10) <= range.end));
  rows = rows.filter(row => (!query || [row.name, row.text, row.asin, row.sku, row.actor, row.entityId].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase()))
    && (status === 'all' || (['placements','searchTerms'].includes(view) ? data.campaigns.find(c=>c.id===row.campaignId && c.storeId===row.storeId)?.status : row.status) === status)
    && (view !== 'targets' || segment === 'all' || projectTableRow(data,row,view).targetKind === segment)
    && (view !== 'searchTerms' || segment === 'all' || segment === 'waste' && row.spend > 25 && row.orders === 0 || segment === 'harvest' && row.suggestion === 'harvest'));
  rows = [...rows].sort((a, b) => view === 'logs' ? Date.parse(b.occurredAt) - Date.parse(a.occurredAt) : (b[sort] == null ? -1 : b[sort]*(sort==='spend'?data.rates[b.currency]/data.rates[currency]:1)) - (a[sort] == null ? -1 : a[sort]*(sort==='spend'?data.rates[a.currency]/data.rates[currency]:1)));
  const reportingRows = data ? rowsForRange(data, scope, scope.adGroupId ? 'adGroups' : 'campaigns', range) : [];
  const metrics = aggregateMetrics(['dashboard', 'strategy', 'downloads'].includes(view) ? reportingRows : rows, { currency, rates: data?.rates || {} });
  const pageRows = rows.slice(page * 15, (page + 1) * 15);
  const [aiQuestion, setAiQuestion] = useState('');
  const panel = useSyncExternalStore(panelInfo.subscribe, panelInfo.getSnapshot, panelInfo.getSnapshot);
  const closeAssistant = () => { assistant.close(); setAiQuestion(''); setAiOpen(false); };
  const changeTestData=async enabled=>{await assistant.close();setAiQuestion('');setAiOpen(false);await hostRpc('testData',{enabled});setAccountOpen(false);await refresh();};
  useEffect(() => () => assistant.close(), [assistant]);
  useEffect(() => { if (panel.activePanelId !== PANEL) closeAssistant(); }, [panel.activePanelId, assistant]);
  const contextArgs = { scope, view: effectiveView, range: view === 'logs' && logRange === 'all' ? undefined : range, currency,
    selectedIds: selected.size ? [...selected] : rows.map(row => row.id) };
  const exportRows = (items = rows, filename = view) => {
    if (!items.length) return;
    if (filename === view && tableColumns(view).length) {
      const exported = tableExportRows(data,items,view,{totals:metrics,currency,rates:data.rates},t);
      const config=columnsConfig[view];
      if(config){const base=tableColumns(view).filter(c=>c.key!=='actions'),chosen=(config.order||base.map(c=>c.key)).filter(key=>!config.hidden?.includes(key)&&base.some(c=>c.key===key));const indexes=[0,1,...chosen.map(key=>base.findIndex(c=>c.key===key)+2)];exported.headers=indexes.map(i=>exported.headers[i]);exported.records=exported.records.map(record=>indexes.map(i=>record[i]));}
      const cell = value => '"' + String(value ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""') + '"';
      const csv = [exported.headers,...exported.records].map(record=>record.map(cell).join(',')).join('\n');
      const url = URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
      const anchor=document.createElement('a');anchor.href=url;anchor.download='dsh-sample-'+filename+'.csv';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),0);return;
    }
    const keys = ['id', 'name', 'text', 'storeId', 'adType', 'campaignId', 'adGroupId', 'status', 'spend', 'sales', 'acos', 'clicks', 'orders', 'origin', 'actor', 'field', 'before', 'after', 'occurredAt'].filter(key => items.some(row => row[key] !== undefined));
    const cell = value => '"' + String(value ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""') + '"';
    const blob = new Blob(['\ufeffsample_data\n' + keys.map(cell).join(',') + '\n' + items.map(row => keys.map(key => cell(row[key])).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob), anchor = document.createElement('a'); anchor.href = url; anchor.download = 'dsh-sample-' + filename + '.csv'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  const openEdit = (row, field = 'budget', value = row.budget) => setEdit({ row, field, value, draft: null });
  const openManage = (kind, seed = {}) => setManagement({ kind, seed, entityType: view, scope: { ...scope }, selectedRows: rows.filter(row => selected.has(row.id)) });
  async function completeManage(result, kind) {
    const next = await rpc('snapshot'); setSnapshot(next); setManagement(null); setSelected(new Set());
    if (['campaign', 'copy'].includes(kind)) {
      setStoreId(result.storeId); navigate('campaigns', { storeId: result.storeId, adType: 'SP', campaignId: result.campaignId });
      setOpen(old => new Set([...old, result.storeId + '/SP', result.storeId + '/SP/status/paused', result.storeId + '/SP/status/enabled']));
    }
    setToast(live?'真实操作已取得成功回执，已刷新账户设置。':t('演示操作完成，可在结构树和操作日志中查看'));
  }
  async function saveInline(row, field, value) {
    const draft = await rpc('draft', { storeId: row.storeId, entityType: view, entityId: row.id, field, value, expectedValue: row[field] });
    await rpc('simulate', { draftId: draft.id });
    const next = await rpc('snapshot'); setSnapshot(next);
    setToast(fieldLabel(field, t) + ' · ' + changeValue(row[field], field, row.currency, t) + ' → ' + changeValue(value, field, row.currency, t) + ' · ' + t(live?'已提交真实广告修改':'仅修改示例数据'));
  }
  async function draftEdit() {
    setBusy(true);
    try { const draft = await rpc('draft', { storeId: edit.row.storeId, campaignId: edit.row.id, field: edit.field, value: edit.field === 'budget' ? Number(edit.value) : edit.value }); setEdit(old => ({ ...old, draft })); }
    catch (err) { setToast(t(err.message === 'INVALID_BUDGET' ? '请输入有效预算' : '操作失败，请稍后重试')); } finally { setBusy(false); }
  }
  async function confirmEdit() {
    setBusy(true);
    try { await rpc('simulate', { draftId: edit.draft.id }); await refresh(); setEdit(null); setToast(t('模拟修改完成')); }
    catch (err) { setToast(t(err.message === 'STALE_DRAFT' ? '活动已发生变化，请重新生成预览' : '操作失败，请稍后重试')); setEdit(old => ({ ...old, draft: null })); } finally { setBusy(false); }
  }
  function miniTable(items, name, nextView, extraScope) {
    return <><div className="ads-table-wrap"><table><thead><tr><th>{t('名称')}</th><th className="ads-num">{t('花费')}</th><th className="ads-num">{t('销售额')}</th><th className="ads-num">ACOS</th></tr></thead><tbody>{items.slice(0, 5).map(row => <tr key={row.id}><td><button className="ads-quiet ads-cell-name" onClick={() => navigate(nextView, { storeId: row.storeId, adType: row.adType, campaignId: row.campaignId || row.id, ...extraScope }, '')}>{row.name || row.text}</button></td>
      <td className="ads-num">{money(row.spend, row.currency)}</td><td className="ads-num">{money(row.sales, row.currency)}</td><td className="ads-num">{percent(row.acos ?? (row.sales ? row.spend / row.sales * 100 : null))}</td></tr>)}</tbody></table></div>
      {!items.length && <div className="ads-empty">{t('无匹配数据')}</div>}<button className="ads-quiet" style={{ marginTop: 8 }} onClick={() => navigate(nextView)}>{t('查看全部')}<Icon name="arrow"/></button></>;
  }
  function Dashboard() {
    const sourceView = scope.adGroupId ? 'adGroups' : 'campaigns', ids = new Set(reportingRows.map(row => row.storeId + '/' + row.id));
    const facts = (data.performance || []).filter(row => row.view === sourceView && ids.has(row.storeId + '/' + row.entityId) && (!range || row.date >= range.start && row.date <= range.end));
    const daily = [...new Set(facts.map(row => row.date))].sort().map(date => ({ date, ...aggregateMetrics(facts.filter(row => row.date === date), { currency, rates: data.rates }) }));
    const types = ['SP', 'SB', 'SD'].map(type => ({ type, spend: aggregateMetrics(reportingRows.filter(row => row.adType === type), { currency, rates: data.rates }).spend || 0 }));
    const total = types.reduce((sum, row) => sum + row.spend, 0);
    const placements = rowsForRange(data, scope, 'placements', range), search = rowsForRange(data, scope, 'searchTerms', range).sort((a, b) => b.spend - a.spend);
    const actions = (_module, nextView) => nextView && <button className="ads-quiet" onClick={() => navigate(nextView)}>{t('查看明细')}</button>;
    const blocks = {
      sales: <Panel title={t(moduleLabels.sales)} actions={actions('sales', 'campaigns')}><Trend rows={daily} fields={['spend', 'sales']} labels={[t('广告花费'), t('广告销售额')]} format={value => money(value, currency)} t={t}/></Panel>,
      traffic: <Panel title={t(moduleLabels.traffic)} actions={actions('traffic', 'campaigns')}><Trend rows={daily} fields={['impressions', 'clicks']} labels={[t('曝光'), t('点击')]} t={t}/></Panel>,
      types: <Panel title={t(moduleLabels.types)} actions={actions('types', 'campaigns')}><div className="ads-distribution"><svg className="ads-ring" viewBox="0 0 200 200" role="img" aria-label={t('广告类型分布')}><circle cx="100" cy="100" r="75" fill="none" stroke="var(--ads-line)" strokeWidth="23"/>
        {types.map((row, index) => <circle key={row.type} cx="100" cy="100" r="75" fill="none" stroke={['var(--ads-blue)', 'var(--ads-green)', 'var(--ads-amber)'][index]} strokeWidth="23" strokeDasharray={`${total ? row.spend / total * 471.24 : 0} 471.24`} strokeDashoffset={-types.slice(0, index).reduce((sum, item) => sum + (total ? item.spend / total * 471.24 : 0), 0)} transform="rotate(-90 100 100)"/>)}</svg><dl>{types.filter(row=>!live||row.type==='SP').map(row => <React.Fragment key={row.type}><dt>{row.type} · {t({ SP: t("商品推广"), SB: t("品牌推广"), SD: t("展示型推广") }[row.type])}</dt><dd>{money(live&&!data.range?null:row.spend, currency)} <span className="ads-muted ads-small">{percent(total ? row.spend / total * 100 : null)}</span></dd></React.Fragment>)}</dl></div></Panel>,
      placements: <Panel title={t(moduleLabels.placements)} actions={actions('placements', 'placements')}>{miniTable(placements, 'placements', 'placements')}</Panel>,
      funnel: <Panel title={t(moduleLabels.funnel)} actions={actions('funnel', 'searchTerms')}><div className="ads-funnel">{[[t("曝光"), metrics.impressions, '95%'], [t("点击"), metrics.clicks, '72%'], [t("广告订单"), metrics.orders, '48%']].map(([label, value, width]) => <div className="ads-funnel-step" style={{ width }} key={label}><span>{t(label)}</span><b>{number(value)}</b></div>)}<div className="ads-scope">CTR {percent(metrics.ctr)} · CVR {percent(metrics.cvr)} · CPC {money(metrics.cpc, currency)}</div></div></Panel>,
      budget: <Panel title={t(moduleLabels.budget)} actions={actions('budget', 'strategy')}>{storeId === 'us' && !scope.campaignId && !scope.adType ? <><span className="ads-muted ads-small">{t('已花费')} / {t('月度预算')} · USD</span><div className="ads-budget-amount">{money(data.monthlySpend)} <span className="ads-muted" style={{ fontSize: 15 }}>/ {money(data.monthlyBudget)}</span></div><div className="ads-progress"><span style={{ width: data.monthlySpend / data.monthlyBudget * 100 + '%' }}/></div><div className="ads-budget-grid"><div><span className="ads-small ads-muted">{t('预计月末')}</span><b>{money(data.monthlyProjection)}</b></div><div><span className="ads-small ads-muted">{t('月度预算')}</span><b>{money(data.monthlyBudget)}</b></div><div><span className="ads-small ads-muted">{t('已花费')}</span><b>{percent(data.monthlySpend / data.monthlyBudget * 100)}</b></div></div><p className="ads-small ads-muted">{t('预算来源为店铺月度计划')}</p></> : <div className="ads-empty">{t('范围暂无预算计划')}</div>}</Panel>,
      campaigns: <Panel title={t(moduleLabels.campaigns)} actions={actions('campaigns', 'campaigns')}>{miniTable([...reportingRows].sort((a, b) => b.sales - a.sales), 'campaigns', scope.adGroupId ? 'adGroups' : 'campaigns')}</Panel>,
      searchTerms: <Panel title={t(moduleLabels.searchTerms)} actions={actions('searchTerms', 'searchTerms')}>{miniTable(search, 'searchTerms', 'searchTerms')}</Panel>,
    };
    return <><Metrics metrics={metrics} currency={currency} t={t}/>{live&&!data.range&&<div className="ads-info">{t("尚未导入效果报表，指标保持未知。请在“授权与同步”创建报表任务。")}</div>}<div className="ads-grid">{modules.filter(module => !hiddenModules.has(module)).map(module => <React.Fragment key={module}>{blocks[module]}</React.Fragment>)}</div>
      <details className="ads-info"><summary>{t('数据口径')}</summary><p>{t('ACOS按总花费除以总销售额计算')} · {t('没有分母或缺失数据时显示横杠')}</p><p>{live?t("多币种汇总使用插件配置中的汇率。"):<>{t('示例汇率')} 1 GBP = 1.25 USD · {data.rateDate}</>}</p></details></>;
  }
  function Logs() {
    const unfiltered = mergeLogs(selectRows(data, scope, 'logs'));
    return <><div className="ads-toolbar"><div className="ads-tabs" style={{ margin: 0 }}><button aria-pressed={!rawLogs} onClick={() => setRawLogs(false)}>{t('合并视图')} ({unfiltered.length})</button><button aria-pressed={rawLogs} onClick={() => setRawLogs(true)}>{t('原始记录')} ({selectRows(data, scope, 'logs').length})</button></div>
      <select aria-label={t('发起平台')} value={origin} onChange={e => setOrigin(e.target.value)}><option value="all">{t('全部平台')}</option>{['DSH', 'amazon_console', 'external_unknown'].map(value => <option key={value} value={value}>{originLabel(value, t)}</option>)}</select>
      <select aria-label={t('发起人')} value={actor} onChange={e => setActor(e.target.value)}><option value="all">{t('全部操作人')}</option>{[...new Set(unfiltered.map(row => row.actor || '-'))].map(value => <option value={value} key={value}>{value === '-' ? t('平台未提供') : value}</option>)}</select>
      <select aria-label={t('日志时间范围')} value={logRange} onChange={e => setLogRange(e.target.value)}><option value="all">{t('全部时间')}</option><option value="report">{t('报告期间')}</option></select></div>
      <div className="ads-info">{t('单独保留原始证据')} · {live?t("本地真实回执与外部历史"):t('示例数据')} · {t('变更时间按UTC显示')}</div>
      <Panel title={t('操作日志')}><div className="ads-table-wrap"><table><thead><tr>{[t("时间"), t("对象"), t("修改字段"), t("修改前后"), t("发起平台"), t("发起人"), t("执行方式"), t("结果"), t("关联状态"), t("操作")].map(label => <th key={label}>{t(label)}</th>)}</tr></thead><tbody>{pageRows.map(row => <tr key={row.source + row.id}><td>{stamp(row.occurredAt)}</td><td><div>{row.entityName || data.campaigns.find(c => c.id === row.campaignId)?.name || row.entityId}</div><div className="ads-cell-sub">{row.entityId} · {row.adType}</div></td><td>{fieldLabel(row.field, t)}</td>
        <td>{changeValue(row.before, row.field, row.currency, t)} → {changeValue(row.after, row.field, row.currency, t)}</td><td><Tag tone={row.origin === 'DSH' ? 'blue' : 'muted'}>{originLabel(row.origin, t)}</Tag></td><td>{row.actor || t('平台未提供')}</td><td>{t(row.method === 'rule' ? t("规则") : row.method === 'ai_assisted' ? t("AI辅助") : row.method === 'manual' ? t("手动") : t("未知"))}</td><td><State status={row.status} t={t}/></td><td>{row.linkStatus ? <Tag tone={row.linkStatus === 'confirmed' ? 'green' : 'amber'}>{t(linkLabels[row.linkStatus])}</Tag> : '—'}</td><td><button className="ads-quiet" onClick={() => setDetail({ kind: 'log', row })}>{t('原始证据')} ({row.evidence.length})</button><button disabled={!!rollbackReason(data,row)} title={rollbackReason(data,row)||t("恢复修改前设置")} onClick={()=>showReview('rollback',row)}>{t("回退")}</button>{rollbackReason(data,row)&&<small className="ads-cell-sub">{rollbackReason(data,row)}</small>}</td></tr>)}</tbody></table></div><Pagination/></Panel></>;
  }
  function Pagination() {
    return <>{!rows.length && <div className="ads-empty">{t('无匹配数据')}<p className="ads-small">{t('切换范围或清除筛选')}</p></div>}<div className="ads-pagination"><span>{rows.length} {t('条记录')}</span><div className="ads-row"><button disabled={!page} onClick={() => setPage(page - 1)} aria-label="Previous">‹</button><span>{page + 1} / {Math.max(1, Math.ceil(rows.length / 15))}</span><button disabled={(page + 1) * 15 >= rows.length} onClick={() => setPage(page + 1)} aria-label="Next">›</button></div></div></>;
  }
  function EntityTable() {
    const isCampaign = view === 'campaigns', negative = view === 'negatives', products = view === 'products' || view === 'ads';
    const isPlacement = view === 'placements', isGroup = view === 'adGroups';
    const canSwitch = ['campaigns', 'adGroups', 'keywords', 'targets', 'ads'].includes(view);
    const editor = (row, field, extra = {}) => <InlineEdit row={row} field={field} label={fieldLabel(field, t)} t={t} onSave={saveInline} {...extra}/>;
    const targeted = ['keywords', 'targets', 'searchTerms', 'negatives'].includes(view), searchTerms = view === 'searchTerms';
    const toggle = id => setSelected(old => { const next = new Set(old); next.has(id) ? next.delete(id) : next.add(id); return next; });
    return <><Metrics metrics={metrics} currency={currency} t={t}/>{live&&!data.range&&<div className="ads-info">{t("尚未导入效果报表，指标保持未知。请在“授权与同步”创建报表任务。")}</div>}
      {['campaigns', 'adGroups', 'keywords', 'targets', 'placements'].includes(view) && <div className="ads-edit-guide"><span className="ads-edit-guide-icon">✎</span><div><strong>{t('表格内直接修改')}</strong><span>{live?t("输入修改值后点击保存，将生成真实执行计划。核对并确认后才提交Amazon。"):t(data.sharedMock?'共享模拟数据 · 仅供联调，重启恢复固定样例':'修改输入框后点击保存；Enter保存，Esc取消。仅影响示例数据，刷新页面后重置。')}</span>{isPlacement && <small>{t('广告位加价按活动设置；本原型可输入0–900的整数，不保证展示位置。')}</small>}{isGroup && <small>{t('修改默认竞价不会覆盖关键词或投放对象的独立出价。')}</small>}</div><Tag tone="blue">{live?t("真实账户 · SP"):t('演示模式')}</Tag></div>}

      {view === 'targets' && <div className="ads-tabs ads-target-type-tabs">{[['all',t("全部投放")],[t("ASIN定投"),t("ASIN定投")],[t("类目投放"),t("类目投放")],[t("自动投放"),t("自动投放")],[t("受众投放"),t("受众投放")]].map(([value,label]) => <button key={value} aria-pressed={segment === value} onClick={() => setSegment(value)}>{t(label)}</button>)}</div>}
      {searchTerms && <div className="ads-tabs">{[['all', t("全部搜索词")], ['waste', t("无转化高花费")], ['harvest', t("高效词待收割")]].map(([value, label]) => <button key={value} aria-pressed={segment === value} onClick={() => setSegment(value)}>{t(label)}</button>)}</div>}
      <div className="ads-toolbar"><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('搜索名称、关键词、ASIN')} aria-label={t('搜索名称、关键词、ASIN')}/><select aria-label={t('状态')} value={status} onChange={e => setStatus(e.target.value)}><option value="all">{t('全部状态')}</option>{['enabled', 'paused', 'archived'].map(value => <option key={value} value={value}>{t(statusLabels[value])}</option>)}</select>
        <select value={sort} aria-label={t('花费')} onChange={e => setSort(e.target.value)}><option value="spend">{t('按花费排序')}</option><option value="acos">{t('按ACOS排序')}</option></select><button onClick={() => exportRows()} disabled={!rows.length}><Icon name="export"/>{t('导出')}</button><button onClick={()=>setColumnOpen(true)}>{t("自定义表头")}</button>{view==='campaigns' && <button className="ads-primary" onClick={()=>setManagement({kind:'campaign'})}>{t("＋ 新建广告活动")}</button>}{view==='negatives' && <button onClick={()=>showReview('multiNegatives')}>{t("批量添加否定")}</button>}{view==='targets' && <button onClick={()=>showReview('category')}>{t("＋ 添加类目投放")}</button>}
        {({adGroups:'group',ads:'products',keywords:'keywords',targets:'targets',negatives:'negatives'})[view] && <button className="ads-primary" onClick={() => openManage(({adGroups:'group',ads:'products',keywords:'keywords',targets:'targets',negatives:'negatives'})[view])}>＋ {t(({adGroups:t("新建广告组"),ads:t("添加推广商品"),keywords:t("添加关键词"),targets:t("添加商品投放"),negatives:t("添加否定投放")})[view])}</button>}</div>
      {selected.size > 0 && <div className="ads-bulk">{['campaigns','adGroups','keywords','targets','ads','negatives'].includes(view) && <button onClick={()=>showReview('archive',null,view,rows.filter(r=>selected.has(r.id)))}>{t("归档选中项")}</button>}<span>{t('选中')} {selected.size} {t('项')}</span>{['campaigns','adGroups','keywords','targets','ads','negatives'].includes(view) && <button onClick={() => openManage('bulk')}>{t('批量调整')}</button>}{searchTerms && <><button onClick={() => openManage('keywords',{lines:rows.filter(row => selected.has(row.id)).map(row => row.text).join('\n')})}>{t('添加为关键词')}</button><button onClick={() => openManage('negatives',{lines:rows.filter(row => selected.has(row.id)).map(row => row.text).join('\n')})}>{t('添加为否定词')}</button></>}<button className="ads-quiet" onClick={() => setSelected(new Set())}>{t('清除选择')}</button></div>}
      <Panel title={t(viewLabels[view])}><EntityDataTable columnConfig={columnsConfig[view]} showReview={showReview} data={data} view={view} rows={rows} pageRows={pageRows} metrics={metrics} currency={currency} selected={selected} setSelected={setSelected} t={t} saveInline={saveInline} navigate={navigate} setDetail={setDetail} openManage={openManage} openEdit={openEdit}/><Pagination/></Panel>
      {view === 'products' && <div className="ads-info">{t('报表与库存为示例口径')} · {t('仅显示有广告数据的商品')}</div>}</>;
  }
  function Strategy() {
    const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    return <><Metrics metrics={metrics} currency={currency} t={t}/>{live&&!data.range&&<div className="ads-info">{t("尚未导入效果报表，指标保持未知。请在“授权与同步”创建报表任务。")}</div>}<div className="ads-grid"><Panel title={t('预算监控')}>{miniTable(reportingRows, 'budgets', 'campaigns')}</Panel><Panel title={t('每周时段表现')}>{live?<div className="ads-empty">{t("小时级转化数据尚未接入，不显示推算热力图。下方可配置分时策略。")}</div>:<><div className="ads-small ads-muted">{t('订单转化率')} · {t('示例数据')} · America/Los_Angeles</div><div className="ads-heat-wrap"><div className="ads-heatmap"><span/>{Array.from({ length: 12 }, (_, i) => <span key={i}>{String(i * 2).padStart(2, '0')}</span>)}{weekdays.map((day, d) => <React.Fragment key={day}><span style={{ paddingTop: 5 }}>{t(day)}</span>{Array.from({ length: 12 }, (_, h) => { const value = 3 + ((d * 5 + h * 7) % 17); return <div key={h} className="ads-heat-cell" title={`${t(day)} ${h * 2}:00 ${value}%`} style={{ '--heat': value * 3 + '%' }}>{value}%</div>; })}</React.Fragment>)}</div></div><div className="ads-small ads-muted">{t('分时策略需真实数据与执行器接入')}</div></>}</Panel></div>
      <div style={{marginTop:16}}><Panel title={t('分时策略')}><button className="ads-primary" onClick={()=>showReview('strategy')}>{t("＋ 新建分时策略")}</button><table><thead><tr>{[t("策略名称"),t("目标活动"),t("时区与时段"),t("调整"),t("状态"),t("操作")].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{(data.strategies||[]).filter(s=>storeId==='all'||s.storeId===storeId).map(s=><tr key={s.id}><td>{s.name}</td><td>{s.campaignIds.map(id=>data.campaigns.find(c=>c.id===id)?.name).join('、')}</td><td>{s.timeZone}<br/>{s.weekdays.map(d=>['周一','周二','周三','周四','周五','周六','周日'][d]).join('、')} {s.start}–{s.end}</td><td>{s.field==='bid'?t("竞价"):t("预算")} {s.percent>0?'+':''}{s.percent}%</td><td>{s.lastError?t("已停止 · ")+s.lastError:s.activeBaseline?.length?t("时段调整已生效"):s.enabled?live?snapshot.connection.scheduleEnabled?t("已启用 · 等待时段"):t("已保存 · 执行器未开启"):t("已开启配置 · 尚未执行"):t("已关闭")}</td><td><button onClick={()=>showReview('strategy',s)}>{t("编辑策略")}</button></td></tr>)}</tbody></table>{!(data.strategies||[]).length&&<p className="ads-muted">{t("暂无策略，点击新建配置。仅演示保存和启停，不会执行真实广告调整。")}</p>}</Panel></div></>;
  }
  return <div className="ads-wb" data-ads-root role="region" aria-label={t('广告工作台')}><style aria-hidden="true">{css + inlineCss + manageCss + comparisonCss + reviewCss + liveCss}</style><header className="ads-top"><div className="ads-brand"><div className="ads-brand-mark"><Icon/></div><div><div className="ads-headline"><strong>{t('广告工作台')}</strong><Tag tone={demo ? 'blue' : 'amber'}>{t(demo ? t("示例数据") : live ? t("API接入模式") : ziniao ? t('紫鸟店铺连接') : t("尚未接入"))}</Tag></div><div className="ads-crumb">OLDA AI / Amazon Ads</div></div></div>
    <div className="ads-tools"><button aria-label={t(treeVisible ? t("收起结构树") : t("展开结构树"))} onClick={() => setTreeVisible(!treeVisible)}><Icon name="tree"/></button><select aria-label={t('店铺')} value={storeId} onChange={e => changeStore(e.target.value)}><option value="all" disabled={live && data?.stores.some(s=>!data.rates[s.currency])}>{t('全部店铺')}{live && data?.stores.some(s=>!data.rates[s.currency])?t("（需配置汇率）"):''}</option>{data?.stores.map(store => <option key={store.id} value={store.id}>{store.name} · {store.site}</option>)}</select>
      {!ziniao&&<><select aria-label={t('时间范围')} value={days} onChange={e => setDays(e.target.value)}><option value="7">{t('最近7天')}</option><option value="3">{t('最近3天')}</option></select><span className="ads-tag">{currency}</span></>}<button onClick={() => live ? (async()=>{try{await hostRpc('sync');await refresh();}catch(err){setToast(t(failureText(err.message)));}})() : refresh()} aria-label={t('刷新')}><Icon name="refresh"/></button><button className="ads-ai-toggle" aria-label={t('广告助理')} aria-expanded={aiOpen} onClick={() => aiOpen ? closeAssistant() : setAiOpen(true)}><Icon name="ai"/>AI</button></div></header>
    {snapshot?.connection?.testData&&<div className="ads-info" role="status">{t('正在使用虚构测试数据，修改仅影响本次测试，退出后不保留')} <button disabled={busy} onClick={async()=>{setBusy(true);try{await changeTestData(false);}catch(err){setToast(t(failureText(err.message)));}finally{setBusy(false);}}}>{t('返回紫鸟连接')}</button></div>}
    <nav className="ads-nav" aria-label={t('亚马逊广告')}>{NAV.map(tab => <button key={tab} aria-current={view === tab || tab === 'keywords' && ['targets', 'ads', 'adGroups', 'negatives', 'placements'].includes(view) ? 'page' : undefined} onClick={() => tab === 'connection' ? setAccountOpen(true) : navigate(tab)}>{t(viewLabels[tab])}</button>)}</nav>
    <div className="ads-work">{treeVisible && <><aside className="ads-tree" style={{ width: treeWidth }}><div className="ads-tree-header"><h2>{t('广告结构')}</h2><button className="ads-quiet" aria-label={t('收起结构树')} onClick={() => setTreeVisible(false)}><Icon name="close"/></button></div><div className="ads-tree-tools"><input aria-label={t('广告结构')} value={treeSearch} onChange={e => setTreeSearch(e.target.value)} placeholder={t('搜索活动、广告组、SKU')}/><div className="ads-tree-controls"><button className="ads-quiet" onClick={() => setOpen(new Set(allNodes.map(node => node.key)))}>{t('展开全部')}</button><button className="ads-quiet" onClick={() => setOpen(new Set())}>{t('收起全部')}</button><button className="ads-quiet" aria-label={t('刷新结构')} onClick={() => refresh()}><Icon name="refresh"/></button></div></div>
      <div className="ads-tree-scroll">{ziniao?<div className="ads-empty">{t('广告结构尚未同步')}</div>:<><Tree nodes={nodes} selectedKey={selectedKey} open={open} setOpen={setOpen} search={treeSearch} lookupText={node => ['campaign', 'adGroup'].includes(node.kind) ? selectRows(data, node.scope, 'ads').map(row => [row.sku, row.asin].join(' ')).join(' ') : ''} t={t} onSelect={node => navigate(node.view, node.scope, node.key)}/><div className="ads-tree-node" style={{ marginTop: 15 }}><button className="ads-tree-link" onClick={() => setDetail({ kind: 'portfolio' })}><span className="ads-muted">⊞ {t('广告组合')} ({data?.portfolios?.filter(row => storeId === 'all' || row.storeId === storeId).length || 0})</span></button></div></>}</div><div className="ads-tree-tail">{t('点击节点查看数据，加减号展开下级')}</div></aside><div className="ads-tree-separator" role="separator" aria-orientation="vertical" aria-label={t('拖动调整结构树宽度')} tabIndex="0" onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setTreeWidth(old => Math.min(390, Math.max(230, old + (e.key === 'ArrowRight' ? 10 : -10)))); } }} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset.start = e.clientX; e.currentTarget.dataset.width = treeWidth; }} onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setTreeWidth(Math.min(390, Math.max(230, Number(e.currentTarget.dataset.width) + e.clientX - Number(e.currentTarget.dataset.start)))); }}/></>}
      <main className="ads-main"><div className="ads-page-head"><div><h1>{t(viewLabels[view])}</h1><div className="ads-scope">{scopeNames.map(name => <span key={name}>{name}</span>)}{range && <span>{range.start} — {range.end}</span>}{(scope.adType || scope.campaignId || scope.adGroupId) && <button className="ads-quiet" onClick={() => navigate(view, { storeId })}>{t('返回全局')}</button>}</div></div><div className="ads-row">{view === 'dashboard' && <button aria-label={t('模块设置')} onClick={() => setModulesOpen(true)}><Icon name="settings"/></button>}<></></div></div>
        {error ? <div className="ads-info ads-warning">{error}<button className="ads-quiet" onClick={() => refresh()}>{t('刷新')}</button></div> : !data ? <div className="ads-empty">{t('正在加载')}</div> : ziniao ? <>
          <div className="ads-info">{t(snapshot.connected?'店铺已授权，当前板块数据尚未同步':'请先在设置的店铺管理中连接紫鸟账号')} <button className="ads-quiet" onClick={()=>setAccountOpen(true)}>{t('查看连接与读取页面')}</button></div>
          {view==='dashboard'?<div className="ads-grid">{modules.filter(key=>!hiddenModules.has(key)).map(key=><Panel key={key} title={t(moduleLabels[key])}><div className="ads-empty">{t('尚未同步数据，暂不显示指标')}</div></Panel>)}</div>:<div className="ads-empty">{t('此板块尚未取得结构化广告数据')}<p>{t('紫鸟当前页面预览保留在授权与同步中，不代替完整报表')}</p></div>}
        </> : view === 'connection' ? <Connection t={t}/> : !demo && !live ? <div className="ads-empty">{t('未连接亚马逊广告账户')}<p>{t('真实接口接入前保持未连接状态')}</p></div> : live && !snapshot.connected ? <div className="ads-empty"><h2>{t("连接你的亚马逊广告账户")}</h2><p>{t("当前没有真实账户数据。请先完成开发者申请与店铺授权，并在宿主环境配置凭据。")}</p><button className="ads-primary" onClick={()=>setAccountOpen(true)}>{t("查看接入设置")}</button></div> : view === 'downloads' ? range ? <Downloads data={data} scope={scope} range={range} currency={currency} demo={demo} t={t} notify={setToast} context={exportContext}/> : <div className="ads-empty">{t('尚未导入效果报表，请先在授权与同步中同步数据')}</div> : view === 'dashboard' ? Dashboard() : view === 'logs' ? Logs() : view === 'strategy' ? Strategy() : EntityTable()}
      </main>{aiOpen && <AssistantPanel ziniao={ziniao} live={live} t={t} assistant={assistant} rpc={rpc} renderFactorySlot={renderFactorySlot} contextArgs={contextArgs} demo={demo} scopeNames={scopeNames} question={aiQuestion} setQuestion={setAiQuestion} onClose={closeAssistant}/>} {toast && <div className="ads-toast" role="status">{toast}</div>}
    </div>
    {pendingNavigation && <Modal t={t} title={t("有未保存的修改")} onClose={()=>setPendingNavigation(null)} footer={<><button onClick={()=>setPendingNavigation(null)}>{t("返回继续编辑")}</button><button onClick={()=>{const next=pendingNavigation;setPendingNavigation(null);navigate(next.nextView,next.nextScope,next.key,true);}}>{t("放弃修改并离开")}</button></>}><p>{t("请先保存表格中修改的金额或竞价策略。离开将放弃这些修改。")}</p></Modal>}
    {accountOpen && snapshot && <AccountPanel onTestData={changeTestData} ziniaoPanel={ziniao?<ZiniaoPanel key={storeId} storeId={storeId} configured={snapshot.connected} rpc={hostRpc} t={t}/>:undefined} onReviewPlan={confirmPlan} snapshot={snapshot} rpc={hostRpc} storeId={storeId} t={t} onRefresh={refresh} onClose={()=>setAccountOpen(false)}/>}
    {confirmation && <LiveConfirmation plan={confirmation.plan} connection={snapshot.connection} t={t} onCancel={()=>{confirmation.reject(Error('USER_CANCELLED'));confirmationRef.current=null;setConfirmation(null);}} onExecute={()=>hostRpc('execute',{planId:confirmation.plan.id})} onFinish={result=>{confirmation.resolve(result);confirmationRef.current=null;setConfirmation(null);}}/>}
    {review && <ReviewDialog {...review} data={data} storeId={storeId} t={t} rpc={rpc} onClose={()=>setReview(null)} onComplete={reviewComplete}/>}
    {columnOpen && <ColumnsDialog view={view} config={columnsConfig[view]} t={t} onSave={saveColumns} onClose={()=>setColumnOpen(false)}/>}
    {management && (management.kind === 'campaign' ? <CampaignWizard data={data} storeId={storeId} t={t} rpc={rpc} onClose={() => setManagement(null)} onComplete={completeManage}/> : <ManageDialog {...management} data={data} t={t} rpc={rpc} onClose={() => setManagement(null)} onComplete={completeManage}/>)}
    {edit && <Modal title={t(edit.field === 'budget' ? t("预算调整预览") : t("模拟状态调整"))} t={t} onClose={() => !busy && setEdit(null)} footer={<><button disabled={busy} onClick={() => setEdit(null)}>{t('取消')}</button><button className="ads-primary" disabled={busy} onClick={edit.draft ? confirmEdit : draftEdit}>{t(edit.draft ? t("确认模拟修改") : t("生成修改预览"))}</button></>}><p>{edit.row.name}</p><div className="ads-info ads-warning">{live?t("真实修改需再次核对执行计划"):t('仅修改示例数据')}</div><label className="ads-field"><span>{t('当前值')}</span><b>{changeValue(edit.row[edit.field], edit.field, edit.row.currency, t)}</b></label><label className="ads-field"><span>{t('拟修改值')}</span>{edit.field === 'budget' ? <input type="number" min="0.01" step="0.01" value={edit.value} onChange={e => setEdit({ ...edit, value: e.target.value, draft: null })} aria-label={t('拟修改值')}/> : <select value={edit.value} onChange={e => setEdit({ ...edit, value: e.target.value, draft: null })}>{['enabled', 'paused'].map(value => <option key={value} value={value}>{t(statusLabels[value])}</option>)}</select>}</label>{edit.draft && <div className="ads-info">{changeValue(edit.draft.before, edit.field, edit.row.currency, t)} → {changeValue(edit.draft.after, edit.field, edit.row.currency, t)}</div>}</Modal>}
    {detail && <Modal t={t} title={t(detail.kind === 'log' ? t("操作详情") : detail.kind === 'strategy' ? t("策略说明") : detail.kind === 'portfolio' ? t("广告组合") : t("查看明细"))} onClose={() => setDetail(null)}>
      {detail.kind === 'product' ? <ProductDetails product={detail.row} t={t}/> : detail.kind === 'log' ? <LogDetails row={detail.row} t={t}/> : detail.kind === 'portfolio' ? <PortfolioDetails data={data} storeId={storeId} t={t} onEdit={row=>{setDetail(null);showReview('settings',row,'portfolios');}}/> : detail.kind === 'strategy' ? <><h2>{t(detail.name)}</h2><p>America/Los_Angeles · {detail.hours} · {detail.value}</p><div className="ads-info">{t('策略仅供参考，尚未执行')}</div><p>{t('分时策略需真实数据与执行器接入')}</p></> : <><h2>{detail.row.name || detail.row.text}</h2><div className="ads-detail-list">{['id', 'asin', 'sku', 'campaignId', 'adGroupId', 'matchType', 'bid'].filter(key => detail.row[key] !== undefined).map(key => <React.Fragment key={key}><span className="ads-muted">{key}</span><span>{String(detail.row[key])}</span></React.Fragment>)}</div><Tag>{t('示例数据')}</Tag></>}
    </Modal>}
    {modulesOpen && <Modal t={t} title={t('模块设置')} onClose={() => setModulesOpen(false)}>{modules.map((module, index) => <div key={module} className="ads-row" style={{ padding: '9px 0', justifyContent: 'space-between' }}><label className="ads-row"><input type="checkbox" checked={!hiddenModules.has(module)} onChange={() => setHiddenModules(old => { const next = new Set(old); next.has(module) ? next.delete(module) : next.add(module); return next; })}/>{t(moduleLabels[module])}</label><div className="ads-row">{[-1, 1].map(direction => <button key={direction} disabled={index + direction < 0 || index + direction >= modules.length} onClick={() => setModules(old => { const next = [...old]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; return next; })}>{t(direction === -1 ? t("上移") : t("下移"))}</button>)}</div></div>)}</Modal>}
  </div>;
}
function Connection({ t }) {
  return <div className="ads-panel ads-connection"><div className="ads-brand-mark"><Icon/></div><h1 style={{ marginTop: 14 }}>{t('未连接亚马逊广告账户')}</h1><p className="ads-muted">{t('本页仅演示结构与操作流程')}</p><div className="ads-detail-grid" style={{ marginTop: 24 }}>{[[t("连接状态"), t("未授权")], [t("报告同步"), t("未同步")], [t("历史日志能力"), t("需验证接口覆盖范围与身份字段")], [t("样例模式可关闭"), t("在插件配置中将mode设为empty")]].map(([label, text]) => <div className="ads-evidence" key={label}><h2>{t(label)}</h2><p className="ads-small ads-muted">{t(text)}</p></div>)}</div><div className="ads-info">{t('广告需要独立授权')}</div></div>;
}
function LogDetails({ row, t }) {
  return <><div className="ads-detail-grid"><div><div className="ads-detail-label">{t('发起平台')}</div>{originLabel(row.origin, t)}</div><div><div className="ads-detail-label">{t('发起人')}</div>{row.actor || t('平台未提供')}</div><div><div className="ads-detail-label">{t('关联状态')}</div>{row.linkStatus ? t(linkLabels[row.linkStatus]) : '—'}</div><div><div className="ads-detail-label">{t('修改前后')}</div>{changeValue(row.before, row.field, row.currency, t)} → {changeValue(row.after, row.field, row.currency, t)}</div></div>
    <div className="ads-info">{t(row.linkStatus === 'confirmed' ? t("共同标识与字段一致") : row.linkStatus === 'inferred' ? t("唯一候选与字段时间一致") : t("未强制合并"))}</div>
    <h2>{t('原始证据')}</h2>{row.evidence.map(item => <div className="ads-evidence" key={item.source + item.id}><div className="ads-row"><Tag>{t(item.source === 'dsh' ? t("DSH流水") : t("示例回流"))}</Tag><span className="ads-small ads-muted">{stamp(item.occurredAt)} UTC</span></div><div className="ads-detail-list"><span>{t('对象')}</span><code>{item.entityId}</code><span>ID</span><code>{item.sourceEventId || item.id}</code><span>{t('发起人')}</span><span>{item.actor || t('平台未提供')}</span><span>{t('修改前后')}</span><span>{changeValue(item.before, item.field, item.currency, t)} → {changeValue(item.after, item.field, item.currency, t)}</span>{item.correlationId && <><span>{t('关联依据')}</span><code>{item.correlationId}</code></>}</div></div>)}</>;
}
function AssistantPanel({ t, assistant, rpc, renderFactorySlot, contextArgs, demo, live, ziniao, question, setQuestion, onClose }) {
  const [modelSelection, setModelSelection] = useState(null);
  const [modelBusy, setModelBusy] = useState(false);
  const state = useSyncExternalStore(assistant.subscribe, assistant.getSnapshot, assistant.getSnapshot), bottom = useRef();
  const [sending, setSending] = useState(false), [sendError, setSendError] = useState('');
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }); }, [state.messages]);
  async function send(value = question) {
    if (!value.trim() || sending || state.busy || modelBusy) return;
    setSending(true); setSendError('');
    try { setQuestion(''); await assistant.send(value.trim(), contextArgs, modelSelection); }
    catch { setSendError(t('发送失败，可重试')); } finally { setSending(false); }
  }
  return <aside className="ads-ai" aria-label={t('广告助理')}><header className="ads-ai-head"><div className="ads-row"><Icon name="ai"/><h2>{t('广告助理')}</h2></div><div className="ads-row"><button className="ads-quiet" aria-label={t('重新开始对话')} onClick={() => { assistant.reset(); setQuestion(''); setSending(false); setSendError(''); }}><Icon name="refresh"/></button><button className="ads-quiet" aria-label={t('关闭')} onClick={onClose}><Icon name="close"/></button></div></header>
    <div className="ads-ai-context"><p className="ads-ai-temporary-note">{t('临时对话 · 关闭后清空，不加入会话记录')}</p>{assistant.demo && <p className="ads-small ads-muted">{t('演示分析，未调用模型')}</p>}</div>
    <div className="ads-ai-content">{!state.messages.length && <div className="ads-ai-welcome"><div className="ads-brand-mark"><Icon name="ai"/></div><h2>{t('先基于当前数据分析问题')}</h2><p className="ads-small ads-muted">{t('保留当前筛选与选择')}</p>{[t("为什么ACOS变化"), t("最近谁修改了预算"), t("检查高花费无订单搜索词")].map(label => <button className="ads-ai-suggestion" key={label} onClick={() => send(t(label))} disabled={sending || state.busy}>{t(label)}<Icon name="arrow"/></button>)}</div>}
      {state.messages.map((message, index) => <div className="ads-ai-message" data-role={message.role} key={index}><small>{message.role === 'user' ? 'You' : message.role === 'error' ? t('错误') : t('广告助理')}{assistant.demo && message.role === 'assistant' ? ' · ' + t('演示分析，未调用模型') : ''}</small>{message.text}</div>)}{(state.busy || sending) && <div className="ads-small ads-muted" role="status">{t('正在分析')}…</div>}{state.cleanupError && <div className="ads-info ads-warning">{state.cleanupError}</div>}{sendError && <div className="ads-info ads-warning">{sendError}</div>}<div ref={bottom}/></div>
    <form className="ads-ai-footer" onSubmit={e => { e.preventDefault(); send(); }}><textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder={t('请输入问题')} aria-label={t('请输入问题')} maxLength="6000"/><div className="ads-ai-send"><AssistantModelPicker rpc={rpc} t={t} renderFactorySlot={renderFactorySlot} value={modelSelection} onChange={setModelSelection} onBusyChange={setModelBusy} disabled={sending || state.busy} preview={Boolean(assistant.demo)}/><button className="ads-primary" type="submit" disabled={sending || state.busy || modelBusy || !question.trim()}>{t('发送')}<Icon name="arrow"/></button></div><small className="ads-ai-footer-scope">{t('带入当前范围')} · {t(demo ? t("示例数据") : live ? t("API接入模式") : ziniao ? t('紫鸟店铺连接') : t("尚未接入"))}</small></form></aside>;
}

export default {
  inject: ['slots', 'locale', 'layout', 'connection'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, dictionaries), 'amazon-ads-workbench: locale');
    const t = ctx.locale.bind(NS);
    const rpc = async (action, args = {}, signal) => {
      const result = await ctx.connection.rpc.call('/api', 'amazon-ads-workbench', { action, args }, signal);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    };
    const assistant = createTemporaryAssistant(rpc, t);
    ctx.effect(() => () => assistant.dispose(), 'amazon-ads-workbench: temporary assistant');
    ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL, locale: NS, inject: () => ({ rpc, assistant, panelInfo: ctx.layout.panelInfo }) }, App));
    ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 13, locale: NS,
      label: () => t('亚马逊广告工作台') }, Icon));
  },
};
