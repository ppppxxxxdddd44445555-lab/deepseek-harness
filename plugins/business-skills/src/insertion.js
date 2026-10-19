/** Native reference insertion and model serialization for the OLDA shortcuts. */
export const SOURCE = 'olda-business-skills';

/**
 * Select blank ordinary and platform conversations without changing business pages.
 * @param panel - Active main panel; null is the ordinary conversation.
 * @param session - Addressed Session snapshot.
 * @returns Whether this home accepts the shortcut row.
 */
export function isShortcutHome(panel, session) {
  return (panel === null || ['ecommerce-home-amazon', 'ecommerce-home-tiktok'].includes(panel))
    && session.blank && !session.running && !session.promptAttempted;
}

/**
 * Select one shortcut, replacing its predecessor while retaining user edits.
 * @param input - The addressed Session's native input facade.
 * @param actions - The mounted composer's revision-guarded editing actions.
 * @param skill - Selected packaged workflow.
 * @param catalog - Packaged workflows used to remove the previous unmodified guide.
 * @returns Inserted, already present, or blocked by the editor.
 */
export function insertShortcut(input, actions, skill, catalog) {
  const current = input.state.getSnapshot();
  if (current.phase !== 'plain') return 'blocked';
  const selected = current.occurrences.filter(ref => ref.source === SOURCE);
  if (selected.length === 1 && selected[0].ref === skill.id) {
    input.focus(); return 'existing';
  }
  if (selected.length > 0 && cancelShortcuts(input, actions, catalog) === 'blocked') return 'blocked';
  const span = actions.captureInsertion();
  if (!input.insertReference({ source: SOURCE, ref: skill.id, label: skill.name,
    clipboardText: `/${skill.id}` }, { ...span, start: span.end })) return 'blocked';
  if (!actions.insertText(`\n${skill.prompt}\n`, actions.captureInsertion())) return 'blocked';
  input.focus();
  return 'inserted';
}

/**
 * Cancel selected shortcuts, including older drafts containing several of them.
 * Unchanged adjacent guides are removed; edited text, other references and uploads survive.
 * @param input - Addressed native input facade.
 * @param actions - Revision-guarded editor actions.
 * @param catalog - Packaged guide text used to recognize unmodified templates.
 * @returns Cancelled, empty, or blocked when the editor rejects an edit.
 */
export function cancelShortcuts(input, actions, catalog) {
  const current = input.state.getSnapshot();
  if (current.phase !== 'plain') return 'blocked';
  const spans = [];
  let shrink = 0;
  for (const ref of current.occurrences) {
    if (ref.source === SOURCE) {
      const start = ref.offset - shrink;
      const skill = catalog.find(row => row.id === ref.ref);
      let guideLength = 0;
      if (skill) {
        const suffix = current.draft.slice(ref.offset + ref.length);
        const guide = [` \n${skill.prompt}`, `\n${skill.prompt}`].find(text => suffix.startsWith(text));
        const length = guide ? guide.length + (suffix[guide.length] === '\n' ? 1 : 0) : 0;
        if (length && !current.occurrences.some(other => other !== ref
          && other.offset < ref.offset + ref.length + length
          && other.offset + other.length > ref.offset + ref.length)) guideLength = length;
      }
      spans.push({ start, end: start + 1 + guideLength });
    }
    // Public occurrences use clipboard offsets; native edit spans count each chip as one.
    shrink += ref.length - 1;
  }
  if (spans.length === 0) return 'empty';
  for (const span of spans.reverse()) {
    const latest = input.state.getSnapshot();
    if (latest.phase !== 'plain'
      || !actions.insertText('', { ...span, draftRev: latest.draftRev })) return 'blocked';
  }
  input.focus();
  return 'cancelled';
}

/**
 * Resolve persisted native references into literal skill invocations in logged messages.
 * @param catalog - Packaged shortcuts and their stable skill ids.
 * @returns A source registered with the native input-trigger registry.
 */
export function createSkillSource(catalog) {
  const find = id => {
    const row = catalog.find(skill => skill.id === id);
    if (!row) throw new Error(`Unknown OLDA skill: ${id}`);
    return row;
  };
  return { name: SOURCE, trigger: '/', order: 1, showGroupTitle: false,
    async candidates() { return []; },
    onPick() { return undefined; },
    codec: {
      clipboardText(id) { return `/${find(id).id}`; },
      async serialize(id, signal) { signal.throwIfAborted(); return `/${find(id).id}`; },
    },
  };
}
