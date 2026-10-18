import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkbenchClient } from '../src/client.js';

function observable(initial) {
  let value = initial;
  const listeners = new Set();
  return { getSnapshot: () => value, set(next) { value = next; for (const fn of listeners) fn(); }, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
}

function bench() {
  const effects = [], registrations = new Map(), conversationPanels = new Set(), styles = new Set();
  const selection = observable({ activePanelId: null });
  const original = ['listing-agent', 'oldaai-content-studio', 'third-party'].map(id => ({ options: { id, label: id } }));
  const document = { createElement: () => ({ dataset: {}, remove() { styles.delete(this); } }), head: { append: style => styles.add(style) } };
  const ctx = {
    effect(fn) { const dispose = fn(); if (typeof dispose === 'function') effects.push(dispose); },
    locale: { register: () => () => {}, subscribe: () => () => {}, bind: () => key => key },
    layout: { panelInfo: selection, selectPanel: activePanelId => selection.set({ activePanelId }) },
    uiWorkspace: { registerConversationPanel(id) { conversationPanels.add(id); return () => conversationPanels.delete(id); } },
    slots: {
      entriesOfSlot: () => original, subscribe: () => () => {},
      inject(name, fn) { const dispose = fn(); if (dispose) effects.push(dispose); },
      register(options, component) { registrations.set(options.key ?? options.name, { options, component }); return () => registrations.delete(options.key ?? options.name); },
    },
  };
  return { ctx, document, registrations, original, conversationPanels, styles, dispose: () => effects.reverse().forEach(fn => fn()) };
}

test('workbench loads host configuration, keeps native pages registered and disposes contributions', async () => {
  const originals = Object.fromEntries(['document', 'window', 'fetch'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const b = bench();
  globalThis.document = b.document;
  globalThis.window = { sessionStorage: { getItem: () => null, setItem() {} } };
  globalThis.fetch = async () => Response.json({ amazonPanels: ['listing-agent'], tiktokPanels: [], sharedPanels: ['oldaai-content-studio'] });
  try {
    const plugin = createWorkbenchClient({}, {}, { createSnapshotStore: observable }, {}, 'scoped CSS');
    await plugin.apply(b.ctx);
    assert.deepEqual([...b.conversationPanels], ['ecommerce-home-amazon', 'ecommerce-home-tiktok']);
    const face = b.registrations.get('sidebar.navigation').options.inject();
    assert.equal(b.registrations.get('settings.section').options.label(), 'integrations');
    assert.deepEqual(face.hooks.panels.getSnapshot().platform.map(p => p.id), ['listing-agent']);
    face.choosePlatform('tiktok');
    assert.equal(b.ctx.layout.panelInfo.getSnapshot().activePanelId, 'ecommerce-home-tiktok');
    assert.deepEqual(face.hooks.panels.getSnapshot().platform, []);
    assert.equal(b.original.length, 3);
    face.navigate('listing-agent');
    assert.equal(face.hooks.platform.getSnapshot(), 'amazon');
    assert.equal(b.ctx.layout.panelInfo.getSnapshot().activePanelId, 'listing-agent');
    b.dispose();
    assert.equal(b.registrations.size, 0);
    assert.equal(b.styles.size, 0);
    assert.equal(b.conversationPanels.size, 0);
  } finally {
    for (const [key, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
    }
  }
});
