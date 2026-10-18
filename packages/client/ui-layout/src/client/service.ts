/**
 * LayoutController: the cross-plugin panel-action face behind ctx.layout.
 * Panel geometry and main-panel selection live in the root layout store;
 * the current-session selection lives with the runtime sessions service, and
 * the per-session active view dissolved into ui-conversation's session store
 * (its only consumer). What remains here is the contract other plugins'
 * apply worlds reach for panel transitions (main-panel selection and sidebar toggle,
 * right-panel show/hide from ui-sidebar-right) — writes stay inside the
 * store's declared action set, shared with the root registration.
 */
import type { BoundActions, HostObservable } from '@deepseek-ai/dsh-client-ui-slots'
import type { Branded } from '@deepseek-ai/dsh-brand'
import type { createLayoutStore } from './stores.ts'

/** Identity shared by a sidebar panel entry and its main-slot occupant. */
export type MainPanelId = Branded<'MainPanelId'>

/** Root-scoped navigation state exposed to panel-aware components. */
export interface PanelInfo {
  /** Selected global panel; null displays the current Conversation. */
  readonly activePanelId: MainPanelId | null
  /** True while navigation prepares its Session; the center must not render a stale binding. */
  readonly navigating?: boolean
}

/** The layout store's bound action set (framework-baked, draft params peeled). */
export type PanelActions = BoundActions<ReturnType<typeof createLayoutStore>>

/** Panel navigation and geometry actions exposed through ctx.layout. */
export interface ILayout {
  /** Selected central panel from the same root store used by `usePanelInfo`. */
  readonly panelInfo: HostObservable<PanelInfo>
  /**
   * Select a central panel through its registered navigation policy, when present.
   * @param panelId - registered main key, or null to show the Conversation.
   * @throws if the selected main key is not registered; preserves the current selection.
   */
  selectPanel(panelId: MainPanelId | null): void
  /**
   * Register Session preparation for a panel. The owner handles errors and settles navigation.
   * @param panelId - main key, or null for ordinary Conversation.
   * @param navigate - receives cancellation for this navigation.
   * @returns disposer; unloading cancels pending navigation.
   */
  registerPanelNavigation(panelId: MainPanelId | null, navigate: (signal: AbortSignal) => void): () => void
  /**
   * Commit a prepared navigation without invoking its policy again.
   * @param panelId - registered main key, or null.
   * @param signal - the navigation's cancellation signal.
   */
  commitPanel(panelId: MainPanelId | null, signal: AbortSignal): void
  /**
   * Restore the current panel after failed preparation, unless superseded.
   * @param signal - the navigation's cancellation signal.
   */
  cancelNavigation(signal: AbortSignal): void
  /**
   * Start an asynchronous navigation, superseding any earlier pending navigation.
   * @returns a signal aborted by the next navigation or layout disposal; check it before committing UI state.
   */
  beginNavigation(): AbortSignal
  /** Toggle the sidebar panel (closed ⟷ contract default width). */
  toggleSidebar(): void
  /**
   * Report the right panel's presentation without changing its expanded state.
   * @param track - whether the normal panel width reserves a grid track,
   *   including beneath a fullscreen overlay.
   * @param fullscreen - whether the panel covers the frame and hides its outer
   *   resize handle; independent of the underlying grid track.
   */
  openRightbar(track: boolean, fullscreen: boolean): void
  /** Report the right panel as hidden: no track, no handle. */
  closeRightbar(): void
}

/** Cross-plugin panel-action face (ctx.layout). */
export class LayoutController implements ILayout {
  private navigation = new AbortController()
  private readonly navigators = new Map<MainPanelId | null, (signal: AbortSignal) => void>()

  /**
   * @param panels - actions of the instance shared with the root entry.
   * @param hasMainPanel - checks the live main-slot registry for a panel id.
   * @param panelInfo - root store's shared central-panel selection source.
   */
  constructor(
    private readonly panels: PanelActions,
    private readonly hasMainPanel: (id: MainPanelId) => boolean,
    readonly panelInfo: HostObservable<PanelInfo>,
  ) {}

  /** Select a global panel or return to the Conversation. */
  selectPanel(panelId: MainPanelId | null): void {
    if (panelId !== null && !this.hasMainPanel(panelId)) {
      throw new Error(`layout.selectPanel: main panel "${panelId}" is not registered`)
    }
    const signal = this.beginNavigation()
    const navigate = this.navigators.get(panelId)
    if (navigate === undefined) this.commitPanel(panelId, signal)
    else {
      try {
        navigate(signal)
      } catch (error: unknown) {
        this.cancelNavigation(signal)
        throw error
      }
    }
  }

  registerPanelNavigation(panelId: MainPanelId | null, navigate: (signal: AbortSignal) => void): () => void {
    if (this.navigators.has(panelId)) throw new Error(`Panel navigation already registered: ${panelId}`)
    let pending: AbortSignal | undefined
    this.navigators.set(panelId, (signal) => {
      pending = signal
      navigate(signal)
    })
    return () => {
      this.navigators.delete(panelId)
      if (pending !== undefined && !pending.aborted) {
        this.navigation.abort()
        this.panels.setNavigating(false)
      }
    }
  }

  commitPanel(panelId: MainPanelId | null, signal: AbortSignal): void {
    if (signal.aborted) return
    if (panelId !== null && !this.hasMainPanel(panelId)) {
      throw new Error(`layout.commitPanel: main panel "${panelId}" is not registered`)
    }
    this.panels.selectPanel(panelId)
  }

  cancelNavigation(signal: AbortSignal): void {
    if (!signal.aborted) this.panels.setNavigating(false)
  }

  /** @returns the new pending navigation's cancellation signal. */
  beginNavigation(): AbortSignal {
    this.navigation.abort()
    this.navigation = new AbortController()
    this.panels.setNavigating(true)
    return this.navigation.signal
  }

  /** Invalidate pending navigations when the layout owner is unloaded. */
  dispose(): void {
    this.navigation.abort()
  }

  /** Toggle the sidebar panel (closed ⟷ contract default width). */
  toggleSidebar(): void {
    this.panels.toggleSidebar()
  }

  /** Report the right panel's track and fullscreen presentation. */
  openRightbar(track: boolean, fullscreen: boolean): void {
    this.panels.openRightbar(track, fullscreen)
  }

  /** Report the right panel as hidden: no track, no handle. */
  closeRightbar(): void {
    this.panels.closeRightbar()
  }
}
