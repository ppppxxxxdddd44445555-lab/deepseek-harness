import { expect, it } from 'vitest'
import { desktopProductUpdateSource } from '../src/product-update-source.ts'

it('leaves online updates disabled for manifests without an OLDA publisher feed', () => {
  expect(desktopProductUpdateSource({ productName: 'OLDA AI' })).toBeUndefined()
  expect(desktopProductUpdateSource({ publish: { provider: 'generic', url: 'https://download.deepseek.com/dsh-desk/' } })).toBeUndefined()
})

it('accepts an explicit publisher feed and rejects upstream or credential-bearing URLs', () => {
  expect(desktopProductUpdateSource({ oldaDesktopUpdateUrl: 'https://updates.example.com/olda/win-x64/' }))
    .toBe('https://updates.example.com/olda/win-x64/')
  for (const source of ['https://download.deepseek.com/dsh-desk/', 'https://deepseek.com/', 'http://updates.example.com/',
    'https://user:secret@updates.example.com/', 'https://updates.example.com/?token=secret', 'https://updates.example.com/#fragment']) {
    expect(() => desktopProductUpdateSource({ oldaDesktopUpdateUrl: source })).toThrow(/own HTTPS/)
  }
  expect(() => desktopProductUpdateSource(null)).toThrow(/manifest/)
  expect(() => desktopProductUpdateSource({ oldaDesktopUpdateUrl: false })).toThrow(/invalid/)
})
