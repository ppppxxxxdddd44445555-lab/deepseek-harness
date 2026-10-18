import test from 'node:test';
import assert from 'node:assert/strict';
const m=await import('../src/client/snapshot.mjs').catch(()=>({}));
const snapshot=(businessRevision,cacheRevision,settingsRevision,sync={})=>({business:{revision:businessRevision,products:[{id:`P${businessRevision}`}]},cache:{revision:cacheRevision,stores:{id:`S${cacheRevision}`}},settings:{revision:settingsRevision,profile:`profile-${settingsRevision}`},sync});
test('a late read with the same business revision does not downgrade new cache or settings',()=>{
 assert.equal(typeof m.mergeSnapshot,'function');const current=snapshot(2,5,3),old=snapshot(2,0,0),next=m.mergeSnapshot(current,old);
 assert.equal(next.cache.revision,5);assert.equal(next.cache.stores.id,'S5');assert.equal(next.settings.profile,'profile-3');assert.equal(next.business.revision,2);
});
test('a new cache or settings domain remains usable even if its business domain is older',()=>{
 assert.equal(typeof m.mergeSnapshot,'function');const current=snapshot(6,5,3),incoming=snapshot(4,7,4),next=m.mergeSnapshot(current,incoming);
 assert.strictEqual(next.business,current.business);assert.strictEqual(next.cache,incoming.cache);assert.strictEqual(next.settings,incoming.settings);
});
test('a new business write does not overwrite independently newer settings or cache',()=>{
 assert.equal(typeof m.mergeSnapshot,'function');const current=snapshot(6,8,4),incoming=snapshot(7,5,3),next=m.mergeSnapshot(current,incoming);
 assert.strictEqual(next.business,incoming.business);assert.strictEqual(next.cache,current.cache);assert.strictEqual(next.settings,current.settings);
});
test('sync state merges each resource independently by its latest start or finish timestamp',()=>{
 assert.equal(typeof m.mergeSnapshot,'function');const current=snapshot(1,1,1,{'S:orders':{status:'ready',finishedAt:'2026-10-15T02:00:00Z'},'S:fba':{status:'running',startedAt:'2026-10-15T03:00:00Z'}}),incoming=snapshot(1,1,1,{'S:orders':{status:'running',startedAt:'2026-10-15T01:00:00Z'},'S:fba':{status:'failed',finishedAt:'2026-10-15T03:01:00Z'},'T:products':{status:'running',startedAt:'2026-10-15T04:00:00Z'}});
 const next=m.mergeSnapshot(current,incoming);assert.equal(next.sync['S:orders'].status,'ready');assert.equal(next.sync['S:fba'].status,'failed');assert.equal(next.sync['T:products'].status,'running');assert.equal(current.sync['S:fba'].status,'running');
});
test('completion wins over an old running record whose timestamps share one millisecond',()=>{
 assert.equal(typeof m.mergeSnapshot,'function');const time='2026-10-15T04:00:00.000Z',current=snapshot(1,1,1,{'S:orders':{status:'ready',finishedAt:time}}),old=snapshot(1,1,1,{'S:orders':{status:'running',startedAt:time}});
 assert.equal(m.mergeSnapshot(current,old).sync['S:orders'].status,'ready');
});
