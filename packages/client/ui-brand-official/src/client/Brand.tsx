import { OldaLogo } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'

/**
 * Render the official mark with the presentation requested by its host surface.
 * @param props - Host-supplied mark presentation.
 * @returns the OLDA orbit mark.
 */
export function OfficialBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return <OldaLogo size={size} />
}

/**
 * Render the application name without its independently slotted mark.
 * @param props - Common product locale seat.
 * @returns the OLDA name.
 */
export function OfficialBrandName({ t }: PropsLocale<'common'>) {
  return <span data-product-wordmark="">{t('brand.name')}</span>
}
