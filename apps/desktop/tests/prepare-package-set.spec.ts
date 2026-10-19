import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { c as createTar } from 'tar'
import {
  assertDesktopHostPackageFiles,
  selectDesktopPackageClosure,
  prepareDesktopPackageSet,
  type PackedDesktopPackage,
} from '../scripts/prepare-package-set.ts'

function packed(name: string, manifest: Record<string, unknown> = {}): PackedDesktopPackage {
  return { tarball: `${name}.tgz`, manifest: { name, version: '1.0.0', ...manifest } }
}

describe('desktop package-set selection', () => {
  it('rejects an archive with duplicate package manifests', (context) => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-duplicate-package-'))
    context.onTestFinished(() => rmSync(root, { recursive: true, force: true }))
    mkdirSync(join(root, 'package'))
    mkdirSync(join(root, 'inputs'))
    writeFileSync(join(root, 'package/package.json'), JSON.stringify({ name: 'fixture', version: '1.0.0' }))
    createTar({ cwd: root, file: join(root, 'inputs/fixture.tgz'), gzip: true, sync: true },
      ['package/package.json', 'package/package.json'])
    expect(() => prepareDesktopPackageSet([join(root, 'inputs')], join(root, 'output')))
      .toThrow('no unique package manifest')
  })

  it('reads manifests from packages containing long Chinese asset paths', (context) => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-unicode-package-'))
    context.onTestFinished(() => rmSync(root, { recursive: true, force: true }))
    const inputs = join(root, 'inputs')
    mkdirSync(inputs)
    // The retained npm archive contains the PAX filename records rejected by Windows tar.
    copyFileSync(fileURLToPath(new URL('../../../plugins/local-dsh-olda-business-skills-0.1.7.tgz', import.meta.url)), join(inputs, 'skills.tgz'))
    for (const [directory, name] of [['cli', '@deepseek-ai/dsh'], ['host', '@deepseek-ai/dsh-desktop-host']] as const) {
      const stage = join(root, directory)
      const files = join(stage, 'package/lib')
      mkdirSync(files, { recursive: true })
      writeFileSync(join(stage, 'package/package.json'), JSON.stringify({ name, version: '1.0.0' }))
      writeFileSync(join(files, 'index.js'), 'export {}\n')
      writeFileSync(join(files, 'cli.js'), 'export {}\n')
      const asset = join(stage, 'package', '技能资料'.repeat(12))
      mkdirSync(asset)
      writeFileSync(join(asset, '使用说明'.repeat(12) + '.md'), '资料\n')
      createTar({ cwd: stage, file: join(inputs, directory + '+build.tgz'), gzip: true, sync: true }, ['package'])
    }
    const output = join(root, 'output')
    prepareDesktopPackageSet([inputs], output)
    expect(readFileSync(join(output, 'desktop-packages.json'), 'utf8')).toContain('@deepseek-ai/dsh-desktop-host')
    expect(readFileSync(join(output, 'desktop-packages.json'), 'utf8')).toContain('cli-build.tgz')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('does not select a packaging target when imported as a library', async () => {
    vi.stubEnv('DSH_DESKTOP_TARGET_PLATFORM', 'linux')
    vi.stubEnv('DSH_DESKTOP_TARGET_ARCH', 'x64')
    vi.resetModules()
    await expect(import('../scripts/prepare-package-set.ts')).resolves.toHaveProperty('prepareDesktopPackageSet')
  })

  it('includes only the available internal production closure', () => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@deepseek-ai/dsh', packed('@deepseek-ai/dsh', {
        dependencies: { '@deepseek-ai/dsh-base': '^1.0.0', external: '^2.0.0' },
        optionalDependencies: { '@deepseek-ai/platform-package': '1.0.0', '@deepseek-ai/missing-platform': '1.0.0' },
      })],
      ['@deepseek-ai/dsh-desktop-host', packed('@deepseek-ai/dsh-desktop-host', {
        dependencies: { '@deepseek-ai/dsh': '^1.0.0' },
      })],
      ['@deepseek-ai/dsh-base', packed('@deepseek-ai/dsh-base', {
        peerDependencies: { '@deepseek-ai/cordis': '^1.0.0' },
      })],
      ['@deepseek-ai/cordis', packed('@deepseek-ai/cordis')],
      ['@deepseek-ai/platform-package', packed('@deepseek-ai/platform-package')],
      ['@deepseek-ai/unused', packed('@deepseek-ai/unused')],
    ])
    expect(selectDesktopPackageClosure(available).map(entry => entry.manifest.name)).toEqual([
      '@deepseek-ai/cordis',
      '@deepseek-ai/dsh',
      '@deepseek-ai/dsh-base',
      '@deepseek-ai/dsh-desktop-host',
      '@deepseek-ai/platform-package',
    ])
  })

  it.each([
    '@deepseek-ai/dsh-base', '@deepseek-ai/cordis', '@deepseek-ai/node-addon-system',
  ])('rejects required prepared package %s absent from the packed release inputs', (dependency) => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@deepseek-ai/dsh', packed('@deepseek-ai/dsh', {
        dependencies: { [dependency]: '^1.0.0' },
      })],
      ['@deepseek-ai/dsh-desktop-host', packed('@deepseek-ai/dsh-desktop-host', {
        dependencies: { '@deepseek-ai/dsh': '^1.0.0' },
      })],
    ])
    expect(() => selectDesktopPackageClosure(available)).toThrow(/unpacked package/u)
    expect(() => selectDesktopPackageClosure(new Map([
      ['@deepseek-ai/dsh', packed('@deepseek-ai/dsh')],
    ]))).toThrow(/omit @deepseek-ai\/dsh-desktop-host/u)
  })

  it('leaves independently published Office packages to npm resolution', () => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@deepseek-ai/dsh', packed('@deepseek-ai/dsh', {
        dependencies: {
          '@deepseek-ai/libreoffice-kit': '0.0.1',
          '@deepseek-ai/libreoffice-kit-wasm': '0.0.1',
        },
      })],
      ['@deepseek-ai/dsh-desktop-host', packed('@deepseek-ai/dsh-desktop-host')],
    ])
    expect(selectDesktopPackageClosure(available).map(entry => entry.manifest.name)).toEqual([
      '@deepseek-ai/dsh', '@deepseek-ai/dsh-desktop-host',
    ])
  })

  it('rejects an omitted local archive instead of resolving it from the build directory', () => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@deepseek-ai/dsh', packed('@deepseek-ai/dsh', { dependencies: { '@local/business': 'file:../../plugins/business.tgz' } })],
      ['@deepseek-ai/dsh-desktop-host', packed('@deepseek-ai/dsh-desktop-host')],
    ])
    expect(() => selectDesktopPackageClosure(available)).toThrow('unpacked package @local/business')
    available.set('@local/business', packed('@local/business'))
    expect(selectDesktopPackageClosure(available).map(item => item.manifest.name)).toContain('@local/business')
  })

  it('requires both Desktop Host and public CLI entries', () => {
    const files = [
      'package/lib/index.js',
      'package/lib/cli.js',
    ]
    expect(() => {
      assertDesktopHostPackageFiles(files)
    }).not.toThrow()
    expect(() => {
      assertDesktopHostPackageFiles(files.slice(1))
    }).toThrow(/lib\/index\.js/u)
    expect(() => { assertDesktopHostPackageFiles(files.slice(0, 1)) }).toThrow(/lib\/cli\.js/u)
  })
})
