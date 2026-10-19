/** Explicit GitHub release settings, excluding credentials. */

/** Installed publisher repository; private access uses a token supplied on the target computer. */
export interface DesktopGithubUpdateSource {
  readonly provider: 'github'
  readonly owner: string
  readonly repo: string
  readonly private: boolean
}

/**
 * Resolve explicit GitHub release settings without reading a token or inferring a repository.
 * @param environment Public packaging settings.
 * @returns Selected source, or undefined when omitted.
 */
export function resolveDesktopGithubUpdateSource(environment: NodeJS.ProcessEnv): DesktopGithubUpdateSource | undefined
