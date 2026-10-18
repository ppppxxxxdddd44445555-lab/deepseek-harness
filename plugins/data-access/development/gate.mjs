/** Explicit opt-in validation shared by development composition and source-only checks. */
/** Reject accidental mock activation, including production process environments.
 * @param enabled - Explicit loader configuration opt-in.
 * @param environment - Process environment checked by the composition owner.
 * @returns Nothing; throws before reading a seed or registering a provider.
 */
export function requireDevelopmentMode(enabled, environment) {
  if (enabled !== true || environment.DSH_DATA_DEVELOPMENT !== '1' || environment.NODE_ENV === 'production') {
    throw new Error('Development product data requires enabled=true, DSH_DATA_DEVELOPMENT=1 and a non-production environment.');
  }
}
