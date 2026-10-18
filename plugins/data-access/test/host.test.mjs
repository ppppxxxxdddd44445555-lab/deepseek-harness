import test from 'node:test';
import assert from 'node:assert/strict';
import { Context } from '@deepseek-ai/cordis';
import ToolRuntime from '@deepseek-ai/dsh-tools';
import SystemPrompt from '@deepseek-ai/dsh-system-prompt';
import { ToolCallId } from '@deepseek-ai/dsh-llm';
import { Session, SessionId } from '@deepseek-ai/dsh-session';

const failure = code => ({ status: 'error', readAt: '2026-10-18T00:00:00.000Z', error: { code, message: code } });
const fixture = () => {
  const session = Session.create(SessionId('query-host-session'));
  const signal = new AbortController().signal;
  return { session, exec: { agent: { session }, signal }, registry: { list: () => [{ id: 'actual-workspace', sessionIds: [session.id] }] } };
};

test('the explicit refresh tool checks direct native ownership before coordinating an update',async()=>{
  const host=await import('../src/host.ts');assert.equal(typeof host.createDataRefreshTool,'function');
  const {exec,registry,session}=fixture();let observed;
  const tool=host.createDataRefreshTool({refresh:async(args,context)=>{observed={args,context};return {status:'updated',testData:true};}},registry);
  const args={scope:{},after:'2026-10-18T00:00:00Z'};
  assert.equal((await tool.execute(args,exec)).status,'updated');assert.equal(observed.context.sessionId,session.id);
  const denied=host.createDataRefreshTool({refresh:async()=>{throw Error('must not acquire');}},{list:()=>[]});
  assert.equal((await denied.execute(args,exec)).error.code,'SCOPE_REQUIRED');
});

test('the real tool retains unknown arguments for strict service parsing and uses actual execution ownership', async () => {
  const { createDataQueryTool } = await import('../src/host.ts');
  const { exec, registry, session } = fixture();
  let observed;
  const expected = { status: 'complete', readAt: '2026-10-18T00:00:00.000Z', datasets: [] };
  const service = { failure, query: async (input, context) => { observed = { input, context }; return expected; } };
  const tool = createDataQueryTool(service, registry);
  const input = { action: 'discover', workspaceId: 'forged-workspace', actor: 'administrator' };
  assert.equal(tool.name, 'data_query');
  assert.equal(tool.parameters.type, 'object');
  assert.deepEqual(tool.parameters.properties.action.enum, ['discover', 'search', 'get']);
  assert.ok(Object.hasOwn(tool.parameters.properties, 'page'));
  assert.ok(!Object.hasOwn(tool.parameters.properties, 'limit'));
  assert.equal(tool.isConcurrencySafe(input), true);
  const result = await tool.execute(input, exec);
  assert.deepEqual(observed.input, input);
  assert.deepEqual(observed.context, { sessionId: session.id, workspaceId: 'actual-workspace', signal: exec.signal });
  assert.deepEqual(result, expected);
  assert.deepEqual(tool.output.render(input, result), [{ type: 'text', text: JSON.stringify(expected) }]);
});

test('missing callers and missing current-session membership stop before any provider query', async () => {
  const { createDataQueryTool } = await import('../src/host.ts');
  const { exec } = fixture();
  let calls = 0;
  const service = { failure, query: async () => { calls++; return failure('UNAVAILABLE'); } };
  const tool = createDataQueryTool(service, { list: () => [{ id: 'parent-workspace', sessionIds: ['parent-session'] }] });
  assert.equal((await tool.execute({ action: 'discover' }, { signal: exec.signal })).error.code, 'SCOPE_REQUIRED');
  assert.equal((await tool.execute({ action: 'discover' }, exec)).error.code, 'SCOPE_REQUIRED');
  const child = { agent: { session: { id: 'child-session', header: { parentSession: 'parent-session' } } }, signal: exec.signal };
  assert.equal((await tool.execute({ action: 'discover' }, child)).error.code, 'SCOPE_REQUIRED');
  assert.equal(calls, 0);
});

test('defineTool rejects malformed basic arguments before dispatching the service', async () => {
  const { createDataQueryTool } = await import('../src/host.ts');
  const { exec, registry } = fixture();
  let calls = 0;
  const tool = createDataQueryTool({ failure, query: async () => { calls++; return failure('UNAVAILABLE'); } }, registry);
  await assert.rejects(tool.execute({ action: 'sync' }, exec), /arguments|invalid|enum/i);
  await assert.rejects(tool.execute({ action: 'get', fields: ['name', 3] }, exec), /arguments|invalid|string/i);
  assert.equal(calls, 0);
});

test('configuration exposes all limits and refuses an inverted page range before activation', async () => {
  const plugin = await import('../src/index.ts');
  const defaults = plugin.Config({});
  assert.deepEqual(Object.keys(defaults).sort(), ['cursorTtlMs', 'defaultPageSize', 'maxCursors', 'maxFields', 'maxPageSize', 'maxRequestBytes', 'maxResultBytes', 'timeoutMs'].sort());
  for (const value of Object.values(defaults)) assert.ok(Number.isSafeInteger(value) && value > 0);
  assert.throws(() => plugin.apply({}, plugin.Config({ defaultPageSize: 11, maxPageSize: 10 })), /defaultPageSize|maxPageSize|page/i);
  assert.throws(() => plugin.Config({ timeoutMs: 0 }), /timeoutMs|range|greater|minimum/i);
});

test('plugin activation uses the real tool runtime and unloading removes registrations and closes the service', async () => {
  const plugin = await import('../src/index.ts');
  const ctx = new Context();
  const { session, registry } = fixture();
  await ctx.plugin(SystemPrompt);
  await ctx.plugin(ToolRuntime);
  ctx.provide('workspaceRegistry', registry);
  let owned;
  try {
    const fiber = await ctx.plugin(plugin, {});
    const service = ctx.localDataAccess;
    owned = service;
    assert.ok(service);
    assert.deepEqual(ctx.tools.schemas().map(tool => tool.name), ['data_query']);
    const result = await ctx.tools.execute({ name: 'data_query', arguments: { action: 'discover', dataset: 'product' }, callId: ToolCallId('host-read'), agent: { session }, signal: new AbortController().signal });
    assert.equal(result.isError, false);
    assert.equal(result.value.error.code, 'UNAVAILABLE');
    assert.deepEqual(result.content, [{ type: 'text', text: JSON.stringify(result.value) }]);
    await fiber.dispose();
    assert.equal(ctx.get('localDataAccess'), undefined);
    assert.deepEqual(ctx.tools.schemas(), []);
    const closed = await owned.query({ action: 'discover' }, { sessionId: session.id, workspaceId: 'actual-workspace', signal: new AbortController().signal });
    assert.equal(closed.error.code, 'UNAVAILABLE');
  } finally {
    await ctx.fiber.dispose();
  }
});
