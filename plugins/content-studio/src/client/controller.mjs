const copy = value => value === undefined ? undefined : structuredClone(value);
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

// Keep input typed after a request started, while adopting unrelated Host changes.
function preserveLocal(sent, current, incoming) {
  if (equal(sent, current)) return copy(incoming);
  if (!object(sent) || !object(current) || !object(incoming)) return copy(current);
  const merged = copy(incoming);
  for (const key of new Set([...Object.keys(sent), ...Object.keys(current)])) {
    if (equal(sent[key], current[key])) continue;
    if (!Object.hasOwn(current, key)) delete merged[key];
    else merged[key] = preserveLocal(sent[key], current[key], incoming[key]);
  }
  return merged;
}

function replace(target, source) {
  for (const key of Object.keys(target)) if (!Object.hasOwn(source, key)) delete target[key];
  Object.assign(target, copy(source));
}

export function createController({ snapshot, call, reportError = () => {}, debounceMs = 450, onChange = () => {} }) {
  const state = copy(snapshot.state);
  let base = copy(snapshot.state), revision = snapshot.revision;
  let capabilities = snapshot.capabilities || {}, settings = snapshot.settings || {};
  let dirty = false, disposed = false, depth = 0, effects = [], timer, saving;

  const controller = {
    state,
    get revision() { return revision; },
    get capabilities() { return capabilities; },
    get settings() { return settings; },
    get inTransaction() { return depth > 0; },
    get dirty() { return dirty; },
    markDirty({ debounce = true } = {}) {
      if (disposed) return false;
      dirty = true;
      clearTimeout(timer);
      if (debounce && !depth) timer = setTimeout(() => controller.flush().catch(error => reportError(error.message)), debounceMs);
      return true;
    },
    effect(callback) {
      if (disposed) return;
      if (depth) effects.push(callback);
      else callback();
    },
    async flush() {
      clearTimeout(timer);
      if (saving) await saving;
      if (!dirty || disposed) return;
      const next = copy(state), sentBase = copy(base);
      saving = (async () => {
        const result = await call('save', { base: sentBase, next, baseRevision: revision });
        if (disposed) return;
        if (!result?.state) throw new Error('保存服务未返回有效状态');
        const current = copy(state);
        base = copy(result.state);
        revision = result.revision;
        replace(state, preserveLocal(next, current, result.state));
        dirty = !equal(base, state);
      })();
      try { await saving; } finally { saving = undefined; }
      // A later keystroke must be persisted as well; never overwrite it with an older reply.
      if (dirty && !depth && !disposed) timer = setTimeout(() => controller.flush().catch(error => reportError(error.message)), debounceMs);
    },
    async transaction(callback) {
      if (disposed) return { ok: false };
      if (depth) return callback();
      await controller.flush().catch(error => { reportError(error.message); throw error; });
      depth = 1;
      effects = [];
      const before = copy(state), committedBefore = copy(base);
      try {
        const value = await callback();
        if (!equal(before, state)) dirty = true;
        await controller.flush();
        depth = 0;
        const committedEffects = effects;
        effects = [];
        for (const effect of committedEffects) effect();
        return { ok: true, value };
      } catch (error) {
        depth = 0;
        effects = [];
        replace(state, equal(base, committedBefore) ? before : base);
        dirty = !equal(base, state);
        reportError(error.message || String(error));
        return { ok: false, error };
      }
    },
    async request(operation, payload = {}) {
      if (operation !== 'refresh') await controller.flush();
      const sent = copy(base);
      const result = await call(operation, payload);
      if (disposed) return result;
      if (result?.state) {
        const current = copy(state);
        base = copy(result.state);
        revision = result.revision;
        replace(state, preserveLocal(sent, current, result.state));
        dirty = !equal(base, state);
      }
      if (result?.capabilities) capabilities = result.capabilities;
      if (result?.settings) settings = result.settings;
      return result;
    },
    async adopt(result) {
      if (!result?.state) return;
      const current = copy(state), sent = copy(base);
      base = copy(result.state);
      revision = result.revision;
      replace(state, preserveLocal(sent, current, result.state));
      dirty = !equal(base, state);
    },
    async refresh() {
      if (disposed || depth || saving) return;
      const previous = copy({ state, capabilities, settings });
      await controller.request('refresh');
      if (!equal(previous, { state, capabilities, settings })) onChange();
    },
    dispose() {
      clearTimeout(timer);
      disposed = true;
      effects = [];
    },
  };
  return controller;
}
