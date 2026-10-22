/** Windows content consumes the frame caption inset while portalled settings retain theirs. */
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold } from './scaffold.ts'
import { openSettings, ZH_BROWSER_LOCALE } from './support.ts'

it('reserves the Windows caption once for content and keeps settings below it', async () => {
  const scaffold = await launchWebScaffold({
    profile: { packages: [] },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const browser = await chromium.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 520, height: 600 }, locale: ZH_BROWSER_LOCALE })
      await page.goto(scaffold.authenticatedUrl)
      const center = page.locator('[class*="centerCol"]')
      await center.waitFor()
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-windows-titlebar', '')
        document.documentElement.style.setProperty('--dsh-windows-titlebar-height', '40px')
      })
      expect((await center.boundingBox())?.y).toBe(40)
      expect(await center.evaluate(element =>
        getComputedStyle(element).getPropertyValue('--dsh-frame-top-clearance').trim())).toBe('0px')
      expect(await page.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue('--dsh-frame-top-clearance').trim())).toBe('40px')
      const reopenSidebar = page.getByRole('button', { name: '打开侧边栏', exact: true })
      if (await reopenSidebar.isVisible()) await reopenSidebar.click()
      await openSettings(page, 'zh')
      const settings = page.getByRole('dialog', { name: '设置', exact: true })
      for (const fullscreen of [false, true, false]) {
        await page.evaluate(value => document.documentElement.toggleAttribute('data-fullscreen', value), fullscreen)
        const margin = fullscreen ? 24 : 60
        await expect.poll(async () => (await settings.boundingBox())?.y).toBe(margin)
        expect((await settings.boundingBox())?.height).toBe(600 - 2 * margin)
      }
    } finally { await browser.close() }
  } finally { await scaffold.close() }
})
