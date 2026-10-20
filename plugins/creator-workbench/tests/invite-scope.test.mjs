import test from 'node:test';
import assert from 'node:assert/strict';
import {setupFeatures} from './feature-fixture.mjs';
test('invitation uses the page store without a duplicate picker and ignores a mismatched prefill store',async()=>{
 const s=await setupFeatures();try{await s.features.openInvite({shopId:'shop-uk'});assert.equal(s.q('select[name="managedShop"]'),null);assert.equal(s.q('[data-invite-shop]').value,'shop-us');}finally{await s.close();}
});
test('invitation cannot start without a valid page store',async()=>{
 const s=await setupFeatures();try{s.ui.shopId='';await assert.rejects(s.features.openInvite(),/主页面.*店铺/);assert.equal(s.q('.modal'),null);}finally{await s.close();}
});
