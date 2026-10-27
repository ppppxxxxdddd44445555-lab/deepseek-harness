/** Sidebar selection and embedded titles through the shipped Web profile and real navigation. */
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import { captureStableAria, compareOrRefreshGolden, launchWebScaffold, seedSession, webSnapshotMode } from './scaffold.ts'
import { newEnglishPage } from './support.ts'

const fixture = fileURLToPath(new URL('./fixtures/plugins/fixture-history-panels', import.meta.url))
const seed = fileURLToPath(new URL('../../../snapshots/web/seeded-history/session.v3.jsonl', import.meta.url))
const expected = fileURLToPath(new URL('./expected/history-selection/sidebar.expected.md', import.meta.url))
const artifacts = fileURLToPath(new URL('../../../.dsh-build/history-selection-20261028', import.meta.url))
const titles = ['Listing keyword research for a portable travel bowl with product specifications', 'Market research'] as const

it('keeps the current chat identifiable across history, standalone pages, reload, themes, and narrow widths', async () => {
  const scaffold = await launchWebScaffold({ extraInstallAnchors: [join(fixture, 'package.json')] })
  onTestFinished(() => scaffold.close())
  await scaffold.ctx.loader.create({ name: '@fixture/history-panels' })
  const workspace = await scaffold.ctx.workspaceRegistry.create(scaffold.workspaceCwd)
  const input = await readFile(seed, 'utf8')
  const ids = []
  for (const [index, title] of titles.entries()) {
    const id = await seedSession(scaffold, input, `history-selection-${index}`)
    await workspace.attachSession(id)
    expect(await scaffold.ctx.sessionController.rename({ sessionId: id, title })).toMatchObject({ title })
    ids.push(id)
  }
  const browser = await chromium.launch()
  onTestFinished(() => browser.close())
  const page = await newEnglishPage(browser)
  await page.addInitScript(({ sessionIds, workspaceId }) => {
    if (localStorage.getItem('dsh.workspace.conversation-routes.v1') !== null) return
    localStorage.setItem('dsh.workspace.conversation-routes.v1', JSON.stringify({
      owners: Object.fromEntries(sessionIds.map(id => [id, 'fixture-history'])), recent: {},
    }))
    localStorage.setItem('dsh.workspace.view.v5', JSON.stringify({
      groupBy: 'workspace', orderBy: 'updated', groupExpansion: { [workspaceId]: true }, sessionOrderByAccount: {},
    }))
  }, { sessionIds: ids, workspaceId: workspace.id })
  await page.goto(scaffold.authenticatedUrl, { waitUntil: 'load' })
  await page.getByRole('button', { name: 'History conversations', exact: true }).waitFor()
  const group = page.locator(`[data-row-key="workspace:${workspace.id}"]`)
  await group.waitFor()
  await expect.poll(() => group.getAttribute('aria-expanded')).toBe('true')
  const row = (title: string) => page.getByRole('treeitem').filter({ has: page.getByText(title, { exact: true }) })
  const rows = [row(titles[0]), row(titles[1])] as const
  const heading = page.locator('[data-conversation-content] > header')
  await expect.poll(() => rows[0].count()).toBe(1)
  await rows[0].click()
  await expect.poll(() => rows[0].getAttribute('aria-selected')).toBe('true')
  await expect.poll(() => heading.textContent()).toBe(titles[0])
  await rows[1].click()
  await expect.poll(() => rows[1].getAttribute('aria-selected')).toBe('true')
  expect(await rows[0].getAttribute('aria-selected')).toBe('false')
  await expect.poll(() => heading.textContent()).toBe(titles[1])
  await page.getByRole('button', { name: 'Standalone page', exact: true }).click()
  await page.getByRole('heading', { name: 'Standalone page', exact: true }).waitFor()
  expect(await page.getByRole('treeitem', { selected: true }).count()).toBe(0)
  await rows[0].click()
  await page.reload({ waitUntil: 'load' })
  await expect.poll(() => rows[0].getAttribute('aria-selected')).toBe('true')
  await expect.poll(() => heading.textContent()).toBe(titles[0])
  await heading.hover()
  await compareOrRefreshGolden(expected, await captureStableAria(page, '[role="tree"]', scaffold.workspaceCwd, {
    normalizeAge: true, replacements: [[workspace.title, '{{workspace}}']],
  }), webSnapshotMode())

  await mkdir(artifacts, { recursive: true })
  const themeFills = []
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    await rows[1].hover()
    const selectedFill = await rows[0].evaluate(el => getComputedStyle(el).backgroundColor)
    const hoveredFill = await rows[1].evaluate(el => getComputedStyle(el).backgroundColor)
    themeFills.push(selectedFill)
    expect(selectedFill).not.toBe(hoveredFill)
    expect(await rows[0].evaluate(el => getComputedStyle(el).boxShadow)).not.toBe('none')
    await page.screenshot({ path: join(artifacts, `history-${scheme}.png`) })
  }
  expect(themeFills[0]).not.toBe(themeFills[1])
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click()
  await page.getByRole('button', { name: 'Open sidebar', exact: true }).waitFor({ state: 'visible' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.locator('[data-sidebar-collapsed]').evaluate((frame: HTMLElement) =>
    Number.parseFloat(getComputedStyle(frame).gridTemplateColumns) === Number.parseFloat(frame.style.gridTemplateColumns)
    && frame.getAnimations({ subtree: true }).every(animation => animation.playState === 'finished' || animation.playState === 'idle')),
  { timeout: 10_000 }).toBe(true)
  await heading.waitFor({ state: 'visible' })
  const geometry = await heading.evaluate(el => ({ width: el.clientWidth, scroll: el.scrollWidth, height: el.clientHeight }))
  expect(geometry.scroll).toBeLessThanOrEqual(geometry.width)
  expect(geometry.height).toBeGreaterThan(40)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: join(artifacts, 'history-narrow.png') })
})
