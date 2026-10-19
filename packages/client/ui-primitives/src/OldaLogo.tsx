/** Approved OLDA orbit artwork shared by the application brand surfaces. */
import type { IconProps } from './icons/props.ts'

/**
 * Render the OLDA mark with theme-aware ink and its original grey orbit.
 * @param props - Requested square size and optional layout class.
 * @returns decorative OLDA artwork.
 */
export function OldaLogo({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 512 512" fill="none" aria-hidden="true" data-olda-mark="" data-product-brand="olda">
      <path fill="currentColor" fillRule="evenodd" d="M268 80c87 0 156 78 156 175s-69 175-156 175c-70 0-128-42-154-100l60-29c19 46 54 76 94 76 57 0 102-53 102-118s-45-118-102-118c-44 0-83 32-100 77l-61 26C112 152 179 80 268 80Z" />
      <path fill="#929ba1" stroke="currentColor" strokeWidth="2" d="m329 94-26 53c30 9 56 31 68 61l45-40c-18-34-48-61-87-74ZM121 342c18 33 46 59 81 74l32-41c-27-13-46-35-59-64l-54 31Z" />
      <path fill="currentColor" d="m208 275 136-47-35 129-28-61-53 46-25-26 60-48-55 7Z" />
      <path fill="#7c868d" fillRule="evenodd" d="M44 295c17-36 93-75 177-102 91-29 221-47 235-27 17 25-51 74-114 96l14-40c-98 27-213 72-269 96-35 15-53 2-43-23Zm36-13c-10 10-14 17-9 19 10 5 43-18 77-39l-68 20Z" />
    </svg>
  )
}
