import test from 'node:test';
import assert from 'node:assert/strict';
import { parseImport } from '../src/host/import.mjs';

const context = { storeId: 'store-us', marketplace: 'US' };
test('order source recipient, delivery and refund metadata survive import without becoming local edits',()=>{const o=parseImport('order-id,ordered,sku,qty,order-total,recipient-name,ship-city,ship-country,tracking-number,carrier,buyer-message,tax-collected,refund\nO1,2026-10-15,A,1,25,Alice,Seattle,US,TRACK,DHL,Leave at door,2,1',{...context,resource:'orders'}).rows[0];assert.equal(o.recipient.name,'Alice');assert.equal(o.recipient.city,'Seattle');assert.equal(o.tracking,'TRACK');assert.equal(o.buyerMessage,'Leave at door');assert.equal(o.tax,2);assert.equal(o.refund,1);});
test('FBA customer pending and inbound components remain distinct instead of being double-counted',()=>{const o=parseImport('sku,available,reserved,unfulfillable,reserved-customerorders,afn-inbound-working-quantity,afn-inbound-shipped-quantity,afn-inbound-receiving-quantity\nA,10,4,2,3,5,6,1',{...context,resource:'fba'}).rows[0];assert.equal(o.pending,3);assert.equal(o.inboundWorking,5);assert.equal(o.inboundShipped,6);});
test('listing pictures and actual specification fields are preserved without guessing local measurements',()=>{const row=parseImport('sku,name,image-url,model,unit,material,attribute\nA,杯,https://m.media-amazon.com/images/I/product.jpg,M-1,pcs,Steel,普货',{...context,resource:'products'}).rows[0];assert.equal(row.imageUrl,'https://m.media-amazon.com/images/I/product.jpg');assert.equal(row.model,'M-1');assert.equal(row.material,'Steel');assert.equal(row.netWeight,undefined);assert.throws(()=>parseImport('sku,name,image-url\nA,X,javascript:alert(1)',{...context,resource:'products'}),/图片/);});
test('Amazon listing report preserves quoted commas, multiline names, BOM and unknown numeric values', () => {
  const data = parseImport('\uFEFFseller-sku,item-name,asin1,price,status\r\nSKU-A,"Steel, mug\n500 ml",B0ABCDEFGHI,,Active', { ...context, resource: 'products' });
  assert.equal(data.complete, true);
  assert.equal(data.rows[0].name, 'Steel, mug\n500 ml');
  assert.equal(data.rows[0].price, null);
  assert.equal(data.rows[0].currency, 'USD');
  assert.equal(data.rows[0].storeId, 'store-us');
  assert.equal(data.rows[0].id, 'store-us:products:SKU-A');
});
test('FBA inventory TSV maps actual report quantities without replacing unavailable values by zero', () => {
  const data = parseImport('sku\tfnsku\tasin\tproduct-name\tafn-fulfillable-quantity\tafn-reserved-quantity\tafn-unsellable-quantity\tafn-inbound-working-quantity\tafn-inbound-shipped-quantity\tafn-inbound-receiving-quantity\tafn-total-quantity\nMUG\tX000000001\tB0ABCDEFGH\tMug\t20\t3\t\t1\t4\t0\t28', { ...context, resource: 'fba' });
  assert.equal(data.rows[0].available, 20);
  assert.equal(data.rows[0].reserved, 3);
  assert.equal(data.rows[0].unfulfillable, null);
  assert.equal(data.rows[0].inbound, 5);
  assert.equal(data.rows[0].quantity, 28);
});
test('Amazon orders report groups line items and totals extended item amounts and charges once', () => {
  const text = 'amazon-order-id,purchase-date,order-status,fulfillment-channel,sku,quantity,currency,item-price,item-tax,shipping-price,shipping-tax,gift-wrap-price,gift-wrap-tax,item-promotion-discount,ship-promotion-discount\n111-1111111-1111111,2026-10-01T13:00:00Z,Shipped,Amazon,A,2,USD,20.00,1.00,2.00,0,0,0,0,0\n111-1111111-1111111,2026-10-01T13:00:00Z,Shipped,Amazon,B,1,USD,15.00,0,0,0,0,0,0,0';
  const data = parseImport(text, { ...context, resource: 'orders', range: { start: '2026-10-01', end: '2026-10-14' } });
  assert.equal(data.rows.length, 1);
  assert.equal(data.rows[0].amount, 38);
  assert.equal(data.rows[0].items.length, 2);
  assert.equal(data.rows[0].items[0].qty, 2);
  assert.equal(data.rows[0].fulfilment, 'FBA');
  assert.deepEqual(data.coverage, { start: '2026-10-01', end: '2026-10-14' });
});
test('Missing or blank order charges remain unknown instead of producing a fabricated complete order amount', () => {
  for (const text of [
    'order-id,ordered,sku,qty,item-price\n111-1111111-1111111,2026-10-01,A,2,20',
    'order-id,ordered,sku,qty,item-price,item-tax,shipping-price,shipping-tax,gift-wrap-price,gift-wrap-tax,item-promotion-discount,ship-promotion-discount\n111-1111111-1111111,2026-10-01,A,2,20,,0,0,0,0,0,0',
  ]) {
    const order = parseImport(text, { ...context, resource: 'orders' }).rows[0];
    assert.equal(order.amount, null);
    assert.equal(order.itemSubtotal, 20);
    assert.equal(order.items[0].price, 10);
  }
  const order = parseImport('order-id,ordered,sku,qty,item-price,order-total\n111-1111111-1111111,2026-10-01,A,2,20,25', { ...context, resource: 'orders' }).rows[0];
  assert.equal(order.amount, 25);
});
test('Import deduplicates repeated identical lines, and namespaces the same SKU across stores', () => {
  const text = 'sku,name\nA,Mug\nA,Mug';
  const a = parseImport(text, { ...context, resource: 'products' });
  const b = parseImport(text, { ...context, storeId: 'other', resource: 'products' });
  assert.equal(a.rows.length, 1);
  assert.notEqual(a.rows[0].id, b.rows[0].id);
});
test('Import rejects conflicting duplicate products and malformed/incomplete records atomically', () => {
  for (const text of ['sku,name\nA,Mug\nA,Bowl', 'sku,name\nA,"unclosed', 'sku,name\nA,Mug,extra', 'sku,name\n,Mug']) {
    assert.throws(() => parseImport(text, { ...context, resource: 'products' }), { code: 'IMPORT_INVALID' });
  }
});
test('Import rejects non-US currency, negative inventory, invalid date and missing order quantity', () => {
  assert.throws(() => parseImport('sku,name,price,currency\nA,Mug,10,EUR', { ...context, resource: 'products' }), /USD/);
  assert.throws(() => parseImport('sku,available\nA,-1', { ...context, resource: 'fba' }), /非负|negative|数量/);
  for (const text of ['order-id,ordered,sku,qty\n111-1111111-1111111,nonsense,A,1', 'order-id,ordered,sku\n111-1111111-1111111,2026-10-01,A']) {
    assert.throws(() => parseImport(text, { ...context, resource: 'orders' }), { code: 'IMPORT_INVALID' });
  }
});
test('Import rejects unexpected headers, empty snapshots and out-of-range order rows', () => {
  assert.throws(() => parseImport('a,b\nx,y', { ...context, resource: 'fba' }), { code: 'IMPORT_INVALID' });
  assert.throws(() => parseImport('sku,name', { ...context, resource: 'products' }), { code: 'IMPORT_INVALID' });
  assert.throws(() => parseImport('order-id,ordered,sku,qty\n111-1111111-1111111,2026-09-01,A,1', { ...context, resource: 'orders', range: { start: '2026-10-01', end: '2026-10-14' } }), { code: 'IMPORT_INVALID' });
});
