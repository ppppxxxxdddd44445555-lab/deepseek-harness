/** Short windows retain usable, independently scrolling navigation and workspace history. */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold, seedSession } from './scaffold.ts'
import { newEnglishPage } from './support.ts'

it('keeps workspace chats and settings reachable when the navigation exceeds the available height', async () => {
  const require = createRequire(new URL('../../cli/package.json', import.meta.url))
  const scaffold = await launchWebScaffold({
    profile: { packages: [
      '@local/dsh-platform-workbench', '@local/dsh-market-analysis', '@local/dsh-listing-agent',
      '@local/dsh-amazon-ads-workbench', '@oldaai/dsh-content-studio', '@orld/dsh-agent-team', '@orld/dsh-automation',
    ].map(name => ({ dir: dirname(require.resolve(name + '/package.json')), enabled: true })) },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const fixture = await readFile(new URL('../../../snapshots/web/message-feedback-protocol/session.v3.jsonl', import.meta.url), 'utf8')
    const workspace = await scaffold.ctx.workspaceRegistry.create(scaffold.workspaceCwd)
    for (let index = 0; index < 8; index++) {
      await workspace.attachSession(await seedSession(scaffold, fixture, `short-window-${index}`))
    }
    const browser = await chromium.launch()
    const page = await newEnglishPage(browser)
    try {
      await page.goto(scaffold.authenticatedUrl)
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-windows-titlebar', '')
        document.documentElement.style.setProperty('--dsh-windows-titlebar-height', '40px')
      })
      const workspaceRow = page.getByRole('treeitem').filter({ hasText: basename(scaffold.workspaceCwd) }).first()
      await workspaceRow.waitFor()
      await workspaceRow.hover()
      await page.getByRole('button', { name: `New session in ${basename(scaffold.workspaceCwd)}`, exact: true }).click()
      await expect.poll(() => workspaceRow.getAttribute('aria-expanded')).toBe('true')
      await expect.poll(() => page.getByRole('tree', { name: 'Sessions', exact: true }).getByRole('treeitem').count()).toBeGreaterThan(6)
      for (const height of [1000, 800, 600, 500]) {
        await page.setViewportSize({ width: 1280, height })
        for (const dark of [false, true]) {
          await page.evaluate(value => document.body.toggleAttribute('data-ds-dark-theme', value), dark)
          const geometry = await page.evaluate(() => {
            const region = document.querySelector<HTMLElement>('[data-sidebar-workspaces]')!
            const menu = document.querySelector<HTMLElement>('.ecw-navigation')!
            const tree = region.querySelector<HTMLElement>('[role="tree"]')!
            const rows = [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')]
            const treeRect = tree.getBoundingClientRect()
            return { regionHeight: region.getBoundingClientRect().height,
              menuHeight: menu.clientHeight, menuOverflow: menu.scrollHeight > menu.clientHeight,
              treeHeight: tree.clientHeight, treeOverflow: tree.scrollHeight > tree.clientHeight,
              rowCount: rows.length, expanded: rows[0]?.getAttribute('aria-expanded'), visibleRows: rows.filter((row) => {
                const rect = row.getBoundingClientRect()
                return rect.top >= treeRect.top && rect.bottom <= treeRect.bottom
              }).length }
          })
          expect(geometry.regionHeight, JSON.stringify({ height, ...geometry })).toBeGreaterThanOrEqual(Math.min(240, height * 0.3) - 1)
          expect(geometry.treeHeight).toBeGreaterThan(60)
          expect(geometry.visibleRows, JSON.stringify({ height, ...geometry })).toBeGreaterThanOrEqual(2)
          if (height <= 600) {
            expect(geometry.menuOverflow).toBe(true)
            expect(geometry.treeOverflow).toBe(true)
            await page.locator('.ecw-navigation').evaluate((element) => { element.scrollTop = element.scrollHeight })
            const menuScroll = await page.locator('.ecw-navigation').evaluate(element => element.scrollTop)
            expect(menuScroll).toBeGreaterThan(0)
            await page.getByRole('tree', { name: 'Sessions', exact: true }).evaluate((element) => { element.scrollTop = element.scrollHeight })
            expect(await page.locator('.ecw-navigation').evaluate(element => element.scrollTop)).toBe(menuScroll)
            await page.getByRole('tree', { name: 'Sessions', exact: true }).evaluate((element) => { element.scrollTop = 0 })
          }
          const settings = page.locator('[data-sidebar-footer]').getByRole('button').first()
          const settingsBox = (await settings.boundingBox())!
          expect(settingsBox.y + settingsBox.height).toBeLessThanOrEqual(height)
          expect(await settings.isVisible()).toBe(true)
        }
      }
      await page.getByRole('tree', { name: 'Sessions', exact: true }).getByRole('treeitem').nth(1).click()
      expect(await page.locator('[data-sidebar-workspaces]').isVisible()).toBe(true)
    } catch (error) {
      await page.screenshot({ path: fileURLToPath(new URL('../../../.dsh-build/sidebar-short-window-failure.png', import.meta.url)) })
      throw error
    } finally { await browser.close() }
  } finally { await scaffold.close() }
}, 120_000)
