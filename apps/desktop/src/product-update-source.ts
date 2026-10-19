/** Optional OLDA AI update feed stored in the installed product manifest. */

import { resolveDesktopGithubUpdateSource, type DesktopGithubUpdateSource } from '../scripts/github-update-source.mjs'

/** Explicit publisher HTTPS feed or GitHub repository; no credential is stored in the manifest. */
export type DesktopProductUpdateSource = string | DesktopGithubUpdateSource

/**
 * Remove the update-only token before the application launches Host or tool subprocesses.
 * @param environment Main-process environment; the dedicated token entry is consumed in place.
 * @returns Local token, or undefined when absent or blank.
 */
export function takeDesktopGithubUpdateToken(environment: NodeJS.ProcessEnv): string | undefined {
  const token = environment.OLDA_DESKTOP_GITHUB_TOKEN?.trim()
  delete environment.OLDA_DESKTOP_GITHUB_TOKEN
  return token === '' ? undefined : token
}

/** Stable diagnostic for installations whose publisher has not configured online updates. */
export const DESKTOP_UPDATE_SOURCE_NOT_CONFIGURED = 'desktop update: no OLDA AI update source configured'

/**
 * Read the publisher-owned feed without adopting an upstream product's update configuration.
 * @param manifest - Parsed installed application manifest.
 * @returns Explicit HTTPS feed or GitHub repository, or undefined without online updates.
 */
export function desktopProductUpdateSource(manifest: unknown): DesktopProductUpdateSource | undefined {
  if (typeof manifest !== 'object' || manifest === null) throw new Error('desktop update: invalid application manifest')
  if ('oldaDesktopGithubRepository' in manifest) {
    if ('oldaDesktopUpdateUrl' in manifest) throw new Error('desktop update: configure only one update source')
    if (typeof manifest.oldaDesktopGithubRepository !== 'string') throw new Error('desktop update: invalid GitHub repository')
    if ('oldaDesktopGithubPrivate' in manifest && typeof manifest.oldaDesktopGithubPrivate !== 'boolean') {
      throw new Error('desktop update: invalid GitHub private setting')
    }
    return resolveDesktopGithubUpdateSource({
      OLDA_DESKTOP_GITHUB_REPOSITORY: manifest.oldaDesktopGithubRepository,
      OLDA_DESKTOP_GITHUB_PRIVATE: 'oldaDesktopGithubPrivate' in manifest && manifest.oldaDesktopGithubPrivate ? '1' : '0',
    })
  }
  if ('oldaDesktopGithubPrivate' in manifest) throw new Error('desktop update: GitHub privacy requires a repository')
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
