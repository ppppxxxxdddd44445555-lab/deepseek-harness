/** Explicit retired compositions used only by opt-in framework UI and historical-tool tests. */
import { fileURLToPath } from 'node:url'

/** Overlay enabling the framework's preset controls and historical test definitions. */
export const LEGACY_PRESET_PATCH = fileURLToPath(new URL('./fixtures/legacy-agent-presets.patch.yml', import.meta.url))
