/** Mail shares business-page chrome and retains its account actions across viewport sizes. */
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

const applicationRequire = createRequire(new URL('../../cli/package.json', import.meta.url))

it('aligns the mail header with business pages and labels its navigation entry Mail', async () => {
  const scaffold = await launchWebScaffold({
    profile: { packages: [{ dir: dirname(applicationRequire.resolve('@olda/dsh-mail/package.json')), enabled: true }] },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const browser = await chromium.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, locale: ZH_BROWSER_LOCALE })
      await page.goto(scaffold.authenticatedUrl)
      const navigation = page.getByRole('navigation', { name: '全局面板', exact: true })
      await navigation.getByRole('button', { name: /邮件$/ }).click()
      const header = page.locator('.omail .om-topbar')
      await header.waitFor()
      await page.evaluate(() => {
        document.documentElement.setAttribute('data-windows-titlebar', '')
        document.documentElement.style.setProperty('--dsh-windows-titlebar-height', '40px')
      })
      for (const dark of [false, true]) {
        await page.evaluate(value => document.body.toggleAttribute('data-ds-dark-theme', value), dark)
        expect((await header.boundingBox())?.y).toBe(40)
        expect((await header.boundingBox())?.height).toBe(76)
        expect(await header.locator('h1').evaluate(element => getComputedStyle(element).fontSize)).toBe('17px')
        expect(await header.locator('p').evaluate(element => getComputedStyle(element).fontSize)).toBe('11px')
        expect((await header.getByRole('button', { name: '添加邮箱', exact: true }).boundingBox())?.height).toBe(36)
      }
      expect(await navigation.getByRole('button', { name: '邮件', exact: true }).count()).toBe(1)
      await page.setViewportSize({ width: 390, height: 844 })
      expect(await header.getByRole('button', { name: '添加邮箱', exact: true }).isVisible()).toBe(true)
      expect(await header.getByRole('button', { name: '切换邮箱', exact: true }).isVisible()).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await header.getByRole('button', { name: '添加邮箱', exact: true }).click()
      await page.getByRole('dialog').waitFor()
      expect(await page.getByRole('textbox', { name: '邮箱地址', exact: true }).isVisible()).toBe(true)
    } finally { await browser.close() }
  } finally { await scaffold.close() }
})
