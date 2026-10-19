import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

test('packaged skills retain their resources, Chinese titles and host registrations', async () => {
  const { apply } = await import('../index.js');
  const entries = new Map(), disposers = [];
  const ctx = {
    effect(fn) { const dispose = fn(); if (dispose) disposers.push(dispose); },
    skills: { register(skill) { entries.set(skill.name, skill); return () => entries.delete(skill.name); } },
  };
  await apply(ctx);
  assert.equal(entries.size, 5);
  for (const skill of entries.values()) {
    assert.match(skill.metadata.display_name, /^[\u4e00-\u9fff]+$/u);
    assert.ok(skill.content.includes('OLDA'));
    assert.ok(skill.description.startsWith(skill.metadata.display_name));
    assert.equal(skill.resourceBase.kind, 'directory');
    assert.match(await readFile(skill.path, 'utf8'), /name:/);
  }
  disposers.reverse().forEach(fn => fn());
  assert.equal(entries.size, 0);
});

test('shortcut insertion retains existing text and references without submitting', async () => {
  const { insertShortcut, createSkillSource } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const skill = catalog[1];
  let state = { draft: '我已有的资料', draftRev: 1, phase: 'plain', occurrences: [] }, submissions = 0;
  const input = {
    state: { getSnapshot: () => state },
    insertReference(ref, span) {
      assert.equal(span.start, state.draft.length);
      state = { ...state, draft: state.draft + ref.clipboardText, draftRev: state.draftRev + 1,
        occurrences: [...state.occurrences, ref] };
      return true;
    },
    focus() {}, submit() { submissions++; },
  };
  const actions = {
    captureInsertion() { return { start: state.draft.length, end: state.draft.length, draftRev: state.draftRev }; },
    insertText(text, span) {
    assert.equal(span.draftRev, state.draftRev);
    state = { ...state, draft: state.draft + text, draftRev: state.draftRev + 1 };
    return true;
  } };
  assert.equal(insertShortcut(input, actions, skill, catalog), 'inserted');
  assert.ok(state.draft.startsWith('我已有的资料'));
  assert.ok(state.draft.includes(skill.prompt));
  assert.equal(state.occurrences[0].label, '词库搭建');
  assert.equal(insertShortcut(input, actions, skill, catalog), 'existing');
  assert.equal(state.occurrences.length, 1);
  assert.equal(submissions, 0);
  const source = createSkillSource(catalog);
  assert.equal(await source.codec.serialize(skill.id, new AbortController().signal), `/${skill.id}`);
  assert.throws(() => source.codec.clipboardText('missing'), /Unknown/);
  await assert.rejects(source.codec.serialize('missing', new AbortController().signal), /Unknown/);
});

test('locked or stale drafts do not acquire a shortcut or lose their text', async () => {
  const { insertShortcut } = await import('../src/insertion.js');
  const skill = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'))[0];
  let attempted = false;
  const input = { state: { getSnapshot: () => ({ phase: 'submitting', draft: '保留', occurrences: [] }) },
    insertReference() { attempted = true; return false; }, focus() {} };
  assert.equal(insertShortcut(input, {}, skill, [skill]), 'blocked');
  assert.equal(attempted, false);
  input.state.getSnapshot = () => ({ phase: 'plain', draft: '保留', draftRev: 1, occurrences: [] });
  assert.equal(insertShortcut(input, { captureInsertion: () => ({ start: 2, end: 2, draftRev: 1 }) }, skill, [skill]), 'blocked');
});

test('guide insertion uses the native caret after a reference whose clipboard token is longer', async () => {
  const { insertShortcut } = await import('../src/insertion.js');
  const skill = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'))[1];
  let state = { draft: '已有资料', draftRev: 1, phase: 'plain', occurrences: [] }, caret = 4, guided = false;
  const input = { state: { getSnapshot: () => state }, focus() {},
    insertReference(ref, span) {
      assert.equal(span.start, caret);
      state = { ...state, draft: state.draft + ref.clipboardText + ' ', draftRev: 2 };
      caret += 2;
      return true;
    },
  };
  const actions = {
    captureInsertion() { return { start: caret, end: caret, draftRev: state.draftRev }; },
    insertText(text, span) { assert.equal(span.start, 6); guided = text.includes(skill.prompt); return true; },
  };
  assert.equal(insertShortcut(input, actions, skill, [skill]), 'inserted');
  assert.equal(guided, true);
});

test('switching shortcuts replaces the original invocation and guide while keeping user text', async () => {
  const { insertShortcut, SOURCE } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const [previous, next] = catalog, token = `/${previous.id}`;
  let state = { phase: 'plain', draftRev: 1, draft: `${token} \n${previous.prompt}\n补充要求`,
    occurrences: [{ source: SOURCE, ref: previous.id, offset: 0, length: token.length }] }, caret = 0;
  const input = { state: { getSnapshot: () => state }, focus() {},
    insertReference(ref, span) {
      assert.equal(span.start, 0);
      assert.equal(state.occurrences.length, 0);
      state = { ...state, draftRev: state.draftRev + 1, draft: `${ref.clipboardText} ${state.draft}`,
        occurrences: [{ ...ref, offset: 0, length: ref.clipboardText.length }] };
      caret = 2; return true;
    } };
  const actions = {
    captureInsertion: () => ({ start: caret, end: caret, draftRev: state.draftRev }),
    insertText(text, span) {
      assert.equal(span.draftRev, state.draftRev);
      if (!text) {
        state = { ...state, draftRev: state.draftRev + 1,
          draft: state.draft.slice(span.end + token.length - 1), occurrences: [] };
        caret = 0;
      } else {
        const at = span.start + state.occurrences[0].length - 1;
        state = { ...state, draftRev: state.draftRev + 1,
          draft: state.draft.slice(0, at) + text + state.draft.slice(at) };
      }
      return true;
    },
  };
  assert.equal(insertShortcut(input, actions, next, catalog), 'inserted');
  assert.deepEqual(state.occurrences.map(ref => ref.ref), [next.id]);
  assert.ok(state.draft.includes(next.prompt));
  assert.ok(!state.draft.includes(previous.prompt));
  assert.ok(state.draft.endsWith('补充要求'));
  assert.equal(insertShortcut(input, actions, next, catalog), 'existing');
});

test('client teardown removes the native codec, homepage entry, dictionary and stylesheet', async () => {
  const { createClient } = await import('../src/client.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const installed = new Set(), effects = [];
  const contribution = key => { installed.add(key); return () => installed.delete(key); };
  globalThis.document = {
    createElement: () => ({ dataset: {}, remove() { installed.delete('style'); } }),
    head: { append() { installed.add('style'); } },
  };
  const ctx = {
    effect(fn) { const dispose = fn(); if (dispose) effects.push(dispose); },
    locale: { register: () => contribution('locale') },
    inputTriggers: { registerSource: () => contribution('source') },
    slots: { inject(_name, fn) { effects.push(fn()); }, register: row => contribution(row.name) },
  };
  try {
    createClient({}, {}, catalog, '.olda-business-shortcuts{}').apply(ctx);
    assert.deepEqual([...installed].sort(), ['conversation.input.dock', 'locale', 'source', 'style']);
    effects.reverse().forEach(fn => fn());
    assert.equal(installed.size, 0);
  } finally {
    if (original) Object.defineProperty(globalThis, 'document', original); else delete globalThis.document;
  }
});

test('cancellation removes each unchanged guide but preserves other references and user text', async () => {
  const { cancelShortcuts, SOURCE } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  for (const skill of catalog) {
    const prefix = '我的资料 @report.csv\n', token = `/${skill.id}`;
    const state = { phase: 'plain', draftRev: 7,
      draft: `${prefix}${token} \n${skill.prompt}\n我的补充`,
      attachmentIds: ['upload-1'], occurrences: [
        { source: 'files', ref: 'report.csv', offset: 5, length: 11 },
        { source: SOURCE, ref: skill.id, offset: prefix.length, length: token.length },
      ] };
    const input = { state: { getSnapshot: () => state }, focus() {} };
    const actions = { insertText(text, span) {
      assert.equal(text, '');
      assert.deepEqual(span, { start: prefix.length - 10,
        end: prefix.length - 10 + 1 + 2 + skill.prompt.length + 1, draftRev: 7 });
      return true;
    } };
    assert.equal(cancelShortcuts(input, actions, catalog), 'cancelled');
    assert.deepEqual(state.attachmentIds, ['upload-1']);
  }
});

test('cancellation retains edited guides and will not delete another embedded reference', async () => {
  const { cancelShortcuts, SOURCE } = await import('../src/insertion.js');
  const skill = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'))[0];
  const token = `/${skill.id}`;
  for (const withReference of [false, true]) {
    const state = { phase: 'plain', draftRev: 2,
      draft: `${token} \n${withReference ? skill.prompt : '我修改过的任务要求'}\n`,
      occurrences: [{ source: SOURCE, ref: skill.id, offset: 0, length: token.length },
        ...(withReference ? [{ source: 'files', ref: 'note', offset: token.length + 5, length: 2 }] : [])] };
    assert.equal(cancelShortcuts({ state: { getSnapshot: () => state }, focus() {} }, {
      insertText(text, span) { assert.equal(text, ''); assert.equal(span.end, 1); return true; },
    }, [skill]), 'cancelled');
  }
});

test('text appended directly after an unchanged guide survives cancellation without retaining the template', async () => {
  const { cancelShortcuts, SOURCE } = await import('../src/insertion.js');
  const skill = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'))[0];
  const token = `/${skill.id}`, guide = ` \n${skill.prompt}`;
  const state = { phase: 'plain', draftRev: 2, draft: `${token}${guide}我的补充\n`,
    occurrences: [{ source: SOURCE, ref: skill.id, offset: 0, length: token.length }] };
  assert.equal(cancelShortcuts({ state: { getSnapshot: () => state }, focus() {} }, {
    insertText(text, span) { assert.equal(text, ''); assert.equal(span.end, 1 + guide.length); return true; },
  }, [skill]), 'cancelled');
});

test('legacy accumulated references cancel from the end with fresh revisions; locked and stale drafts stay intact', async () => {
  const { cancelShortcuts, SOURCE } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const first = `/${catalog[0].id}`, second = `/${catalog[1].id}`;
  let state = { phase: 'plain', draftRev: 3, draft: `${first} ${second}`,
    occurrences: [
      { source: SOURCE, ref: catalog[0].id, offset: 0, length: first.length },
      { source: SOURCE, ref: catalog[1].id, offset: first.length + 1, length: second.length },
    ] };
  const input = { state: { getSnapshot: () => state }, focus() {} }, spans = [];
  assert.equal(cancelShortcuts(input, { insertText(_text, span) {
    spans.push(span); state = { ...state, draftRev: 4 }; return true;
  } }, catalog), 'cancelled');
  assert.deepEqual(spans, [{ start: 2, end: 3, draftRev: 3 }, { start: 0, end: 1, draftRev: 4 }]);
  state = { ...state, phase: 'submitting' };
  assert.equal(cancelShortcuts(input, {}, catalog), 'blocked');
  state = { ...state, phase: 'plain' };
  assert.equal(cancelShortcuts(input, { insertText() { return false; } }, catalog), 'blocked');
});

test('shortcuts cover the ordinary new conversation and both platform homes only', async () => {
  const { isShortcutHome } = await import('../src/insertion.js');
  const blank = { blank: true, running: false, promptAttempted: false };
  assert.equal(isShortcutHome(null, blank), true);
  assert.equal(isShortcutHome('ecommerce-home-amazon', blank), true);
  assert.equal(isShortcutHome('ecommerce-home-tiktok', blank), true);
  assert.equal(isShortcutHome('listing-agent', blank), false);
  assert.equal(isShortcutHome(null, { ...blank, blank: false }), false);
  assert.equal(isShortcutHome(null, { ...blank, running: true }), false);
});

test('Chinese reference labels serialize to the recorded skill invocation tokens', async () => {
  const { createSkillSource } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const expected = JSON.parse(await readFile(new URL('./expected/skill-invocations.json', import.meta.url), 'utf8'));
  const source = createSkillSource(catalog);
  const actual = await Promise.all(catalog.map(async row => ({ label: row.name,
    messageToken: await source.codec.serialize(row.id, new AbortController().signal) })));
  assert.deepEqual(actual, expected);
});

test('recorded homepage states show one selected skill and one cancel control', async () => {
  const { createClient } = await import('../src/client.js');
  const { SOURCE } = await import('../src/insertion.js');
  const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
  const expected = JSON.parse(await readFile(new URL('./expected/selection.json', import.meta.url), 'utf8'));
  const components = new Map();
  const React = { createElement: (type, props, ...children) => ({ type, props, children }), useState: () => [false, () => {}] };
  createClient(React, {}, catalog, '').apply({
    effect() {},
    slots: { inject(_name, fn) { fn(); }, register(row, component) { components.set(row.name, component); } },
  });
  const buttons = node => !node || typeof node !== 'object' ? []
    : [...(node.type === 'button' ? [node] : []), ...node.children.flatMap(buttons)];
  const actual = [null, ...catalog].map(skill => {
    const input = { phase: 'plain', occurrences: skill ? [{ source: SOURCE, ref: skill.id }] : [] };
    const t = key => catalog.find(row => row.id === key)?.name ?? ({ title: '常用技能', cancel: '取消技能' })[key];
    const row = components.get('conversation.input.dock')({
      session: { blank: true }, input, t,
      useWorkbenchPanel: selector => selector({ activePanelId: null }),
    });
    assert.equal(components.has('conversation.input.overlay'), false);
    const shortcutButtons = buttons(row).filter(button => button.props['data-olda-business-skill']);
    const cancelButtons = buttons(row).filter(button => button.props['data-olda-cancel-skill']);
    assert.deepEqual(cancelButtons.map(button => button.props['data-olda-cancel-skill']), skill ? [skill.id] : []);
    return { selected: skill?.name ?? null,
      enabled: shortcutButtons.filter(button => !button.props.disabled).map(button => button.children.at(-1)),
      pressed: shortcutButtons.filter(button => button.props['aria-pressed']).map(button => button.children.at(-1)),
      cancel: cancelButtons.map(button => button.props['aria-label']),
    };
  });
  assert.deepEqual(actual, expected);
});
