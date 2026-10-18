'use strict';

function createSavedStore(storage, Core, key = 'dsh.market-analysis.v1') {
  const normalize = (value) => Core.normalizeSavedState(value);
  const same = (first, second) => JSON.stringify(first) === JSON.stringify(second);
  let memory = normalize(null);
  let base = normalize(null);
  let observedRaw;
  let observed = false;
  let dirty = false;

  // Reapply only local additions, edits and removals; retain unrelated changes
  // from another view after a failed write or a temporary storage read error.
  function rebase(latest) {
    const merged = {};
    for (const collection of ['bookmarks', 'history']) {
      const previous = new Map(base[collection].map((item) => [item.id, item]));
      const local = new Map(memory[collection].map((item) => [item.id, item]));
      const removed = new Set([...previous.keys()].filter((id) => !local.has(id)));
      const changed = memory[collection].filter((item) => !previous.has(item.id) || !same(item, previous.get(item.id)));
      const changedIds = new Set(changed.map((item) => item.id));
      merged[collection] = [
        ...changed,
        ...latest[collection].filter((item) => !removed.has(item.id) && !changedIds.has(item.id))
      ];
    }
    return normalize(merged);
  }

  function refresh() {
    try {
      if (!storage || typeof storage.getItem !== 'function') return false;
      const raw = storage.getItem(key);
      if (!dirty || !observed || raw !== observedRaw) {
        const latest = normalize(raw);
        memory = dirty ? rebase(latest) : latest;
        base = normalize(latest);
        dirty = !same(memory, base);
      }
      observedRaw = raw;
      observed = true;
      return true;
    } catch {
      return false;
    }
  }

  return {
    read() {
      refresh();
      return normalize(memory);
    },
    update(transform) {
      // This read occurs when the caller settles its request, immediately
      // before applying the mutation, rather than when the request started.
      const readable = refresh();
      const draft = normalize(memory);
      const transformed = transform(draft);
      memory = normalize(transformed === undefined ? draft : transformed);
      dirty = !same(memory, base);
      let persisted = false;
      if (readable) {
        try {
          const raw = JSON.stringify(memory);
          storage.setItem(key, raw);
          observedRaw = raw;
          observed = true;
          base = normalize(memory);
          dirty = false;
          persisted = true;
        } catch {
          // Keep memory and its delta against base for a later successful read.
        }
      }
      return { state: normalize(memory), persisted };
    }
  };
}

module.exports = { createSavedStore };
