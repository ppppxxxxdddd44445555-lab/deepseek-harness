import test from 'node:test';
import assert from 'node:assert/strict';
const {createDraftGate} = await import('../src/draft.js').catch(() => ({}));

function setup(initial = {}, choose = async () => 'insert') {
  let input = {draft:'',draftRev:1,occurrences:[],attachmentIds:[],phase:'plain',...initial};
  let current = true;
  const edits=[];
  const actions = {
    captureInsertion:()=>({start:input.draft.length,end:input.draft.length,draftRev:input.draftRev}),
    insertText:(text,span)=>{if(span.draftRev!==input.draftRev)return false;edits.push({text,span});return true;},
    setDraft:()=>assert.fail('must use guarded native edit'),submit:()=>assert.fail('must never auto send')
  };
  const gate=()=>createDraftGate({actions,getInput:()=>input,isCurrent:()=>current,choose});
  return {gate,edits,change:patch=>input={...input,...patch},leave:()=>{current=false;}};
}
test('empty native composer accepts one guarded edit without sending',async()=>{
  assert.equal(typeof createDraftGate,'function');
  const s=setup();assert.equal(await s.gate()('research'),true);
  assert.deepEqual(s.edits,[{text:'research',span:{start:0,end:0,draftRev:1}}]);
});
test('existing draft remains intact on insertion or cancellation',async()=>{
  const s=setup({draft:'unfinished'});assert.equal(await s.gate()('research'),true);
  assert.equal(s.edits[0].text,'\n\nresearch');assert.equal(s.edits[0].span.start,10);
  const c=setup({draft:'keep'},async()=> 'cancel');assert.equal(await c.gate()('new'),false);assert.equal(c.edits.length,0);
});
test('plain draft replacement is revision guarded and covers the whole text',async()=>{
  const s=setup({draft:'unfinished'},async()=> 'replace');assert.equal(await s.gate()('new'),true);
  assert.deepEqual(s.edits[0],{text:'new',span:{start:0,end:10,draftRev:1}});
});
test('scope change rejects retained result, even if text matches',async()=>{
  const s=setup();const stage=s.gate();s.leave();assert.equal(await stage('new'),false);assert.equal(s.edits.length,0);
});
test('draft changed since dialog open requires explicit choice',async()=>{
  let asked=0;const s=setup({},async()=>{asked++;return 'cancel';});const stage=s.gate();
  s.change({draftRev:2});assert.equal(await stage('new'),false);assert.equal(asked,1);
});
test('edit made while awaiting confirmation rejects stale write',async()=>{
  let resolve;const s=setup({draft:'old'},()=>new Promise(r=>{resolve=r;}));const result=s.gate()('new');
  s.change({draft:'typed',draftRev:2});resolve('replace');assert.equal(await result,false);assert.equal(s.edits.length,0);
});
test('reference chips prohibit plain-text length based replacement',async()=>{
  let canReplace;const s=setup({draft:'reference',occurrences:[{source:'file'}]},async info=>{canReplace=info.canReplace;return 'replace';});
  assert.equal(await s.gate()('new'),false);assert.equal(canReplace,false);assert.equal(s.edits.length,0);
});
