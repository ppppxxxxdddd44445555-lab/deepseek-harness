/** ERP dropdowns retain native selection and keyboard navigation with the compact chevron treatment. */
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it } from 'vitest'
import { launchWebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

it('shows compact chevrons and reverses them while native ERP navigation is open', async () => {
  const application = createRequire(new URL('../../cli/package.json', import.meta.url))
  const scaffold = await launchWebScaffold({
    profile: { packages: ['@local/dsh-erp', '@local/dsh-platform-workbench'].map(name => ({
      dir: dirname(application.resolve(name + '/package.json')), enabled: true,
    })) },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const browser = await chromium.launch()
    try {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, locale: ZH_BROWSER_LOCALE })
      await page.goto(scaffold.authenticatedUrl)
      await page.getByRole('navigation', { name: '当前平台', exact: true }).getByRole('button', { name: '跨境 ERP', exact: true }).click()
      const navigation = page.getByRole('navigation', { name: 'ERP 主导航', exact: true })
      const select = navigation.getByRole('combobox', { name: '产品管理', exact: true })
      await select.waitFor()
      expect(await select.evaluate(element => getComputedStyle(element).appearance)).toBe('base-select')
      expect(await select.evaluate(element => getComputedStyle(element, '::picker-icon').content)).toBe('""')
      const closed = await select.evaluate(element => getComputedStyle(element, '::picker-icon').transform)
      for (const dark of [false, true]) {
        await page.evaluate(value => document.body.toggleAttribute('data-ds-dark-theme', value), dark)
        await select.click()
        expect(await select.evaluate(element => element.matches(':open'))).toBe(true)
        expect(await select.evaluate(element => getComputedStyle(element, '::picker-icon').transform)).not.toBe(closed)
        await select.press('Escape')
        expect(await select.evaluate(element => element.matches(':open'))).toBe(false)
        expect(await select.evaluate(element => getComputedStyle(element, '::picker-icon').transform)).toBe(closed)
      }
      await select.selectOption({ label: '产品列表' })
      await expect.poll(async () => await navigation.getByRole('combobox', { name: '产品管理', exact: true }).getAttribute('aria-current')).toBe('page')
      await page.setViewportSize({ width: 820, height: 1000 })
      const logistics = navigation.getByRole('combobox', { name: '物流', exact: true })
      await logistics.scrollIntoViewIfNeeded()
      await logistics.press('Space')
      expect(await logistics.evaluate(element => element.matches(':open'))).toBe(true)
      await logistics.press('Escape')
      expect(await logistics.evaluate(element => document.activeElement === element)).toBe(true)
    } finally { await browser.close() }
  } finally { await scaffold.close() }
})
