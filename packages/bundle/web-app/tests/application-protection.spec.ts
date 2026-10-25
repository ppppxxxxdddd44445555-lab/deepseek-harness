/** Business interactions execute through the shipped protection rules and real Loader-mounted tools. */
import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import Include from '@deepseek-ai/cordis-plugin-include'
import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import AgentLoop from '@deepseek-ai/dsh-agent-loop'
import LlmRuntime, { ToolCallId } from '@deepseek-ai/dsh-llm'
import SessionStore, { SessionId } from '@deepseek-ai/dsh-session'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime, { defineContentToolFixture } from '@deepseek-ai/dsh-tools'
import SandboxPolicyService from '@deepseek-ai/dsh-sandbox-policy'
import { SandboxedFileSystem } from '@deepseek-ai/dsh-fs-sandbox'
import WorkingDirectory from '@deepseek-ai/dsh-working-directory'
import UserQuestions, { type AskUserQuestionRequest } from '@deepseek-ai/dsh-user-questions'
import WebRuntime from '@deepseek-ai/dsh-web'
import * as AskUser from '@deepseek-ai/dsh-tool-ask-user'
import * as ToolWeb from '@deepseek-ai/dsh-tool-web'
import * as Present from '@deepseek-ai/dsh-tool-present'
import { expect, it, onTestFinished, vi } from 'vitest'

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

async function setup() {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-web-protection-'))
  const ctx = new Context()
  onTestFinished(async () => {
    try { await ctx.fiber.dispose() }
    finally { await rm(directory, { recursive: true, force: true }) }
  })
  const business = join(directory, 'business')
  const program = join(directory, 'program')
  await mkdir(business)
  await mkdir(program)
  await writeFile(join(program, 'plugin.js'), 'original')
  const base = loadOverlayPatches('business-protection', fileURLToPath(new URL('../../base/cordis.patch.yml', import.meta.url)))
    .flatMap(patch => patch.insert ?? [])
  const preset = loadOverlayPatches('business-tools', fileURLToPath(new URL('../presets/standard.patch.yml', import.meta.url)))
    .flatMap(patch => patch.insert ?? []).find(row => row.id === 'preset-standard')
  if (!record(preset?.config) || !Array.isArray(preset.config.plugins)) throw new Error('Missing standard preset plugins')
  const tools = preset.config.plugins.filter(record).filter(row => ['tool-ask-user', 'tool-web', 'present'].includes(String(row.id)))
  expect(tools.map(row => row.name)).toEqual([
    '@deepseek-ai/dsh-tool-ask-user', '@deepseek-ai/dsh-tool-web', '@deepseek-ai/dsh-tool-present',
  ])
  const protectionRow = base.find(row => row.id === 'sandbox-policy')
  if (!record(protectionRow?.config) || !record(protectionRow.config.applicationProtection)) throw new Error('Missing application protection')
  const allowedTools = protectionRow.config.applicationProtection.allowedTools
  if (!Array.isArray(allowedTools) || !allowedTools.every(name => typeof name === 'string')) throw new Error('Missing business tool grants')
  const serviceIds = ['llm', 'session', 'agent', 'user-questions', 'working-directory', 'session-projection', 'tools', 'system-prompt', 'agent-loop', 'fs-sandbox', 'web']
  const services = base.filter(row => serviceIds.includes(row.id ?? ''))
  expect(services).toHaveLength(serviceIds.length)
  const modules: Record<string, string> = {
    '@deepseek-ai/dsh-llm': 'llm',
    '@deepseek-ai/dsh-session': 'session',
    '@deepseek-ai/dsh-agent': 'agent',
    '@deepseek-ai/dsh-agent-loop': 'agent-loop',
    '@deepseek-ai/dsh-session-projection': 'session-projection',
    '@deepseek-ai/dsh-system-prompt': 'system-prompt',
    '@deepseek-ai/dsh-tools': 'tools',
    '@deepseek-ai/dsh-sandbox-policy': 'sandbox-policy',
    '@deepseek-ai/dsh-fs-sandbox': 'fs-sandbox',
    '@deepseek-ai/dsh-working-directory': 'working-directory',
    '@deepseek-ai/dsh-user-questions': 'user-questions',
    '@deepseek-ai/dsh-web': 'web',
    '@deepseek-ai/dsh-tool-ask-user': 'tool-ask-user',
    '@deepseek-ai/dsh-tool-web': 'tool-web',
    '@deepseek-ai/dsh-tool-present': 'present',
  }
  const rows = [...services, ...tools, {
    id: 'sandbox-policy', name: '@deepseek-ai/dsh-sandbox-policy',
    config: { mode: 'workspace-write', workspaceRoot: business, applicationProtection: {
      dataRoot: business, writableRoots: [business], protectedRoots: [program], allowedTools,
    } },
  }].map((row) => {
    if (typeof row.id !== 'string') throw new Error('Business-test plugins require an id')
    const builtin = modules[String(row.name)]
    if (builtin === undefined) throw new Error(`Unexpected business-test plugin ${String(row.name)}`)
    return { ...row, id: row.id, name: `cordis:${builtin}`, ...row.id === 'web' ? { config: {} } : {} }
  })
  const config = join(directory, 'cordis.yml')
  await writeFile(config, JSON.stringify(rows))
  ctx.baseUrl = pathToFileURL(directory).href + '/'
  await ctx.plugin(Loader)
  Object.assign(ctx.loader.builtins, {
    include: Include, llm: LlmRuntime, session: SessionStore, agent: AgentRegistry,
    'agent-loop': AgentLoop, 'session-projection': SessionProjectionRegistry,
    'system-prompt': SystemPrompt, tools: ToolRuntime, 'sandbox-policy': SandboxPolicyService,
    'fs-sandbox': SandboxedFileSystem, 'working-directory': WorkingDirectory,
    'user-questions': UserQuestions, web: WebRuntime, 'tool-ask-user': AskUser, 'tool-web': ToolWeb, present: Present,
  })
  await ctx.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(config).href } })
  await ctx.loader.await()
  const entries = new Map([...ctx.loader.entries()].map(entry => [entry.options.id, entry]))
  for (const row of rows) await entries.get(row.id)!.fiber!.await()
  const owner = await ctx.agentLoop.create(SessionId('business-tools'), {}, { cwd: business })
  owner.session.append('turn/start', { turn: 1 })
  let call = 0
  const execute = (name: string, args: unknown) => ctx.tools.execute({
    name, arguments: args, agent: owner, signal: new AbortController().signal,
    callId: ToolCallId(`business-${++call}`),
  })
  return { ctx, owner, business, program, execute }
}

it('delivers a choice request to the user and returns their selected answer with application protection active', async () => {
  const { ctx, execute } = await setup()
  const asked = vi.fn(async (_request: AskUserQuestionRequest) => ({ answers: [{ id: 'market', selected: ['US'] }] }))
  ctx.on('user-questions/request', asked)
  const result = await execute('ask_user_question', { questions: [{
    id: 'market', question: 'Which marketplace?', options: [{ label: 'US' }, { label: 'UK' }],
  }] })
  expect(result).toMatchObject({ isError: false, content: [{ type: 'text', text: '{"answers":[{"id":"market","selected":["US"]}]}' }] })
  expect(asked).toHaveBeenCalledOnce()
  expect(asked.mock.calls[0]?.[0]).toMatchObject({ questions: [{ id: 'market', question: 'Which marketplace?' }] })
})

it.each(['web_search', 'web_fetch'])('executes %s through the registered web provider with application protection active', async (name) => {
  const { ctx, execute } = await setup()
  const searched = vi.fn(async () => ({ sources: [{ url: 'https://example.test/product', title: 'Product source' }], truncated: false }))
  const fetched = vi.fn(async () => ({ url: 'https://example.test/product', statusCode: 200, body: { kind: 'text' as const, content: 'Verified product details' }, truncated: false }))
  ctx.web.registerSearchProvider({ id: 'test-search', available: () => true, search: searched })
  ctx.web.registerFetchProvider({ id: 'test-fetch', available: () => true, fetch: fetched })
  const result = await execute(name, name === 'web_search' ? { queries: ['product'] } : { url: 'https://example.test/product' })
  expect(result.isError).toBe(false)
  const output = result.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n')
  expect(output).toContain(name === 'web_search' ? 'Product source' : 'Verified product details')
  expect(name === 'web_search' ? searched : fetched).toHaveBeenCalledOnce()
})

it('records an existing business report as a deliverable while preserving protected program files', async () => {
  const { owner, business, program, execute, ctx } = await setup()
  await writeFile(join(business, 'report.html'), '<h1>Research report</h1>')
  const result = await execute('present', { files: [{ path: 'report.html', description: 'Research report' }] })
  expect(result.isError).toBe(false)
  const deliveries = owner.session.snapshotEvents().filter(event => event.type === 'deliverables/presented')
  expect(deliveries).toHaveLength(1)
  expect(deliveries[0]?.data.files).toEqual([{ path: await realpath(join(business, 'report.html')), description: 'Research report' }])
  await expect(ctx.fs.writeText(await ctx.fs.resolve(join(program, 'plugin.js')), 'changed')).rejects.toThrow(/protected|保护/)
  expect(await readFile(join(program, 'plugin.js'), 'utf8')).toBe('original')
})

it.each(['pwsh', 'run_code', 'unknown_business_tool'])('blocks unaudited %s before execution in the shipped business composition', async (name) => {
  const { ctx, execute } = await setup()
  const body = vi.fn(async () => [])
  if (name !== 'run_code') ctx.tools.register(defineContentToolFixture({ name, description: '', parameters: {}, execute: body }))
  const result = await execute(name, {})
  expect(result.isError).toBe(true)
  expect(body).not.toHaveBeenCalled()
})
