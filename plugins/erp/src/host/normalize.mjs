/** Shared report/page validation. Missing measurements stay null, including stock quantities. */
export const RESOURCES = Object.freeze(['products', 'orders', 'fba']);
export function dataError(code, message) { return Object.assign(new Error(message), { code }); }
export const headerKey = value => String(value ?? '').toLowerCase().replace(/[\s_\-\/：:()（）]/g, '');
const aliases = {
  sku: ['sku', 'seller-sku', 'sellerSku', 'merchant-sku', '卖家SKU', '品名/SKU'],
  asin: ['asin', 'asin1', 'product-id', 'ASIN'], fnsku: ['fnsku'],
  name: ['name', 'item-name', 'product-name', 'Product name', '产品名称', '商品名称', '品名'],
  imageUrl: ['imageUrl','image-url','main-image-url','product-image','图片地址'],
  model:['model','model-number','型号'],unit:['unit','单位'],material:['material','材质'],attribute:['attribute','库存属性','属性'],
  status: ['status', 'listing-status', 'order-status', 'Order status', '状态'],
  currency: ['currency', 'currency-code', '币种'],
  price: ['price', 'your-price', 'listing-price', '售价', '单价'],
  orderId: ['orderId', 'amazon-order-id', 'order-id', 'platform-order-id', '平台单号', '订单号'],
  ordered: ['ordered', 'purchase-date', 'order-date', 'Order date', '订购时间', '订单时间'],
  amount: ['amount', 'order-total', 'order-amount', '订单金额'],
  fulfilment: ['fulfilment', 'fulfillment', 'fulfillment-channel', '发货类型'],
  qty: ['qty', 'quantity', '数量'], itemPrice: ['item-price', 'itemPrice'],
  available: ['available', 'afn-fulfillable-quantity', 'Available', '可用量', 'FBA可售'],
  reserved: ['reserved', 'afn-reserved-quantity', '锁定量', 'FBA预留'],
  unfulfillable: ['unfulfillable', 'afn-unsellable-quantity', '不可售', 'FBA不可售'],
  inbound: ['inbound', 'Inbound', '在途', '入库量'],
  quantity: ['quantity', 'afn-total-quantity', 'FBA总库存', '总量'],
  pending:['pending','reserved-customerorders','reserved-customer-orders','待发货'],
  recipientName:['recipient-name','buyer-name','收件人'],recipientPhone:['ship-phone-number','buyer-phone-number','联系电话'],recipientEmail:['buyer-email','电子邮箱'],recipientCity:['ship-city','收件城市'],recipientCountry:['ship-country','收件国家'],recipientState:['ship-state','州省'],recipientPostal:['ship-postal-code','邮编'],recipientAddress:['ship-address-1','详细地址'],
  tracking:['tracking','tracking-number','物流单号'],carrier:['carrier','carrier-name','承运商'],buyerMessage:['buyer-message','买家留言'],paymentStatus:['payment-status','付款状态'],taxCollected:['tax-collected','代收税额'],refund:['refund','refund-amount','退款金额'],
};
export function mappedRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) throw dataError('IMPORT_INVALID', '记录必须是字段对象');
  const keys = new Map(Object.keys(record).map(key => [headerKey(key), key]));
  const get = field => {
    let empty;
    for (const alias of aliases[field] ?? [field]) { const key = keys.get(headerKey(alias)); if (key !== undefined) { const value = record[key]; if (value !== '' && value !== null && value !== undefined) return value; empty = value; } }
    return empty;
    return undefined;
  };
  return { get, keys };
}
function string(value) { return value == null ? '' : String(value).trim(); }
function numeric(value, label, { integer = false, positive = false } = {}) {
  if (value === null || value === undefined || string(value) === '' || /^(?:--?|n\/a|not available|暂无数据)$/i.test(string(value))) return null;
  const source = string(value).replace(/^\$\s*/, '').replace(/\s*USD$/i, '');
  if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(source)) throw dataError('IMPORT_INVALID', `${label}必须是非负数字，收到 ${string(value).slice(0, 60)}`);
  const number = Number(source.replaceAll(',', ''));
  if (!Number.isFinite(number) || number > Number.MAX_SAFE_INTEGER || (integer && !Number.isInteger(number)) || (positive && number <= 0)) throw dataError('IMPORT_INVALID', `${label}数量无效`);
  return number;
}
function currency(get) {
  const value = string(get('currency')).toUpperCase();
  if (value && value !== 'USD') throw dataError('IMPORT_INVALID', '美国站数据币种必须为 USD');
  return 'USD';
}
function dateValue(value, label) {
  const text = string(value);
  if (!text || !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(text) || !Number.isFinite(Date.parse(text))) throw dataError('IMPORT_INVALID', `${label}必须是有效 ISO 日期，例如 2026-10-01`);
  const prefix = text.slice(0, 10); const exact = new Date(`${prefix}T00:00:00Z`).toISOString().slice(0, 10);
  if (exact !== prefix) throw dataError('IMPORT_INVALID', `${label}日期无效`);
  return text;
}
export function validateContext({ resource, storeId, marketplace = 'US', range }) {
  if (!RESOURCES.includes(resource)) throw dataError('IMPORT_INVALID', '仅支持 products、orders、fba 数据');
  if (!string(storeId) || string(storeId).length > 160 || /[\r\n\0]/.test(storeId)) throw dataError('IMPORT_INVALID', '请选择有效店铺');
  if (marketplace !== 'US') throw dataError('WRONG_MARKETPLACE', '当前插件仅同步亚马逊美国站');
  if (range) {
    if (!range.start || !range.end) throw dataError('IMPORT_INVALID', '时间范围必须同时提供开始和结束日期');
    dateValue(range.start, '开始时间'); dateValue(range.end, '结束时间');
    if (range.start.slice(0, 10) > range.end.slice(0, 10)) throw dataError('IMPORT_INVALID', '开始时间不能晚于结束时间');
  }
}
function stableId(storeId, resource, identity) { return `${storeId}:${resource}:${identity}`; }
function sumKnown(values) { return values.some(value => value === null) ? null : values.reduce((total, value) => total + value, 0); }
function unique(rows, key, label) {
  const result = new Map();
  for (const row of rows) {
    const id = key(row); const previous = result.get(id);
    if (previous && JSON.stringify(previous) !== JSON.stringify(row)) throw dataError('IMPORT_INVALID', `${label} ${id} 存在冲突的重复记录`);
    result.set(id, row);
  }
  return [...result.values()];
}
export function hasSupportedHeaders(resource, headers) {
  const keys = new Set(headers.map(headerKey));
  const includes = field => aliases[field].some(alias => keys.has(headerKey(alias)));
  if (resource === 'products') return includes('sku') && (includes('name') || includes('asin') || includes('price'));
  if (resource === 'orders') return includes('orderId') && includes('ordered') && includes('qty') && (includes('sku') || includes('asin'));
  return includes('sku') && ['available', 'reserved', 'unfulfillable', 'inbound', 'quantity'].some(includes);
}
export function normalizeRows(resource, records, context = {}) {
  const { storeId, marketplace = 'US', range } = context;
  validateContext({ resource, storeId, marketplace, range });
  if (!Array.isArray(records)) throw dataError('IMPORT_INVALID', '数据必须是记录数组');
  if (records.length > 200000) throw dataError('IMPORT_INVALID', '单次数据量超过 200000 条，请分批导入');
  const rawOrders = [];
  const rows = records.map((record, index) => {
    try {
      const { get, keys } = mappedRecord(record);
      if (record.storeId && String(record.storeId) !== storeId) throw dataError('IMPORT_INVALID', '记录店铺与所选店铺不一致');
      if (record.marketplace && record.marketplace !== 'US') throw dataError('WRONG_MARKETPLACE', '记录属于非美国站');
      const sku = string(get('sku')); const asin = string(get('asin')); const fnsku = string(get('fnsku'));
      const shared = { storeId, marketplace: 'US', currency: currency(get) };
      if (resource === 'products') {
        if (!sku) throw dataError('IMPORT_INVALID', '产品缺少 seller-sku / SKU');
        const extra={};for(const key of ['model','unit','material','attribute']){const v=string(get(key));if(v)extra[key]=v;}
        const imageUrl=string(get('imageUrl'));if(imageUrl){let url;try{url=new URL(imageUrl);}catch{throw dataError('IMPORT_INVALID','图片地址无效');}if(url.protocol!=='https:')throw dataError('IMPORT_INVALID','图片地址必须使用HTTPS');extra.imageUrl=imageUrl;}
        return { id: stableId(storeId, resource, sku), ...shared, sku, sellerSku: sku, asin, fnsku, name: string(get('name')), status: string(get('status')), price: numeric(get('price'), '售价'),...extra };
      }
      if (resource === 'fba') {
        if (!sku) throw dataError('IMPORT_INVALID', 'FBA 缺少 SKU');
        let inbound = numeric(get('inbound'), '在途数量', { integer: true });
        const inboundParts = ['afn-inbound-working-quantity', 'afn-inbound-shipped-quantity', 'afn-inbound-receiving-quantity'];
        if (inbound === null && inboundParts.every(key => keys.has(headerKey(key)))) inbound = sumKnown(inboundParts.map(key => numeric(get(key), '在途数量', { integer: true })));
        const extra={pending:numeric(get('pending'),'待发货',{integer:true}),inboundWorking:numeric(get(inboundParts[0]),'计划补货',{integer:true}),inboundShipped:numeric(get(inboundParts[1]),'补货在途',{integer:true}),inboundReceiving:numeric(get(inboundParts[2]),'补货接收中',{integer:true})};
        return { id: stableId(storeId, resource, `${sku}${fnsku ? `:${fnsku}` : ''}`), ...shared, sku, asin, fnsku, name: string(get('name')), available: numeric(get('available'), '可售数量', { integer: true }), reserved: numeric(get('reserved'), '锁定数量', { integer: true }), unfulfillable: numeric(get('unfulfillable'), '不可售数量', { integer: true }), inbound, quantity: numeric(get('quantity'), '总数量', { integer: true }),...extra };
      }
      const orderId = string(get('orderId')); if (!orderId) throw dataError('IMPORT_INVALID', '订单缺少 amazon-order-id / 订单号');
      const ordered = dateValue(get('ordered'), '订单时间');
      if (range && (ordered.slice(0, 10) < range.start.slice(0, 10) || ordered.slice(0, 10) > range.end.slice(0, 10))) throw dataError('IMPORT_INVALID', '订单超出指定同步时间范围');
      const fulfilmentSource = string(get('fulfilment'));
      const fulfilment = /^(?:amazon|afn|fba)$/i.test(fulfilmentSource) ? 'FBA' : /^(?:merchant|mfn|fbm)$/i.test(fulfilmentSource) ? 'FBM' : fulfilmentSource;
      const items = Array.isArray(record.items) ? record.items.map(item => {
        const map = mappedRecord(item); const itemSku = string(map.get('sku')); const itemAsin = string(map.get('asin')); const qty = numeric(map.get('qty'), '商品数量', { integer: true, positive: true });
        if ((!itemSku && !itemAsin) || qty === null) throw dataError('IMPORT_INVALID', '订单商品缺少 SKU/ASIN 或数量');
        return { sku: itemSku, asin: itemAsin, qty, price: numeric(map.get('price'), '商品金额'), name: string(map.get('name')) };
      }) : (() => {
        const qty = numeric(get('qty'), '商品数量', { integer: true, positive: true });
        if ((!sku && !asin) || qty === null) throw dataError('IMPORT_INVALID', '订单商品缺少 SKU/ASIN 或数量');
        const extendedPrice = numeric(get('itemPrice'), '商品行金额');
        const unitPrice = extendedPrice === null ? numeric(get('price'), '商品单价') : extendedPrice / qty;
        return [{ sku, asin, qty, price: unitPrice, name: string(get('name')) }];
      })();
      if (!items.length) throw dataError('IMPORT_INVALID', '订单商品列表不能为空');
      const explicitTotal = numeric(get('amount'), '订单金额');
      const itemSubtotal = sumKnown(items.map(item => item.price === null ? null : item.price * item.qty));
      let lineTotal = null;
      if (!Array.isArray(record.items) && itemSubtotal !== null) {
        const charges = ['item-tax', 'shipping-price', 'shipping-tax', 'gift-wrap-price', 'gift-wrap-tax'].map(key => numeric(get(key), '订单费用'));
        const discounts = ['item-promotion-discount', 'ship-promotion-discount'].map(key => numeric(get(key), '订单优惠'));
        const chargeTotal = sumKnown(charges); const discountTotal = sumKnown(discounts);
        if (chargeTotal !== null && discountTotal !== null) lineTotal = Math.round((itemSubtotal + chargeTotal - discountTotal) * 100) / 100;
        if (lineTotal < 0) throw dataError('IMPORT_INVALID', '订单费用明细计算为负数');
      }
      const metadata={},recipient={};for(const [key,field]of [['name','recipientName'],['phone','recipientPhone'],['email','recipientEmail'],['city','recipientCity'],['country','recipientCountry'],['state','recipientState'],['postal','recipientPostal'],['address','recipientAddress']]){const v=string(record.recipient?.[key]??get(field));if(v)recipient[key]=v;}if(Object.keys(recipient).length)metadata.recipient=recipient;
      for(const field of ['tracking','carrier','buyerMessage','paymentStatus','warehouse','due','shipped','paid','completed','owner','type','internalId']){const v=string(get(field));if(v)metadata[field]=v;}
      for(const [field,label]of [['taxCollected','代收税额'],['refund','退款金额']]){const v=numeric(get(field),label);if(v!=null)metadata[field==='taxCollected'?'tax':field]=v;}
      if(Array.isArray(record.events))metadata.events=structuredClone(record.events);
      rawOrders.push({ orderId, ordered, status: string(get('status')), fulfilment, explicitTotal, lineTotal, itemSubtotal, items,metadata, ...shared });
      return null;
    } catch (error) { error.message = `第 ${index + 1} 条记录：${error.message}`; throw error; }
  });
  if (resource !== 'orders') return unique(rows, row => row.id, resource === 'fba' ? 'FBA' : '产品');
  const groups = new Map();
  for (const record of unique(rawOrders, row => `${row.orderId}:${row.items.map(item => `${item.sku}:${item.asin}`).join('|')}`, '订单商品')) {
    const group = groups.get(record.orderId);
    if (!group) { groups.set(record.orderId, { ...record, items: [...record.items], totals: [record.lineTotal], subtotals: [record.itemSubtotal] }); continue; }
    if (group.ordered !== record.ordered || group.status !== record.status || group.fulfilment !== record.fulfilment || (group.explicitTotal !== null && record.explicitTotal !== null && group.explicitTotal !== record.explicitTotal)) throw dataError('IMPORT_INVALID', `订单 ${record.orderId} 的时间、状态或金额不一致`);
    group.items.push(...record.items); group.totals.push(record.lineTotal); group.subtotals.push(record.itemSubtotal);
    group.explicitTotal ??= record.explicitTotal;
  }
  return [...groups.values()].map(record => ({ id: stableId(storeId, resource, record.orderId), storeId, marketplace: 'US', orderId: record.orderId, ordered: record.ordered, currency: 'USD', amount: record.explicitTotal ?? sumKnown(record.totals), itemSubtotal: sumKnown(record.subtotals), status: record.status, fulfilment: record.fulfilment, items: record.items,...record.metadata }));
}
