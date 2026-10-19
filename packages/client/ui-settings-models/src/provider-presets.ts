/** Public provider templates; credentials are never part of page bootstrap data. */
import z from '@deepseek-ai/schemastery'

/** Model metadata copied into a new, hand-declared provider profile. */
export interface PresetModel {
  /** Model id accepted by the upstream endpoint. */
  id: string
  /** Label shown in the model picker. */
  name?: string
  /** Maximum total context tokens. */
  contextWindow?: number
  /** Maximum output tokens, including reasoning where the provider counts it. */
  maxTokens?: number
  /** Request modalities accepted by this model. */
  input?: ('text' | 'image')[]
  /** Per-model reasoning levels mapped to upstream values; null disables a level. */
  reasoningEfforts?: Partial<Record<'off' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max', string | null>>
}

/** Non-secret profile fields a provider template supplies before the first save. */
export interface PresetProfile {
  /** Inference wire protocol used by this route. */
  api?: 'openai-completions' | 'openai-responses' | 'anthropic-messages'
  /** HTTPS inference endpoint prefix. */
  baseURL?: string
  /** Provider label saved into a new profile. */
  displayName?: string
  /** Initial model catalog for a route absent from the installed adapter catalog. */
  models?: PresetModel[]
  /** Wire compatibility defaults applied to the route's models. */
  compat?: {
    /** Provider-specific thinking parameter format. */
    thinkingFormat?: 'qwen'
    /** Whether the endpoint accepts the developer message role. */
    supportsDeveloperRole?: boolean
    /** Whether the endpoint accepts the store request field. */
    supportsStore?: boolean
    /** Whether reasoning depth is selected with reasoning_effort. */
    supportsReasoningEffort?: boolean
  }
}

/** One deployment-selected provider offered before it has a saved profile. */
export interface ModelProviderPreset {
  /** Stable route id and provider-profile key. */
  provider: string
  /** Public provider name displayed on its card. */
  name: string
  /** Bundled decorative brand artwork. */
  brand: 'deepseek' | 'kimi' | 'qwen' | 'minimax'
  /** Settings namespace owning the provider profile. */
  settingsNs: 'llm-deepseek' | 'llm-pi-ai'
  /** Official HTTPS page where users manage API keys. */
  keyURL: string
  /** Non-secret defaults copied only when creating the provider profile. */
  profile?: PresetProfile
  /** Model-list endpoint when inference uses a different protocol prefix. */
  verificationBaseURL?: string
  /** Optional official regional endpoints, offered outside advanced settings. */
  regions?: {
    /** Localized region choice shown to the user. */
    region: 'cn' | 'international'
    /** HTTPS inference prefix used by this region. */
    baseURL: string
  }[]
}

const HttpsURL = z.string().pattern(/^https:\/\/[^\s]+$/)

/** Validate non-secret templates before publishing them to the browser. */
export const ProviderPresetSchema: z<ModelProviderPreset> = z.object({
  provider: z.string().min(1).required(),
  name: z.string().min(1).required(),
  brand: z.union(['deepseek', 'kimi', 'qwen', 'minimax']).required(),
  settingsNs: z.union(['llm-deepseek', 'llm-pi-ai']).required(),
  keyURL: HttpsURL.required(),
  verificationBaseURL: HttpsURL,
  profile: z.object({
    api: z.union(['openai-completions', 'openai-responses', 'anthropic-messages']),
    baseURL: HttpsURL,
    displayName: z.string(),
    models: z.array(z.object({
      id: z.string().min(1).required(), name: z.string(),
      contextWindow: z.number().min(1).step(1), maxTokens: z.number().min(1).step(1),
      input: z.array(z.union(['text', 'image'])).min(1),
      reasoningEfforts: z.dict(z.union([z.string(), z.const(null)]), z.string().pattern(/^(off|minimal|low|medium|high|xhigh|max)$/)),
    })),
    compat: z.object({
      thinkingFormat: z.const('qwen'), supportsDeveloperRole: z.boolean(),
      supportsStore: z.boolean(), supportsReasoningEffort: z.boolean(),
    }),
  }),
  regions: z.array(z.object({ region: z.union(['cn', 'international']).required(), baseURL: HttpsURL.required() })),
})
