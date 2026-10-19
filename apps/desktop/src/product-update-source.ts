/** Optional OLDA AI update feed stored in the installed product manifest. */

/** Stable diagnostic for installations whose publisher has not configured online updates. */
export const DESKTOP_UPDATE_SOURCE_NOT_CONFIGURED = 'desktop update: no OLDA AI update source configured'

/**
 * Read the publisher-owned feed without adopting an upstream product's update configuration.
 * @param manifest - Parsed installed application manifest.
 * @returns Explicit HTTPS feed, or undefined for installations without online updates.
 */
export function desktopProductUpdateSource(manifest: unknown): string | undefined {
  if (typeof manifest !== 'object' || manifest === null) throw new Error('desktop update: invalid application manifest')
  if (!('oldaDesktopUpdateUrl' in manifest)) return undefined
  const value = manifest.oldaDesktopUpdateUrl
  if (typeof value !== 'string') throw new Error('desktop update: invalid OLDA AI update source')
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '' || url.search !== '' || url.hash !== ''
    || url.hostname === 'deepseek.com' || url.hostname.endsWith('.deepseek.com')) {
    throw new Error('desktop update: OLDA AI requires its own HTTPS update source')
  }
  return url.href
}
