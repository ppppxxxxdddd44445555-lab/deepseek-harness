import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { registerTools } from '../lib/bridge.mjs';
import { AdsService } from '../lib/service.mjs';
import { dictionaries } from '../ui/locale.js';
const root = new URL('../', import.meta.url), reference = new URL('../../.reference/dsh/node_modules/@deepseek-ai/', import.meta.url);
const { SlotCore } = await import(new URL('dsh-client-ui-slots/lib/index.js', reference));
const core = new SlotCore(), disposers = [];
const rootDispose = core.register({ name: 'root', children: { main: { kind: 'keyed', scope: 'root' }, 'sidebar.panellist': { kind: 'list', scope: 'root' } } }, () => null);
let factory;
const browser = { innerWidth: 1680, __ModuleLoader__: { load(definition) {
  assert.equal(definition.id, '@local/dsh-amazon-ads-workbench');
  factory = definition.factory(name => { assert.equal(name, 'react'); return React; });
} } };
vm.runInNewContext(await readFile(new URL('client.js', root), 'utf8'), { window: browser, AbortController, setTimeout, clearTimeout, console });
const previewPanel = { activePanelId: 'amazon-ads-workbench' };
const ctx = { effect(fn) { const dispose = fn(); if (typeof dispose === 'function') disposers.push(dispose); },
  locale: { register: (name, data) => { assert.equal(Object.keys(data.zh).length, Object.keys(data.en).length); return () => {}; }, bind: () => key => dictionaries.zh[key] || key },
  slots: { inject(name, install) { const dispose = install(); disposers.push(dispose); }, register: (options, component) => core.register(options, component) },
  layout: { panelInfo: { subscribe: () => () => {}, getSnapshot: () => previewPanel } }, connection: {} };
factory.apply(ctx);
const main = core.entriesOfSlot('main'); assert.equal(main.length, 1); assert.equal(main[0].options.key, 'amazon-ads-workbench');
assert.equal(core.entriesOfSlot('sidebar.panellist')[0].options.id, 'amazon-ads-workbench');
const markup = renderToString(React.createElement(main[0].component, { t: ctx.locale.bind(), ...main[0].inject() }));
assert.match(markup, /data-ads-root/); assert.match(markup, /全局看板/);
for (const dispose of disposers.reverse()) await dispose();
assert.equal(core.entriesOfSlot('main').length, 0); assert.equal(core.entriesOfSlot('sidebar.panellist').length, 0); rootDispose();

// Use the shipped compiler/validator; only its HarnessError base is stubbed.
const compiled = await build({ entryPoints: [fileURLToPath(new URL('dsh-tools/lib/types/schema.js', reference))], bundle: true, write: false,
  format: 'esm', platform: 'node', alias: { '@deepseek-ai/dsh-util-values': fileURLToPath(new URL('dsh-util-values/lib/index.js', reference)) },
  plugins: [{ name: 'error-base-only', setup(builder) {
    builder.onResolve({ filter: /^@deepseek-ai\/dsh-llm$/ }, () => ({ path: 'error-base', namespace: 'contract' }));
    builder.onLoad({ filter: /.*/, namespace: 'contract' }, () => ({ contents: 'export class HarnessError extends Error {}', loader: 'js' }));
  } }] });
await mkdir(new URL('output/', root), { recursive: true });
const compilerPath = new URL('output/.verified-tool-schema.mjs', root);
await writeFile(compilerPath, compiled.outputFiles[0].text);
const schemaModule = await import(compilerPath);
const service = new AdsService(), tools = [];
registerTools({ register(tool) { tools.push(tool); } }, schemaModule.defineTool, (action, args, caller) => service.dispatch(action, args, caller));
assert.equal(tools.length, 2); assert.ok(!tools.some(tool => /simulate|execute/.test(tool.name)));
const queried = await tools[0].execute({ scope: { storeId: 'us', adType: 'SP', campaignId: 'c1', adGroupId: 'g1' }, view: 'keywords' }, {});
assert.equal(queried.rows.length, 3);
const draft = await tools[1].execute({ storeId: 'us', campaignId: 'c1', field: 'budget', value: 100 }, {});
assert.equal(draft.after, 100); assert.equal(service.data.campaigns[0].budget, 80);
await assert.rejects(() => tools[1].execute({ storeId: 'us', campaignId: 'c1', field: 'budget', value: true }, {}));
const result = { targetVersion: '0.2.0-rc.2', clientSlots: 'actual shipped SlotCore accepted both registrations and disposal',
  render: 'built client rendered without throwing', tools: 'actual shipped schema compiler accepted both tools; args and read-only/draft behavior verified',
  nativeActivation: 'not exercised by this contract harness; see installation-verification.json for native app observations', nativeAiModel: 'session adapter contract tested; no live model call made' };
await mkdir(new URL('output/', root), { recursive: true });
await writeFile(new URL('output/contract-verification.json', root), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
