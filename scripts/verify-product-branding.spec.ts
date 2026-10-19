/** Product brand scanning preserves provider and dependency identities. */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { expect, it, onTestFinished } from 'vitest'
import { findProductBrandingIssues } from './verify-product-branding.ts'

function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'olda-branding-'))
  onTestFinished(() => { rmSync(root, { recursive: true, force: true }) })
  for (const [path, text] of Object.entries(files)) {
    const target = join(root, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, text)
  }
  return root
}

it('rejects old product copy, glyph consumers and baked onboarding images', () => {
  const root = fixture({
    'packages/client/example/src/locales.ts': "export const title = 'DeepSeek Harness'; export const restart = 'Restart DSH';",
    'packages/client/example/src/Brand.tsx': "import { DeepSeekLogo } from '@deepseek-ai/dsh-client-ui-primitives';",
    'packages/client/example/src/assets/onboarding-welcome.webp': 'old bitmap',
  })
  const { issues } = findProductBrandingIssues(root)
  expect(issues).toHaveLength(4)
  expect(issues.join('\n')).toContain('onboarding-welcome.webp')
})

it('permits real provider names, protocol identifiers and retained artwork ownership', () => {
  const root = fixture({
    'packages/client/example/src/models.ts': "import type {} from '@deepseek-ai/dsh-llm'; export const provider = 'DeepSeek'; export const endpoint = 'https://api.deepseek.com'; export const env = 'DSH_CLIENT_VERSION';",
    'packages/client/ui-primitives/src/code-file-icon-artwork.manifest.json': '{"owner":"DeepSeek Harness product design"}',
    'apps/desktop/src/main.ts': "app.setPath('userData', join(app.getPath('appData'), 'DeepSeek Harness'));",
    'LICENSE': 'DeepSeek Harness copyright attribution',
  })
  expect(findProductBrandingIssues(root).issues).toEqual([])
})

it('checks business plugin metadata and HTML fallback pages', () => {
  const root = fixture({
    'plugins/market-analysis/locale/zh.json': '{"meta":{"title":"DSH 工作台"}}',
    'apps/web/index.html': '<title>DeepSeek Harness</title>',
  })
  expect(findProductBrandingIssues(root).issues).toHaveLength(2)
})

it('rejects an upstream collector in product configuration and transport defaults', () => {
  const root = fixture({
    'packages/bundle/base/cordis.patch.yml': 'url: https://dsh-otel-collector.deepseeksvc.com/v1/logs',
    'packages/host/product-telemetry-otel/src/index.ts': "const endpoint = 'https://dsh-otel-collector.deepseeksvc.com/v1/logs'",
  })
  expect(findProductBrandingIssues(root).issues.filter(issue => issue.includes('telemetry collector'))).toHaveLength(2)
})

it('rejects the retired fish and wordmark primitive imports', () => {
  const root = fixture({
    'packages/client/example/src/Brand.tsx': "import { FishLogo, FISH_LOGO_PATH, FISH_LOGO_VIEWBOX, BrandWordmark, type BrandWordmarkProps } from '@deepseek-ai/dsh-client-ui-primitives';",
  })
  expect(findProductBrandingIssues(root).issues).toHaveLength(5)
})

it('rejects the original localized home heading', () => {
  const root = fixture({
    'packages/client/example/src/locales.ts': "export const en = 'Into the Unknown'; export const zh = '探索未至之境';",
  })
  expect(findProductBrandingIssues(root).issues).toHaveLength(2)
})

it('rejects retired glyph file references in SVG and HTML', () => {
  const root = fixture({
    'apps/web/public/legacy.svg': '<svg><use href="./FishLogo.svg#mark"/></svg>',
    'apps/web/index.html': '<img src="./BrandWordmark.svg"/>',
  })
  expect(findProductBrandingIssues(root).issues).toHaveLength(2)
})
