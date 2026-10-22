import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ZiniaoAdsService} from '../lib/ziniao-service.mjs';
function fixture(){let configured=true,stores=[{id:'us',name:'US shop',platform:'亚马逊-美国'},{id:'tk',name:'TK shop',platform:'TikTok Shop'}];let reads=0;const calls=[];
 const provider={status:async()=>({configured}),list:async()=>({stores}),open:async id=>{calls.push(id);return {status:'opened'};},readAdvertising:async id=>{reads++;return {store:stores.find(s=>s.id===id),fetchedAt:'now',page:{title:'Campaign manager',text:'visible rows',tables:[[['Campaign','Spend'],['A','$1']]],truncated:false}};}};
 const service=new ZiniaoAdsService({stores:provider,operator:'local'});
 return {service,calls,get reads(){return reads;},set stores(value){stores=value;},set configured(value){configured=value;}};
}
test('existing authorization lists only Amazon stores without sample campaigns or inferred metrics',async t=>{const f=fixture();t.after(()=>f.service.close());const s=await f.service.dispatch('snapshot');assert.equal(s.mode,'ziniao');assert.equal(s.connected,true);assert.deepEqual(s.data.stores.map(x=>x.id),['us']);assert.deepEqual(s.data.campaigns,[]);assert.equal(s.connection.allowWrites,false);assert.equal(f.reads,0);});
test('only UI reads authorized advertising pages and the assistant sees the selected store only',async t=>{const f=fixture();t.after(()=>f.service.close());await assert.rejects(f.service.dispatch('ziniaoRead',{storeId:'us'},'agent'),/UI_ONLY/);await assert.rejects(f.service.dispatch('ziniaoRead',{storeId:'tk'}),/SELECT_ZINIAO_STORE/);const p=await f.service.dispatch('ziniaoRead',{storeId:'us'});assert.equal(p.page.tables.length,1);const c=await f.service.dispatch('context',{scope:{storeId:'us'}});assert.equal(c.complete,false);assert.equal(c.metrics,null);assert.equal(c.page.store.id,'us');assert.deepEqual(c,JSON.parse(await readFile(new URL('./fixtures/ziniao-page.expected.json',import.meta.url),'utf8')));await assert.rejects(f.service.dispatch('context',{scope:{storeId:'all'}}),/SELECT_ZINIAO_STORE/);assert.equal(f.reads,1);});
test('revoked stores and disconnected accounts cannot expose earlier page data',async t=>{const f=fixture();t.after(()=>f.service.close());await f.service.dispatch('ziniaoRead',{storeId:'us'});f.stores=[];await assert.rejects(f.service.dispatch('query',{storeId:'us'}),/SELECT_ZINIAO_STORE/);assert.equal(f.service.pages.size,0);f.configured=false;assert.equal((await f.service.dispatch('snapshot')).connected,false);});
test('write operations stay rejected and closing aborts outstanding page reads before returning',async()=>{const f=fixture();for(const action of ['manage','prepare','simulate','execute','reportCreate'])await assert.rejects(f.service.dispatch(action,{storeId:'us'}),/ZINIAO_READ_ONLY/);await f.service.close();await assert.rejects(f.service.dispatch('snapshot'));assert.equal(f.reads,0);});


test('unload cancels an active page request and waits for its teardown',async()=>{
 const entered=Promise.withResolvers(),released=Promise.withResolvers();let aborted=false;
 const service=new ZiniaoAdsService({stores:{status:async()=>({configured:true}),list:async()=>({stores:[{id:'us',name:'US',platform:'Amazon'}]}),readAdvertising:async(_id,signal)=>{entered.resolve();await new Promise(resolve=>signal.addEventListener('abort',()=>{aborted=true;resolve();},{once:true}));await released.promise;signal.throwIfAborted();}}});
 const pending=service.dispatch('ziniaoRead',{storeId:'us'});const failure=assert.rejects(pending);await entered.promise;
 let closed=false;const closing=service.close().then(()=>{closed=true;});assert.equal(aborted,true);assert.equal(closed,false);released.resolve();await Promise.all([failure,closing]);assert.equal(closed,true);assert.equal(service.pages.size,0);
});
