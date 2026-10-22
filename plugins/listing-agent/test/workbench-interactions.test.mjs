import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { SCENARIOS, CATEGORIES } from '../lib/core.js';

const requireRenderer = createRequire(new URL('../../../packages/client/ui-renderer/package.json', import.meta.url));
const React = requireRenderer('react');
const { createRoot } = requireRenderer('react-dom/client');
const { Simulate } = requireRenderer('react-dom/test-utils');
const { act } = React;

// Each case owns its DOM and plugin instance; node:test runs this file's cases serially.
async function mount(t, { tasks = [], workbench = null, language } = {}) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true };
  const previous = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  let root, dispose;
  t.after(async () => {
    try {
      if (root) await act(async () => root.unmount());
      dispose?.();
    } finally {
      dom.window.close();
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete globalThis[key];
      }
    }
  });
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  const records = new Map(tasks.map(task => [task.id, { task: { ...task, result: { kind: 'listing-result', taskId: task.id,
    items: [{ productId: 'p1', title: task.id, bullets: [], keywords: [], findings: [], evidence: [], missingFacts: [] }] } }, drafts: [] }]));
  const writes = [];
  const fetch = async (_url, options) => {
    const message = JSON.parse(options.body), { action, args } = message.payload;
    let value;
    if (action === 'bootstrap') value = { tasks, scenarios: SCENARIOS, categories: CATEGORIES, preferences: {}, workbench };
    else if (action === 'task.get') value = structuredClone(records.get(args.taskId));
    else if (action === 'draft.save') {
      const saved = { productId: args.productId, version: 1, content: args.content };
      records.get(args.taskId).drafts = [saved]; writes.push(action); value = saved;
    } else if (action === 'workbench.save') value = {};
    else throw new Error(`Unexpected action: ${action}`);
    return { ok: true, json: async () => ({ type: 'server-response', rpcId: message.rpcId, result: { ok: true, value } }) };
  };
  let entry, Workspace, Dock, dictionaries;
  vm.runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
    window: { __ModuleLoader__: { load(value) { entry = value; } } }, document: dom.window.document,
    fetch, AbortController, URL, Blob, setTimeout, clearTimeout, console, crypto: { randomUUID: () => 'request' },
  });
  const client = entry.factory(name => name === 'react' ? React : {
    Tooltip: ({ label, children }) => React.createElement('span', { 'data-tooltip': label }, children),
  });
  dispose = client.apply({ effect: setup => setup(), locale: { register: (_namespace, values) => { dictionaries = values; return () => {}; } },
    slots: { inject: (_name, setup) => setup(), register(options, component) {
      if (options.name === 'listing.agent.workspace') Workspace = component;
      if (options.name === 'conversation.input.dock') Dock = component;
      return () => {};
    } },
    uiWorkspace: { registerConversationPanel: () => () => {} }, uiConversation: { events: { register: () => () => {} } },
  });
  const props = { sessionId: 's1', t: key => language ? dictionaries[language][key] : key,
    useSession: select => select({ openState: 'open', blank: false }), useInput: select => select({ draft: 'Native draft stays' }),
    usePanelInfo: select => select({ activePanelId: 'listing-agent' }),
    useConversation: select => select({ activeTargets: new Set(['chat']) }), useSessions: select => select({ byId: {} }),
    renderFactorySlot: () => null };
  root = createRoot(dom.window.document.getElementById('root'));
  await act(async () => root.render(React.createElement(React.Fragment, null,
    React.createElement(Workspace, props), React.createElement(Dock, props))));
  const doc = dom.window.document;
  const click = async (text, scope = doc) => {
    const button = [...scope.querySelectorAll('button')].find(x => x.textContent === text);
    assert.ok(button, `Missing button: ${text}`);
    await act(async () => button.click());
  };
  return { doc, dom, click, writes, records };
}

test('example fields clear together while site, language and selected product references stay', async t => {
  const { doc, click } = await mount(t, { workbench: { scenario: 'create', site: 'DE', language: 'de-DE',
    products: [{ id: 'own1', name: 'Selected product', role: 'own' }], fields: {} } });
  await click('guideFill');
  await click('fillExample');
  const form = doc.querySelector('.la-brief-form');
  assert.ok([...form.querySelectorAll('input,textarea')].some(x => x.value));
  await click('clearForm', form);
  assert.ok([...form.querySelectorAll('input,textarea')].every(x => x.value === ''));
  assert.deepEqual([...form.querySelectorAll('select')].map(x => x.value), ['DE', 'de-DE']);
  assert.match(doc.querySelector('.la-chips').textContent, /Selected product/);
  assert.equal(doc.querySelector('.la-notice'), null, 'example confirmation and validation must clear too');
});

test('free-input instructions belong to the button tooltip, with a separate composer header', async t => {
  const { doc, click } = await mount(t);
  await click('modeFree');
  assert.equal([...doc.querySelectorAll('p')].some(x => x.textContent === 'freeHint'), false);
  const tooltip = doc.querySelector('[data-tooltip="freeHint"]');
  assert.ok(tooltip?.querySelector('button'));
  assert.ok(doc.querySelector('.la-composer-header'));
});

test('switching workspace panes retains creation fields, product references and native content', async t => {
  const { doc, click } = await mount(t, { workbench: { scenario: 'create', site: 'US', language: 'en-US',
    products: [{ id: 'own1', name: 'Retained product', role: 'own' }], fields: {} } });
  await click('guideFill');
  await click('fillExample');
  const form = doc.querySelector('.la-brief-form');
  const values = [...form.querySelectorAll('input,textarea')].map(node => node.value);
  const native = doc.querySelector('.la-native');
  await click('materials', doc.querySelector('.la-mobile-tabs'));
  assert.equal(doc.querySelector('.la-workspace').dataset.mobileTab, 'materials');
  await click('conversation', doc.querySelector('.la-mobile-tabs'));
  assert.equal(doc.querySelector('.la-workspace').dataset.mobileTab, 'conversation');
  assert.equal(doc.querySelector('.la-native'), native);
  assert.equal(doc.querySelector('.la-brief-form'), form);
  assert.deepEqual([...form.querySelectorAll('input,textarea')].map(node => node.value), values);
  assert.match(doc.querySelector('.la-chips').textContent, /Retained product/);
});

test('each task expands inline and collapsing retains saved copy and unsaved edits', async t => {
  const tasks = ['first', 'second'].map((id, i) => ({ id, scenario: 'create', status: 'completed', createdAt: '2026-10-21',
    completedSeq: i + 1, products: [{ id: 'p1', name: 'Cup' }] }));
  const { doc, click, writes, records } = await mount(t, { tasks });
  await click('showDetails', doc.querySelectorAll('.la-task-row')[0]);
  const rows = doc.querySelectorAll('.la-task-entry');
  assert.equal(rows.length, 2);
  const first = rows[0];
  assert.ok(first.querySelector('[data-listing-agent=result]'));
  assert.equal(rows[1].querySelector('[data-listing-agent=result]'), null);
  const textarea = first.querySelector('textarea');
  await act(async () => {
    Simulate.change(textarea, { target: { value: 'Edited title' } });
  });
  await click('hideDetails', first);
  assert.ok(first.querySelector('.la-task-result').hidden);
  assert.equal(rows[1].querySelector('button[aria-expanded]').disabled, true, 'collapsed unsaved edits still block switching');
  await click('showDetails', first);
  assert.equal(first.querySelector('textarea'), textarea, 'collapse keeps the editor mounted');
  assert.equal(textarea.value, 'Edited title');
  assert.equal([...first.querySelectorAll('button')].find(x => x.textContent === 'save').disabled, false);
  await click('save', first);
  assert.deepEqual(writes, ['draft.save']);
  await click('hideDetails', first);
  await click('showDetails', rows[1]);
  await click('showDetails', first);
  assert.equal(first.querySelector('textarea').value, 'Edited title');
  assert.equal(records.get('first').drafts[0].content.title, 'Edited title');
  assert.deepEqual(writes, ['draft.save'], 'expand/collapse must never save or delete copy');
});

for (const language of ['zh', 'en']) test(`workbench controls retain their localized presentation (${language})`, async t => {
  const { doc } = await mount(t, { language, tasks: [{ id: 'task1', status: 'completed', scenario: 'create',
    createdAt: '2026-10-21', products: [{ id: 'p1', name: 'Cup' }] }] });
  const read = () => ({
    workspaceViews: {
      labels: [...doc.querySelectorAll('.la-mobile-tabs button')].map(node => node.textContent),
      active: doc.querySelector('.la-workspace').dataset.mobileTab,
      maxWidth: Number(doc.querySelector('style').textContent.match(/@container listing-workbench \(max-width:(\d+)px\)\{\.la-columns\{display:flex/)[1]),
    },
    freeInput: doc.querySelector('.la-mode-toggle button').textContent,
    instructions: doc.querySelector('[data-tooltip]').getAttribute('data-tooltip'),
    taskActions: [...doc.querySelector('.la-task-row').querySelectorAll('button')].map(x => x.textContent),
    resultInsideTask: Boolean(doc.querySelector('.la-task-entry [data-listing-agent=result]')),
    collapsed: doc.querySelector('.la-task-result').hidden,
  });
  const expanded = read();
  await act(async () => doc.querySelector('.la-task-row button[aria-expanded]').click());
  const collapsed = read();
  assert.deepEqual({ expanded, collapsed }, JSON.parse(readFileSync(new URL(`./expected/workbench-${language}.json`, import.meta.url), 'utf8')));
});
