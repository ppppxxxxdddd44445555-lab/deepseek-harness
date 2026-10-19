const id = () => crypto.randomUUID();
const fail = code => { throw Error(code); };
const amount = value => typeof value === 'number' && Number.isFinite(value) && value >= .01 && value <= 1000000;
const title = value => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 128;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const zero = { spend: 0, sales: 0, totalSales: 0, directSales: 0, directOrders: 0, impressions: 0, clicks: 0, orders: 0 };
const strategies = ['fixed', 'down', 'upDown'];
const automatic = ['紧密匹配', '宽泛匹配', '同类商品', '关联商品'];

export function applyManagement(source, args, operator) {
  const data = structuredClone(source), created = [];
  const insert = (type, row) => { data[type].push(row); created.push({ type, row }); return row; };
  const campaignFor = campaignId => {
    const row = data.campaigns.find(row => row.id === campaignId && row.storeId === args.storeId);
    if (!row || row.adType !== 'SP' || row.status === 'archived') fail('INVALID_CAMPAIGN'); return row;
  };
  const groupFor = groupId => {
    const row = data.adGroups.find(row => row.id === groupId && row.storeId === args.storeId);
    if (!row || row.status === 'archived') fail('INVALID_GROUP'); campaignFor(row.campaignId); return row;
  };
  const baseFor = (campaign, group) => ({ id: id(), storeId: campaign.storeId, adType: 'SP', campaignId: campaign.id,
    ...(group ? { adGroupId: group.id } : {}), currency: campaign.currency, status: 'enabled', version: 1, ...zero });
  const log = (row, type, field, before, after) => data.logs.push({ id: id(), source: 'dsh', simulated: true, origin: 'DSH',
    storeId: row.storeId, adType: row.adType, campaignId: type === 'campaigns' ? row.id : row.campaignId,
    adGroupId: type === 'adGroups' ? row.id : row.adGroupId, entityId: row.id, entityType: type, entityName: row.name || row.text,
    field, before, after, versionAfter: (row.version || 0) + 1, currency: row.currency, occurredAt: new Date().toISOString(), actor: operator, method: 'manual', status: 'success' });
  const products = (campaign, group, productIds) => {
    if (!Array.isArray(productIds) || !productIds.length) fail('INVALID_PRODUCTS');
    for (const productId of new Set(productIds)) {
      const product = source.ads.find(row => row.id === productId && row.storeId === campaign.storeId) || source.catalog?.find(row => row.owner === 'advertiser' && row.storeId === campaign.storeId && ('catalog:'+row.storeId+':'+row.sku) === productId);
      if (!product) fail('INVALID_PRODUCTS');
      if (data.ads.some(row => row.adGroupId === group.id && row.storeId === campaign.storeId && row.sku === product.sku)) fail('DUPLICATE_PRODUCT');
      insert('ads', { ...product, ...baseFor(campaign, group), status: group.status });
    }
  };
  const targets = (campaign, group, kind, lines, matchType, bid, negative = false) => {
    if (!Array.isArray(lines) || !lines.length || lines.length > 500 || !lines.every(title)) fail('INVALID_TARGETS');
    if (!['keyword', 'product'].includes(kind)) fail('INVALID_TARGETS');
    if (kind === 'product' && !lines.every(text => /^[A-Z0-9]{10}$/i.test(text.trim()))) fail('INVALID_ASIN');
    if (!negative && !amount(bid)) fail('INVALID_BID');
    if (kind === 'keyword' && !(negative ? ['negativeExact', 'negativePhrase'] : ['exact', 'phrase', 'broad']).includes(matchType)) fail('INVALID_MATCH');
    if (!negative && (campaign.targetingType !== 'manual' || group.targetingType !== kind)) fail('INVALID_TARGETING');
    const type = negative ? 'negatives' : kind === 'keyword' ? 'keywords' : 'targets';
    for (const line of lines) {
      const text = kind === 'product' ? line.trim().toUpperCase() : line.trim();
      const expression = kind === 'product' ? 'ASIN · ' + text : text;
      if (data[type].some(row => row.storeId === campaign.storeId && row.campaignId === campaign.id && row.adGroupId === group?.id && row.text?.toLowerCase() === expression.toLowerCase() && row.matchType === (kind === 'keyword' ? matchType : undefined) && row.status !== 'archived')) fail('DUPLICATE_TARGET');
      insert(type, { ...baseFor(campaign, group), text: expression, name: expression,
        ...(kind === 'keyword' ? { matchType } : { targetKind: 'product' }), ...(!negative ? { bid } : {}) });
    }
  };
  const makeGroup = (campaign, name, bid, kind, status = 'enabled') => {
    if (!title(name) || !amount(bid) || !['keyword', 'product'].includes(kind)) fail('INVALID_GROUP');
    const group = insert('adGroups', { ...baseFor(campaign), name: name.trim(), defaultBid: bid,
      targetingType: campaign.targetingType === 'auto' ? 'product' : kind, status });
    if (campaign.targetingType === 'auto') automatic.forEach(text => insert('targets', { ...baseFor(campaign, group), text, name: text, bid, status }));
    return group;
  };
  let result = { mode: 'demo', simulated: true };
  if (args.operation === 'rollback') {
    const original=data.logs.find(row=>row.id===args.logId && row.source==='dsh');
    const reversible=['budget','bid','defaultBid','adjustment','biddingStrategy','name','startDate','endDate','portfolioId','status'];
    if(!original || !original.simulated || !original.entityType || !reversible.includes(original.field) || original.rollbackOf || original.field==='status' && original.after==='archived') fail('ROLLBACK_UNAVAILABLE');
    if(data.logs.some(row=>row.rollbackOf===original.id)) fail('ROLLBACK_UNAVAILABLE');
    const row=data[original.entityType]?.find(row=>row.storeId===original.storeId && row.id===original.entityId);
    if(!row || row.status==='archived' || row.version!==original.versionAfter || JSON.stringify(row[original.field])!==JSON.stringify(original.after)) fail('ROLLBACK_CONFLICT');
    log(row,original.entityType,original.field,row[original.field],original.before);
    data.logs.at(-1).rollbackOf=original.id;row[original.field]=original.before;row.version=(row.version||0)+1;
  } else if (args.operation === 'settings') {
    if(!['campaigns','adGroups','portfolios'].includes(args.entityType)) fail('INVALID_SETTINGS');
    let row=data[args.entityType].find(row=>row.id===args.id && row.storeId===args.storeId);
    if(args.entityType==='portfolios' && !args.id){const store=data.stores.find(row=>row.id===args.storeId);if(!store)fail('INVALID_STORE');row=insert('portfolios',{id:id(),storeId:store.id,currency:store.currency,status:'enabled',version:0});}
    if(!row || row.status==='archived') fail('INVALID_SETTINGS');
    if(args.id && (row.version||0)!==args.version) fail('STALE_DRAFT');
    const allowed={campaigns:['name','startDate','endDate','portfolioId'],adGroups:['name'],portfolios:['name','budget']}[args.entityType];
    if(!args.values || !title(args.values.name) || Object.keys(args.values).some(key=>!allowed.includes(key)))fail('INVALID_SETTINGS');
    if(args.entityType==='campaigns' && (!date(args.values.startDate) || args.values.endDate && (!date(args.values.endDate)||args.values.endDate<args.values.startDate) || args.values.portfolioId && !data.portfolios.some(p=>p.id===args.values.portfolioId && p.storeId===row.storeId)))fail('INVALID_SETTINGS');
    if(args.entityType==='portfolios' && !amount(args.values.budget))fail('INVALID_BUDGET');
    for(const [field,value] of Object.entries(args.values)){if(row[field]!==value){log(row,args.entityType,field,row[field]??'',value);row[field]=value;}}
    row.version=(row.version||0)+1;
  } else if(args.operation==='strategy') {
    data.strategies??=[];
    if(!title(args.name)||!data.stores.some(row=>row.id===args.storeId)||!args.campaignIds?.length||!args.campaignIds.every(key=>data.campaigns.some(row=>row.id===key&&row.storeId===args.storeId&&row.adType==='SP'&&row.status!=='archived'))||!Array.isArray(args.weekdays)||!args.weekdays.length||!args.weekdays.every(day=>Number.isInteger(day)&&day>=0&&day<=6)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(args.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(args.end)||args.start===args.end||!['bid','budget'].includes(args.field)||!Number.isFinite(args.percent)||args.percent < -99||args.percent>900)fail('INVALID_STRATEGY');
    try{new Intl.DateTimeFormat('en',{timeZone:args.timeZone});}catch(error){fail('INVALID_TIMEZONE');}
    const existing=data.strategies.find(row=>row.id===args.id);if(args.id && (!existing || existing.version!==args.version))fail('STALE_DRAFT');
    const value={id:args.id||id(),name:args.name,storeId:args.storeId,campaignIds:args.campaignIds,weekdays:args.weekdays,start:args.start,end:args.end,timeZone:args.timeZone,field:args.field,percent:args.percent,enabled:!!args.enabled,version:(existing?.version||0)+1};
    if(existing)Object.assign(existing,value);else data.strategies.push(value);
    data.logs.push({id:id(),source:'dsh',simulated:true,origin:'DSH',storeId:args.storeId,entityType:'strategies',entityId:value.id,entityName:value.name,field:'strategy',before:existing?'修改策略':'—',after:'已保存演示策略（未执行）',actor:operator,method:'manual',status:'success',occurredAt:new Date().toISOString()});
  } else if(args.operation==='category') {
    const group=groupFor(args.groupId),campaign=campaignFor(group.campaignId);
    if(campaign.targetingType!=='manual'||group.targetingType!=='product'||!['运动水壶','保温杯','家居收纳盒'].includes(args.category)||!amount(args.bid)||!Number.isFinite(args.minPrice)||!Number.isFinite(args.maxPrice)||args.minPrice<0||args.maxPrice<args.minPrice||!Number.isFinite(args.minRating)||args.minRating<0||args.minRating>5)fail('INVALID_CATEGORY');
    const value={...baseFor(campaign,group),text:'类目 · '+args.category,name:'类目 · '+args.category,bid:args.bid,category:args.category,minPrice:args.minPrice,maxPrice:args.maxPrice,minRating:args.minRating};
    if(args.id){const row=data.targets.find(row=>row.id===args.id&&row.storeId===campaign.storeId);if(!row||row.status==='archived'||(row.version||0)!==(args.version||0))fail('STALE_DRAFT');Object.assign(row,{text:value.text,name:value.name,bid:args.bid,category:args.category,minPrice:args.minPrice,maxPrice:args.maxPrice,minRating:args.minRating,version:(row.version||0)+1});log(row,'targets','category','类目设置','已更新');}
    else insert('targets',value);
  } else if(args.operation==='multiNegatives') {
    if(!Array.isArray(args.destinations)||!args.destinations.length||args.destinations.length>100)fail('INVALID_DESTINATIONS');
    for(const destination of args.destinations){
      const outcome=applyManagement(data,{...args,...destination,operation:'negatives'},operator);
      Object.assign(data,outcome.data);
    }
  } else if (args.operation === 'campaign') {
    const store = data.stores.find(row => row.id === args.storeId);
    if (!store || !title(args.name) || !amount(args.budget) || !['manual', 'auto'].includes(args.targetingType) || !['enabled', 'paused'].includes(args.status)
      || !strategies.includes(args.biddingStrategy) || !date(args.startDate) || (args.endDate && (!date(args.endDate) || args.endDate < args.startDate))
      || !Array.isArray(args.adjustments) || args.adjustments.length !== 3 || !args.adjustments.every(value => Number.isInteger(value) && value >= 0 && value <= 900)) fail('INVALID_CAMPAIGN');
    const campaign = insert('campaigns', { id: id(), storeId: store.id, adType: 'SP', currency: store.currency, name: args.name.trim(),
      budget: args.budget, targetingType: args.targetingType, biddingStrategy: args.biddingStrategy, status: args.status,
      startDate: args.startDate, endDate: args.endDate, version: 1, ...zero });
    const group = makeGroup(campaign, args.groupName, args.bid, args.targetKind, args.status);
    products(campaign, group, args.productIds);
    if (args.targetingType === 'manual') targets(campaign, group, args.targetKind, args.lines, args.matchType, args.bid);
    ['搜索结果顶部', '搜索结果其余位置', '商品页面'].forEach((name, index) => insert('placements', { ...baseFor(campaign), name, adjustment: args.adjustments[index] }));
    result = { ...result, campaignId: campaign.id, storeId: store.id, groupId: group.id };
  } else if (args.operation === 'group') {
    const campaign = campaignFor(args.campaignId), group = makeGroup(campaign, args.name, args.bid, args.targetKind);
    result = { ...result, campaignId: campaign.id, groupId: group.id, storeId: campaign.storeId };
  } else if (args.operation === 'products') {
    const group = groupFor(args.groupId); products(campaignFor(group.campaignId), group, args.productIds);
    result.groupId = group.id;
  } else if (['keywords', 'targets', 'negatives'].includes(args.operation)) {
    const group = args.groupId ? groupFor(args.groupId) : undefined;
    const campaign = campaignFor(group?.campaignId || args.campaignId);
    if (args.campaignId && group && group.campaignId !== args.campaignId) fail('INVALID_GROUP');
    if (args.operation !== 'negatives' && !group) fail('INVALID_GROUP');
    targets(campaign, group, args.operation === 'keywords' ? 'keyword' : args.operation === 'targets' ? 'product' : args.targetKind,
      args.lines, args.matchType, args.bid, args.operation === 'negatives');
  } else if (args.operation === 'copy') {
    const original = campaignFor(args.campaignId);
    if (!title(args.name) || !amount(args.budget)) fail('INVALID_CAMPAIGN');
    const campaign = insert('campaigns', { ...original, id: id(), name: args.name.trim(), budget: args.budget, status: 'paused', version: 1, ...zero });
    const groups = new Map();
    for (const group of source.adGroups.filter(row => row.campaignId === original.id && row.storeId === original.storeId)) {
      const copied = insert('adGroups', { ...group, id: id(), campaignId: campaign.id, status: 'paused', version: 1, ...zero }); groups.set(group.id, copied.id);
    }
    for (const type of ['ads', 'keywords', 'targets', 'negatives', 'placements']) for (const row of source[type].filter(row => row.campaignId === original.id && row.storeId === original.storeId)) {
      insert(type, { ...row, id: id(), campaignId: campaign.id, ...(row.adGroupId ? { adGroupId: groups.get(row.adGroupId) } : {}), status: 'paused', version: 1, ...zero });
    }
    result = { ...result, campaignId: campaign.id, storeId: campaign.storeId };
  } else if (args.operation === 'bulk') {
    const fields = { campaigns: ['budget', 'status'], adGroups: ['defaultBid', 'status'], keywords: ['bid', 'status'], targets: ['bid', 'status'], ads: ['status'], negatives: ['status'] };
    if (!Object.hasOwn(fields, args.entityType) || !fields[args.entityType].includes(args.field) || !Array.isArray(args.rows) || !args.rows.length) fail('INVALID_BULK');
    if (args.field === 'status' && !['enabled', 'paused', 'archived'].includes(args.value)) fail('INVALID_STATUS');
    if (args.field !== 'status' && !['percentUp', 'percentDown'].includes(args.mode)) {
      const currencies = new Set(args.rows.map(selected => data[args.entityType].find(row => row.id === selected.id && row.storeId === selected.storeId)?.currency));
      if (currencies.size > 1) fail('INVALID_CURRENCY');
    }
    const seen = new Set();
    for (const selected of args.rows) {
      const key = selected.storeId + '/' + selected.id; if (seen.has(key)) fail('INVALID_BULK'); seen.add(key);
      const row = data[args.entityType].find(row => row.id === selected.id && row.storeId === selected.storeId);
      if (!row || row.status === 'archived' || row[args.field] !== selected.before) fail('STALE_DRAFT');
      let next = args.value;
      if (args.field !== 'status') {
        if (!Number.isFinite(args.value)) fail('INVALID_VALUE');
        if (args.mode === 'add') next = row[args.field] + args.value;
        else if (args.mode === 'subtract') next = row[args.field] - args.value;
        else if (args.mode === 'percentUp') next = row[args.field] * (1 + args.value / 100);
        else if (args.mode === 'percentDown') next = row[args.field] * (1 - args.value / 100);
        else if (args.mode !== 'set') fail('INVALID_MODE');
        next = Math.round((next + Number.EPSILON) * 100) / 100;
        if (!amount(next) || args.value < 0) fail('INVALID_VALUE');
      }
      log(row, args.entityType, args.field, row[args.field], next); row[args.field] = next; row.version = (row.version || 0) + 1;
    }
    result.count = seen.size;
  } else fail('INVALID_OPERATION');
  for (const { type, row } of created) log(row, type, 'create', '—', row.name || row.text);
  result.count ??= created.length;
  return { data, result };
}
