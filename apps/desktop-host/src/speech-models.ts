/** Initialize the managed speech cache from verified Desktop resources without network access. */
import { createHash, randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { copyFile, mkdir, readFile, rename, rm, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { z } from 'zod'

const assetSchema = z.object({
  name: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/),
  bytes: z.number().int().positive(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
})
const manifestSchema = z.object({
  models: z.object({ int8: assetSchema }), tokens: assetSchema, vad: assetSchema,
})

type SpeechAsset = z.infer<typeof assetSchema>

async function matches(path: string, asset: SpeechAsset): Promise<boolean> {
  let size: number
  try { size = (await stat(path)).size }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
  if (size !== asset.bytes) return false
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk as Buffer)
  return hash.digest('hex') === asset.sha256
}

/**
 * Copy the bundled INT8 model, tokens and VAD into the standard provider cache.
 * @param source - Read-only Desktop speech resources with their asset manifest.
 * @param destination - Managed SenseVoice data root in this Harness home.
 * @returns Whether bundled resources exist; an older or unprepared development runtime may omit them.
 */
export async function seedDesktopSpeechModels(source: string, destination: string): Promise<boolean> {
  let manifestText: string
  try { manifestText = await readFile(join(source, 'assets.json'), 'utf8') }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
  const manifest = manifestSchema.parse(JSON.parse(manifestText))
  const files = [
    { asset: manifest.models.int8, directory: 'sensevoice-onnx' },
    { asset: manifest.tokens, directory: 'sensevoice-onnx' },
    { asset: manifest.vad, directory: 'silero' },
  ]
  // Reject an incomplete resource set before modifying an existing cache.
  for (const { asset, directory } of files) {
    if (!await matches(join(source, 'models', directory, asset.name), asset)) {
      throw new Error(`Desktop speech resource is missing or corrupt: ${asset.name}`)
    }
  }
  for (const { asset, directory } of files) {
    const target = join(destination, 'models', directory, asset.name)
    if (await matches(target, asset)) continue
    await mkdir(dirname(target), { recursive: true })
    const temporary = `${target}.${randomUUID()}.part`
    try {
      await copyFile(join(source, 'models', directory, asset.name), temporary)
      if (!await matches(temporary, asset)) throw new Error(`Desktop speech copy failed verification: ${asset.name}`)
      await rename(temporary, target)
    } finally { await rm(temporary, { force: true }) }
  }
  return true
}
