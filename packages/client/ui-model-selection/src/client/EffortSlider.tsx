/** Discrete reasoning controls over one model's advertised levels. */
import { useRef, useState, type CSSProperties } from 'react'
import type { ModelReasoningEffort } from '@deepseek-ai/dsh-api-remotes/client'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { IconChevronRightOutlineRegular, IconRefreshOutlineRegular, StateDot } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './ModelSelect.module.css'

/**
 * Preview local dragging and submit only advertised values on release.
 * @param props - Exact model levels, confirmed selection, default, lock and selection callback.
 * @returns A stepped slider, fixed-level control, or unsupported message.
 */
export function EffortSlider({ levels, selected, defaultEffort, modelName, disabled, pending, onSelect, onChooseModel, t }: {
  levels: readonly ModelReasoningEffort[]
  selected: string | undefined
  defaultEffort: string | undefined
  modelName: string
  disabled: boolean
  pending: boolean
  onSelect: (effort: string | undefined) => void
  onChooseModel: () => void
  t: PropsLocale<'model'>['t']
}) {
  const [draft, setDraft] = useState<number | null>(null)
  const draftRef = useRef<number | null>(null)
  const confirmedIndex = levels.findIndex(level => level.id === selected)
  const position = draft ?? confirmedIndex
  const index = Math.round(position)
  const label = levels[index]?.name ?? t('effort.providerDefault')
  const cancel = (): void => { draftRef.current = null; setDraft(null) }
  const preview = (next: number): void => { draftRef.current = next; setDraft(next) }
  const commit = (): void => {
    const next = draftRef.current
    cancel()
    const level = next === null ? undefined : levels[Math.round(next)]
    if (!disabled && level !== undefined) onSelect(level.id)
  }
  const style: CSSProperties & { '--effort-progress': string; '--effort-count': number } = {
    '--effort-progress': `${position < 0 ? 0 : position / Math.max(1, levels.length - 1) * 100}%`,
    '--effort-count': levels.length,
  }
  return (
    <div className={css.effortPanel} style={style} aria-busy={pending}>
      <div className={css.effortHeader}>
        <div className={css.effortTitle}>
          <button type="button" className={css.effortModel} title={modelName} aria-label={t('effort.changeModel', { model: modelName })}
            onClick={onChooseModel}><span className={css.effortModelName}>{modelName}</span>
            {levels.length > 0 && <span className={css.effortValue} aria-live="polite">{label}{pending && <StateDot state="ongoing" />}</span>}
            <IconChevronRightOutlineRegular size={12} /></button>
        </div>
        {levels.length > 0 && <button type="button" className={css.effortReset} aria-label={t('effort.reset')} title={t('effort.reset')}
          disabled={disabled || selected === defaultEffort} onClick={() => { cancel(); onSelect(defaultEffort) }}>
          <IconRefreshOutlineRegular size={14} />
        </button>}
      </div>
      {levels.length > 1 && (
        <input type="range" className={css.effortRange} min={0} max={levels.length - 1} step="any"
          value={Math.max(0, position)} aria-label={t('menu.effort')} aria-valuetext={label} aria-valuenow={Math.max(0, index)}
          data-unset={index < 0 ? '' : undefined} disabled={disabled}
          onChange={(event) => { preview(Number(event.target.value)) }}
          onPointerDown={(event) => { preview(Number(event.currentTarget.value)); event.currentTarget.setPointerCapture(event.pointerId) }}
          onPointerUp={commit} onPointerCancel={cancel} onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Escape') cancel()
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
              event.preventDefault()
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? levels.length - 1
                : Math.max(0, index) + (['ArrowRight', 'ArrowUp', 'PageUp'].includes(event.key) ? 1 : -1)
              preview(Math.max(0, Math.min(levels.length - 1, next)))
              event.stopPropagation()
            }
          }}
          onKeyUp={(event) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) { event.stopPropagation(); commit() }
          }}
        />
      )}
      <div className={css.effortStops}>
        {levels.map((level, at) => (
          <button type="button" key={level.id} className={css.effortStop}
            aria-pressed={index === at} title={level.name} disabled={disabled}
            onClick={() => { cancel(); onSelect(level.id) }}>
            <span className={css.effortTick} aria-hidden="true" />{level.name}
          </button>
        ))}
      </div>
      {levels.length < 2 && <div className={css.effortHint}>{t(levels.length === 0 ? 'empty.efforts' : 'effort.fixed')}</div>}
    </div>
  )
}
