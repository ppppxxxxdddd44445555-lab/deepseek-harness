import test from 'node:test';
import assert from 'node:assert/strict';
import { Context } from '@deepseek-ai/cordis';
import ToolRuntime, { defineTool } from '@deepseek-ai/dsh-tools';
import SystemPrompt from '@deepseek-ai/dsh-system-prompt';
import { ToolCallId } from '@deepseek-ai/dsh-llm';
import { Session, SessionId } from '@deepseek-ai/dsh-session';
import { WorkspaceId } from '@deepseek-ai/dsh-workspace';
import { createDataQueryTool } from '../src/host.ts';
import { SelectionService } from '../../selection-agent/src/service.js';
import { registerTools } from '../../selection-agent/src/rpc.js';
import { fixture, provider, request, row, timestamp } from './fixtures.mjs';

async function selectionFixture(t) {
  const ctx = new Context();
  const session = Session.create(SessionId('actual-selection-session'));
  const otherSession = Session.create(SessionId('other-selection-session'));
  const registry = {
    list: () => [
      { id: WorkspaceId('workspace-a'), sessionIds: [session.id] },
      { id: WorkspaceId('workspace-b'), sessionIds: [otherSession.id] },
    ],
  };
  const records = [row(), row('other-product', 'workspace-b')];
  const owner = provider({ records });
  const accessContexts = [];
  let productReads = 0;
  const queries = fixture({
    records,
    methods: {
      async resolveAccess(context, scope, signal) {
        accessContexts.push({ sessionId: context.sessionId, workspaceId: context.workspaceId });
        return owner.resolveAccess(context, scope, signal);
      },
      async get(spec, access, signal) {
        productReads++;
        return owner.get(spec, access, signal);
      },
    },
  });
  let stored;
  let writes = 0;
  let candidateId = 0;
  const selection = new SelectionService({
    workspaceRegistry: registry,
    read: () => stored,
    write: async value => { stored = structuredClone(value); writes++; },
    id: () => `selection-candidate-${++candidateId}`,
    now: () => timestamp,
  });
  t.after(async () => {
    await ctx.fiber.dispose();
    await selection.close();
    await queries.service.close();
  });
  await ctx.plugin(SystemPrompt);
  await ctx.plugin(ToolRuntime);
  ctx.effect(() => ctx.tools.register(createDataQueryTool(queries.service, registry)));
  ctx.effect(() => registerTools(ctx.tools, defineTool, selection, registry));
  let serial = 0;
  const call = (name, args, activeSession = session) => ctx.tools.execute({
    name,
    arguments: args,
    callId: ToolCallId(`selection-query-${++serial}`),
    agent: { session: activeSession },
    signal: new AbortController().signal,
  });
  return {
    call, session, otherSession, selection, accessContexts,
    get writes() { return writes; },
    get stored() { return structuredClone(stored); },
    get productReads() { return productReads; },
  };
}

test('a selection Session reads chosen product facts in its candidate workspace without candidate writes', async t => {
  const f = await selectionFixture(t);
  const ownCandidate = await f.call('selection_candidate_save', {targetPlatform:'Amazon',
    candidate: { image:'https://example.com/product.jpg',title: 'Selection task candidate', platform: 'Amazon', site: 'US', itemId: 'B012345678' },
  });
  const otherCandidate = await f.call('selection_candidate_save', {targetPlatform:'Amazon',
    candidate: { image:'https://example.com/product.jpg',title: 'Another workspace candidate', platform: 'Amazon', site: 'US', itemId: 'B087654321' },
  }, f.otherSession);
  assert.equal(ownCandidate.isError, false);
  assert.equal(otherCandidate.isError, false);
  assert.equal(ownCandidate.value.candidate.workspaceId, 'workspace-a');
  assert.equal(ownCandidate.value.candidate.sessionId, f.session.id);
  const before = f.selection.snapshot({workspaceId:'workspace-a',targetPlatform:'Amazon'});
  const persistedBefore = f.stored;
  const writesBefore = f.writes;

  const result = await f.call('data_query', request(['name', 'material']));
  assert.equal(result.isError, false);
  assert.equal(result.value.status, 'complete');
  assert.deepEqual(f.accessContexts, [{ sessionId: f.session.id, workspaceId: 'workspace-a' }]);
  assert.deepEqual(Object.keys(result.value.records[0].fields), ['name', 'material']);
  assert.equal(result.value.records[0].fields.material.value, 'Stainless steel');
  assert.deepEqual(result.value.evidence.map(item => item.id), ['name-source', 'material-source']);
  assert.deepEqual(JSON.parse(result.content[0].text), result.value);
  assert.ok(!JSON.stringify(result.value).includes('private unrelated business'));

  const listed = await f.call('selection_candidate_list', {targetPlatform:'Amazon'});
  assert.equal(listed.isError, false);
  assert.deepEqual(listed.value.candidates.map(candidate => candidate.id), [ownCandidate.value.candidate.id]);
  assert.deepEqual(listed.value.library, { connected: false });
  assert.equal(listed.value.candidates[0].libraryId, null);
  assert.equal(listed.value.candidates[0].transferStatus, '未入库');
  assert.equal(f.productReads, 1);
  assert.equal(f.writes, writesBefore);
  assert.deepEqual(f.stored, persistedBefore);
  assert.deepEqual(f.selection.snapshot({workspaceId:'workspace-a',targetPlatform:'Amazon'}), before);
});

test('forged query ownership cannot switch the selection Session to another workspace or save a candidate', async t => {
  const f = await selectionFixture(t);
  const before = f.selection.snapshot({workspaceId:'workspace-a',targetPlatform:'Amazon'});
  for (const authority of [
    { workspaceId: 'workspace-b' },
    { sessionId: f.otherSession.id },
    { scope: { workspaceId: 'workspace-b' } },
  ]) {
    const rejected = await f.call('data_query', { ...request(), ...authority });
    assert.equal(rejected.isError, false);
    assert.equal(rejected.value.error.code, 'INVALID_REQUEST');
    assert.ok(!Object.hasOwn(rejected.value, 'records'));
    assert.ok(!Object.hasOwn(rejected.value, 'evidence'));
  }
  assert.equal(f.productReads, 0);
  assert.deepEqual(f.accessContexts, []);
  const hidden = await f.call('data_query', request(['name'], { id: 'other-product' }));
  const absent = await f.call('data_query', request(['name'], { id: 'absent-product' }));
  assert.equal(hidden.value.error.code, 'NOT_FOUND');
  assert.deepEqual(hidden.value, absent.value);
  assert.deepEqual(f.accessContexts, [
    { sessionId: f.session.id, workspaceId: 'workspace-a' },
    { sessionId: f.session.id, workspaceId: 'workspace-a' },
  ]);
  const listed = await f.call('selection_candidate_list', {targetPlatform:'Amazon'});
  assert.deepEqual(listed.value.candidates, []);
  assert.deepEqual(listed.value.library, { connected: false });
  assert.equal(f.writes, 0);
  assert.equal(f.stored, undefined);
  assert.deepEqual(f.selection.snapshot({workspaceId:'workspace-a',targetPlatform:'Amazon'}), before);
});
