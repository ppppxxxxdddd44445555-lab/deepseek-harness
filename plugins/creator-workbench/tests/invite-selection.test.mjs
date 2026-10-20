import test from 'node:test';
import assert from 'node:assert/strict';
import {setupFeatures} from './feature-fixture.mjs';
test('creator selection retains nodes, row order, scrolling and focus',async()=>{
 const s=await setupFeatures();try{await s.features.openInvite();s.q('[data-step="4"]').click();await s.settle();
  const body=s.q('.modal-body'),list=s.q('.invite-creators'),before=[...list.querySelectorAll('input')].map(x=>x.dataset.inviteCreator),input=list.querySelectorAll('input')[2];
  body.scrollTop=240;input.focus();input.checked=true;s.change(input);await s.settle();
  assert.equal(s.q('.modal-body'),body);assert.equal(s.q('.invite-creators'),list);assert.ok(input.isConnected);assert.equal(s.dom.window.document.activeElement,input);assert.equal(body.scrollTop,240);assert.deepEqual([...list.querySelectorAll('input')].map(x=>x.dataset.inviteCreator),before);
  assert.match(s.q('[data-invite-count="creators"]').textContent,/1\/5/);
 }finally{await s.close();}
});
test('product selection and sample settings update in place',async()=>{
 const s=await setupFeatures();try{await s.features.openInvite();s.q('[data-step="2"]').click();await s.settle();const body=s.q('.modal-body'),input=s.q('[data-invite-product]');input.checked=true;s.change(input);await s.settle();assert.equal(s.q('.modal-body'),body);assert.ok(input.isConnected);assert.equal(s.q('[data-commission]').disabled,false);
  s.q('[data-step="3"]').click();await s.settle();const sample=s.q('[name="sampleEnabled"]'),body2=s.q('.modal-body');sample.checked=false;s.change(sample);assert.equal(s.q('.modal-body'),body2);assert.ok(s.q('[name="sampleApproval"]').disabled);
 }finally{await s.close();}
});
