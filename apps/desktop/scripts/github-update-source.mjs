/** Publisher-selected GitHub release coordinates shared by packaging and the installed updater. */

/**
 * Resolve explicit GitHub release settings without reading a token or inferring a repository.
 * @param {NodeJS.ProcessEnv} environment Public packaging settings.
 * @returns {{provider: 'github', owner: string, repo: string, private: boolean} | undefined} Selected source, or undefined when omitted.
 */
export function resolveDesktopGithubUpdateSource(environment) {
  const repository = environment.OLDA_DESKTOP_GITHUB_REPOSITORY
  const privateValue = environment.OLDA_DESKTOP_GITHUB_PRIVATE
  if (repository === undefined) {
    if (privateValue !== undefined) throw new Error('desktop update: GitHub privacy requires a repository')
    return undefined
  }
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/[a-z\d_.-]+$/iu.test(repository)
    || ['.', '..'].includes(repository.split('/')[1])) {
    throw new Error('desktop update: GitHub repository must use owner/repo without a URL or credentials')
  }
  if (privateValue !== undefined && privateValue !== '0' && privateValue !== '1') {
    throw new Error('desktop update: GitHub private setting must be 0 or 1')
  }
  if (environment.OLDA_DESKTOP_UPDATE_URL !== undefined) throw new Error('desktop update: configure only one update source')
  const [owner, repo] = repository.split('/')
  return { provider: 'github', owner, repo, private: privateValue === '1' }
}
