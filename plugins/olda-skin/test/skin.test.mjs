import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

async function fixture() {
  const registrations = new Map(), effects = [], tokens = new Map();
  let plugin;
  const React = { createElement: (type, props, ...children) => ({ type, props, children }) };
  const document = { title: 'Original title', head: { append() {} }, querySelectorAll: () => [], createElement: () => ({ dataset: {}, setAttribute() {}, remove() {} }) };
  const window = { __ModuleLoader__: { load: module => { plugin = module.factory(() => React); } } };
  vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), { window, document, URL });
  const ctx = {
    effect(fn) { const off = fn(); if (typeof off === 'function') effects.push(off); },
    theme: { overrideTokens(id, value) { tokens.set(id, value); return () => tokens.delete(id); } },
    locale: { register: () => () => {} },
    slots: {
      inject(name, fn) { const result = fn(); if (typeof result === 'function') effects.push(result); else if (result?.[Symbol.iterator]) for (const off of result) effects.push(off); },
      register(options, component) { registrations.set(options.name, component); return () => registrations.delete(options.name); },
    },
  };
  plugin.apply(ctx);
  return { document, tokens, registrations, dispose: () => effects.reverse().forEach(off => off()) };
}

test('OLDA identity owns the browser title and restores it on unload', async () => {
  const app = await fixture();
  assert.equal(app.document.title, 'OLDA AI');
  app.dispose();
  assert.equal(app.document.title, 'Original title');
  assert.equal(app.tokens.size, 0);
  assert.equal(app.registrations.size, 0);
});

test('sidebar uses the supplied circular arrow artwork at the requested size', async () => {
  const app = await fixture();
  const Mark = app.registrations.get('sidebar.brand.mark');
  const mark = Mark({ size: 24 });
  assert.equal(mark.type, 'svg');
  assert.equal(mark.props.viewBox, '0 0 512 512');
  assert.equal(mark.props.width, 24);
  app.dispose();
});

function contrast(ink, paper) {
  function luminance(hex) {
    const rgb = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  }
  const values = [luminance(ink), luminance(paper)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

test('warm themes keep body copy and primary button labels readable', async () => {
  const app = await fixture();
  const palette = app.tokens.get('@olda/dsh-skin');
  assert.equal(palette['--dsw-alias-bg-base'].light, '#faf9f5');
  assert.equal(palette['--dsw-specific-sidebar-fill'].light, '#f0eee6');
  assert.equal(palette['--dsw-alias-button-primary-fill'].light, '#b75b3c');
  for (const value of Object.values(palette)) {
    assert.equal(typeof value.light, 'string');
    assert.equal(typeof value.dark, 'string');
  }
  for (const mode of ['light', 'dark']) {
    for (const token of ['--dsw-alias-label-primary', '--dsw-alias-label-secondary', '--dsw-alias-label-tertiary']) {
      assert.ok(contrast(palette[token][mode], palette['--dsw-alias-bg-base'][mode]) >= 4.5, `${mode} ${token}`);
    }
    assert.ok(contrast(palette['--dsw-alias-label-primary-inverted'][mode], palette['--dsw-alias-button-primary-fill'][mode]) >= 4.5, `${mode} button label`);
  }
  app.dispose();
});
