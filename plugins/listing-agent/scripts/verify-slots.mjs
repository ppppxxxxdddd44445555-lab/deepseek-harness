#!/usr/bin/env node
/**
 * Read-only registration-contract verification against DSH's actual SlotCore.
 * Requires the target DSH development packages in node_modules. The built-in
 * declaration metadata below is transcribed from DSH 0.2.0-rc.2's shipped
 * ui-layout, ui-sidebar, ui-conversation and ui-chat sources.
 *
 * Runs the plugin's real client.apply with a thin Context adapter. React is not
 * rendered, no HTML preview is created, no model is called, and no DSH profile
 * is read or changed. Locale/source-hook behavior is outside this check.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { SlotCore, resolveSlotLabel } from '@deepseek-ai/dsh-client-ui-slots';

const core = new SlotCore();
const unusedComponent = () => null;

// Framework declarations from the target distribution. These are contract
// inputs; registrations and their cascading teardown run in the real SlotCore.
core.register({ name: 'root', children: {
  main: { kind: 'keyed', scope: 'root' },
  sidebar: { kind: 'single', scope: 'root' },
  'conversation.view': { kind: 'list', scope: 'session' },
} }, unusedComponent);
core.register({ name: 'sidebar', children: {
  'sidebar.panellist': { kind: 'list', scope: 'root' },
} }, unusedComponent);
core.registerFactory({ name: 'conversation.content', scope: 'session-maybe', children: {
  'conversation.composer.bar': { kind: 'single', scope: 'session-maybe' },
  'conversation.input.dock': { kind: 'list', scope: 'session' },
} }, unusedComponent);
core.register({ name: 'conversation.composer.bar', children: {
  'conversation.composer.dock': { kind: 'list', scope: 'session' },
} }, unusedComponent);
core.register({ name: 'conversation.view', id: 'chat', children: {
  'conversation.chat.node': { kind: 'keyed', scope: 'session' },
} }, unusedComponent);

let entry;
const styles = new Set();
const moduleWindow = { __ModuleLoader__: { load(value) { entry = value; } } };
vm.runInNewContext(await readFile(new URL('../client.js', import.meta.url), 'utf8'), {
  window: moduleWindow,
  // This memory-only style seat lets apply/dispose execute without a document
  // or browser. It intentionally provides no DOM rendering functionality.
  document: {
    createElement(tag) {
      assert.equal(tag, 'style', 'registration may create only its stylesheet');
      return { dataset: {}, textContent: '', remove() { styles.delete(this); } };
    },
    head: { appendChild(node) { styles.add(node); } },
  },
  fetch: async () => { throw new Error('Slot verification must not perform network I/O'); },
  AbortController, URL, Blob, console, setTimeout, clearTimeout,
  crypto: { randomUUID: () => 'offline-verification' },
}, { filename: 'dsh-listing-agent/client.js' });
assert.equal(entry?.id, '@local/dsh-listing-agent');
const client = entry.factory(name => {
  assert.ok(['react', '@deepseek-ai/dsh-client-ui-primitives'].includes(name), 'client only consumes React and shared UI primitives');
  return {}; // apply only registers component values; hooks are never invoked.
});

const dictionaries = new Map();
const registrations = [];
const context = {
  locale: {
    register(namespace, values) {
      assert.equal(dictionaries.has(namespace), false, 'namespace must have one owner');
      dictionaries.set(namespace, values);
      return () => dictionaries.delete(namespace);
    },
    bind(namespace) { return key => dictionaries.get(namespace)?.zh?.[key] ?? key; },
  },
  slots: {
    inject(name, setup) {
      assert.ok(core.spec(name), `missing shipped slot declaration: ${name}`);
      return setup();
    },
    register(options, component) {
      registrations.push(options);
      return core.register(options, component);
    },
  },
  uiWorkspace: { registerConversationPanel: () => () => {} },
  uiConversation: { events: { register(definition) {
    assert.equal(definition.kind, 'listing-agent-result');
    return () => {};
  } } },
  effect(setup) { return setup(); },
};

const dispose = client.apply(context);
assert.equal(typeof dispose, 'function');
assert.equal(registrations.length, 6);
assert.deepEqual(JSON.parse(JSON.stringify(core.spec('listing.agent.workspace'))), { kind: 'single', scope: 'session-maybe' });

const registrationSummary = registrations.map(options => {
  const declaration = core.spec(options.name);
  assert.ok(declaration, `registration must have a live declaration: ${options.name}`);
  const label = options.label === undefined ? undefined : resolveSlotLabel(options.label);
  if (label !== undefined) assert.ok(typeof label === 'string' && label.length > 0, 'sidebar labels must resolve to displayable text');
  return { name: options.name, key: options.key, id: options.id, kind: declaration.kind, scope: declaration.scope, label };
});
assert.ok(registrationSummary.some(value => value.name === 'main' && value.key === 'listing-agent' && value.kind === 'keyed'));
assert.ok(registrationSummary.some(value => value.name === 'conversation.input.dock' && value.id === 'listing-agent' && value.scope === 'session'));
assert.ok(registrationSummary.some(value => value.name === 'conversation.chat.node' && value.key === 'listing-agent-result' && value.kind === 'keyed'));
// Scenario controls stay in the hero-visible input dock; the composer footer only carries the toolbox row.
const composerDock = core.entriesOfSlot('conversation.composer.dock');
assert.equal(composerDock.length, 1);
assert.equal(composerDock[0].options.id, 'listing-agent');
assert.equal(styles.size, 1);

dispose();
const cleanup = {
  mainEntries: core.entriesOfSlot('main').filter(value => value.options.key === 'listing-agent').length,
  workspaceDeclared: core.spec('listing.agent.workspace') !== undefined,
  inputDockEntries: core.entriesOfSlot('conversation.input.dock').length,
  composerDockEntries: core.entriesOfSlot('conversation.composer.dock').length,
  resultNodeEntries: core.entriesOfSlot('conversation.chat.node').length,
  styles: styles.size,
  localeNamespaces: dictionaries.size,
};
assert.deepEqual(cleanup, { mainEntries: 0, workspaceDeclared: false, inputDockEntries: 0, composerDockEntries: 0, resultNodeEntries: 0, styles: 0, localeNamespaces: 0 });

console.log(JSON.stringify({
  status: 'passed',
  verification: 'DSH SlotCore registration and cleanup contract',
  target: 'DSH 0.2.0-rc.2',
  registrations: registrationSummary,
  cleanup,
  limits: 'No React rendering, live DSH activation, source-hook execution, model call, or profile mutation was performed.',
}, null, 2));
