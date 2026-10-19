import assert from 'node:assert/strict';
import test from 'node:test';
import { registerComposerAdd } from '../src/composer-add.js';

function setup({ skills = { ok: true, value: { skills: [{ name: 'listing', description: 'Write a listing', path: '/private/SKILL.md' }] } },
  rpc = () => ({ ok: true, value: {} }), command = { ok: true, value: { result: { kind: 'success' } } }, open = true } = {}) {
  let provider, registration;
  const calls = [], disposers = [];
  const ctx = {
    inject(_dependencies, apply) { apply(ctx); },
    effect(apply) { const dispose = apply(); if (dispose) disposers.push(dispose); },
    resources: { register(value) { provider = value; return () => { provider = undefined; }; } },
    slots: { inject(_name, apply) { disposers.push(apply()); }, register(value) { registration = value; return () => { registration = undefined; }; } },
    sessions: { async using(id, _options, apply) { calls.push(['retain', id]); return apply({ binding: { session: { getSnapshot: () => ({ openState: open ? 'open' : 'error' }) } } }); } },
    remote: {
      skills: { list(request, signal) { calls.push(['skills', request]); signal.throwIfAborted(); return Promise.resolve(skills); } },
      commands: { execute(...args) { calls.push(['command', ...args]); return Promise.resolve(command); } },
    },
    connection: { rpc: { call(_path, method, payload, signal) { calls.push([method, payload]); signal?.throwIfAborted(); return Promise.resolve(rpc(method, payload)); } } },
    layout: { selectPanel() {} },
  };
  registerComposerAdd(ctx, () => null, 'platformWorkbench', {}, {});
  return {
    calls, get provider() { return provider; }, get registration() { return registration; },
    face: () => registration.inject('session-one'),
    read: (kind, signal = new AbortController().signal) => Array.fromAsync(provider.open(`dsh-resource://olda-composer/${kind}/session-one`, { signal })),
    dispose: () => disposers.reverse().forEach(dispose => dispose()),
  };
}

test('Add skills read the addressed session and expose only reference labels', async () => {
  const b = setup();
  assert.deepEqual(await b.read('skills'), [{ ok: true, value: { rows: [{ id: 'listing', name: 'listing', description: 'Write a listing' }] } }]);
  assert.deepEqual(b.calls, [['retain', 'session-one'], ['skills', { sessionId: 'session-one' }]]);
  b.dispose();
  assert.equal(b.provider, undefined);
  assert.equal(b.registration, undefined);
});

test('connector rows exclude endpoint and credential fields and use session selection', async () => {
  const b = setup({ rpc: method => ({ ok: true, value: method.endsWith('/catalog')
    ? { servers: [{ id: 'research', name: 'Research', enabled: true, url: 'https://private.example', secret: 'private' }] }
    : { selected: ['research'], running: false } }) });
  assert.deepEqual(await b.read('connectors'), [{ ok: true, value: {
    rows: [{ id: 'research', name: 'Research', enabled: true }], selected: ['research'], running: false,
  } }]);
  await b.face().selectConnectors([]);
  assert.deepEqual(b.calls.at(-1), ['orld-mcp/select', { sessionId: 'session-one', ids: [] }]);
  b.dispose();
});

test('failed or malformed catalogs return a failure and do not manufacture choices', async () => {
  const b = setup({ rpc: () => ({ ok: true, value: { servers: [{ id: 42 }], selected: [], running: false } }) });
  assert.equal((await b.read('connectors'))[0].ok, false);
  const unavailable = setup({ open: false });
  assert.equal((await unavailable.read('skills'))[0].ok, false);
  assert.deepEqual(unavailable.calls, [['retain', 'session-one']]);
  const abort = new AbortController(); abort.abort();
  assert.deepEqual(await b.read('skills', abort.signal), []);
  b.dispose(); unavailable.dispose();
});

test('mode changes execute the native plan command and preserve failure', async () => {
  const b = setup();
  await b.face().setPlan(true);
  await b.face().setPlan(false);
  assert.deepEqual(b.calls.filter(([type]) => type === 'command'), [
    ['command', 'session-one', '/plan', []], ['command', 'session-one', '/plan off', []],
  ]);
  const failed = setup({ command: { ok: true, value: { result: { kind: 'error', text: 'busy' } } } });
  await assert.rejects(failed.face().setPlan(true), /Plan selection failed/);
  b.dispose(); failed.dispose();
});
