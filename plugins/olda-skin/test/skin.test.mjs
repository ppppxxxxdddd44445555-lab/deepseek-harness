import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

test('retired appearance entry leaves the default product untouched', async () => {
  let plugin;
  const window = { __ModuleLoader__: { load(module) { plugin = module.factory(); } } };
  vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), { window });
  assert.equal(typeof plugin.apply, 'function');
  assert.equal(plugin.inject, undefined);
  const forbidden = new Proxy({}, { get() { throw new Error('The retired skin must not change product services'); } });
  plugin.apply(forbidden);
});
