import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {purgeDemoRecords} from '../src/shared-catalog.mjs';

test('shared mode has no private demo catalog and never saves shared facts in the collaboration store', async t=>{
 let saved=null;
 let catalog={shops:[{id:'mock-tiktok-us',name:'【模拟】TikTok 测试店',market:'美国'}],
  products:[{id:'mock-product-1',name:'【模拟】保温杯',price:12,sales:1,gmv:12,managedShopIds:['mock-tiktok-us']}],
  creators:[{id:'mock-creator-1',name:'【模拟】达人',handle:'@mock',country:'美国'}],shopCatalog:[],catalogSync:[]};
 const service=await createService({read:async()=>saved,write:async state=>{saved=structuredClone(state);}},{demo:false,sharedCatalog:()=>structuredClone(catalog)});
 t.after(()=>service.close());
 let view=await service.dispatch('read');
 assert.equal(view.products[0].id,'mock-product-1');
 assert.equal(view.deals.length,0);assert.equal(view.messages.length,0);assert.equal(view.aiTasks.length,0);
 assert.equal(saved.db.products.length,0);assert.equal(saved.db.creators.length,0);assert.equal(saved.db.shops.length,0);
 assert.equal(view.testData,true);assert.equal(view.dataSource,'shared-mock');
 const who={sessionId:'mock-native',workspaceId:'mock-space',signal:new AbortController().signal};
 await service.native({op:'bind',shopId:'mock-tiktok-us',country:'美国'},who);
 const recommended=await service.native({op:'recommend'},who);
 assert.equal(recommended.sample,true);assert.equal(recommended.records[0].sample,true);
 assert.match(recommended.records[0].source,/模拟/u);
 const backup=await service.dispatch('backup');assert.equal(backup.testData,true);
 await assert.rejects(service.dispatch('action',{command:'collect',requestId:'private-demo',handle:'new.creator'}),{code:'shared-catalog-readonly'});
 await service.dispatch('workspace',{op:'preferences',requestId:'prefs',patch:{shopId:'mock-tiktok-us',country:'美国'}});
 assert.equal(saved.db.products.length,0);assert.equal(saved.db.creators.length,0);
 catalog={...catalog,products:[{...catalog.products[0],name:'【模拟】更新后的保温杯'}]};
 view=await service.dispatch('read');assert.equal(view.products[0].name,'【模拟】更新后的保温杯');
 await assert.rejects(service.dispatch('workspace',{op:'example',requestId:'sample',shopId:'mock-tiktok-us'}));
});

test('demo cleanup removes only marked demo records, never formal records',async()=>{
 const rows=new Map([['state',{mode:'demo'}],['backup-v1',{mode:'demo'}],['formal',{mode:'formal'}]]);
 const deleted=await purgeDemoRecords({entries:()=>rows.entries(),delete:async key=>rows.delete(key)});
 assert.equal(deleted,2);assert.deepEqual([...rows.keys()],['formal']);
});
