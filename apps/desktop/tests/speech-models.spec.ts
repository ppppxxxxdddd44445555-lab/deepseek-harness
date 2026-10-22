/** Desktop seeds the managed speech cache using verified local resources. */
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { seedDesktopSpeechModels } from '../../desktop-host/src/speech-models.ts'

let root: string
let source: string
let destination: string
const files = [
  ['sensevoice-onnx', 'model.int8.onnx', 'model fixture'],
  ['sensevoice-onnx', 'tokens.txt', 'tokens fixture'],
  ['silero', 'silero_vad.onnx', 'vad fixture'],
] as const
const assets = files.map(([, name, content]) => ({ name, bytes: Buffer.byteLength(content),
  sha256: createHash('sha256').update(content).digest('hex'),
}))

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'desktop-speech-'))
  source = join(root, 'resources')
  destination = join(root, 'home', 'speech-to-text', 'sensevoice')
  for (const [directory, name, content] of files) {
    await mkdir(join(source, 'models', directory), { recursive: true })
    await writeFile(join(source, 'models', directory, name), content)
  }
  await writeFile(join(source, 'assets.json'), JSON.stringify({ models: { int8: assets[0] }, tokens: assets[1], vad: assets[2] }))
})
afterEach(async () => { await rm(root, { recursive: true, force: true }) })

it('initializes all three assets locally and retains valid existing cache files', async () => {
  expect(await seedDesktopSpeechModels(source, destination)).toBe(true)
  for (const [directory, name, content] of files) {
    expect(await readFile(join(destination, 'models', directory, name), 'utf8')).toBe(content)
  }
  const model = join(destination, 'models', 'sensevoice-onnx', 'model.int8.onnx')
  const modified = (await stat(model)).mtimeMs
  await writeFile(join(destination, 'custom-model.onnx'), 'custom')
  await seedDesktopSpeechModels(source, destination)
  expect((await stat(model)).mtimeMs).toBe(modified)
  expect(await readFile(join(destination, 'custom-model.onnx'), 'utf8')).toBe('custom')
})

it('repairs a corrupt managed cache from the bundled copy', async () => {
  await seedDesktopSpeechModels(source, destination)
  const model = join(destination, 'models', 'sensevoice-onnx', 'model.int8.onnx')
  await writeFile(model, 'model corrupt')
  await seedDesktopSpeechModels(source, destination)
  expect(await readFile(model, 'utf8')).toBe('model fixture')
})

it.each(['missing', 'corrupt'])('rejects a %s source asset before changing the cache', async (kind) => {
  await seedDesktopSpeechModels(source, destination)
  const model = join(destination, 'models', 'sensevoice-onnx', 'model.int8.onnx')
  await writeFile(model, 'existing cache')
  const vad = join(source, 'models', 'silero', 'silero_vad.onnx')
  if (kind === 'missing') await rm(vad)
  else await writeFile(vad, 'vad corrupt')
  await expect(seedDesktopSpeechModels(source, destination)).rejects.toThrow('missing or corrupt')
  expect(await readFile(model, 'utf8')).toBe('existing cache')
})

it.each(['..', '../model.onnx', 'C:\\model.onnx'])('rejects an unsafe manifest filename %s', async (name) => {
  await writeFile(join(source, 'assets.json'), JSON.stringify({ models: { int8: { ...assets[0], name } }, tokens: assets[1], vad: assets[2] }))
  await expect(seedDesktopSpeechModels(source, destination)).rejects.toThrow()
  await expect(stat(destination)).rejects.toMatchObject({ code: 'ENOENT' })
})

it('allows development runtimes without bundled speech resources', async () => {
  expect(await seedDesktopSpeechModels(join(root, 'unprepared'), destination)).toBe(false)
  await expect(stat(destination)).rejects.toMatchObject({ code: 'ENOENT' })
})
