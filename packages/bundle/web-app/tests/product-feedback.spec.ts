/** Retired product uploaders stay inactive even with legacy enable preferences. */
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import { fileURLToPath } from 'node:url'
import { expect, it, onTestFinished, vi } from 'vitest'

it.each(['web', 'desktop', 'headless'])('does not mount feedback or upload services in %s', async (profile) => {
  const retired = ['session-log-deepseek', 'session-telemetry-otel', 'command-feedback',
    'desktop-product-telemetry', 'product-analytics', 'ui-message-feedback', 'ui-settings-session-log']
  const rows = [new URL('../../base/cordis.patch.yml', import.meta.url), new URL('../cordis.patch.yml', import.meta.url)]
    .flatMap(url => loadOverlayPatches('product-feedback', fileURLToPath(url)))
    .flatMap(patch => patch.insert ?? []).filter(row => retired.includes(row.id ?? ''))
  expect(rows).toHaveLength(retired.length)
  const ctx = new Context()
  onTestFinished(() => ctx.fiber.dispose())
  ctx.provide('profileContext', {
    name: profile, dir: '/profile', patchPath: '/profile/cordis.patch.yml', installAnchor: '/profile/package.json',
    cwd: '/workspace', home: '/home', startedBundles: [], overlays: [], telemetryDisabledEnv: undefined,
  })
  ctx.baseUrl = 'file:///'
  await ctx.plugin(Loader).await()
  const mounted = vi.fn()
  ctx.loader.builtins.retired = { apply: mounted }
  await ctx.loader.root.update(rows.map(row => ({ ...row, name: 'cordis:retired',
    config: { ...row.config as Record<string, unknown>, enabled: true, mode: 'FEEDBACK_ONLY' },
  })))
  await ctx.loader.await()
  for (const id of retired) {
    expect(ctx.loader.resolve(id).disabled).toBe(true)
    expect(ctx.loader.resolve(id).fiber).toBeUndefined()
  }
  expect(mounted).not.toHaveBeenCalled()
})
