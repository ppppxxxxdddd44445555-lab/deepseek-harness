import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';

const require = createRequire(new URL('../../../packages/client/ui-renderer/package.json', import.meta.url));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

for (const language of ['zh', 'en']) {
  test(`recorded ${language} welcome presents the OLDA mark and localized copy`, async () => {
    const components = new Map();
    let plugin, dictionaries;
    vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), {
      document: { title: 'OLDA AI' },
      window: { __ModuleLoader__: { load(module) { plugin = module.factory(() => React); } } },
    });
    plugin.apply({
      effect: fn => fn(),
      theme: { overrideTokens: () => () => {} },
      locale: { register(_ns, value) { dictionaries = value; return () => {}; } },
      slots: { inject: (_name, fn) => fn(), register(options, component) { components.set(options.name, component); return () => {}; } },
    });
    const html = renderToStaticMarkup(React.createElement(components.get('conversation.hero.brand.mark'), { t: key => dictionaries[language][key] }));
    const expected = new URL(`expected/hero-${language}.html`, import.meta.url);
    if (process.env.UPDATE_OLDA_OUTPUT === '1') {
      await mkdir(new URL('expected/', import.meta.url), { recursive: true });
      await writeFile(expected, html + '\n');
    }
    assert.equal(html + '\n', await readFile(expected, 'utf8'));
  });
}
