import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import { defineContentToolFixture } from '@deepseek-ai/dsh-tools'
import { launchWebScaffold } from './scaffold.ts'
import { connectFreshWorkspace, newEnglishPage, writeComposerDraft } from './support.ts'

it('Request approval withholds a file operation until the user approves and respects rejection', async () => {
  const scaffold = await launchWebScaffold()
  const browser = await chromium.launch()
  let effects = 0
  try {
    const page = await newEnglishPage(browser)
    await page.goto(scaffold.authenticatedUrl)
    await connectFreshWorkspace(page, scaffold.workspaceCwd)
    const input = page.locator('[data-composer-input]').first()
    await writeComposerDraft(page, input, '/permission workspace-write')
    await input.press('Enter')
    await page.getByRole('button', { name: 'Access mode, current: Request approval' }).waitFor()
    await expect.poll(() => scaffold.ctx.agents.list().length).toBeGreaterThan(0)
    const agent = scaffold.ctx.agents.list()[0]!
    agent.ctx.tools.register(defineContentToolFixture({
      name: 'write', description: 'Write a test file',
      parameters: { file_path: { type: 'string' }, content: { type: 'string' } },
      async execute() { effects++; return [] },
    }))
    for (const [index, action] of ['Allow once', 'Reject'].entries()) {
      const turn = 90 + index
      const callId = ToolCallId(`approval-ui-${index}`)
      const args = { file_path: 'approval-probe.txt', content: 'test' }
      agent.session.append('turn/start', { turn })
      agent.session.append('step/start', { turn, step: 1 })
      agent.session.append('tool/call', { turn, step: 1, callId, name: 'write', arguments: JSON.stringify(args) })
      const pending = scaffold.ctx.tools.execute({ agent, callId, name: 'write', arguments: args, signal: new AbortController().signal })
      const panel = page.locator('[data-approval-key]')
      await panel.waitFor({ timeout: 10_000 })
      expect(effects).toBe(index === 0 ? 0 : 1)
      await panel.getByRole('button', { name: action, exact: true }).click()
      const result = await pending
      expect(result.isError).toBe(index === 1)
      expect(effects).toBe(1)
      agent.session.append('step/end', { turn, step: 1 })
      agent.session.append('turn/end', { turn, reason: { kind: 'completed' } })
    }
  } finally {
    await browser.close()
    await scaffold.close()
  }
}, 60_000)
