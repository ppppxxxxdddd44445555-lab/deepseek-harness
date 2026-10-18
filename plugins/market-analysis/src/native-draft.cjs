'use strict';

/**
 * Stage generated text through DSH's public, revision-guarded editor actions.
 * Capture this gate when the form opens; it never submits or edits attachments.
 */
function createDraftGate({actions,getInput,isCurrent,choose}) {
  const original=actions?.captureInsertion?.();
  const editable=input=>input && typeof input.draft==='string' && !['submitting','adjudicating'].includes(input.phase);
  return async function stagePrompt(text) {
    if (!original || typeof actions?.insertText!=='function' || typeof text!=='string' || !text.trim() || !isCurrent()) return false;
    const input=getInput();
    if (!editable(input)) return false;
    let span=original,value=text;
    const changed=input.draftRev!==original.draftRev;
    if (input.draft || changed) {
      // Capturing before the dialog prevents an intervening edit being overwritten.
      span=actions.captureInsertion();
      if (!span || span.draftRev!==input.draftRev || typeof choose!=='function') return false;
      const canReplace=!input.occurrences?.length && !input.draft.includes('\ufffc');
      const decision=await choose({text,existing:input.draft,changed,canReplace});
      const current=getInput();
      if (!isCurrent() || !editable(current) || current.draftRev!==span.draftRev || !['insert','replace'].includes(decision)) return false;
      if (decision==='replace') {
        if (!canReplace) return false;
        span={...span,start:0,end:input.draft.length};
      } else {
        // Insert after the selection without deleting the selected draft content.
        span={...span,start:span.end};
        value=(input.draft?'\n\n':'')+text;
      }
    }
    return actions.insertText(value,span)===true;
  };
}

module.exports={createDraftGate};
