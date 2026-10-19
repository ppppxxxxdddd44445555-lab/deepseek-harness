/** Application-owned Web defaults; profile data and custom bundle selections stay user-owned. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  bundlePatchPaths, initProfile, loadOverlayPatches, readProfileManifest,
  writeProfileManifest, resolveProfileDir, resolveBundleDir, type Profile,
} from '@deepseek-ai/dsh-app-boot'
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths'
import { BUILTIN_WEB_BUNDLES, BUILTIN_WEB_PACKAGES, BUILTIN_WEB_PROFILE_DEFAULTS } from './builtin-web.generated.ts'

const MIGRATION_RECEIPT = '.olda-web-defaults-v1'
const LEGACY_WEB_BUNDLES = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']
const INSTALL_ANCHOR = fileURLToPath(new URL('../package.json', import.meta.url))

/**
 * Initialize Web defaults, or adopt them once for an exact legacy default combination.
 * Custom combinations, dependencies and patches are preserved. The receipt prevents
 * re-enabling business bundles when a user later disables all of them.
 * @param home - Harness home; omitted uses the normal DSH home rules.
 * @param dir - Profile directory; omitted selects the ordinary Web profile.
 */
export function prepareBuiltinWebProfile(home: string = resolveDshHome(), dir = resolveProfileDir('web', home)): void {
  const receipt = join(dir, MIGRATION_RECEIPT)
  if (existsSync(receipt)) return
  const fresh = !existsSync(join(dir, 'package.json'))
  const hasUserPatch = existsSync(join(dir, 'cordis.patch.yml'))
  initProfile(dir, BUILTIN_WEB_BUNDLES)
  if (fresh && !hasUserPatch) writeBuiltinWebDefaults(dir, home)
  const manifest = readProfileManifest('dsh', dir)
  const bundles = manifest.dsh?.profile?.bundles
  if (bundles?.length === LEGACY_WEB_BUNDLES.length && bundles.every((name, index) => name === LEGACY_WEB_BUNDLES[index])) {
    writeBuiltinWebDefaults(dir, home, true)
    writeProfileManifest(dir, {
      ...manifest,
      dsh: { ...manifest.dsh, profile: { ...manifest.dsh?.profile, bundles: [...BUILTIN_WEB_BUNDLES] } },
    })
  }
  writeFileSync(receipt, '1\n')
}

/**
 * Write initial Web data-folder settings while retaining bundle defaults and deferred environment expressions.
 * @param dir - Newly initialized profile directory; its patch must contain no user changes.
 * @param home - Harness home owning the new business data directories.
 * @param preserveUserLayer - True prepends defaults below existing user patches during legacy migration;
 *   false writes only the defaults into a fresh profile.
 */
export function writeBuiltinWebDefaults(dir: string, home: string, preserveUserLayer = false): void {
  const userPatches = preserveUserLayer ? loadOverlayPatches('dsh', join(dir, 'cordis.patch.yml')) : []
  const patches = BUILTIN_WEB_PROFILE_DEFAULTS.map((row) => {
    const packageDir = resolveBundleDir('dsh', row.packageName, INSTALL_ANCHOR, dirname(INSTALL_ANCHOR))
    const manifest = readProfileManifest('dsh', packageDir)
    if (!manifest.dsh?.bundle) throw new Error(`dsh: builtin ${row.packageName} has no bundle declaration`)
    const entries = bundlePatchPaths(packageDir, manifest.dsh.bundle)
      .flatMap(path => loadOverlayPatches('dsh', path)).flatMap(patch => patch.insert ?? [])
    const entry = entries.find(candidate => candidate.id === row.id)
    const original: unknown = entry?.config
    if (!original || typeof original !== 'object' || Array.isArray(original) || '__jsExpr' in original) {
      throw new Error(`dsh: builtin ${row.packageName} has no object configuration for ${row.id}`)
    }
    const settings = Object.fromEntries(Object.entries(row.config).map(([key, value]) => [
      key, typeof value === 'string' ? value.replaceAll('$DSH_HOME', home) : value,
    ]))
    return { id: row.id, config: { ...original, ...settings } }
  })
  writeFileSync(join(dir, 'cordis.patch.yml'), JSON.stringify([...patches, ...userPatches], null, 2) + '\n')
}

/**
 * Reject selected business bundles absent from this application, or carrying another version.
 * Profile-local copies cannot substitute for application dependencies. Disabled bundles
 * need no runtime validation; the repository build checks the complete catalog.
 * @param profile - Loaded Web profile.
 * @param installAnchor - This application's package.json path.
 */
export function assertBuiltinWebInstallation(profile: Profile, installAnchor: string): void {
  const selected = new Set([...profile.layers.map(row => row.packageName), ...profile.skippedBundles.map(row => row.packageName)])
  for (const row of BUILTIN_WEB_PACKAGES) {
    if (!selected.has(row.name)) continue
    try {
      const directory = resolveBundleDir('dsh', row.name, installAnchor, dirname(installAnchor))
      const manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as { version?: string }
      if (manifest.version !== row.version) throw new Error(`expected ${row.version}, found ${manifest.version}`)
      const skipped = profile.skippedBundles.find(bundle => bundle.packageName === row.name)
      if (skipped) throw new Error(skipped.reason)
    } catch (error) {
      throw new Error(`dsh: application builtin ${row.name} could not load; run pnpm install --frozen-lockfile and pnpm run build in the checkout: ${String(error)}`, { cause: error })
    }
  }
}
