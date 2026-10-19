import { createWorkbenchIcons } from './icons.js';

/**
 * Compose the Add control from native file intake and existing capability APIs.
 * @param React - Host-owned React module.
 * @param primitives - Shared menus, toast and glyphs.
 * @returns The session-scoped Add component.
 */
export function createComposerAdd(React, primitives) {
  const h = React.createElement;
  const { Menu, Tooltip, Toast, IconWarningOutlineRegular, IconPlusOutlineMedium, IconPaperclipOutlineRegular, IconPlanOutlineRegular,
    IconChevronDownOutlineRegular,
    IconChevronLeftOutlineRegular, IconCheckOutlineRegular, IconFolderOpenOutlineRegular,
    IconSearchOutlineRegular, IconSettingsOutlineRegular } = primitives;
  const { skills: IconSkillOutlineRegular, connectors: IconLinkOutlineRegular } = createWorkbenchIcons(React);

  function Catalog({ kind, sessionId, revision, useResource, query, pending, run, insertSkill, selectConnectors, retry, t }) {
    const resource = useResource(`dsh-resource://olda-composer/${kind}/${encodeURIComponent(sessionId)}?revision=${revision}`);
    const catalog = resource.value;
    const rows = (catalog?.rows ?? []).filter(row => `${row.name} ${row.description ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()));
    if (resource.status === 'failed') return h('div', { className: 'ecw-add-state', role: 'status' },
      h('span', null, t('add.loadFailed')), h('button', { type: 'button', onClick: retry }, t('add.retry')));
    if (!catalog) return h('div', { className: 'ecw-add-state', role: 'status', 'aria-label': t('add.loading') },
      h('span', { className: 'ecw-add-spinner', 'aria-hidden': true }));
    if (!rows.length) return h('div', { className: 'ecw-add-state', role: 'status' }, t(query ? 'add.noResults' : `add.${kind}.empty`));
    return h('div', { className: 'ecw-add-results', role: 'group', 'aria-label': t(`add.${kind}`) }, ...rows.map(row => {
      const selected = kind === 'connectors' && catalog.selected.includes(row.id);
      return h('button', {
        key: row.id, type: 'button', className: 'ecw-add-item ecw-add-result', role: kind === 'connectors' ? 'menuitemcheckbox' : 'menuitem',
        'aria-checked': kind === 'connectors' ? selected : undefined,
        disabled: pending || kind === 'connectors' && (catalog.running || !row.enabled),
        onClick: () => kind === 'skills' ? insertSkill(row.id) : run(() => selectConnectors(selected
          ? catalog.selected.filter(id => id !== row.id) : [...catalog.selected, row.id])),
      }, h(kind === 'skills' ? IconSkillOutlineRegular : IconLinkOutlineRegular, { size: 16 }),
      h('span', { className: 'ecw-add-copy' }, h('span', { title: row.name }, row.name),
        row.description && h('small', { title: row.description }, row.description)),
      selected && h(IconCheckOutlineRegular, { size: 14 }));
    }), kind === 'connectors' && catalog.running && h('div', { className: 'ecw-add-hint' }, t('add.running')));
  }

  function SessionAdd({ locked, canPickFiles, onPickFiles, onReferenceFiles, sessionId, useProjection, useResource,
    inputActions, usePanels, useCompactAdd, setPlan, selectConnectors, focusComposer, navigate, t }) {
    const [open, setOpen] = React.useState(false);
    const [pane, setPane] = React.useState(null);
    const [query, setQuery] = React.useState('');
    const [revision, setRevision] = React.useState(0);
    const [pending, setPending] = React.useState(false);
    const [error, setError] = React.useState(null);
    const [toast, setToast] = React.useState(null);
    const toastSequence = React.useRef(0);
    const insertion = React.useRef(null);
    const root = React.useRef(null);
    const panelNode = React.useRef(null);
    const search = React.useRef(null);
    const trigger = React.useRef(null);
    const alive = React.useRef(false);
    const operation = React.useRef(false);
    const plan = useProjection('plan');
    const compact = useCompactAdd(value => value);
    const planActive = plan !== undefined && (plan.pending ? !plan.active : plan.active);
    const panels = usePanels(value => value);
    const panelIds = [...panels.platform, ...panels.common].map(panel => panel.id);
    const hasSkills = panelIds.includes('dsh-skill-manager');
    const hasConnectors = panelIds.includes('orld-mcp-manager');
    React.useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
    const close = () => { if (!operation.current) { setOpen(false); setPane(null); setQuery(''); setError(null); } };
    React.useEffect(() => { if (locked) close(); }, [locked]);
    function focusPanel() {
      const target = search.current ?? [...(panelNode.current?.querySelectorAll('button:not(:disabled)') ?? [])]
        .find(button => button.getClientRects().length > 0);
      target?.focus({ preventScroll: true });
    }
    React.useEffect(() => {
      if (!open || pane === null) return;
      if (compact && root.current?.contains(document.activeElement)
        || !compact && document.activeElement?.classList.contains('ecw-add-back')) focusPanel();
    }, [compact, open, pane]);
    function showPane(next, focus = false) {
      if (operation.current) return;
      setPane(next); setQuery(''); setError(null);
      if (focus) requestAnimationFrame(() => {
        if (!alive.current) return;
        focusPanel();
      });
    }
    function run(action) {
      if (operation.current || locked) return;
      (search.current ?? trigger.current)?.focus({ preventScroll: true });
      operation.current = true; setPending(true); setError(null); setToast(null);
      Promise.resolve().then(action).then(() => {
        if (alive.current) setRevision(value => value + 1);
      }, () => {
        if (alive.current) { toastSequence.current += 1; setToast({ sequence: toastSequence.current, text: t('add.saveFailed') }); }
      }).finally(() => {
        operation.current = false;
        if (alive.current) setPending(false);
      });
    }
    function insertSkill(name) {
      if (locked || insertion.current === null) return;
      if (!inputActions.insertText(`/${name} `, insertion.current)) { setError(t('add.draftChanged')); return; }
      close(); focusComposer();
    }
    function manage(id) { close(); navigate(id); }
    function back() {
      if (operation.current) return;
      const previous = pane; setPane(null); setQuery(''); setError(null);
      requestAnimationFrame(() => root.current?.querySelector(`[data-add-kind="${previous}"]`)?.focus({ preventScroll: true }));
    }
    function onKeys(event) {
      if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      const panel = event.target.closest('[data-add-panel]');
      if (event.key === 'ArrowLeft' && panel && event.target.tagName !== 'INPUT') { event.preventDefault(); event.stopPropagation(); back(); return; }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter'].includes(event.key)) return;
      if (event.target.tagName === 'INPUT' && ['Home', 'End', 'ArrowUp'].includes(event.key)) { event.stopPropagation(); return; }
      const searching = event.target.tagName === 'INPUT';
      const area = searching ? panel?.querySelector('.ecw-add-results') : panel ?? root.current?.querySelector('.ecw-add-roots');
      const buttons = [...(area?.querySelectorAll('button:not(:disabled)') ?? [])].filter(button => button.getClientRects().length > 0);
      if (!buttons.length) { if (searching) event.stopPropagation(); return; }
      if (event.key === 'Enter') {
        if (event.target.tagName === 'INPUT') { event.preventDefault(); buttons[0]?.click(); }
        event.stopPropagation(); return;
      }
      event.preventDefault(); event.stopPropagation();
      const index = buttons.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus({ preventScroll: true });
    }
    const kinds = ['files', ...(plan === undefined ? [] : ['mode']), ...(hasSkills ? ['skills'] : []), ...(hasConnectors ? ['connectors'] : [])];
    const icons = { files: IconPaperclipOutlineRegular, mode: IconPlanOutlineRegular, skills: IconSkillOutlineRegular, connectors: IconLinkOutlineRegular };
    const row = (id, label, action, options = {}) => h('button', { key: id, type: 'button', role: 'menuitem', className: 'ecw-add-item', disabled: pending || locked,
      onClick: action, ...options }, label);
    const menu = h(Menu, { open: open && !locked, portal: true, autoFocus: true, side: 'top', onClose: close,
      listClassName: `ecw-add-menu${pane ? ' ecw-add-expanded' : ''}`,
      anchor: h(Tooltip, { label: t('add.title'), side: 'top', delayMs: 500 }, h('button', {
        type: 'button', ref: trigger, className: 'ecw-add-trigger', 'aria-label': t('add.title'), 'aria-haspopup': 'menu', 'aria-expanded': open && !locked,
        onPointerDown: event => event.stopPropagation(),
        'aria-busy': pending, disabled: locked, onClick: () => {
          if (open) close(); else { insertion.current = inputActions.captureInsertion(); setOpen(true); }
        },
      }, h(IconPlusOutlineMedium, { size: 14 }))),
    }, h('div', { ref: root, className: 'ecw-add-layout', onKeyDown: onKeys, onPointerDown: event => event.stopPropagation(), 'data-composer-overlay': true },
      h('div', { className: 'ecw-add-roots' }, ...kinds.map(kind => h('button', {
        key: kind, type: 'button', role: 'menuitem', className: 'ecw-add-item', 'data-add-kind': kind,
        'data-active': pane === kind, 'aria-haspopup': 'menu', 'aria-expanded': pane === kind, disabled: pending,
        onPointerEnter: event => { if (!compact && event.pointerType === 'mouse') showPane(kind); },
        onClick: () => showPane(kind, true),
        onKeyDown: event => { if (event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); showPane(kind, true); } },
      }, h(icons[kind], { size: 16 }), h('span', null, t(`add.${kind}`)), h(IconChevronDownOutlineRegular, { className: 'ecw-add-forward', size: 12 })))),
      h(Menu, { open: open && !locked && pane !== null, portal: true, side: compact ? 'top' : 'right',
        onClose: () => {
          if (operation.current) return;
          if (panelNode.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
          close();
        }, anchor: null, className: 'ecw-add-submenu-anchor', listClassName: 'ecw-add-submenu',
        getAnchorRect: () => {
          if (compact) return trigger.current?.getBoundingClientRect() ?? null;
          const item = root.current?.querySelector(`[data-add-kind="${pane}"]`)?.getBoundingClientRect();
          const card = root.current?.closest('.ecw-add-menu')?.getBoundingClientRect();
          return item && card ? new DOMRect(card.x, item.y, card.width, item.height) : null;
        },
      }, pane && h('section', { ref: panelNode, className: 'ecw-add-panel', 'data-add-panel': pane, 'aria-label': t(`add.${pane}`), 'aria-busy': pending,
        onKeyDown: onKeys, onPointerDown: event => event.stopPropagation(),
      },
        h('button', { type: 'button', className: 'ecw-add-back', onClick: back, disabled: pending }, h(IconChevronLeftOutlineRegular, { size: 14 }), t(`add.${pane}`)),
        ['skills', 'connectors'].includes(pane) && h('label', { className: 'ecw-add-search' }, h(IconSearchOutlineRegular, { size: 15 }), h('input', {
          ref: search, type: 'search', value: query, placeholder: t(`add.${pane}.search`), 'aria-label': t(`add.${pane}.search`),
          onChange: event => setQuery(event.target.value),
        })),
        pane === 'files' && h('div', null,
          row('upload', t('add.upload'), () => { close(); onPickFiles(); }, { disabled: !canPickFiles }),
          onReferenceFiles && row('reference', t('add.reference'), () => { close(); onReferenceFiles(); })),
        pane === 'mode' && plan !== undefined && h('div', null, h('p', { className: 'ecw-add-hint' }, t('add.mode.hint')),
          ...[false, true].map(active => row(String(active), h(React.Fragment, null, h('span', { className: 'ecw-add-copy' },
            h('span', null, t(active ? 'add.plan' : 'add.standard')), h('small', null, t(active ? 'add.plan.hint' : 'add.standard.hint'))),
          planActive === active && h(IconCheckOutlineRegular, { size: 14 })), () => run(() => setPlan(active)), {
            role: 'menuitemradio', 'aria-checked': planActive === active, disabled: pending || plan.pending || planActive === active,
          }))),
        ['skills', 'connectors'].includes(pane) && h(Catalog, { key: `${pane}/${revision}`, kind: pane, sessionId, revision, useResource,
          query, pending, run, insertSkill, selectConnectors, retry: () => setRevision(value => value + 1), t }),
        error && h('div', { className: 'ecw-add-error', role: 'alert' }, error),
        pane === 'skills' && h('div', { className: 'ecw-add-footer' }, row('manage-skills', h(React.Fragment, null,
          h(IconFolderOpenOutlineRegular, { size: 16 }), t('add.skills.manage')), () => manage('dsh-skill-manager'))),
        pane === 'connectors' && h('div', { className: 'ecw-add-footer' }, row('manage-connectors', h(React.Fragment, null,
          h(IconSettingsOutlineRegular, { size: 16 }), t('add.connectors.manage')), () => manage('orld-mcp-manager')))))));
    return h(React.Fragment, null, menu, toast && h(Toast, { key: toast.sequence, text: toast.text,
      icon: h(IconWarningOutlineRegular), onDone: () => setToast(null) }));
  };
  return function ComposerAdd(props) { return h(SessionAdd, { ...props, key: props.sessionId }); };
}

/**
 * Register abortable catalog reads and session-bound actions for the Add slot.
 * @param ctx - Owning workbench context.
 * @param Component - Add component using the host React instance.
 * @param locale - Registered workbench dictionary namespace.
 * @param panels - Observable enabled navigation roster.
 * @param compactAdd - Observable compact-menu viewport state.
 */
export function registerComposerAdd(ctx, Component, locale, panels, compactAdd) {
  ctx.inject(['slots', 'layout', 'resources', 'remote', 'remote.skills', 'remote.commands', 'sessions', 'connection', 'conversation'], scope => {
    const rpc = async (action, payload, signal) => {
      const response = await scope.connection.rpc.call('/api', `orld-mcp/${action}`, payload, signal);
      if (!response.ok) throw new Error(response.error.message);
      return response.value;
    };
    const withSession = (sessionId, signal, action) => scope.sessions.using(sessionId, { source: 'composerAdd', signal }, reference => {
      if (reference.binding.session.getSnapshot().openState !== 'open') throw new Error('Session is unavailable');
      return action();
    });
    scope.effect(() => scope.resources.register({ protocol: 'olda-composer', async *open(address, { signal }) {
      try {
        const url = new URL(address);
        const [kind, encoded] = url.pathname.slice(1).split('/');
        const sessionId = decodeURIComponent(encoded);
        if (kind === 'skills') {
          const result = await withSession(sessionId, signal, () => scope.remote.skills.list({ sessionId }, signal));
          if (!result.ok) { yield result; return; }
          yield { ok: true, value: { rows: result.value.skills.map(skill => ({ id: skill.name, name: skill.name, description: skill.description })) } };
        } else if (kind === 'connectors') {
          const [catalog, selection] = await withSession(sessionId, signal, () => Promise.all([
            rpc('catalog', {}, signal), rpc('selection', { sessionId }, signal),
          ]));
          if (!Array.isArray(catalog.servers) || !Array.isArray(selection.selected) || !selection.selected.every(id => typeof id === 'string')
            || typeof selection.running !== 'boolean' || !catalog.servers.every(row => typeof row.id === 'string' && typeof row.name === 'string' && typeof row.enabled === 'boolean')) {
            throw new Error('Invalid connector catalog');
          }
          yield { ok: true, value: { rows: catalog.servers.map(row => ({ id: row.id, name: row.name, enabled: row.enabled })),
            selected: selection.selected, running: selection.running } };
        } else throw new Error('Unsupported composer catalog');
      } catch (error) {
        if (!signal.aborted) yield { ok: false, error: { code: 'olda-composer/read-failed', message: error instanceof Error ? error.message : String(error) } };
      }
    } }), 'workbench: Add catalogs');
    scope.slots.inject('conversation.input.add', () => scope.slots.register({ name: 'conversation.input.add', locale,
      inject: sessionId => ({ hooks: { panels, compactAdd },
        setPlan: active => withSession(sessionId, undefined, async () => {
          const result = await scope.remote.commands.execute(sessionId, active ? '/plan' : '/plan off', []);
          if (!result.ok || result.value === undefined || result.value.result.kind === 'error') throw new Error('Plan selection failed');
        }),
        selectConnectors: ids => withSession(sessionId, undefined, () => rpc('select', { sessionId, ids })),
        focusComposer: () => {
          const actx = scope.sessions.scope(sessionId);
          if (actx) scope.conversation.input.for(actx).focus();
        },
        navigate: id => scope.layout.selectPanel(id),
      }),
    }, Component));
  });
}
