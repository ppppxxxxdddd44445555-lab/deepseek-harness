import test from 'node:test';
import assert from 'node:assert/strict';
import {setupFeatures} from './feature-fixture.mjs';
test('expiry calendar disables dates before the store-local today and refuses a typed past date',async()=>{
 const s=await setupFeatures();try{
  await s.features.openInvite();const input=s.q('[name="expiresAt"]');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());assert.equal(input.min,today);
  input.value='2020-01-01';await s.click('invite-step');
  const next=s.q('[data-action="invite-step"][data-step="2"]');next.click();await s.settle();
  assert.ok(s.q('[name="expiresAt"]'));assert.match(s.q('[role="alert"]').textContent,/早于今天/);
 }finally{await s.close();}
});
