import type { Context } from '@deepseek-ai/cordis'
import base from '../styles/base.css?inline'
import cornerShape from '../styles/corner-shape.css?inline'
import designPlatform from '../styles/design-platform.css?inline'
import wordmark from '../styles/wordmark.css?inline'
import focus from '../styles/focus.css?inline'
import onboarding from '../styles/onboarding.css?inline'
import scrollbar from '../styles/scrollbar.css?inline'
import gradientShadowText from '../styles/gradient-shadow-text.css?inline'
import shiki from '../styles/shiki.css?inline'
import legacyPages from '../styles/product/legacy-pages.css?inline'
import business from '../styles/product/business.css?inline'
import coordination from '../styles/product/coordination.css?inline'
import settings from '../styles/product/settings.css?inline'
import products from '../styles/product/products.css?inline'
import banners from '../styles/product/banners.css?inline'
import dropdowns from '../styles/dropdowns.css?inline'

const PLUGIN_ID = '@deepseek-ai/dsh-client-ui-theme'

const STYLES = [
  ['base.css', base],
  ['corner-shape.css', cornerShape],
  ['design-platform.css', designPlatform],
  ['wordmark.css', wordmark],
  ['focus.css', focus],
  ['onboarding.css', onboarding],
  ['scrollbar.css', scrollbar],
  ['gradient-shadow-text.css', gradientShadowText],
  ['shiki.css', shiki],
  ['product/legacy-pages.css', legacyPages],
  ['product/business.css', business],
  ['product/coordination.css', coordination],
  ['product/settings.css', settings],
  ['product/products.css', products],
  ['product/banners.css', banners],
  ['dropdowns.css', dropdowns],
] as const

/**
 * Mount the global theme sheets for exactly the owning plugin lifetime.
 * @param ctx - Owning plugin context.
 */
export function installThemeStyles(ctx: Context): void {
  if (typeof document === 'undefined') return
  ctx.effect(() => {
    const body = document.body
    const previous = body.getAttribute('data-olda-appearance')
    body.setAttribute('data-olda-appearance', 'active')
    return () => {
      if (body.getAttribute('data-olda-appearance') !== 'active') return
      if (previous === null) body.removeAttribute('data-olda-appearance')
      else body.setAttribute('data-olda-appearance', previous)
    }
  })
  for (const [name, css] of STYLES) {
    ctx.effect(() => {
      const tag = document.createElement('style')
      tag.dataset.plugin = PLUGIN_ID
      tag.dataset.pluginCss = `${PLUGIN_ID}/${name}`
      tag.textContent = css
      document.head.appendChild(tag)
      return () => { tag.remove() }
    }, `ui-theme: ${name} stylesheet`)
  }
}
