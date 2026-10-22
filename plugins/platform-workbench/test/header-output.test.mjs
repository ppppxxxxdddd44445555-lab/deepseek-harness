import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createWorkbenchClient } from '../src/client.js';

const require = createRequire(new URL('../../../packages/client/ui-renderer/package.json', import.meta.url));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const dictionaries = JSON.parse(await readFile(new URL('../src/locales.json', import.meta.url), 'utf8'));
const artwork = Object.fromEntries(await Promise.all(['amazon', 'tiktok'].map(async id => {
  const svg = await readFile(new URL(`../src/brands/${id}.svg`, import.meta.url), 'utf8');
  return [id, { viewBox: svg.match(/viewBox="([^"]+)"/)[1], body: svg.replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim() }];
})));

for (const language of ['zh', 'en']) for (const platform of ['amazon', 'tiktok']) {
  test(`recorded ${language} ${platform} switcher offers branded choices and identifies the selection`, async () => {
    let Header;
    const effects = [];
    const env = Object.fromEntries(['document', 'window', 'fetch'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    const h = React.createElement;
    // Expose the native Menu's existing row data for a keyless output snapshot.
    const Menu = props => h('div', null, props.anchor, h('div', { role: 'menu' }, ...props.items.map(item => h('button', { key: item.id, role: 'menuitem' }, item.label))));
    const Tooltip = ({ children }) => children;
    const Icon = () => h('svg', { 'aria-hidden': true });
    globalThis.document = { createElement: () => ({ dataset: {}, remove() {} }), head: { append() {} } };
    globalThis.window = { sessionStorage: { getItem: () => platform, setItem() {} }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    globalThis.fetch = async () => Response.json({ amazonPanels: [], tiktokPanels: [], sharedPanels: [] });
    try {
      const plugin = createWorkbenchClient(React, { Menu, Tooltip, IconChevronDownOutlineRegular: Icon, IconCheckOutlineRegular: Icon },
        { createSnapshotStore: value => ({ getSnapshot: () => value, set(next) { value = next; } }) }, dictionaries, '', artwork);
      await plugin.apply({
        inject() {},
        provide() {},
        effect(fn) { const cleanup = fn(); if (cleanup) effects.push(cleanup); },
        locale: { register: () => () => {}, subscribe: () => () => {}, bind: () => key => dictionaries[language][key] },
        layout: { panelInfo: { subscribe: () => () => {} } },
        uiWorkspace: { registerConversationPanel: () => () => {} },
        slots: { entriesOfSlot: () => [], subscribe: () => () => {}, inject: (_name, fn) => fn(),
          register(options, component) { if (options.name === 'sidebar.header') Header = component; return () => {}; } },
      });
      const html = renderToStaticMarkup(h(Header, { wide: true, usePlatform: selector => selector(platform), choosePlatform() {}, t: key => dictionaries[language][key] }));
      assert.match(html, /data-platform-brand="amazon"/);
      assert.match(html, /data-platform-brand="tiktok"/);
      assert.match(html, /AMZ /);
      assert.match(html, /TK /);
      assert.equal((html.match(/data-platform-selected="true"/g) ?? []).length, 1);
      assert.doesNotMatch(html, /♪|>a<|跨境电商工作台|Commerce workspace/);
      const expected = new URL(`expected/header-${platform}-${language}.html`, import.meta.url);
      if (process.env.UPDATE_PLATFORM_OUTPUT === '1') await writeFile(expected, html + '\n');
      assert.equal(html + '\n', await readFile(expected, 'utf8'));
    } finally {
      effects.reverse().forEach(dispose => dispose());
      for (const key of ['document', 'window', 'fetch']) {
        if (env[key] === undefined) delete globalThis[key]; else Object.defineProperty(globalThis, key, env[key]);
      }
    }
  });
}
