/** The Web profile's account-sign-in rows: absent on Web and Desktop, retained on CLI profiles. */
import { fileURLToPath } from 'node:url'
import { evaluate, isJsExpr, type EntryOptions } from '@deepseek-ai/cordis-plugin-loader'
import type { PatchOptions } from '@deepseek-ai/cordis-plugin-include'
import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import { expect, it } from 'vitest'

/** Rows that together make up DeepSeek account sign-in; GUI profiles mount none of them. */
const ACCOUNT_ROWS = ['deepseek-account', 'llm-deepseek-account', 'ui-settings-account', 'account-controller'] as const

/** The base bundle declares the provider and route rows; this bundle declares the UI and Remote rows. */
const LAYERS: PatchOptions[] = [
  ...loadOverlayPatches('account-sign-in', fileURLToPath(new URL('../../base/cordis.patch.yml', import.meta.url))),
  ...loadOverlayPatches('account-sign-in', fileURLToPath(new URL('../cordis.patch.yml', import.meta.url))),
]

/** The declared row `id`, whether a bundle patches it in place or inserts it. */
function rowOf(id: string): EntryOptions {
  const row = LAYERS.flatMap(patch => patch.id === id ? [patch] : patch.insert ?? [])
    .find(candidate => (candidate as { id?: string }).id === id)
  if (row === undefined) throw new Error(`account sign-in: no bundle declares ${id}`)
  return row as EntryOptions
}

/**
 * Evaluate one row's `disabled` expression with the Loader's own evaluator.
 * @param id - entry id to read.
 * @param name - `profileContext.name` the composition boots as.
 * @returns whether the row mounts disabled.
 */
function disabledFor(id: string, name: string): boolean {
  const value = (rowOf(id) as { disabled?: unknown }).disabled
  if (!isJsExpr(value)) throw new Error(`account sign-in: ${id} carries no disable expression`)
  return Boolean(evaluate({ get: (lookup: string) => lookup === 'profileContext' ? { name } : undefined }, value.__jsExpr))
}

it.each(['web', 'desktop', 'headless'])('%s mounts the account sign-in rows only outside GUI profiles', (name) => {
  for (const id of ACCOUNT_ROWS) expect(disabledFor(id, name), id).toBe(name === 'web' || name === 'desktop')
})
