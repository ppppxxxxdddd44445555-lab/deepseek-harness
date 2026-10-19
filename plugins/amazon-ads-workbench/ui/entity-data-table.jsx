import React from 'react';
import { tableColumns,projectTableRow,metricValue } from '../core/table-model.mjs';
import { InlineEdit,StatusSwitch,strategyLabels } from './inline-edit.jsx';
import { ProductImages } from './product-images.jsx';
import { money,number,percent,decimal,Tag,State } from './components.jsx';
const matchLabels={exact:'精准匹配',phrase:'词组匹配',broad:'广泛匹配',negativeExact:'否定精准',negativePhrase:'否定词组',auto:'自动匹配'};
const suggestions={harvest:'收割精准',lower:'评估降价',negative:'评估否定',observe:'继续观察'};
export function PortfolioDetails({data,storeId,t,onEdit}) {
  const rows=(data.portfolios || []).filter(row=>storeId==='all' || row.storeId===storeId);
  return <div className="ads-portfolio-table"><p className="ads-small ads-muted">{t('示例组合及预算，用于页面比对。')}</p><button onClick={()=>onEdit()}>{t("＋ 新建广告组合")}</button><table><thead><tr>{[t("广告组合"),t("店铺"),t("组合预算"),t("关联活动数"),t("花费"),t("状态")].map(label=><th key={label}>{t(label)}</th>)}</tr></thead><tbody>{rows.map(row=>{
    const campaigns=data.campaigns.filter(campaign=>campaign.storeId===row.storeId && campaign.portfolioId===row.id);
    return <tr key={row.id}><td>{row.name} <button onClick={()=>onEdit(row)}>{t("编辑")}</button></td><td>{data.stores.find(store=>store.id===row.storeId)?.name}</td><td>{money(row.budget,row.currency)}</td><td>{campaigns.length}</td><td>{money(campaigns.reduce((sum,campaign)=>sum+campaign.spend,0),row.currency)}</td><td><State status={row.status} t={t}/></td></tr>;
  })}</tbody></table></div>;
}
export function EntityDataTable({data,view,rows,pageRows,metrics,currency,selected,setSelected,t,saveInline,navigate,setDetail,openManage,openEdit,showReview,columnConfig}) {
  const baseColumns=tableColumns(view),columns=(columnConfig?.order||baseColumns.map(c=>c.key)).filter(key=>!columnConfig?.hidden?.includes(key)).map(key=>baseColumns.find(c=>c.key===key)).filter(Boolean),statusColumn=columns.some(column=>column.key==='status');
  const context={totals:metrics,currency,rates:data.rates};
  const inspect=product=>setDetail({kind:'product',row:product});
  const parentLink=(label,target,scope)=><button className="ads-quiet ads-table-link" onClick={()=>navigate(target,scope)}>{label}</button>;
  const format=(value,column,row)=>!Number.isFinite(value)?'—':column.format==='money'?money(value,row.currency || currency):column.format==='percent'?percent(value):column.format==='decimal'?decimal(value):column.format==='hours'?Number(value).toFixed(2)+'h':number(value);
  function cell(row,column) {
    const key=column.key;
    if(column.format==='editable') {
      if(key==='bid' || key==='defaultBid' || key==='budget' || key==='adjustment')return <InlineEdit row={row} field={key} label={t(column.label)} t={t} onSave={saveInline} suggestion={key==='bid'?row.suggestedBid:undefined}/>;
    }
    if(column.format==='suggestion')return Number.isFinite(row.suggestedBid)?<div className="ads-bid-suggestion"><span>{money(row.suggestedBid,row.currency)}</span><small>{money(row.suggestedBid*.8,row.currency)} – {money(row.suggestedBid*1.2,row.currency)}</small><small>{t('示例建议')}</small></div>:<span className="ads-cell-sub">{t('暂无建议')}</span>;
    if(key==='name')return <><button className="ads-quiet ads-table-name" onClick={()=>view==='campaigns'?navigate('adGroups',{storeId:row.storeId,adType:row.adType,campaignId:row.id}):view==='adGroups'?navigate(row.targetingType==='keyword'?'keywords':'targets',{storeId:row.storeId,adType:row.adType,campaignId:row.campaignId,adGroupId:row.id}):setDetail({kind:['ads','products'].includes(view)?'product':'entity',row:['ads','products'].includes(view)?{...row.ownProducts[0],productRole:'我的推广商品'}:row})}>{row.name || row.text}</button><div className="ads-cell-sub">{row.adType} · {data.stores.find(store=>store.id===row.storeId)?.name}</div></>;
    if(key==='status')return ['campaigns','adGroups','keywords','targets','ads'].includes(view)?<StatusSwitch row={row} t={t} onSave={saveInline}/>:<State status={row.status} t={t}/>;
    if(key==='ownImages')return <ProductImages products={row.ownProducts} role={t("我的推广商品")} t={t} onInspect={inspect}/>;
    if(key==='targetImage')return row.targetProduct?<ProductImages products={[row.targetProduct]} role={t("定投目标商品")} t={t} onInspect={inspect}/>:<span className="ads-cell-sub">{t(row.targetKind===t("自动投放")?t("自动匹配，无单一ASIN"):row.targetKind===t("关键词否定")?t("关键词，无商品图片"):row.targetKind===t("受众投放")?t("受众投放，无单一ASIN"):t("类目投放，对应多个商品"))}</span>;
    if(key==='campaign')return row.campaign?parentLink(row.campaign.name,'adGroups',{storeId:row.storeId,adType:row.adType,campaignId:row.campaign.id}):t('跨活动汇总');
    if(key==='group')return row.group?parentLink(row.group.name,row.group.targetingType==='keyword'?'keywords':'targets',{storeId:row.storeId,adType:row.adType,campaignId:row.campaignId,adGroupId:row.group.id}):t('活动级，不属于广告组');
    if(key==='portfolio')return row.portfolio?.name || t('未分配组合');
    if(key==='delivery')return <Tag tone={row.delivery===t("投放中")?'green':'muted'}>{t(row.delivery)}</Tag>;
    if(key==='biddingStrategy')return view==='campaigns' && row.adType==='SP' && row.biddingStrategy!=='unknown'?<InlineEdit row={row} field="biddingStrategy" label={t(column.label)} options={strategyLabels} t={t} onSave={saveInline}/>:row.adType==='SP'?t(strategyLabels[row.campaign?.biddingStrategy] || '未知'):t('按广告类型配置');
    if(key==='targetingType')return t(view==='campaigns'?(row.targetingType==='auto'?'自动投放':'手动投放'):row.targetKind);
    if(key==='matchType')return t(matchLabels[row.matchType] || (row.targetProduct || view==='targets'?'商品匹配，不适用关键词匹配':'不适用'));
    if(key==='level')return t(row.adGroupId?'广告组级':'广告活动级');
    if(key==='matchedTarget')return <span className="ads-table-text">{t(row.matchedTarget)}</span>;
    if(key==='sku' || key==='asin')return row[key] || t('不适用');
    if(key==='suggestion')return <Tag tone={row.suggestion==='negative'?'amber':'blue'}>{t(view==='products'?(row.inventoryDays<14?t("库存偏低"):t("继续观察")):suggestions[row.suggestion] || t("继续观察"))}</Tag>;
    if(key==='actions')return <div className="ads-table-actions">{['campaigns','adGroups'].includes(view)?<button disabled={row.status==='archived'} onClick={()=>showReview('settings',row,view)}>{t("设置")}</button>:view==='negatives'?<button disabled={row.status==='archived'} onClick={()=>showReview('archive',null,view,[row])}>{t("归档")}</button>:view==='targets'?row.targetKind===t("类目投放")&&!data.live?<button disabled={row.status==='archived'} onClick={()=>showReview('category',row)}>{t("编辑类目")}</button>:null:view==='searchTerms'?<><button onClick={()=>openManage('keywords',{campaignId:row.campaignId,groupId:row.adGroupId,lines:row.text})}>{t("添加为关键词")}</button><button onClick={()=>openManage('negatives',{campaignId:row.campaignId,groupId:row.adGroupId,lines:row.text})}>{t("添加为否定词")}</button></>:null}</div>;
    return format(metricValue(row,key,context),column,row);
  }
  function summary(column) {
    if(column.key==='name')return <strong>{t('汇总')} · {rows.length} {t('条记录')}</strong>;
    if(['clickShare','spendShare','salesShare'].includes(column.key)){const field={clickShare:'clicks',spendShare:'spend',salesShare:'sales'}[column.key];return percent(Number.isFinite(metrics[field])&&metrics[field]>0?100:null);}
    if(Object.hasOwn(metrics,column.key))return format(metrics[column.key],column,{currency});
    if(['budget','recommendedBudget','available'].includes(column.key)) {
      const values=rows.map(row=>row[column.key]);if(!values.every(Number.isFinite))return t('不适用');
      const total=rows.reduce((sum,row)=>sum+row[column.key]*(column.key==='available' || row.currency===currency?1:data.rates[row.currency]/data.rates[currency]),0);
      return column.key==='available'?number(total):money(total,currency);
    }
    return <span className="ads-summary-dash">{column.key==='status'?t('全部状态'):column.key==='targetImage' || column.key==='ownImages'?t('示例商品图'): '—'}</span>;
  }
  return <><p className="ads-table-help">{data.live?t("报表按7天归因口径展示；未同步的指标保持未知。"):t('表头按已提供截图整理；占比按当前筛选范围计算，横向滚动查看完整指标。')}</p>
    <div className="ads-table-wrap ads-comparison-wrap"><table className="ads-comparison-table" data-freeze={columnConfig?.freeze ?? true} data-view={view} data-status-column={statusColumn} aria-label={t('广告数据对照表')}><thead><tr><th className="ads-check-col"><input type="checkbox" aria-label={t('选择全部记录')} checked={pageRows.length>0 && pageRows.every(row=>selected.has(row.id))} onChange={event=>setSelected(event.target.checked?new Set(pageRows.map(row=>row.id)):new Set())}/></th>{columns.map(column=><th key={column.key} data-key={column.key} className={column.format?'ads-num':undefined} title={t(column.label)}>{t(column.label)}</th>)}</tr></thead>
    <tbody><tr className="ads-summary-row"><td className="ads-check-col"/>{columns.map(column=><td key={column.key} data-key={column.key} className={column.format?'ads-num':undefined}>{summary(column)}</td>)}</tr>
      {pageRows.map(source=>{const row=projectTableRow(data,source,view);return <tr key={row.storeId+'/'+row.id} data-row-id={row.id} data-selected={selected.has(row.id)}><td className="ads-check-col"><input type="checkbox" aria-label={row.name || row.text} checked={selected.has(row.id)} onChange={()=>setSelected(old=>{const next=new Set(old);next.has(row.id)?next.delete(row.id):next.add(row.id);return next;})}/></td>{columns.map(column=><td key={column.key} data-key={column.key} className={column.format?'ads-num':undefined}>{cell(row,column)}</td>)}</tr>;})}
    </tbody></table></div></>;
}
