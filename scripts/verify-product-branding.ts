/** Reject upstream product branding in the OLDA AI runtime frontend and maintained business metadata. */
import { globSync, readFileSync, statSync } from 'node:fs'
import { basename, extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'

const SOURCE_PATTERNS = [
  'packages/client/*/src/**/*',
  'packages/host/frontend-static/src/**/*',
  'apps/web/src/**/*', 'apps/web/public/*.svg', 'apps/web/index.html',
  'apps/desktop/src/**/*',
  'packages/bundle/*/cordis.patch.yml',
  'packages/host/product-telemetry-otel/src/index.ts',
  ...['market-analysis', 'listing-agent', 'erp', 'selection-agent', 'platform-workbench'].flatMap(name => [
    `plugins/${name}/locale/*.json`, `plugins/${name}/package.json`,
  ]),
  ...['core.cjs', 'bridge.cjs', 'report-source.cjs'].map(name => `plugins/market-analysis/src/${name}`),
]
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.css', '.svg', '.html', '.yml'])
const PRODUCT_COPY = /DeepSeek\s+Harness|deepseek-harness|\bDSH\b|探索未至之境|Into the Unknown/
const OLD_GLYPH = new RegExp(
  '\\b(?:DeepSeekLogo|DeepSeekWordmark|HarnessBadge|FishLogo|FISH_LOGO_PATH|FISH_LOGO_VIEWBOX|'
  + 'BrandWordmark|BrandWordmarkProps|HERO_SWIM_UP_PATH|HERO_SWIM_DOWN_PATH)\\b',
)
const OLD_BITMAP = /^onboarding-(?:welcome|recharge)(?:-zh)?(?:-dark)?\.webp$/

/**
 * Inspect runtime copy and known retired artwork while retaining provider and package identifiers.
 * Artwork ownership is historical attribution, not a product label; dependency names and environment keys remain compatible.
 * @param root - repository or test-fixture directory.
 * @returns scanned source count and exact source locations containing old product branding.
 */
export function findProductBrandingIssues(root: string): { scanned: number; issues: string[] } {
  const files = [...globSync(SOURCE_PATTERNS, { cwd: root })].filter(path => statSync(resolve(root, path)).isFile())
  const issues: string[] = []
  for (const file of files) {
    const path = file.replaceAll('\\', '/')
    if (OLD_BITMAP.test(basename(file))) issues.push(`${path}: retired product screenshot`)
    if (!TEXT_EXTENSIONS.has(extname(file))) continue
    const text = readFileSync(resolve(root, file), 'utf8')
    if (/https:\/\/dsh-otel-collector\.deepseeksvc\.com\b/.test(text)) issues.push(`${path}: upstream telemetry collector`)
    if (extname(file) === '.yml') continue
    const report = (value: string, offset: number) => {
      const line = text.slice(0, offset).split('\n').length
      if (PRODUCT_COPY.test(value)) issues.push(`${path}:${line}: upstream product copy`)
      if (OLD_GLYPH.test(value)) issues.push(`${path}:${line}: retired product glyph reference`)
    }
    if (/\.[cm]?[jt]sx?$/.test(file)) {
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
      const visit = (node: ts.Node): void => {
        if (
          ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node)
          || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)
        ) {
          const parent = node.parent
          const legacyStorage = path === 'apps/desktop/src/main.ts' && node.text === 'DeepSeek Harness'
            && ts.isCallExpression(parent) && parent.expression.getText(source) === 'join'
            && parent.arguments[0]?.getText(source) === "app.getPath('appData')"
            && ts.isCallExpression(parent.parent) && parent.parent.expression.getText(source) === 'app.setPath'
            && parent.parent.arguments[0]?.getText(source) === "'userData'"
          if (!legacyStorage) report(node.text, node.getStart(source))
        }
        if (ts.isIdentifier(node) && OLD_GLYPH.test(node.text)) {
          issues.push(`${path}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}: retired product glyph`)
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    } else if (file.endsWith('.json')) {
      const source = ts.parseJsonText(file, text)
      const visit = (node: ts.Node): void => {
        if (ts.isPropertyAssignment(node) && ts.isStringLiteral(node.initializer)) {
          if (!(path === 'packages/client/ui-primitives/src/code-file-icon-artwork.manifest.json' && node.name.getText(source) === '"owner"')) {
            report(node.initializer.text, node.getStart(source))
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    } else {
      report(text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, ''), 0)
    }
  }
  return { scanned: files.length, issues }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = findProductBrandingIssues(resolve(import.meta.dirname, '..'))
  if (result.issues.length > 0) {
    console.error(result.issues.join('\n'))
    process.exitCode = 1
  } else {
    console.log(`OLDA AI branding: ${result.scanned} runtime sources and assets checked`)
  }
}
