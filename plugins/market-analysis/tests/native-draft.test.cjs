'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
let createDraftGate;
try { ({createDraftGate} = require('../src/native-draft.cjs')); } catch {}

function composer(initial = {}, choose = async () => 'insert') {
  let input = {draft:'',draftRev:1,occurrences:[],attachmentIds:[],phase:'plain',...initial};
  let current = true;
  const edits = [];
  const actions = {
    captureInsertion: () => ({start:input.draft.length,end:input.draft.length,draftRev:input.draftRev}),
    insertText(text, span) {
      if (span.draftRev !== input.draftRev) return false;
      edits.push({text,span});
      input = {...input,draft:input.draft.slice(0,span.start)+text+input.draft.slice(span.end),draftRev:input.draftRev+1};
      return true;
    },
    setDraft: () => assert.fail('plain setDraft would discard the guarded native edit'),
    submit: () => assert.fail('staging must never send'),
    addAttachments: () => assert.fail('staging must not rewrite attachments'),
    removeAttachment: () => assert.fail('staging must not remove attachments'),
    pruneAttachments: () => assert.fail('staging must not prune attachments'),
  };
  return {
    gate: () => createDraftGate({actions,getInput:()=>input,isCurrent:()=>current,choose}),
    actions,edits,getInput:()=>input,
    change: patch => { input={...input,...patch}; },
    leave: () => { current=false; },
  };
}

test('exports a native draft staging gate', () => {
  assert.equal(typeof createDraftGate, 'function');
});

test('empty draft accepts one undoable native insertion without sending or changing attachments', async () => {
  const s=composer({attachmentIds:['image-1','file-2']},()=>assert.fail('empty unchanged draft needs no choice'));
  assert.equal(await s.gate()('research market'),true);
  assert.equal(s.getInput().draft,'research market');
  assert.deepEqual(s.getInput().attachmentIds,['image-1','file-2']);
  assert.deepEqual(s.edits,[{text:'research market',span:{start:0,end:0,draftRev:1}}]);
});

test('insert retains the existing draft and selection text', async () => {
  const s=composer({draft:'keep this'});
  s.actions.captureInsertion=()=>({start:0,end:4,draftRev:s.getInput().draftRev});
  assert.equal(await s.gate()('research'),true);
  assert.equal(s.getInput().draft,'keep\n\nresearch this');
  assert.equal(s.edits[0].span.start,4);
  assert.equal(s.edits[0].span.end,4);
});

test('replace covers a plain draft only after an explicit choice', async () => {
  let choice;
  const s=composer({draft:'unfinished'},async info=>{choice=info;return 'replace';});
  assert.equal(await s.gate()('new research'),true);
  assert.equal(choice.canReplace,true);
  assert.equal(choice.existing,'unfinished');
  assert.equal(s.getInput().draft,'new research');
  assert.deepEqual(s.edits[0].span,{start:0,end:10,draftRev:1});
});

test('cancel preserves the exact draft and attachment order', async () => {
  const s=composer({draft:'my draft',attachmentIds:['a','b']},async()=> 'cancel');
  const before=s.getInput();
  assert.equal(await s.gate()('new research'),false);
  assert.equal(s.getInput(),before);
  assert.equal(s.edits.length,0);
});

test('an edited-then-cleared draft still requires confirmation', async () => {
  let choice;
  const s=composer({},async info=>{choice=info;return 'cancel';});
  const stage=s.gate();s.change({draftRev:3});
  assert.equal(await stage('research'),false);
  assert.equal(choice.changed,true);
  assert.equal(s.edits.length,0);
});

test('reference occurrences block whole-draft replacement', async () => {
  let choice;
  const s=composer({draft:'reference',occurrences:[{occurrenceId:'ref-1'}]},async info=>{choice=info;return 'replace';});
  assert.equal(await s.gate()('research'),false);
  assert.equal(choice.canReplace,false);
  assert.equal(s.getInput().draft,'reference');
});

test('atomic reference placeholders block replacement even without occurrence metadata', async () => {
  const s=composer({draft:'file \ufffc'},async info=>{assert.equal(info.canReplace,false);return 'replace';});
  assert.equal(await s.gate()('research'),false);
  assert.equal(s.edits.length,0);
});

test('inserting around references retains the references and attachments', async () => {
  const occurrences=[{occurrenceId:'ref-1'}],attachmentIds=['image-1'];
  const s=composer({draft:'file \ufffc',occurrences,attachmentIds});
  assert.equal(await s.gate()('research'),true);
  assert.equal(s.getInput().draft,'file \ufffc\n\nresearch');
  assert.equal(s.getInput().occurrences,occurrences);
  assert.equal(s.getInput().attachmentIds,attachmentIds);
});

test('changing session while a form is open rejects its stale generated prompt', async () => {
  const s=composer();const stage=s.gate();s.leave();
  assert.equal(await stage('research'),false);
  assert.equal(s.edits.length,0);
});

test('changing session during the insertion choice rejects the stale edit', async () => {
  let resolve;
  const s=composer({draft:'old'},()=>new Promise(r=>{resolve=r;}));
  const result=s.gate()('research');s.leave();resolve('replace');
  assert.equal(await result,false);
  assert.equal(s.edits.length,0);
});

test('typing during the insertion choice rejects the stale revision', async () => {
  let resolve;
  const s=composer({draft:'old'},()=>new Promise(r=>{resolve=r;}));
  const result=s.gate()('research');
  s.change({draft:'new user typing',draftRev:2});resolve('insert');
  assert.equal(await result,false);
  assert.equal(s.getInput().draft,'new user typing');
  assert.equal(s.edits.length,0);
});

test('a composer that becomes frozen while awaiting a choice rejects staging', async () => {
  let resolve;
  const s=composer({draft:'old'},()=>new Promise(r=>{resolve=r;}));
  const result=s.gate()('research');s.change({phase:'submitting'});resolve('insert');
  assert.equal(await result,false);
  assert.equal(s.edits.length,0);
});

test('frozen inputs and empty generated text produce no edit', async () => {
  for (const phase of ['submitting','adjudicating']) {
    const s=composer({phase});
    assert.equal(await s.gate()('research'),false);
    assert.equal(s.edits.length,0);
  }
  const s=composer();
  for (const text of ['', '   ', null, undefined]) assert.equal(await s.gate()(text),false);
  assert.equal(s.edits.length,0);
});

test('missing native actions and rejected native insertion are reported as false', async () => {
  assert.equal(await createDraftGate({actions:{},getInput:()=>({draft:'',draftRev:1}),isCurrent:()=>true})('research'),false);
  const s=composer();s.actions.insertText=()=>false;
  assert.equal(await s.gate()('research'),false);
});
