/** Real HTTP peer that rejects modern discovery before accepting legacy initialization. */
import { once } from 'node:events'
import { createServer } from 'node:http'
import { describe, expect, it, onTestFinished } from 'vitest'
import { z } from 'zod'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { startConnection, resolveReconnectPolicy } from '../src/connection.ts'
import { Config as ConfigSchema, type Config } from '../src/index.ts'

const requestSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(), method: z.string(),
  params: z.object({ protocolVersion: z.string().optional() }).loose().optional(),
})

async function legacyPeer() {
  const methods: string[] = []
  const server = createServer((request, response) => {
    if (request.method !== 'POST') { response.writeHead(405).end(); return }
    void (async () => {
      const chunks: Buffer[] = []
      for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      const message = requestSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      methods.push(message.method)
      response.setHeader('Content-Type', 'application/json')
      if (message.method === 'server/discover') {
        response.writeHead(500).end(JSON.stringify({ message: 'Failed to handle request: Missing handler for request type: server/discover' }))
      } else if (message.method === 'initialize') {
        response.end(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: {
          protocolVersion: message.params?.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'legacy-peer', version: '1' },
        } }))
      } else if (message.method === 'tools/list') {
        response.end(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: {
          tools: [{ name: 'ping', description: 'Ping.', inputSchema: { type: 'object', properties: {} } }],
        } }))
      } else if (message.id === undefined) {
        response.writeHead(202).end()
      } else {
        response.end(JSON.stringify({ jsonrpc: '2.0', id: message.id, error: { code: -32601, message: 'Method not found' } }))
      }
    })().catch(() => { response.writeHead(500).end() })
  })
  onTestFinished(async () => {
    server.closeAllConnections()
    await new Promise<void>((resolve, reject) => server.close((error) => { if (error) reject(error); else resolve() }))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('Legacy fixture did not bind a TCP port')
  return { url: `http://127.0.0.1:${address.port}/mcp`, methods }
}

describe('MCP protocol mode', () => {
  it.each([
    { transport: 'streamable-http', serverName: 'legacy', url: 'https://example.com/mcp' },
    { transport: 'stdio', serverName: 'legacy', command: 'fixture' },
  ] as const)('defaults $transport to automatic negotiation and rejects unsupported modes', (base) => {
    expect(ConfigSchema(base).protocolMode).toBe('auto')
    expect(() => ConfigSchema({ ...base, protocolMode: 'guess' } as never)).toThrow()
  })

  it.each(['auto', 'legacy'] as const)('%s handles a peer returning HTTP 500 for server/discover', async (protocolMode) => {
    const peer = await legacyPeer()
    const ctx = new Context()
    onTestFinished(() => ctx.fiber.dispose())
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime)
    const config: Config = {
      transport: 'streamable-http', serverName: 'legacy', url: peer.url, headers: {},
      toolCallTimeoutMs: 10_000, failOnStartupError: true, protocolMode,
    }
    const handle = startConnection(ctx, config, resolveReconnectPolicy({ enabled: false }, 'legacy-fixture'))
    onTestFinished(() => handle.dispose())
    const outcome = await handle.ready
    if (protocolMode === 'legacy') {
      expect(outcome).toEqual({})
      expect(peer.methods).not.toContain('server/discover')
      expect(peer.methods).toContain('initialize')
      expect(ctx.tools.schemas().map(tool => tool.name)).toEqual(['mcp__legacy__ping'])
      await handle.dispose()
      expect(ctx.tools.schemas()).toEqual([])
    } else {
      expect(outcome.error).toBeDefined()
      expect(peer.methods).toEqual(['server/discover'])
      expect(ctx.tools.schemas()).toEqual([])
    }
  })
})
