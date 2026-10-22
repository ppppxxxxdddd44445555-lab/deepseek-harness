/** Opt-in native inference from bundled Desktop assets in a fresh offline cache. */
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import LocalSubprocess from '@deepseek-ai/dsh-subprocess-local'
import { expect, it, vi } from 'vitest'
import { Config } from '../../../packages/experimental/speech-to-text-sensevoice/src/config.ts'
import { SenseVoiceWorker } from '../../../packages/experimental/speech-to-text-sensevoice/src/recognizer.ts'
import { seedDesktopSpeechModels } from '../../desktop-host/src/speech-models.ts'

const { DSH_DESKTOP_SPEECH_RESOURCES: resources, DSH_SPEECH_E2E_AUDIO: audioPath } = process.env

it.skipIf(!resources || !audioPath)('recognizes speech from bundled models without downloading into a fresh home', { timeout: 120_000, retry: 0 }, async () => {
  const root = await mkdtemp(join(tmpdir(), 'desktop-speech-offline-'))
  const ctx = new Context()
  await ctx.plugin(LocalSubprocess)
  const worker = new SenseVoiceWorker(ctx, Config({ dataRoot: root, modelOrigins: ['http://127.0.0.1:1'] }))
  try {
    expect(await seedDesktopSpeechModels(resources!, root)).toBe(true)
    worker.inspect()
    await vi.waitFor(() => { expect(worker.snapshot().phase).toBe('standby') })
    const result = await worker.transcribe({ audio: await readFile(audioPath!), language: 'zh' }, new AbortController().signal)
    expect(result.text.length).toBeGreaterThan(0)
    expect(result.audioSeconds).toBeGreaterThan(0)
    console.info('Bundled offline SenseVoice inference', result)
    await vi.waitFor(() => { expect(worker.snapshot().phase).toBe('ready') })
  } finally {
    await worker.dispose()
    await ctx.fiber.dispose()
    await rm(root, { recursive: true, force: true })
  }
})
