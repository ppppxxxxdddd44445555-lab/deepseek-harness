/** Compact, single-open provider templates over the existing credential editor. */
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { IconChevronDownOutlineRegular, IconChevronUpOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsRenderSlots } from '@deepseek-ai/dsh-client-ui-slots'
import type { ModelProviderPreset } from '../provider-presets.ts'
import type { ModelsSettingsState, ProviderRow } from './store.ts'
import type { ModelsOperations } from './operations.ts'
import type { SettingsSchemaOperations } from './schema-operations.ts'
import type { ModelsSectionInjected, ProviderIdentity } from './ModelsSection.tsx'
import { ProviderEditor } from './ProviderEditor.tsx'
import styles from './ModelsSection.module.css'
import { providerBrandSources } from './provider-brand-artwork.ts'

interface PresetTarget extends ProviderIdentity {
  settingsNs: string
  settingsPath: readonly string[]
}

interface Props extends PropsRenderSlots<'settings.models.provider-card'> {
  presets: readonly ModelProviderPreset[]
  state: ModelsSettingsState
  operations: ModelsOperations
  schema: SettingsSchemaOperations
  t: ModelsSectionInjected['t']
  activeProvider: string | undefined
  onSelect: (target: PresetTarget | undefined) => void
  onClose: (changed: boolean, target: ProviderIdentity) => void
  onBusyChange: (busy: boolean) => void
}

/**
 * Render deployment-provided templates without activating their routes on read.
 * @param props - Current provider facts, template metadata and owner callbacks.
 * @returns A vertical list with at most one expanded credential editor.
 */
export function PresetProviders(props: Props): ReactNode {
  const { presets, state, operations, schema, t, activeProvider, onSelect, onClose, renderSlot } = props
  const [busy, setBusy] = useState(false)
  const onBusyChange = props.onBusyChange
  const reportBusy = useCallback((value: boolean) => { setBusy(value); onBusyChange(value) }, [onBusyChange])
  const available = presets.flatMap((preset) => {
    const namespace = state.namespaces.get(preset.settingsNs)
    return namespace === undefined ? [] : [{ preset, namespace }]
  })
  if (available.length === 0) return null
  return <ul className={styles['presetRows']}>
    {available.map(({ preset, namespace }) => {
      const row: ProviderRow = state.rows.find(candidate => candidate.entry.provider === preset.provider) ?? {
        entry: { provider: preset.provider, displayName: preset.name, settingsNs: preset.settingsNs,
          settingsPath: ['providers', preset.provider], active: false },
        configured: false, removable: false, apiKeyEnv: undefined, credential: undefined,
      }
      const target = { provider: preset.provider, displayName: preset.name,
        settingsNs: preset.settingsNs, settingsPath: row.entry.settingsPath }
      const open = activeProvider === preset.provider
      const keyConfigured = row.credential?.configured === true || row.derivedCredential?.configured === true
        || Object.values(row.credentialChecks ?? {}).some(info => info.configured)
      const Chevron = open ? IconChevronUpOutlineRegular : IconChevronDownOutlineRegular
      return <li key={preset.provider} data-provider-preset={preset.provider}
        className={`${styles['presetCard']} ${open ? styles['presetCardOpen'] : ''}`}>
        <div className={styles['presetHead']}>
          <span className={`${styles['presetBrand']} ${styles[`brand-${preset.brand}`]}`} aria-hidden="true">
            <img src={providerBrandSources[preset.brand]} width={26} height={26} alt="" />
          </span>
          <span className={styles['presetIdentity']}>
            <span className={styles['rowName']}>{preset.name}</span>
            <span className={styles['presetStatus']}>
              <span className={`${styles['credentialDot']} ${open ? styles['presetDotEditing'] : keyConfigured ? styles['credentialDotConfigured'] : styles['presetDotUnconfigured']}`} />
              {t(open ? 'presetEditing' : keyConfigured ? 'presetConfigured' : 'presetUnconfigured')}
            </span>
          </span>
          <button type="button" className={styles['presetToggle']} disabled={busy || state.status !== 'ready'}
            aria-expanded={open} aria-controls={`preset-${preset.provider}`}
            aria-label={t(keyConfigured ? 'editProvider' : 'configureProvider').replace('{provider}', () => preset.name)}
            onClick={() => { onSelect(open ? undefined : target) }}>
            <span>{t(open ? 'presetCollapse' : keyConfigured ? 'edit' : 'presetConfigure')}</span>
            <Chevron size={14} />
          </button>
        </div>
        {row.entry.error === undefined ? null : <p role="alert" className={styles['error']}>{row.entry.error}</p>}
        {renderSlot('settings.models.provider-card', { provider: row.entry, configured: row.configured, keyConfigured }, { entryKey: preset.settingsNs })}
        {open ? <div id={`preset-${preset.provider}`} className={styles['presetBody']}>
          <ProviderEditor key={preset.provider} provider={preset.provider} displayName={preset.name}
            namespace={namespace} settingsPath={target.settingsPath} schema={schema} operations={operations} t={t}
            readOnly={!state.writable} hideTitle initialProfile={row.configured ? undefined : preset.profile}
            credentialRequired={!keyConfigured} autoFocusCredential preset={preset}
            {...row.entry.declared === undefined ? {} : { declared: row.entry.declared }}
            {...row.entry.defaultBaseURL === undefined ? {} : { defaultBaseURL: row.entry.defaultBaseURL }}
            {...row.entry.nativeAuth === undefined ? {} : { nativeAuth: row.entry.nativeAuth }}
            {...row.credential === undefined ? {} : { credential: row.credential }}
            {...row.credentialChecks === undefined ? {} : { credentialChecks: row.credentialChecks }}
            onBusyChange={reportBusy}
            onClose={(changed) => { reportBusy(false); onClose(changed, target) }} />
        </div> : null}
      </li>
    })}
  </ul>
}
