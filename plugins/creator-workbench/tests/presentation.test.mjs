import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {present} from '../src/presentation.mjs';
const setup=()=>createService({read:async()=>null,write:async()=>{}},{presentation:present});
test('all approved pages render on Host and have no favorites or recommendations',async()=>{
 const s=await setup();for(const route of ['dashboard','co','co/list','co/void','store-products','ai-creators',...Array.from({length:6},(_,i)=>'creators/'+i),...Array.from({length:5},(_,i)=>'products/'+i),'creator-detail/c1','product-detail/p1']){
  const v=await s.dispatch('view',{route});assert.ok(v.html.length>1000,route);assert.doesNotMatch(v.html,/相似达人|相似商品|data-action="favorite"/);assert.doesNotMatch(v.html,/__OLDA_ASSET__\/logo.png|INSIGHT WORKSPACE|data-action="top"/);assert.match(v.html,/class="[^"]*workspace-title[^"]*"[^>]*>达人合作/);
 }
});
test('creator panel has detail and chat tabs, void only details, and independent inbox is removed',async()=>{
 const s=await setup(),snapshot=await s.dispatch('read',{}),d=snapshot.deals.find(d=>d.stage==='候选');
 const normal=await s.dispatch('view',{route:'co',views:{co:{filters:{stage:'候选'}}},ui:{selected:d.id,panelTab:'chat'}});
 assert.match(normal.html,/data-action="panel-tab"/);assert.match(normal.html,/data-chat-compose/);assert.doesNotMatch(normal.html,/class="follow-inbox-grid"/);
 const voided=await s.dispatch('view',{route:'co/void'});assert.doesNotMatch(voided.html,/data-chat-compose/);
 const shop=await s.dispatch('view',{route:'dashboard',ui:{shopId:'shop-us'}});assert.doesNotMatch(shop.html,/data-group-shop="shop-uk"/);
});
test('unassigned incoming candidate renders and exports without fake product',async()=>{
 const s=await setup();const incoming=await s.dispatch('collaboration',{op:'inbound',requestId:'render-inbound',shopId:'shop-us',creatorId:'c40',platformMessageId:'msg-render',text:'Hi'});const d=incoming.deals.find(d=>d.creatorId==='c40');
 const result=await s.dispatch('view',{route:'co',ui:{selected:d.id}});assert.match(result.html,/待关联商品/);assert.match(result.html,/data-action="associate"/);
 const exported=await s.dispatch('export',{route:'co',key:'co'});assert.ok(exported.count>0);
});
test('workbench and list retain distinct void filter behavior',async()=>{
 const s=await setup(),a=await s.dispatch('view',{route:'co'}),b=await s.dispatch('view',{route:'co/list'});
 const filter=v=>v.html.match(/<select[^>]*data-filter="stage"[^>]*>(.*?)<\/select>/s)[1];assert.ok(!filter(a).includes('value="已作废"'));assert.ok(filter(b).includes('value="已作废"'));
 assert.equal((a.html.match(/class="flow-arrow"/g)||[]).length,0);assert.match(a.html,/所属店铺/);assert.doesNotMatch(a.html,/负责人/);
});
test('export reruns full backend query, respects shop, and produces actual OpenXML bytes',async()=>{
 const s=await setup(),p={route:'co',views:{co:{filters:{stage:'全部'},size:2,page:1}},ui:{shopId:'shop-us'}};
 const v=await s.dispatch('view',p),e=await s.dispatch('export',{...p,views:v.views,key:'co'});assert.ok(e.count>2);assert.equal(Buffer.from(e.base64,'base64').readUInt32LE(0),0x04034b50);assert.equal(e.count,v.snapshot.deals.filter(d=>d.shopId==='shop-us'&&d.stage!=='已作废').length);
});
test('invalid route, oversize page, unknown shop and reversed dates are rejected',async()=>{
 const s=await setup();for(const p of [{route:'../../x'},{route:'co',views:{co:{size:50000}}},{route:'co',ui:{shopId:'evil'}},{route:'co',views:{co:{filters:{createdFrom:'2026-10-20',createdTo:'2026-10-01'}}}}])await assert.rejects(s.dispatch('view',p));
});
test('trend table and chart refer to the identical samples and selected date range',async()=>{
 const s=await setup(),p={route:'product-detail/p1',views:{'pd-p1overview':{period:'7',filters:{},dateTo:'2026-10-17'}}};
 const v=await s.dispatch('view',p),table=await s.dispatch('trend',{id:'p1',key:'pd-p1overview',view:{period:'7',dateTo:'2026-10-17',filters:{}}});assert.equal(table.rows.length,7);assert.equal(table.rows.at(-1).日期,'2026-10-17');assert.ok(table.rows.every(r=>Number.isFinite(r.销量)&&Number.isFinite(r.销售额)));assert.match(v.html,/p-overview/);
});
