const column = (key,label,format) => ({key,label,format});
export const metricColumns = [column('impressions','曝光量','count'),column('clicks','点击','count'),column('clickShare','点击%','percent'),
  column('ctr','CTR','percent'),column('cpc','CPC','money'),column('spend','花费','money'),column('spendShare','花费%','percent'),
  column('sales','广告销售额','money'),column('salesShare','广告销售额%','percent'),column('directSales','直接销售额','money'),
  column('acos','ACoS','percent'),column('orders','广告订单','count'),column('directOrders','直接订单','count'),column('cvr','CVR','percent'),column('roas','ROAS','decimal')];
export function tableColumns(view) {
  const status=column('status','状态'),name=label=>column('name',label),campaign=column('campaign','广告活动'),group=column('group','广告组'),
    own=column('ownImages','我的推广商品（图片）'),portfolio=column('portfolio','广告组合'),delivery=column('delivery','投放状态'),
    strategy=column('biddingStrategy','广告活动竞价策略'),bid=column('bid','竞价','editable'),match=column('matchType','匹配方式'),suggested=column('suggestedBid','建议竞价','suggestion');
  const byView={
    campaigns:[status,column('targetingType','投放方式'),name('广告活动'),delivery,strategy,portfolio,column('budget','日预算','editable'),column('recommendedBudget','建议预算','money'),column('budgetHours','预算耗尽时长','hours')],
    adGroups:[status,name('广告组'),campaign,own,delivery,column('targetingType','投放类型'),column('defaultBid','默认竞价','editable')],
    ads:[status,own,name('推广商品'),column('sku','SKU'),column('asin','ASIN'),group,campaign,delivery],
    keywords:[status,name('关键词'),group,delivery,match,bid,suggested,own,campaign,portfolio],
    targets:[status,column('targetImage','定投目标商品（图片）'),name('投放对象'),own,group,delivery,column('targetingType','投放类型'),bid,suggested,campaign,portfolio],
    negatives:[name('否定对象'),column('targetImage','否定商品（图片）'),column('targetingType','否定类型'),match,column('level','作用层级'),group,campaign,status],
    searchTerms:[name('搜索词'),own,column('matchedTarget','匹配投放'),match,group,campaign],
    placements:[name('广告位'),portfolio,campaign,strategy,column('adjustment','竞价调整','editable')],
    products:[own,name('商品'),column('sku','SKU'),column('asin','ASIN'),delivery,column('campaignCount','关联活动数','count')],
  };
  if(!byView[view])return [];
  const columns=[...byView[view]];
  if(view!=='negatives')columns.push(...metricColumns);
  if(view==='products')columns.push(column('available','可售库存','count'),column('inventoryDays','库存天数','decimal'),column('breakEvenAcos','盈亏平衡ACOS','percent'));
  if(['searchTerms','products'].includes(view))columns.push(column('suggestion','建议'));
  if(['campaigns','adGroups','targets','negatives','searchTerms'].includes(view))columns.push(column('actions','操作'));return columns;
}
export function projectTableRow(data,row,view) {
  const campaign=data.campaigns.find(item=>item.storeId===row.storeId && item.id===(view==='campaigns'?row.id:row.campaignId));
  const group=data.adGroups.find(item=>item.storeId===row.storeId && item.id===(view==='adGroups'?row.id:row.adGroupId));
  const ads=data.ads.filter(ad=>ad.storeId===row.storeId && (view==='ads'?ad.id===row.id:view==='products'?row.sourceAds?.includes(ad.id):
    group?ad.adGroupId===group.id:campaign?ad.campaignId===campaign.id:false));
  const ownProducts=[...new Map(ads.map(ad=>{
    const catalog=data.catalog?.find(item=>item.storeId===ad.storeId && item.asin===ad.asin && item.owner==='advertiser');
    const product={...catalog,...ad,imageKey:ad.imageKey || catalog?.imageKey};return [ad.sku || ad.asin,product];
  })).values()];
  const asin=['targets','negatives'].includes(view)?row.text?.match(/(?:^|ASIN\s*[·:]\s*)([A-Z0-9]{10})$/i)?.[1]?.toUpperCase():null;
  const targetProduct=asin?(data.catalog?.find(item=>item.asin===asin && (!item.storeId || item.storeId===row.storeId)) || {asin,name:row.text}):null;
  const portfolio=data.portfolios?.find(item=>item.id===campaign?.portfolioId && item.storeId===row.storeId);
  const delivery=row.status==='archived'?'已归档':row.status==='paused'?'已暂停':campaign?.status==='archived'?'活动已归档':campaign?.status==='paused'?'广告活动已暂停':group?.status==='archived'?'广告组已归档':group?.status==='paused'?'广告组已暂停':'投放中';
  return {...row,currency:row.currency || campaign?.currency,ownProducts,targetProduct,campaign,group,portfolio,delivery,
    campaignCount:new Set(ads.map(ad=>ad.campaignId)).size,inventoryDays:row.dailyUnits?row.available/row.dailyUnits:null,
    targetKind:campaign?.targetingType==='auto'?'自动投放':view==='negatives'?(targetProduct?'商品否定':'关键词否定'):view==='targets'?(targetProduct?'ASIN定投':row.adType==='SD' && row.text?.includes('再营销')?'受众投放':'类目投放'):group?.targetingType==='product'?'商品投放':campaign?.targetingType==='auto'?'自动投放':'关键词投放',
    matchedTarget:row.matchedTarget || data.keywords.find(item=>item.storeId===row.storeId && item.adGroupId===row.adGroupId && item.text===row.text)?.text || (campaign?.targetingType==='auto'?'紧密匹配':'关联投放待补充')};
}
export function metricValue(row,key,{totals,currency,rates}) {
  const share={clickShare:['clicks',false],spendShare:['spend',true],salesShare:['sales',true]}[key];
  if(share){const [field,monetary]=share,denominator=totals[field];if(!denominator || !Number.isFinite(row[field]))return null;
    const factor=monetary && row.currency!==currency?rates[row.currency]/rates[currency]:1;return row[field]*factor/denominator*100;}
  return Number.isFinite(row[key])?row[key]:null;
}
export function tableExportRows(data,rows,view,context,t=value=>value) {
  const columns=tableColumns(view).filter(column=>column.key!=='actions');
  const records=rows.map(source=>{const row=projectTableRow(data,source,view);return columns.map(column=>{
    const key=column.key;
    if(key==='name')return row.name || row.text;
    if(key==='ownImages')return row.ownProducts.map(product=>product.asin+' / '+product.sku).join(' | ');
    if(key==='targetImage')return row.targetProduct?.asin || t('不适用');
    if(key==='campaign')return row.campaign?.name || t('跨活动汇总');
    if(key==='group')return row.group?.name || t('活动级，不属于广告组');
    if(key==='portfolio')return row.portfolio?.name || t('未分配组合');
    if(key==='status')return t({enabled:'投放中',paused:'已暂停',archived:'已归档'}[row.status] || '未知');
    if(key==='delivery')return t(row.delivery);
    if(key==='level')return t(row.adGroupId?'广告组级':'广告活动级');
    if(key==='targetingType')return t(view==='campaigns'?(row.targetingType==='auto'?'自动投放':'手动投放'):row.targetKind);
    if(key==='biddingStrategy')return row.adType==='SP'?t({fixed:'固定竞价',down:'动态竞价-只降低',upDown:'动态竞价-提高和降低'}[row.biddingStrategy || row.campaign?.biddingStrategy] || '未知'):t('按广告类型配置');
    if(key==='matchType')return t({exact:'精准匹配',phrase:'词组匹配',broad:'广泛匹配',auto:'自动匹配',negativeExact:'否定精准',negativePhrase:'否定词组'}[row.matchType] || '不适用');
    if(key==='matchedTarget')return t(row.matchedTarget);
    if(key==='suggestion')return t({harvest:'收割精准',lower:'评估降价',negative:'评估否定',observe:'继续观察'}[row.suggestion] || '继续观察');
    if(key==='sku' || key==='asin')return row[key];
    return metricValue(row,key,context);
  });});
  return {headers:[t('店铺'),t('币种'),...columns.map(column=>t(column.label))],records:records.map((record,index)=>[data.stores.find(store=>store.id===rows[index].storeId)?.name,rows[index].currency,...record])};
}
