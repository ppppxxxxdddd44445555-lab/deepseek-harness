/** Business content retains full-width headers and page-specific insets across desktop sizes. */
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

it('aligns business headers while keeping project content centered and case content expanded', async () => {
  const scaffold = await launchWebScaffold({
    profile: { packages: ['@local/dsh-project-center', '@local/dsh-case-center', '@local/dsh-platform-workbench'].map(name => ({ dir: dirname(createRequire(new URL('../../cli/package.json', import.meta.url)).resolve(name + '/package.json')), enabled: true })) },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const browser = await chromium.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 2560, height: 1380 }, locale: ZH_BROWSER_LOCALE })
      await page.goto(scaffold.authenticatedUrl)
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-windows-titlebar', '')
        document.documentElement.style.setProperty('--dsh-windows-titlebar-height', '40px')
      })
      for (const [name, rootSelector, headerSelector, contentSelector] of [
        ['项目', '.dshpc-root', '.dshpc-home-head', '.dshpc-home > :nth-child(2)'],
        ['案例中心', '.cc', '.cc-head', '.cc-gallery'],
      ] as const) {
        await page.setViewportSize({ width: 2560, height: 1380 })
        await page.getByRole('button', { name: '更多功能', exact: true }).click()
        await page.getByRole('menuitem', { name, exact: true }).click()
        for (const [width, height] of [[2560, 1380], [1600, 1380], [1024, 1380], [820, 1380], [1280, 760]] as const) {
          await page.setViewportSize({ width, height })
          const root = page.locator(rootSelector)
          const header = root.locator(headerSelector)
          await header.waitFor()
          if (height === 760) await root.evaluate((element) => {
            element.style.scrollbarGutter = 'stable'
            element.style.overflowY = 'scroll'
          })
          for (const dark of [false, true]) {
            await page.evaluate(value => document.body.toggleAttribute('data-ds-dark-theme', value), dark)
            const bounds = await root.evaluate((element, selector) => {
              const rect = element.getBoundingClientRect()
              const banner = element.querySelector(selector)!.getBoundingClientRect()
              return { left: banner.left - rect.left, right: banner.right - rect.left - element.clientWidth,
                y: banner.y, height: banner.height, available: element.clientWidth }
            }, headerSelector)
            expect(bounds.left, `${name} ${width}`).toBeCloseTo(0, 0)
            expect(bounds.right, `${name} ${width}`).toBeCloseTo(0, 0)
            expect(bounds.y).toBe(40)
            expect(bounds.height, JSON.stringify({ name, width, ...bounds })).toBe(76)
          }
          expect(await root.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
          if (name === '案例中心') {
            for (const selector of ['.cc-nav', '.cc-head > button', '.cc-gallery-heading', '.cc-toolbar', '.cc-gallery-status']) {
              expect(await root.locator(selector).first().isVisible(), selector).toBe(false)
            }
            const columns = await root.locator('.cc-gallery-grid').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length)
            const available = await root.evaluate(element => element.clientWidth)
            expect(columns).toBe(available <= 620 ? 1 : available <= 900 ? 2 : 3)
            const content = await root.locator(contentSelector).boundingBox()
            const pane = await root.boundingBox()
            expect(content!.x - pane!.x).toBeGreaterThanOrEqual(18)
            expect(content!.x - pane!.x).toBeLessThanOrEqual(24)
            expect(await root.evaluate(element => element.clientWidth) - content!.width).toBeLessThanOrEqual(48)
          } else if (width === 2560) expect((await root.locator(contentSelector).boundingBox())!.width).toBeLessThan(1800)
        }
      }
    } finally { await browser.close() }
  } finally { await scaffold.close() }
})
