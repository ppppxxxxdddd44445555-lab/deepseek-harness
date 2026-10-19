import { describe, expect, it } from 'vitest'
import { resolveDesktopGithubUpdateSource } from '../scripts/github-update-source.mjs'
import { desktopProductUpdateSource, takeDesktopGithubUpdateToken } from '../src/product-update-source.ts'

describe('publisher-owned GitHub updates', () => {
  it('resolves a public or private repository without carrying credentials', () => {
    expect(resolveDesktopGithubUpdateSource({})).toBeUndefined()
    expect(resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_REPOSITORY: 'owner/releases' }))
      .toEqual({ provider: 'github', owner: 'owner', repo: 'releases', private: false })
    const source = resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_REPOSITORY: 'owner/releases', OLDA_DESKTOP_GITHUB_PRIVATE: '1' })
    expect(source).toEqual({ provider: 'github', owner: 'owner', repo: 'releases', private: true })
    expect(desktopProductUpdateSource({ oldaDesktopGithubRepository: 'owner/releases', oldaDesktopGithubPrivate: true })).toEqual(source)
  })

  it.each(['', '../repo', 'owner/repo/extra', 'https://github.com/owner/repo', 'owner/repo?token=secret', 'owner/..', '-owner/repo'])(
    'rejects invalid repository %s before configuring a provider', (repository) => {
      expect(() => resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_REPOSITORY: repository })).toThrow(/owner\/repo/u)
    },
  )

  it('rejects incomplete privacy settings and competing update sources', () => {
    expect(() => resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_PRIVATE: '1' })).toThrow(/repository/u)
    expect(() => resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_REPOSITORY: 'owner/repo', OLDA_DESKTOP_UPDATE_URL: 'https://updates.example.com/' })).toThrow(/one update source/u)
    expect(() => resolveDesktopGithubUpdateSource({ OLDA_DESKTOP_GITHUB_REPOSITORY: 'owner/repo', OLDA_DESKTOP_GITHUB_PRIVATE: 'yes' })).toThrow(/0 or 1/u)
    expect(() => desktopProductUpdateSource({ oldaDesktopGithubRepository: 'owner/repo', oldaDesktopGithubPrivate: 'true' })).toThrow(/private/u)
    expect(() => desktopProductUpdateSource({ oldaDesktopGithubRepository: 'owner/repo', oldaDesktopUpdateUrl: 'https://updates.example.com/' })).toThrow(/one update source/u)
  })

  it('takes the local token out of the environment before Host and tool subprocesses inherit it', () => {
    const environment = { OLDA_DESKTOP_GITHUB_TOKEN: 'local-secret', PATH: 'tools' }
    expect(takeDesktopGithubUpdateToken(environment)).toBe('local-secret')
    expect(environment).toEqual({ PATH: 'tools' })
    expect(takeDesktopGithubUpdateToken(environment)).toBeUndefined()
  })
})
