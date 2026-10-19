/** Deterministic Desktop and installer exports from the approved OLDA AI vector. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { packIco, renderTrayIconEntries, TRAY_ICON_PATHS } from './render-tray-icon.ts'

const root = new URL('../', import.meta.url)
const svg = await readFile(new URL('resources/icon.svg', root), 'utf8')
const mark = svg.replace(/<svg[^>]*>/, '').replace('</svg>', '').trim()
const light = '#f0eee6'
const dark = '#262624'

function tile(inset: number): string {
  const scale = (1024 - inset * 2) / 512
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect x="32" y="32" width="960" height="960" rx="192" fill="${light}"/><g id="tray-glyph"><g transform="translate(${String(inset)} ${String(inset)}) scale(${String(scale)})">${mark}</g></g></svg>\n`
}

function wordmark(width: number, height: number, isDark = false): string {
  const ink = isDark ? '#edf2f6' : '#1c2935'
  const size = Math.min(height * 0.64, width * 0.16)
  const x = (width - size * 4.45) / 2
  const y = (height - size) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}" viewBox="0 0 ${String(width)} ${String(height)}"><rect width="100%" height="100%" fill="${isDark ? dark : light}"/><g transform="translate(${String(x)} ${String(y)}) scale(${String(size / 512)})">${mark.replaceAll('#1c2935', ink)}</g><text x="${String(x + size * 1.15)}" y="${String(y + size * 0.7)}" fill="${ink}" font-family="Arial, sans-serif" font-size="${String(size * 0.6)}" font-weight="500">OLDA AI</text></svg>\n`
}

for (const [name, inset] of [['icon-windows', 28], ['icon-macos', 96]] as const) {
  const document = tile(inset)
  await writeFile(new URL(`resources/${name}.svg`, root), document)
  await sharp(Buffer.from(document)).resize(1024, 1024).png().toFile(fileURLToPath(new URL(`resources/${name}.png`, root)))
}
await sharp(Buffer.from(svg)).resize(1024, 1024).png().toFile(fileURLToPath(new URL('resources/icon.png', root)))
await writeFile(TRAY_ICON_PATHS.output, packIco(await renderTrayIconEntries(Buffer.from(tile(28)))))
for (const [name, width, height, isDark] of [
  ['brand', 600, 196, false], ['brand-2x', 1200, 392, false],
  ['brand-dark', 600, 196, true], ['brand-dark-2x', 1200, 392, true],
  ['uninstaller-sidebar', 164, 314, false],
] as const) {
  await sharp(Buffer.from(wordmark(width, height, isDark))).png()
    .toFile(fileURLToPath(new URL(`installer/assets/${name}.png`, root)))
}
await writeFile(new URL('renderer/assets/welcome-brand.svg', root), wordmark(472, 64)
  .replace(/<rect[^>]*\/>/, '')
  .replace('><g ', '><style>@media(prefers-color-scheme:dark){.olda-logo-ink{fill:#edf2f6}text{fill:#edf2f6}}</style><g '))
console.info('Rendered OLDA AI Desktop and installer artwork')
