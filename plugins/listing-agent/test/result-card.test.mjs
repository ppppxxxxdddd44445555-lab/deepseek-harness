import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

// Use the checkout's matching React renderer; node:test isolates this file's DOM globals.
const requireRenderer = createRequire(new URL('../../../packages/client/ui-renderer/package.json', import.meta.url));
const React = requireRenderer('react');
const { createRoot } = requireRenderer('react-dom/client');
const { act } = React;

test('task completion reveals its result and selects the scenario tab without a history click', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true };
  const previous = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  let root, dispose;
  try {
    const content = { productId: 'p1', title: 'Cup', bullets: ['Reusable cup'], keywords: ['cup'], findings: ['Check material'], evidence: [], missingFacts: [] };
    let task = { id: 't1', status: 'running', scenario: 'create', completedSeq: 4, products: [{ id: 'p1', name: 'Cup' }] };
    let revision = 1;
    const fetch = async (_url, options) => {
      const message = JSON.parse(options.body);
      const action = message.payload.action;
      const value = action === 'bootstrap'
        ? { tasks: [structuredClone(task)], scenarios: [], preferences: {}, workbench: null }
        : action === 'task.get'
          ? { task: { ...structuredClone(task), result: { kind: 'listing-result', taskId: task.id, items: [content] } }, drafts: [] }
          : { records: [], page: {} };
      return { ok: true, json: async () => ({ type: 'server-response', rpcId: message.rpcId, result: { ok: true, value } }) };
    };
    let entry, Workspace;
    vm.runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
      window: { __ModuleLoader__: { load(value) { entry = value; } } }, document: dom.window.document,
      fetch, AbortController, URL, Blob, setTimeout, clearTimeout, console, crypto: { randomUUID: () => 'request' },
    });
    const client = entry.factory(name => name === 'react' ? React : { Tooltip: ({ children }) => children });
    dispose = client.apply({ effect: setup => setup(), locale: { register: () => () => {} },
      slots: { inject: (_name, setup) => setup(), register(options, component) { if (options.name === 'listing.agent.workspace') Workspace = component; return () => {}; } },
      uiWorkspace: { registerConversationPanel: () => () => {} }, uiConversation: { events: { register: () => () => {} } },
    });
    const props = { sessionId: 's1', t: key => key,
      useProjection: () => ({ revision }), useSession: select => select({ openState: 'open', blank: false }),
      useConversation: select => select({ activeTargets: new Set(['chat']) }), useSessions: select => select({ byId: {} }),
      renderFactorySlot: () => null };
    root = createRoot(dom.window.document.getElementById('root'));
    const render = async () => { await act(async () => root.render(React.createElement(Workspace, { ...props }))); };
    const selectedTabs = () => [...dom.window.document.querySelectorAll('[role=tab][aria-selected=true]')].map(x => x.textContent);
    await render();
    assert.equal(dom.window.document.querySelector('[data-listing-agent=result]'), null);
    task = { ...task, status: 'completed' }; revision++;
    await render();
    assert.ok(dom.window.document.querySelector('[data-listing-agent=result]'));
    assert.ok(selectedTabs().includes('history'));
    assert.ok(selectedTabs().includes('content'));
    task = { ...task, id: 't2', scenario: 'compliance', completedSeq: 14 }; revision++;
    await render();
    assert.ok(selectedTabs().includes('evidenceTab'));
    task = { ...task, id: 't3', scenario: 'keywords', completedSeq: 24 }; revision++;
    await render();
    assert.ok(selectedTabs().includes('keywordTab'));
    const library = [...dom.window.document.querySelectorAll('[role=tab]')].find(x => x.textContent === 'libraryTab');
    await act(async () => library.click());
    revision++; await render();
    assert.ok(selectedTabs().includes('libraryTab'), 'an unchanged completion must not override manual navigation');
  } finally {
    if (root) await act(async () => root.unmount());
    dispose?.(); dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('loading an old version can return to the latest saved draft without saving or changing history', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true };
  const previous = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  let root, dispose;
  try {
    const content = title => ({ productId: 'p1', title, description: `${title} description`, bullets: [], keywords: [], findings: [], evidence: [], missingFacts: [] });
    const old = content('Old title'), latest = content('Latest title');
    const record = {
      task: { id: 'task1', status: 'completed', scenario: 'create', products: [{ id: 'p1', name: 'Cup' }],
        result: { kind: 'listing-result', taskId: 'task1', items: [old] } },
      drafts: [{ productId: 'p1', version: 2, content: latest, versions: [{ version: 1, content: old }, { version: 2, content: latest }] }],
    };
    const requests = [];
    const fetch = async (_url, options) => {
      const message = JSON.parse(options.body);
      requests.push(message.payload.action);
      assert.equal(message.payload.action, 'task.get');
      return { ok: true, json: async () => ({ type: 'server-response', rpcId: message.rpcId, result: { ok: true, value: structuredClone(record) } }) };
    };
    let entry, Card;
    vm.runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
      window: { __ModuleLoader__: { load(value) { entry = value; } } }, document: dom.window.document,
      fetch, AbortController, URL, Blob, setTimeout, clearTimeout, console, crypto: { randomUUID: () => 'request1' },
    });
    const client = entry.factory(name => name === 'react' ? React : { Tooltip: ({ children }) => children });
    dispose = client.apply({ effect: setup => setup(), locale: { register: () => () => {} },
      slots: { inject: (_name, setup) => setup(), register(options, component) { if (options.name === 'conversation.chat.node') Card = component; return () => {}; } },
      uiWorkspace: { registerConversationPanel: () => () => {} },
      uiConversation: { events: { register: () => () => {} } },
    });
    root = createRoot(dom.window.document.getElementById('root'));
    await act(async () => root.render(React.createElement(Card, { sessionId: 's1', taskId: 'task1', t: key => key })));
    const doc = dom.window.document;
    assert.equal(doc.querySelector('textarea').value, 'Latest title');
    assert.equal(doc.querySelectorAll('textarea')[1].value, 'Latest title description');
    await act(async () => {
      const select = doc.querySelector('.la-version-select select');
      select.value = '1';
      select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.equal(doc.querySelector('textarea').value, 'Old title');
    assert.equal(doc.querySelectorAll('textarea')[1].value, 'Old title description');
    const discard = [...doc.querySelectorAll('button')].find(button => button.textContent === 'discardEdits');
    assert.ok(discard, 'historical content must have an explicit way back to the latest saved draft');
    await act(async () => discard.click());
    assert.equal(doc.querySelector('textarea').value, 'Latest title');
    assert.equal(doc.querySelectorAll('textarea')[1].value, 'Latest title description');
    assert.equal(doc.querySelector('.la-version-select select').disabled, false);
    assert.equal([...doc.querySelectorAll('button')].find(button => button.textContent === 'exportTxt').disabled, false);
    assert.deepEqual(requests, ['task.get']);
    assert.equal(record.drafts[0].version, 2);
  } finally {
    if (root) await act(async () => root.unmount());
    dispose?.();
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
