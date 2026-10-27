/** Market report presentation through the shipped Web profile and real Session projection. */
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import { createAssistantMessage, createUserMessage } from '@deepseek-ai/dsh-llm'
import { SESSION_FORMAT_VERSION, Session, SessionId } from '@deepseek-ai/dsh-session'
import { captureStableAria, compareOrRefreshGolden, launchWebScaffold, seedSession, webSnapshotMode } from './scaffold.ts'
import { newEnglishPage } from './support.ts'

const plugin = fileURLToPath(new URL('../../../plugins/market-analysis', import.meta.url))
const expected = fileURLToPath(new URL('./expected/market-result-display', import.meta.url))
const artifacts = fileURLToPath(new URL('../../../.dsh-build/market-result-display-20261028', import.meta.url))
const result = JSON.stringify({ analysisId: 'market-display', summary: 'Demand evidence needs verification.', items: [
  { id: 'bowl', query: 'Travel bowl', reason: 'Verify product demand before following.' },
] })

function reportFixture(): string {
  const session = Session.create(SessionId('market-display-source'))
  const request = { version: 2, analysisId: 'market-display', brief: { query: 'Travel bowls', type: 'market', region: 'US' } }
  session.append('turn/start', { turn: 1 })
  session.append('user/message', createUserMessage({
    content: [{ type: 'text', text: `Research travel bowls.\n<dsh-market-analysis-request>${JSON.stringify(request)}</dsh-market-analysis-request>` }],
    source: { kind: 'user', rpcId: 'market-display-request' },
  }), { surfaceOp: 'append' })
  session.append('step/start', { turn: 1, step: 1 })
  session.append('assistant/message', {
    turn: 1, step: 1, stream: [], message: createAssistantMessage({
      content: [{ type: 'text', text: `## Travel bowl research\n\nReadable analysis remains visible.\n\n\`\`\`json\n{"example":"ordinary JSON"}\n\`\`\`\n\n\`\`\`dsh-market-analysis\n${result}\n\`\`\`` }],
      source: { provider: 'fixture', model: 'fixture' },
    }),
  }, { surfaceOp: 'append' })
  session.append('step/end', { turn: 1, step: 1 })
  session.append('turn/end', { turn: 1, reason: { kind: 'completed' } })
  return [JSON.stringify({ type: 'session', version: SESSION_FORMAT_VERSION, id: '{{sessionId}}', createdAt: 0,
    cwd: '{{cwd}}', isSeeded: false, delegationDepth: 0 }), ...session.snapshotEvents().map(event => JSON.stringify(event)), ''].join('\n')
}

it('hides only market result code while retaining prose, source and the projected report after reload', async () => {
  const scaffold = await launchWebScaffold({ extraInstallAnchors: [join(plugin, 'package.json')] })
  onTestFinished(() => scaffold.close())
  await scaffold.ctx.loader.create({ name: '@local/dsh-market-analysis' })
  const workspace = await scaffold.ctx.workspaceRegistry.create(scaffold.workspaceCwd)
  const id = await seedSession(scaffold, reportFixture(), 'market-display')
  await workspace.attachSession(id)
  await scaffold.ctx.sessionController.rename({ sessionId: id, title: 'Travel bowl research' })
  const browser = await chromium.launch()
  onTestFinished(() => browser.close())
  const page = await newEnglishPage(browser)
  await page.addInitScript(({ sessionId, workspaceId }) => {
    if (localStorage.getItem('dsh.workspace.conversation-routes.v1') !== null) return
    localStorage.setItem('dsh.workspace.conversation-routes.v1', JSON.stringify({ owners: { [sessionId]: 'market-analysis' }, recent: {} }))
    localStorage.setItem('dsh.workspace.view.v5', JSON.stringify({
      groupBy: 'workspace', orderBy: 'updated', groupExpansion: { [workspaceId]: true }, sessionOrderByAccount: {},
    }))
  }, { sessionId: id, workspaceId: workspace.id })
  await page.goto(scaffold.authenticatedUrl, { waitUntil: 'load' })
  const row = page.getByRole('treeitem').filter({ has: page.getByText('Travel bowl research', { exact: true }) })
  await row.click()
  const raw = page.locator('.ma-native-views [data-code-language="dsh-market-analysis"]')
  const ordinary = page.locator('.ma-native-views [data-code-language="json"]')
  for (const reload of [false, true]) {
    if (reload) await page.reload({ waitUntil: 'load' })
    await page.getByText('Readable analysis remains visible.', { exact: true }).waitFor()
    await expect.poll(() => raw.count()).toBe(1)
    expect(await raw.isVisible()).toBe(false)
    expect(await raw.locator('pre').textContent()).toBe(result)
    expect(await ordinary.isVisible()).toBe(true)
    await page.locator('.ma-right').getByText('Demand evidence needs verification.', { exact: true }).waitFor()
    await page.locator('.ma-right').getByText('Travel bowl', { exact: true }).waitFor()
  }
  // The same protocol fence outside this workbench keeps its normal presentation.
  expect(await raw.evaluate((node) => {
    const copy = node.cloneNode(true)
    if (!(copy instanceof HTMLElement)) throw new Error('Expected code card')
    document.body.append(copy)
    try { return getComputedStyle(copy).display !== 'none' }
    finally { copy.remove() }
  })).toBe(true)
  await mkdir(expected, { recursive: true })
  const metadata = await page.locator('p.ma-result-meta').innerText()
  const completedAt = metadata.split(' · ')[1]
  if (completedAt === undefined) throw new Error('Report completion time is missing')
  const chat = await captureStableAria(page, '.ma-native-views', scaffold.workspaceCwd, { normalizeAge: true })
  const report = await captureStableAria(page, '.ma-right', scaffold.workspaceCwd, {
    replacements: [[completedAt, '{{completedAt}}']],
  })
  await compareOrRefreshGolden(join(expected, 'report.expected.md'), `${chat}\n\n${report}`, webSnapshotMode())
  await mkdir(artifacts, { recursive: true })
  await page.screenshot({ path: join(artifacts, 'market-report.png') })
})
