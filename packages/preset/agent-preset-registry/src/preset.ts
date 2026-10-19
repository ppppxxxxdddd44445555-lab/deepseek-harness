import type { Volatile } from '@deepseek-ai/cordis'
/** Public preset roster and selection configuration. */
/** One declared preset and its current activation failure, if any. */
export interface AgentPreset {
  readonly id: string
  readonly name?: string
  readonly description?: string
  readonly order?: number
  readonly broken?: string
}

/** Registry selection policy. */
export interface Config {
  /** Deployment default when the caller omits a preset. */
  default: string
  /** Retired preset ids mapped directly to a registered replacement; aliases are absent from the roster. */
  aliases?: Record<string, string>
  /** User-selected default; edited through Settings. */
  selectedDefault: Volatile<string | undefined>
}
