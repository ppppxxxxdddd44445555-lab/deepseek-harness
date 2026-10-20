import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { createWorkbenchClient } from '../src/client.js';

const require = createRequire(new URL('../../../packages/client/ui-renderer/package.json', import.meta.url));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const dictionaries = JSON.parse(await readFile(new URL('../src/locales.json', import.meta.url), 'utf8'));

for (const platform of ['amazon', 'tiktok']) {
  test(`recorded ${platform} home output retains native composer and plugin availability`, async () => {
    const registrations = new Map(), cleanups = [];
    const Icon = () => React.createElement('span', { 'aria-hidden': true });
    const env = Object.fromEntries(['document', 'window', 'fetch'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    const observable = value => ({ getSnapshot: () => value, set(next) { value = next; } });
    globalThis.document = { createElement: () => ({ dataset: {}, remove() {} }), head: { append() {} } };
    globalThis.window = { sessionStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    globalThis.fetch = async () => Response.json({ amazonPanels: ['market-analysis'], tiktokPanels: [], sharedPanels: ['oldaai-content-studio'] });
    try {
      const actualPlugin = createWorkbenchClient(React, { IconGlobeOutlineRegular: Icon }, { createSnapshotStore: observable }, dictionaries, '', {});
      await actualPlugin.apply({
        inject() {},
        provide() {},
        effect(fn) { const cleanup = fn(); if (cleanup) cleanups.push(cleanup); },
        locale: { register: () => () => {}, subscribe: () => () => {}, bind: () => key => dictionaries.zh[key] },
        layout: { panelInfo: { subscribe: () => () => {} } },
        uiWorkspace: { registerConversationPanel: () => () => {} },
        slots: { entriesOfSlot: () => [], subscribe: () => () => {}, inject: (_name, fn) => fn(),
          register(options, component) { registrations.set(options.name, component); return () => {}; } },
      });
      const Home = registrations.get(`ecommerce.home.${platform}`);
      const factories = [];
      const html = renderToStaticMarkup(React.createElement(Home, {
        platform, sessionId: 'blank-session', t: key => dictionaries.zh[key],
        useSession: selector => selector({ blank: true }), useConversation: selector => selector({ activeTargets: new Set() }),
        usePanels: selector => selector({ platform: [{ id: 'market-analysis' }], common: [{ id: 'oldaai-content-studio' }] }),
        renderFactorySlot(name, options) { factories.push({ name, options }); return React.createElement('div', { 'data-native-composer': true }); },
        navigate() {},
      }));
      assert.deepEqual(factories, [{ name: 'conversation.content', options: { variant: 'embedded', phase: 'hero', hero: true } }]);
      const expected = new URL(`expected/home-${platform}.html`, import.meta.url);
      if (process.env.UPDATE_PLATFORM_OUTPUT === '1') await writeFile(expected, html + '\n');
      assert.equal(html + '\n', await readFile(expected, 'utf8'));
    } finally {
      cleanups.reverse().forEach(fn => fn());
      for (const key of ['document', 'window', 'fetch']) {
        if (env[key] === undefined) delete globalThis[key]; else Object.defineProperty(globalThis, key, env[key]);
      }
    }
  });
}
