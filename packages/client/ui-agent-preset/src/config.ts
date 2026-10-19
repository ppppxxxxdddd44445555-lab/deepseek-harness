/** Deployment controls for preset surfaces; dictionary registration remains available. */
import z from '@deepseek-ai/schemastery'

/** Preset surface configuration shared by Host and Client. */
export interface Config {
  /** Show the composer picker, header label, settings section and Creator actions. */
  showControls: boolean
}

/** Validated deployment preference. */
export const Config: z<Partial<Config>, Config> = z.object({ showControls: z.boolean().default(true) })

/** Page initialization key carrying the public preset-surface visibility option. */
export const PRESET_SURFACES_GLOBAL = '__DSH_PRESET_SURFACES__'
