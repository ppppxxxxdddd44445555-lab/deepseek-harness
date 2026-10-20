/** Download pinned speech assets for Desktop releases and unpackaged development. */
import { mkdir, copyFile, cp } from 'node:fs/promises'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { Config } from '../../../packages/experimental/speech-to-text-sensevoice/src/config.ts'
import { prepareRuntime } from '../../../packages/experimental/speech-to-text-sensevoice/src/runtime.ts'
import { seedDesktopSpeechModels } from '../../desktop-host/src/speech-models.ts'
import { resolveDesktopTargetBuildPaths } from './desktop-build-paths.mjs'

/**
 * Prepare a complete, verified speech payload, retaining downloads for later builds.
 * @param options - Download cache and output resource directory.
 * @returns Completion after all three assets and their pinned manifest are present.
 */
export async function prepareSpeechModels(options: { cache: string; output: string }): Promise<void> {
  await prepareRuntime(new Context(), Config({ dataRoot: options.cache }), AbortSignal.timeout(3_600_000))
  await copyFile(new URL('../../../packages/experimental/speech-to-text-sensevoice/runtime/assets.json', import.meta.url), join(options.cache, 'assets.json'))
  await mkdir(options.output, { recursive: true })
  await seedDesktopSpeechModels(options.cache, options.output)
  await copyFile(join(options.cache, 'assets.json'), join(options.output, 'assets.json'))
  await cp(new URL('../resources/speech-models/', import.meta.url), join(options.output, 'licenses'), { recursive: true })
}

if (import.meta.main) {
  const paths = resolveDesktopTargetBuildPaths()
  await prepareSpeechModels({ cache: join(paths.downloads, 'speech-models'), output: join(paths.runtime, 'speech-models') })
  console.log('Desktop speech models verified and prepared.')
}
