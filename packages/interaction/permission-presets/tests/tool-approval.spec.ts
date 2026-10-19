import { expect, it, vi } from 'vitest'
import { readFile } from 'node:fs/promises'
import { Context } from '@deepseek-ai/cordis'
import SessionStore, { SessionId } from '@deepseek-ai/dsh-session'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime, { defineContentToolFixture } from '@deepseek-ai/dsh-tools'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import type { Agent } from '@deepseek-ai/dsh-agent'
import ApprovalService from '@deepseek-ai/dsh-user-approval'
import PermissionPresets from '../src/index.ts'

async function fixture() {
  const ctx = new Context()
  await ctx.plugin(SessionStore)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  const effect = vi.fn()
  const runtime: Pick<Context['ptcRuntime'], 'language' | 'isolation' | 'resolve' | 'run' | 'release'> = {
    language: 'typescript', isolation: 'test',
    resolve: request => ({ ...request, cwd: request.cwd ?? process.cwd(), timeoutMs: request.timeoutMs ?? 1000 }),
    run: async () => { effect('run_code'); return { logs: [] } },
    release: async () => {},
  }
  ctx.provide('ptcRuntime', runtime)
  ctx.provide('workingDirectory', { ensure: () => Promise.resolve(process.cwd()) })
  await ctx.plugin(ToolRuntime, { mode: 'hybrid' })
  ctx.provide('shell', { sandboxMode: 'workspace-write' })
  await ctx.plugin(ApprovalService)
  const plugin = await ctx.plugin(PermissionPresets)
  const session = ctx.sessions.create(SessionId('approval-test'))
  session.append('turn/start', { turn: 1 })
  const agent = { id: session.id, session, ctx } as Agent
  for (const name of ['write', 'edit', 'bash', 'pwsh', 'str_replace_editor', 'read']) {
    ctx.tools.register(defineContentToolFixture({
      name, description: '', parameters: { command: { type: 'string' } },
      async execute() { effect(name); return [] },
    }))
  }
  const execute = (name: string, args = {}, signal = new AbortController().signal) =>
    ctx.tools.execute({ name, arguments: args, callId: ToolCallId(name), agent, signal })
  return { ctx, plugin, session, agent, effect, execute }
}

it.each(['write', 'edit', 'bash', 'pwsh', 'str_replace_editor', 'run_code'])('waits for approval before %s executes', async (name) => {
  const f = await fixture()
  try {
    const answer = Promise.withResolvers<'allowed-once'>()
    const asked = Promise.withResolvers<boolean>()
    f.ctx.on('approval/request', () => { asked.resolve(true); return answer.promise })
    const result = f.execute(name, name === 'run_code' ? { code: 'return 1', description: 'Execute a test program' } : { command: 'create' })
    expect(await Promise.race([asked.promise.then(() => true), result.then(() => false)])).toBe(true)
    expect(f.effect).not.toHaveBeenCalled()
    answer.resolve('allowed-once')
    expect((await result).isError).toBe(false)
    expect(f.effect).toHaveBeenCalledExactlyOnceWith(name)
  } finally { await f.ctx.fiber.dispose() }
})

it.each(['rejected', 'cancelled', 'unavailable'] as const)('does not execute a rejected or unavailable approval: %s', async (outcome) => {
  const f = await fixture()
  try {
    f.ctx.on('approval/request', () => Promise.resolve(outcome))
    expect((await f.execute('write')).isError).toBe(true)
    expect(f.effect).not.toHaveBeenCalled()
  } finally { await f.ctx.fiber.dispose() }
})

it('allows reads and legacy editor views without approval and keeps Full access direct', async () => {
  const f = await fixture()
  try {
    const asked = vi.fn(() => Promise.resolve('rejected' as const))
    f.ctx.on('approval/request', asked)
    expect((await f.execute('read')).isError).toBe(false)
    expect((await f.execute('str_replace_editor', { command: 'view' })).isError).toBe(false)
    f.ctx.permissionPresets.set(f.session, 'danger-full-access')
    expect((await f.execute('write')).isError).toBe(false)
    expect(asked).not.toHaveBeenCalled()
  } finally { await f.ctx.fiber.dispose() }
})

it('fails closed without an answerer and cannot be bypassed by a short-circuiting policy', async () => {
  const f = await fixture()
  try {
    expect((await f.execute('write')).isError).toBe(true)
    f.ctx.on('tools/pre-execute', () => Promise.resolve({ kind: 'allow' as const }), { prepend: true })
    expect((await f.execute('write')).isError).toBe(true)
    expect(f.effect).not.toHaveBeenCalled()
  } finally { await f.ctx.fiber.dispose() }
})

it.each(['cancel', 'dispose'] as const)('withdraws a pending approval on %s without executing the operation', async (action) => {
  const f = await fixture()
  try {
    const answer = Promise.withResolvers<'allowed-once'>()
    const asked = Promise.withResolvers<boolean>()
    f.ctx.on('approval/request', () => { asked.resolve(true); return answer.promise })
    const controller = new AbortController()
    const result = f.execute('write', {}, controller.signal)
    await asked.promise
    if (action === 'cancel') controller.abort()
    else await f.plugin.dispose()
    expect((await result).isError).toBe(true)
    answer.resolve('allowed-once')
    await answer.promise
    expect(f.effect).not.toHaveBeenCalled()
  } finally { await f.ctx.fiber.dispose() }
})

it('asks again for the next call and states the active policy in model context', async () => {
  const f = await fixture()
  try {
    const asked = vi.fn(() => Promise.resolve('allowed-once' as const))
    f.ctx.on('approval/request', asked)
    expect((await f.execute('write')).isError).toBe(false)
    expect((await f.execute('write')).isError).toBe(false)
    expect(asked).toHaveBeenCalledTimes(2)
    const context = (await f.ctx.systemPrompt.assemble({ agent: f.agent })).contexts.find(item => item.name === 'permission:tool-approval')
    expect(context?.text).toBe((await readFile(new URL('./expected/request-approval-context.txt', import.meta.url), 'utf8')).trimEnd())
    f.ctx.permissionPresets.set(f.session, 'danger-full-access')
    expect((await f.ctx.systemPrompt.assemble({ agent: f.agent })).contexts.find(item => item.name === 'permission:tool-approval')?.text).toBe('')
  } finally { await f.ctx.fiber.dispose() }
})
