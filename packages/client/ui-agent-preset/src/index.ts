/** Host bootstrap for preset surface visibility and shared display dictionaries. */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { type Config, PRESET_SURFACES_GLOBAL } from './config.ts'

/** Publish preset control visibility before browser plugins activate.
 * @param ctx Host context collecting page initialization data.
 * @param config Validated deployment options.
 */
export function apply(ctx: Context, config: Config): void {
  ctx.on('webserver/index-inject', (table) => {
    table.push({ kind: 'global', name: PRESET_SURFACES_GLOBAL, value: { showControls: config.showControls } })
  })
}

export { Config } from './config.ts'
