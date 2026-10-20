/** Every shipped profile evaluates a deployment protection policy for real filesystem writes. */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { evaluate } from '@deepseek-ai/cordis-plugin-loader'
import { composeEntries, loadProfile, PROFILE_TEMPLATES } from '@deepseek-ai/dsh-app-boot'
import SandboxPolicyService from '@deepseek-ai/dsh-sandbox-policy'
import type { Config } from '@deepseek-ai/dsh-sandbox-policy'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { SandboxedFileSystem } from '@deepseek-ai/dsh-fs-sandbox'

const anchor = fileURLToPath(new URL('../package.json', import.meta.url))

function resolveConfig(value: unknown, scope: object): unknown {
  if (Array.isArray(value)) return value.map(item => resolveConfig(item, scope))
  if (value !== null && typeof value === 'object') {
    if ('__jsExpr' in value && typeof value.__jsExpr === 'string') return evaluate(scope, value.__jsExpr)
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveConfig(item, scope)]))
  }
  return value
}

describe('shipped application protection', () => {
  it.each([
    ...Object.keys(PROFILE_TEMPLATES).map(name => ({ name, local: false })),
    { name: 'headless', local: true },
  ])('$name protects program files and permits business output (checkout data: $local)', async ({ name, local }) => {
    const parent = local ? fileURLToPath(new URL('../../../', import.meta.url)) : tmpdir()
    const home = mkdtempSync(join(parent, '.olda-profile-protection-'))
    const ctx = new Context()
    try {
      const profile = loadProfile('dsh', name, anchor, home)
      const rows = composeEntries([...profile.layers.map(layer => layer.patches), profile.patches])
      expect(rows.some(entry => entry.name === '@deepseek-ai/dsh-fs-sandbox' && entry.disabled !== true)).toBe(true)
      expect(rows.some(entry => entry.name === '@deepseek-ai/dsh-fs-local' && entry.disabled !== true)).toBe(false)
      const row = rows.find(entry => entry.id === 'sandbox-policy')
      expect(row?.disabled).not.toBe(true)
      const config = resolveConfig(row?.config, { process, ctx, dshHomePath: (suffix: string) => join(home, suffix) }) as Config
      await ctx.plugin(SessionProjectionRegistry)
      await ctx.plugin(SandboxPolicyService, config)
      expect(ctx.sandboxPolicy.applicationProtection).toBeDefined()
      for (const tool of ['data_query', 'erp_brand_manage', 'creator_recommend', 'creator_data_read', 'skill', 'project_workspace']) {
        expect(ctx.sandboxPolicy.applicationProtection?.denial(tool)).toBeUndefined()
      }
      for (const tool of ['bash', 'pwsh', 'plugin_manager', 'ptc']) {
        expect(ctx.sandboxPolicy.applicationProtection?.denial(tool)).toContain('protection blocks')
      }
      await ctx.plugin(SandboxedFileSystem)
      const program = join(home, 'program.js')
      writeFileSync(program, 'original')
      await expect(ctx.fs.writeText(await ctx.fs.resolve(program), 'changed')).rejects.toThrow(/protected/)
      const report = join(home, 'oldaai-data/workspace/report.csv')
      await ctx.fs.writeText(await ctx.fs.resolve(report), 'product,score\nLamp,5\n')
      expect(readFileSync(program, 'utf8')).toBe('original')
      expect(readFileSync(report, 'utf8')).toContain('Lamp,5')
    } finally {
      await ctx.fiber.dispose()
      rmSync(home, { recursive: true, force: true })
    }
  })
})
