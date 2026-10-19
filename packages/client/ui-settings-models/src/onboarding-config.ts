/** Public page-bootstrap options shared by the Host and Client halves. */

import z from '@deepseek-ai/schemastery'
import { ProviderPresetSchema } from './provider-presets.ts'
import type { ModelProviderPreset } from './provider-presets.ts'

/** Onboarding options after schema defaults are applied. */
export interface Config {
  /** Offer the browser API-key step when no native shell owns credential onboarding. */
  credentialOnboarding: boolean
  /** Ordered non-secret templates shown above other configured providers. */
  providerPresets: ModelProviderPreset[]
  /** Offer the deployment's media-package extension beside the existing add forms. */
  modelPackages: boolean
}

/** Validate Host configuration and its public page-bootstrap payload. */
export const Config: z<Partial<Config>, Config> = z.object({
  credentialOnboarding: z.boolean().default(true),
  providerPresets: z.array(ProviderPresetSchema).default([]),
  modelPackages: z.boolean().default(false),
})

/** Page-global key carrying only the public onboarding options. */
export const ONBOARDING_CONFIG_GLOBAL = '__DSH_MODELS_ONBOARDING__'
