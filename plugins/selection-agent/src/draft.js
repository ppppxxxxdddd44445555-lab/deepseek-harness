// Public InputActions only. A dialog retains its original Session and draft revision.
export function createDraftGate({actions, getInput, isCurrent, choose}) {
  const original = actions?.captureInsertion?.();
  return async function stagePrompt(text) {
    if (!original || typeof text !== 'string' || !text.trim() || !isCurrent()) return false;
    const input = getInput();
    if (!input || ['submitting','adjudicating'].includes(input.phase)) return false;
    let span = original;
    let value = text;
    const changed = input.draftRev !== original.draftRev;
    if (input.draft || changed) {
      // capture before asking: any intervening edit still invalidates this operation.
      span = actions.captureInsertion();
      const canReplace = !(input.occurrences?.length) && !String(input.draft || '').includes('\ufffc');
      const decision = await choose({text,existing:input.draft || '',changed,canReplace});
      if (!isCurrent() || !['insert','replace'].includes(decision)) return false;
      if (decision === 'replace') {
        if (!canReplace) return false;
        span = {...span,start:0,end:input.draft.length};
      } else {
        span = {...span,start:span.end};
        value = (input.draft ? '\n\n' : '') + text;
      }
    }
    return actions.insertText(value, span) === true;
  };
}
