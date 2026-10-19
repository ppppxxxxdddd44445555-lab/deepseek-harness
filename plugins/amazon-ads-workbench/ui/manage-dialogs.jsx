import React, { useState, useRef } from 'react';
import { Modal, money } from './components.jsx';
import { strategyLabels } from './inline-edit.jsx';
import { ProductImage } from './product-images.jsx';

const linesFrom = text => [...new Set(text.split(/\r?\n/).map(line => line.trim()).filter(Boolean))];
const validMoney = value => value !== '' && Number.isFinite(Number(value)) && Number(value) >= .01 && Number(value) <= 1000000;
const draftKey = 'dsh-ads-html-sp-draft-v1';
const titleFor = { campaign: '新建广告活动', group: '新建广告组', products: '添加推广商品', keywords: '添加关键词', targets: '添加商品投放', negatives: '添加否定投放', copy: '复制广告活动', bulk: '批量调整' };
const errorFor = error => /^DUPLICATE/.test(error.message) ? '存在重复商品或投放，请检查后重试' : error.message === 'STALE_DRAFT' ? '数据已变化，请重新打开预览' : /^INVALID/.test(error.message) ? '请检查必填项、商品、投放类型和数值' : '保存失败，请重试';
const productsFor = (data, storeId) => [...new Map([...(data.catalog||[]).filter(row=>row.owner==='advertiser'&&row.storeId===storeId).map(row=>({...row,id:'catalog:'+row.storeId+':'+row.sku,available:data.live||data.sharedMock?row.available:120})),...data.ads.filter(row=>row.storeId===storeId)].map(row=>[row.sku,row])).values()];
const campaignRows = data => data.campaigns.filter(row => row.adType === 'SP' && row.status !== 'archived');
const numberInput = (label, value, onChange, t, props = {}) => <label className="ads-field"><span>{t(label)}</span><input type="number" min="0.01" max="1000000" step="0.01" value={value} aria-label={t(label)} onChange={event => onChange(event.target.value)} {...props}/></label>;
function ProductPicker({ data, storeId, selected, onChange, t }) {
  return <><div className="ads-product-picker">{productsFor(data, storeId).map(product => <label key={product.id} className="ads-product-option" data-selected={selected.includes(product.id)}>
    <input type="checkbox" checked={selected.includes(product.id)} onChange={event => onChange(event.target.checked ? [...selected, product.id] : selected.filter(id => id !== product.id))}/>
    <ProductImage product={product}/><span><strong>{product.name}</strong><small>SKU {product.sku} · ASIN {product.asin}</small><small>{data.live?t("已有广告商品 · 库存资料未接入"):<>{t('示例可投放商品')} · {t('可售库存')} {product.available}</>}</small></span>
  </label>)}</div>{data.live&&<label className="ads-field"><span>{t("手动添加SKU（供应商账户填写ASIN），每行一条")}</span><textarea rows={3} aria-label={t("手动推广商品")} value={selected.filter(id=>id.startsWith('sku:')).map(id=>id.slice(4)).join('\n')} onChange={e=>onChange([...selected.filter(id=>!id.startsWith('sku:')),...linesFrom(e.target.value).map(sku=>'sku:'+sku)])}/><small>{t("仅填写本账户有权限推广的商品。目录图片与库存需另行接入。")}</small></label>}</>;
}

export function CampaignWizard({ data, storeId, t, rpc, onComplete, onClose }) {
  const initialStore = storeId === 'all' ? data.stores[0].id : storeId;
  const [form, setForm] = useState({ storeId: initialStore, name: data.live?'':'SP-保温杯-新品精准投放（示例）', groupName: data.live?'':'保温杯-核心关键词组',
    budget: '35', bid: '.85', status: 'paused', targetingType: 'manual', targetKind: 'keyword', matchType: 'exact',
    lines: data.live?'':'stainless steel water bottle\ninsulated water bottle 24 oz\nmetal water bottle', productIds: data.live?[]:productsFor(data, initialStore).slice(0, 1).map(row => row.id),
    biddingStrategy: 'down', startDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date()), endDate: '', adjustments: data.live?['0','0','0']:['30', '10', '0'] });
  const [dirty,setDirty]=useState(false),[leaving,setLeaving]=useState(false);const close=()=>{if(busy)return;if(dirty)setLeaving(true);else onClose();};
  const [step, setStep] = useState(0), [error, setError] = useState(''), [notice, setNotice] = useState(''), [busy, setBusy] = useState(false);
  const requestId = useRef(crypto.randomUUID()), saving = useRef(false);
  const set = (key, value) => { setDirty(true); setForm(previous => ({ ...previous, [key]: value })); requestId.current = crypto.randomUUID(); setError(''); setNotice(''); };
  const steps = ['活动设置', '广告组与商品', '投放与竞价', '检查并创建'];
  const currency = data.stores.find(row => row.id === form.storeId)?.currency;
  function validate(index) {
    if (index === 0 && (!form.name.trim() || !validMoney(form.budget) || !form.startDate || (form.endDate && form.endDate < form.startDate))) return '请填写活动名称、有效预算和日期';
    if (index === 1 && (!form.groupName.trim() || !validMoney(form.bid) || !form.productIds.length)) return '请填写广告组、有效竞价并选择商品';
    if (index === 2 && ((form.targetingType === 'manual' && !linesFrom(form.lines).length) || form.adjustments.some(value => value === '' || !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 900))) return '请填写投放内容和0–900的广告位比例';
    if (index === 2 && form.targetingType === 'manual' && form.targetKind === 'product' && !linesFrom(form.lines).every(line => /^[A-Z0-9]{10}$/i.test(line))) return '每行请输入一个10位ASIN';
    return '';
  }
  async function submit() {
    if (saving.current) return;
    for (let index = 0; index < 3; index++) { const message = validate(index); if (message) { setStep(index); setError(t(message)); return; } }
    saving.current = true; setBusy(true); setError('');
    try {
      const result = await rpc('manage', { ...form, operation: 'campaign', requestId: requestId.current, budget: Number(form.budget), bid: Number(form.bid),
        lines: linesFrom(form.lines), adjustments: form.adjustments.map(Number) });
      try { localStorage.removeItem(draftKey); } catch (storageError) { /* A created campaign does not depend on clearing a local draft. */ }
      await onComplete(result, 'campaign');
    } catch (error) { setError(t(errorFor(error))); } finally { saving.current = false; setBusy(false); }
  }
  function draft(save) {
    try {
      if (save) { localStorage.setItem(draftKey, JSON.stringify({ version: 1, form, step })); setNotice(t('草稿已保存到本浏览器')); }
      else {
        const draft = JSON.parse(localStorage.getItem(draftKey) || 'null');
        if (!draft || draft.version !== 1 || !data.stores.some(row => row.id === draft.form?.storeId) || !Array.isArray(draft.form?.productIds) || !Array.isArray(draft.form?.adjustments)) { setError(t('没有可恢复的草稿')); return; }
        setDirty(true); setForm(draft.form); setStep(Math.min(3, Math.max(0, draft.step || 0))); requestId.current = crypto.randomUUID(); setNotice(t('已恢复草稿'));
      }
    } catch (error) { setError(t('无法保存或恢复草稿，请检查浏览器存储设置')); }
  }
  return <Modal t={t} title={t('新建广告活动')} onClose={close} footer={<>
    <button disabled={busy} onClick={() => draft(true)}>{t('保存草稿')}</button><span className="ads-create-footer-space"/>
    <button disabled={busy} onClick={() => step ? setStep(step - 1) : close()}>{t(step ? t("上一步") : t("取消"))}</button>
    <button className="ads-primary" disabled={busy} onClick={() => { if (step === 3) submit(); else { const message = validate(step); if (message) setError(t(message)); else { setError(''); setStep(step + 1); } } }}>{t(busy ? t("创建中") : step === 3 ? data.live?t("检查真实创建计划"):t("确认创建演示广告") : t("下一步"))}</button>
  </>}>
    {leaving&&<div className="ads-info ads-warning">{t("有未保存内容。")}<button onClick={()=>setLeaving(false)}>{t("继续编辑")}</button><button onClick={()=>{draft(true);onClose();}}>{t("保存草稿并关闭")}</button><button onClick={onClose}>{t("放弃并关闭")}</button></div>}<div className="ads-create-type"><span className="ads-create-type-icon">SP</span><div><strong>{t('商品推广')}</strong><small>{data.live?t("SP真实创建；SB、SD尚未接入"):t('先体验SP创建；SB和SD待独立设计接入')}</small></div><button className="ads-quiet" disabled={busy} onClick={() => draft(false)}>{t('恢复草稿')}</button></div>
    <ol className="ads-create-steps">{steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} data-complete={index < step}><span>{index + 1}</span>{t(label)}</li>)}</ol>
    <div className="ads-info">{data.live?t("请核对账户、商品和投放内容；活动先暂停创建，子步骤全部成功后才按选择启用。"):<>{t('已预填演示数据，可直接下一步或自行修改。')}<br/>{t('仅创建示例数据，不会发布到亚马逊；草稿可单独保存。')}</>}</div>
    {error && <div className="ads-create-error" role="alert">{error}</div>}{notice && <div className="ads-info" role="status">{notice}</div>}
    <fieldset disabled={busy} className="ads-create-fields">
      {step === 0 && <><div className="ads-form-grid"><label className="ads-field"><span>{t('店铺')}</span><select aria-label={t('创建店铺')} value={form.storeId} onChange={event => { set('storeId', event.target.value); set('productIds', productsFor(data, event.target.value).slice(0,1).map(row => row.id)); }}>{data.stores.map(store => <option value={store.id} key={store.id}>{store.name} · {store.currency}</option>)}</select></label><label className="ads-field"><span>{t('广告类型')}</span><input value={t('商品推广') + ' · SP'} readOnly/></label></div>
        <label className="ads-field"><span>{t('活动名称')}</span><input aria-label={t('活动名称')} value={form.name} maxLength={128} placeholder={t('例如：SP-新品-核心词-精准')} onChange={event => set('name', event.target.value)}/></label>
        <div className="ads-form-grid">{numberInput(t("日预算"), form.budget, value => set('budget', value), t)}<label className="ads-field"><span>{t('创建后状态')}</span><select aria-label={t('创建后状态')} value={form.status} onChange={event => set('status', event.target.value)}><option value="paused">{t('已暂停')}</option><option value="enabled">{t(data.live?t("启用投放"):t("启用演示投放"))}</option></select></label>
        <label className="ads-field"><span>{t('开始日期')}</span><input type="date" aria-label={t('开始日期')} value={form.startDate} onChange={event => set('startDate', event.target.value)}/></label><label className="ads-field"><span>{t('结束日期（可选）')}</span><input type="date" aria-label={t('结束日期（可选）')} value={form.endDate} min={form.startDate} onChange={event => set('endDate', event.target.value)}/></label></div><small className="ads-muted">{t('预算与竞价币种')}：{currency}</small></>}
      {step === 1 && <><div className="ads-form-grid"><label className="ads-field"><span>{t('广告组名称')}</span><input aria-label={t('广告组名称')} maxLength={128} value={form.groupName} onChange={event => set('groupName', event.target.value)}/></label>{numberInput(t("默认竞价"), form.bid, value => set('bid', value), t)}</div><h2>{t('选择推广商品')}</h2><p className="ads-small ads-muted">{t('示例商品库；真实资格需接入后查询')}</p><ProductPicker data={data} storeId={form.storeId} selected={form.productIds} onChange={value => set('productIds', value)} t={t}/></>}
      {step === 2 && <><div className="ads-choice-row">{[['manual', t("手动投放")], ['auto', t("自动投放")]].map(([value, label]) => <label key={value} data-selected={form.targetingType === value}><input type="radio" name="new-targeting" checked={form.targetingType === value} onChange={() => set('targetingType', value)}/>{t(label)}</label>)}</div>
        {form.targetingType === 'manual' ? <><div className="ads-form-grid"><label className="ads-field"><span>{t('投放类型')}</span><select aria-label={t('投放类型')} value={form.targetKind} onChange={event => { set('targetKind', event.target.value); set('lines', data.live?'':event.target.value === 'product' ? 'B0C8N4P2K7\nB0E9T6M3Q1' : 'stainless steel water bottle\ninsulated water bottle 24 oz\nmetal water bottle'); }}><option value="keyword">{t('关键词')}</option><option value="product">{t('商品投放')}</option></select></label>{form.targetKind === 'keyword' && <label className="ads-field"><span>{t('匹配方式')}</span><select aria-label={t('创建匹配方式')} value={form.matchType} onChange={event => set('matchType', event.target.value)}>{[['exact',t("精准")],['phrase',t("词组")],['broad',t("广泛")]].map(([key,label]) => <option value={key} key={key}>{t(label)}</option>)}</select></label>}</div>
          <label className="ads-field"><span>{t(form.targetKind === 'keyword' ? t("关键词（每行一个）") : t("ASIN（每行一个）"))}</span><textarea rows={5} aria-label={t('投放内容')} value={form.lines} placeholder={form.targetKind === 'keyword' ? 'stainless steel water bottle\ninsulated water bottle' : 'B0C8N4P2K7'} onChange={event => set('lines', event.target.value)}/></label><small className="ads-muted">{t('初始出价使用广告组默认竞价，创建后可逐项修改。')}</small></> : <div className="ads-auto-targets">{[t("紧密匹配"), t("宽泛匹配"), t("同类商品"), t("关联商品")].map(label => <span key={label}>{t(label)} <b>{money(Number(form.bid), currency)}</b></span>)}</div>}
        <label className="ads-field"><span>{t('竞价策略')}</span><select aria-label={t('创建竞价策略')} value={form.biddingStrategy} onChange={event => set('biddingStrategy', event.target.value)}>{Object.entries(strategyLabels).map(([key,label]) => <option key={key} value={key}>{t(label)}</option>)}</select></label>
        <div className="ads-form-grid ads-form-three">{[t("搜索结果顶部"), t("搜索结果其余位置"), t("商品页面")].map((label,index) => numberInput(label + '（%）', form.adjustments[index], value => set('adjustments', form.adjustments.map((old,i) => i === index ? value : old)), t, { min: 0, max: 900, step: 1, key: label }))}</div></>}
      {step === 3 && <div className="ads-create-review"><h2>{t('创建预览')}</h2><dl>{[[t('活动名称'),form.name],[t('店铺'),data.stores.find(store => store.id === form.storeId)?.name],[t('日预算'),money(Number(form.budget),currency)],[t('开始日期'),form.startDate],[t('结束日期（可选）'),form.endDate || t('不设结束日期')],[t('广告组'),form.groupName],[t('默认竞价'),money(Number(form.bid),currency)],[t('推广商品'),form.productIds.length],[t('投放方式'),t(form.targetingType === 'auto' ? t("自动投放") : t("手动投放"))],[t('投放数量'),form.targetingType === 'auto' ? 4 : linesFrom(form.lines).length],[t('竞价策略'),t(strategyLabels[form.biddingStrategy])],[t('广告位加价'),form.adjustments.join('% / ') + '%'],[t('创建后状态'),t(form.status === 'paused' ? t("已暂停") : data.live?t("启用投放"):t("启用演示投放"))]].map(([label,value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}</dl><div className="ads-info">{t('同时创建活动、广告组、推广商品及投放对象；新对象暂无历史报表。')}</div></div>}
    </fieldset>
  </Modal>;
}

export function ManageDialog({ kind, seed = {}, data, scope, selectedRows = [], entityType, t, rpc, onComplete, onClose }) {
  const availableCampaigns = campaignRows(data).filter(row => !scope.storeId || scope.storeId === 'all' || row.storeId === scope.storeId);
  const first = availableCampaigns.find(row => row.id === (seed.campaignId || scope.campaignId)) || availableCampaigns.find(row => !['keywords','targets'].includes(kind) || row.targetingType === 'manual' && data.adGroups.some(group => group.campaignId === row.id && group.storeId === row.storeId && group.targetingType === (kind === 'targets' ? 'product' : 'keyword'))) || availableCampaigns[0];
  const initialGroup = data.adGroups.find(row => row.campaignId === first?.id && row.storeId === first?.storeId && row.status !== 'archived' && (!['keywords','targets'].includes(kind) || row.targetingType === (kind === 'targets' ? 'product' : 'keyword')));
  const initialGroupId = scope.adGroupId || seed.groupId || (kind === 'negatives' ? '' : initialGroup?.id || '');
  const sampleProducts = productsFor(data, first?.storeId).filter(product => !data.ads.some(row => row.storeId === first?.storeId && row.adGroupId === initialGroupId && row.sku === product.sku)).slice(0,1).map(row => row.id);
  const [form, setForm] = useState({ storeId: first?.storeId || 'us', campaignId: first?.id || '', groupId: initialGroupId, name: seed.name || (data.live?'':'保温杯-扩展投放组（示例）'),
    bid: '.80', budget: String(seed.budget || 30), targetKind: kind === 'targets' ? 'product' : 'keyword', matchType: kind === 'negatives' ? 'negativeExact' : 'exact',
    lines: seed.lines || (data.live?'':kind === 'targets' ? 'B0C8N4P2K7\nB0E9T6M3Q1' : kind === 'negatives' ? 'free bottle\nused bottle' : 'leakproof travel bottle\nreusable steel bottle'), productIds: sampleProducts, field: entityType === 'campaigns' ? 'budget' : entityType === 'adGroups' ? 'defaultBid' : ['keywords','targets'].includes(entityType) ? 'bid' : 'status',
    mode: 'set', value: '10', nextStatus: 'paused' });
  const [dirty,setDirty]=useState(false),[leaving,setLeaving]=useState(false);const close=()=>{if(busy)return;if(dirty)setLeaving(true);else onClose();};
  const [preview, setPreview] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const saving = useRef(false), requestId = useRef(crypto.randomUUID());
  const set = (key, value) => { setDirty(true); setForm(old => ({ ...old, [key]: value })); setPreview(null); setError(''); requestId.current = crypto.randomUUID(); };
  const campaign = data.campaigns.find(row => row.id === form.campaignId && row.storeId === form.storeId);
  let groups = data.adGroups.filter(row => row.campaignId === form.campaignId && row.storeId === form.storeId && row.status !== 'archived');
  if (kind === 'keywords' || kind === 'targets') groups = campaign?.targetingType === 'auto' ? [] : groups.filter(row => row.targetingType === (kind === 'keywords' ? 'keyword' : 'product'));
  const numeric = form.field !== 'status';
  const nextValue = row => {
    const old = row[form.field], value = Number(form.value);
    return form.field === 'status' ? form.nextStatus : Math.round(((form.mode === 'add' ? old + value : form.mode === 'subtract' ? old - value : form.mode === 'percentUp' ? old * (1 + value / 100) : form.mode === 'percentDown' ? old * (1 - value / 100) : value) + Number.EPSILON) * 100) / 100;
  };
  function prepare() {
    let message = '';
    if (kind !== 'bulk' && !campaign) message = '请先选择SP广告活动';
    else if (['group','copy'].includes(kind) && (!form.name.trim() || !validMoney(kind === 'copy' ? form.budget : form.bid))) message = '请填写名称和有效金额';
    else if (kind === 'products' && (!form.groupId || !form.productIds.length)) message = '请选择广告组和商品';
    else if (['keywords','targets','negatives'].includes(kind) && (!linesFrom(form.lines).length || (kind !== 'negatives' && (!form.groupId || !validMoney(form.bid))))) message = '请选择目标广告组并填写投放内容和竞价';
    else if (['targets','negatives'].includes(kind) && form.targetKind === 'product' && !linesFrom(form.lines).every(line => /^[A-Z0-9]{10}$/i.test(line))) message = '每行请输入一个10位ASIN';
    else if (kind === 'bulk' && (!selectedRows.length || selectedRows.some(row => row.status === 'archived') || (numeric && (!form.value.trim() || !Number.isFinite(Number(form.value)) || Number(form.value) < 0 || selectedRows.some(row => !validMoney(String(nextValue(row)))))))) message = '请检查选中对象和调整后的金额';
    else if (kind === 'bulk' && numeric && !form.mode.startsWith('percent') && new Set(selectedRows.map(row => row.currency)).size > 1) message = '不同币种请分别调整，或使用百分比调整';
    if (message) { setError(t(message)); return; }
    const payload = { ...form, operation: kind, requestId: requestId.current, bid: Number(form.bid), budget: Number(form.budget), lines: linesFrom(form.lines) };
    if (kind === 'bulk') Object.assign(payload, { entityType, field: form.field, mode: form.mode, value: numeric ? Number(form.value) : form.nextStatus,
      rows: selectedRows.map(row => ({ id: row.id, storeId: row.storeId, before: row[form.field] })) });
    setPreview(payload); setError('');
  }
  async function submit() {
    if (saving.current) return; saving.current = true; setBusy(true); setError('');
    try { const result = await rpc('manage', preview); await onComplete(result, kind); }
    catch (error) { setError(t(errorFor(error))); setPreview(null); } finally { saving.current = false; setBusy(false); }
  }
  const fields = entityType === 'campaigns' ? [['budget','日预算'],['status','状态']] : entityType === 'adGroups' ? [['defaultBid','默认竞价'],['status','状态']] : ['keywords','targets'].includes(entityType) ? [['bid','竞价'],['status','状态']] : [['status','状态']];
  return <Modal t={t} title={t(titleFor[kind])} onClose={close} footer={<><button disabled={busy} onClick={() => preview ? setPreview(null) : close()}>{t(preview ? t("返回修改") : t("取消"))}</button><button className="ads-primary" disabled={busy} onClick={preview ? submit : prepare}>{t(busy ? t("保存中") : preview ? t("确认模拟执行") : t("生成修改预览"))}</button></>}>
    <div className="ads-info">{data.live?t("真实账户：检查修改预览后，还需确认服务端执行计划。"):<>{t('仅修改示例数据')} · {t('刷新页面后恢复初始数据')}</>}</div>{error && <div role="alert" className="ads-create-error">{error}</div>}
    {leaving&&<div className="ads-info ads-warning">{t("有未保存内容。")}<button onClick={()=>setLeaving(false)}>{t("继续编辑")}</button><button onClick={onClose}>{t("放弃并关闭")}</button></div>}{preview ? <div className="ads-create-review"><h2>{t('修改预览')}</h2>{kind === 'bulk' ? <><div className="ads-table-wrap"><table><thead><tr><th>{t('名称')}</th><th>{t('当前值')}</th><th>{t('拟修改值')}</th></tr></thead><tbody>{selectedRows.map(row => <tr key={row.storeId + row.id}><td>{row.name || row.text}</td><td>{numeric ? money(row[form.field],row.currency) : t({enabled:t("投放中"),paused:t("已暂停"),archived:t("已归档")}[row.status])}</td><td>{numeric ? money(nextValue(row),row.currency) : t({enabled:t("投放中"),paused:t("已暂停"),archived:t("已归档")}[form.nextStatus])}</td></tr>)}</tbody></table></div>{!numeric && form.nextStatus === 'archived' && <div className="ads-create-error">{t('归档后不能恢复，请确认选中的对象。')}</div>}</> : <><dl><dt>{t('广告活动')}</dt><dd>{campaign?.name}</dd>{['group','copy'].includes(kind) && <><dt>{t('名称')}</dt><dd>{form.name}</dd><dt>{t(kind === 'copy' ? t("日预算") : t("默认竞价"))}</dt><dd>{money(Number(kind === 'copy' ? form.budget : form.bid),campaign?.currency)}</dd></>}{form.groupId && <><dt>{t('广告组')}</dt><dd>{data.adGroups.find(row => row.id === form.groupId)?.name}</dd></>}</dl>{kind === 'products' ? <p>{t('已选商品')}：{form.productIds.length}</p> : ['keywords','targets','negatives'].includes(kind) ? <><p>{t(kind === 'negatives' ? t("否定投放") : t("投放内容"))} · {linesFrom(form.lines).length}</p><pre className="ads-target-preview">{linesFrom(form.lines).join('\n')}</pre></> : null}{kind === 'copy' && <div className="ads-info">{t('复制活动及下级设置，清空历史效果数据，所有新对象默认暂停。')}</div>}</>}</div> : <fieldset disabled={busy} className="ads-create-fields">
      {kind !== 'bulk' && <label className="ads-field"><span>{t('目标广告活动')}</span><select aria-label={t('目标广告活动')} value={form.campaignId} onChange={event => { const next = data.campaigns.find(row => row.id === event.target.value); set('campaignId',next?.id||''); set('storeId',next?.storeId||form.storeId); set('groupId',''); set('productIds',[]); }}><option value="">{t('请选择')}</option>{availableCampaigns.map(row => <option key={row.id} value={row.id}>{row.name} · {row.currency}</option>)}</select></label>}
      {['products','keywords','targets','negatives'].includes(kind) && <label className="ads-field"><span>{t('目标广告组')}</span><select aria-label={t('目标广告组')} value={form.groupId} onChange={event => set('groupId',event.target.value)}><option value="">{t(kind === 'negatives' ? t("活动级（不选择广告组）") : t("请选择广告组"))}</option>{groups.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select>{['keywords','targets'].includes(kind) && !groups.length && <small className="ads-create-error">{t('该活动没有适用的手动投放广告组，请切换活动或先新建广告组。')}</small>}</label>}
      {['group','copy'].includes(kind) && <div className="ads-form-grid"><label className="ads-field"><span>{t('名称')}</span><input maxLength={128} aria-label={t('新对象名称')} value={form.name} onChange={event => set('name',event.target.value)}/></label>{numberInput(kind === 'copy' ? t("日预算") : t("默认竞价"),kind === 'copy' ? form.budget : form.bid,value => set(kind === 'copy' ? 'budget' : 'bid',value),t)}</div>}
      {kind === 'group' && campaign?.targetingType !== 'auto' && <label className="ads-field"><span>{t('投放类型')}</span><select aria-label={t('投放类型')} value={form.targetKind} onChange={event => set('targetKind',event.target.value)}><option value="keyword">{t('关键词')}</option><option value="product">{t('商品投放')}</option></select></label>}
      {kind === 'products' && <ProductPicker data={data} storeId={form.storeId} selected={form.productIds} onChange={value => set('productIds',value)} t={t}/>}
      {['keywords','targets','negatives'].includes(kind) && <>{kind === 'negatives' && <label className="ads-field"><span>{t('否定类型')}</span><select aria-label={t('否定类型')} value={form.targetKind} onChange={event => set('targetKind',event.target.value)}><option value="keyword">{t('关键词')}</option><option value="product">{t('商品投放')}</option></select></label>}
        <div className="ads-form-grid">{kind !== 'negatives' && numberInput(t("竞价"),form.bid,value => set('bid',value),t)}{form.targetKind === 'keyword' && <label className="ads-field"><span>{t('匹配方式')}</span><select aria-label={t('新增匹配方式')} value={form.matchType} onChange={event => set('matchType',event.target.value)}>{(kind === 'negatives' ? [['negativeExact',t("否定精准")],['negativePhrase',t("否定词组")]] : [['exact',t("精准")],['phrase',t("词组")],['broad',t("广泛")]]).map(([value,label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label>}</div>
        <label className="ads-field"><span>{t('每行一个，重复行自动合并')}</span><textarea rows={6} aria-label={t('新增投放内容')} value={form.lines} onChange={event => set('lines',event.target.value)}/></label></>}
      {kind === 'bulk' && <><p>{t('已选对象')}：{selectedRows.length}</p><div className="ads-form-grid"><label className="ads-field"><span>{t('修改字段')}</span><select aria-label={t('批量修改字段')} value={form.field} onChange={event => set('field',event.target.value)}>{fields.map(([value,label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label>{numeric ? <label className="ads-field"><span>{t('调整方式')}</span><select aria-label={t('调整方式')} value={form.mode} onChange={event => set('mode',event.target.value)}>{[['set',t("设为")],['add',t("增加金额")],['subtract',t("减少金额")],['percentUp',t("提高百分比")],['percentDown',t("降低百分比")]].map(([value,label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label> : <label className="ads-field"><span>{t('状态')}</span><select aria-label={t('批量目标状态')} value={form.nextStatus} onChange={event => set('nextStatus',event.target.value)}>{[['enabled',t("投放中")],['paused',t("已暂停")],['archived',t("已归档")]].map(([value,label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label>}</div>{numeric && numberInput(form.mode.startsWith('percent') ? t("调整百分比") : t("调整金额"),form.value,value => set('value',value),t,{ min: 0 })}</>}
    </fieldset>}
  </Modal>;
}
