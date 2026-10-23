import test from 'node:test';
import assert from 'node:assert/strict';
import {setupFeatures} from './feature-fixture.mjs';
test('unfinished invitation confirms exit, retains edits on continue and starts blank after discard',async()=>{
 const s=await setupFeatures();try{await s.features.openInvite();const input=s.q('[name="inviteName"]');input.value='未完成的邀请';input.dispatchEvent(new s.dom.window.Event('input',{bubbles:true}));
  await new Promise(r=>setTimeout(r,850));assert.equal(s.calls.filter(c=>c.op==='draft-save').length,0);
  await s.click('close');assert.match(s.q('.modal').textContent,/未提交|尚未提交/);await s.click('invite-continue');assert.equal(s.q('[name="inviteName"]').value,'未完成的邀请');
  s.root.dispatchEvent(new s.dom.window.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));await s.settle();await s.click('invite-discard');assert.equal(s.q('.modal'),null);
  await s.features.openInvite();assert.equal(s.q('[name="inviteName"]').value,'');assert.equal(s.q('[data-invite-product]'),null);
 }finally{await s.close();}
});
test('opening ignores legacy drafts and untouched invitation closes without confirmation',async()=>{
 const s=await setupFeatures();try{s.db.inviteDrafts.push({shopId:'shop-us',revision:1,form:{name:'旧草稿',shopId:'shop-us',products:[],creatorIds:[]}});await s.features.openInvite();assert.equal(s.q('[name="inviteName"]').value,'');await s.click('close');assert.equal(s.q('.modal'),null);}finally{await s.close();}
});
