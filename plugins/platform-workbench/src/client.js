import { partitionPanels, createPlatformSelection, organizePanels } from '../lib/platforms.mjs';
import { createComposerAdd, registerComposerAdd } from './composer-add.js';
import { createWorkbenchIcons } from './icons.js';

/**
 * Compose navigation and native conversation homes with instance-owned state.
 * @param React - The host's React module.
 * @param primitives - Shared host controls and icons.
 * @param stores - React-free snapshot store module.
 * @param dictionaries - Complete translated workbench labels.
 * @param css - Scoped workbench stylesheet.
 * @param artwork - Trusted local SVG viewboxes and path markup for each platform.
 * @returns Client plugin with reversible registrations.
 */
export function createWorkbenchClient(React, primitives, stores, dictionaries, css, artwork) {
  const h = React.createElement;
  const { Menu, Tooltip, IconChevronDownOutlineRegular, IconSearchOutlineRegular,
    IconEditOutlineRegular, IconUsersOutlineRegular, IconClockOutlineRegular, IconFolderOpenOutlineRegular, IconEllipsisOutlineRegular, IconNewChatOutlineRegular,
    IconDatabaseOutlineRegular, IconCheckOutlineRegular } = primitives;
  const NS = 'platformWorkbench';
  const glyphs = createWorkbenchIcons(React);
  const panelIcons = { 'local-project-center': glyphs.project, 'local-case-center': glyphs.cases,
    'dsh-skill-manager': glyphs.skills, 'orld-mcp-manager': glyphs.connectors, plugins: glyphs.plugins };
  const ComposerAdd = createComposerAdd(React, primitives);
  const homeId = platform => `ecommerce-home-${platform}`;

  function BrandMark({ platform }) {
    return h('svg', { className: 'ecw-brand-mark', 'data-platform-brand': platform,
      viewBox: artwork[platform].viewBox, 'aria-hidden': true, focusable: false,
      dangerouslySetInnerHTML: { __html: artwork[platform].body } });
  }

  function Header({ wide, usePlatform, choosePlatform, t }) {
    const platform = usePlatform(value => value);
    const [open, setOpen] = React.useState(false);
    const title = t(platform);
    return h('div', { className: 'ecw-platform', 'data-platform-workbench': 'switch', 'data-sidebar-mode': wide ? 'expanded' : 'collapsed' }, h(Menu, {
      open, portal: true, side: wide ? 'right' : 'bottom', selectedId: platform, selection: 'fill',
      onClose: () => setOpen(false), className: 'ecw-menu-anchor', listClassName: 'ecw-platform-menu',
      anchor: h(Tooltip, { label: title, disabled: wide }, h('button', {
        type: 'button', className: 'ecw-switch', 'aria-label': t('switch'), 'aria-expanded': open,
        'aria-haspopup': 'menu', 'aria-description': `${title} · ${t(`${platform}Mode`)}`, onClick: () => setOpen(value => !value),
      }, h(BrandMark, { platform }),
      wide && h('span', { className: 'ecw-switch-label' }, h('span', null, title), h('small', null, t(`${platform}Mode`))),
      wide && h(IconChevronDownOutlineRegular, { className: 'ecw-switch-chevron', size: 14 }))),
      items: ['amazon', 'tiktok'].map(id => ({ id, label: h('span', { className: 'ecw-platform-option', 'data-platform-selected': id === platform },
        h(BrandMark, { platform: id }),
        h('span', { className: 'ecw-menu-label' }, h('span', null, t(id)), h('small', null, t(`${id}Mode`))),
        id === platform && h('span', { className: 'ecw-platform-check', 'aria-hidden': true }, h(IconCheckOutlineRegular, { size: 14 }))) })),
      onSelect: id => { setOpen(false); choosePlatform(id); },
    }));
  }

  function Navigation({ wide, usePanels, usePanelInfo, navigate, t }) {
    const panels = usePanels(value => value);
    const groups = organizePanels([...panels.platform, ...panels.common]).groups;
    const active = usePanelInfo(info => info.activePanelId);
    const [moreOpen, setMoreOpen] = React.useState(false);
    const more = groups.find(group => group.id === 'other');
    const icons = { research: IconSearchOutlineRegular, content: IconEditOutlineRegular, advertising: glyphs.advertising, team: IconUsersOutlineRegular, other: IconFolderOpenOutlineRegular };
    function row(panel, group) {
      const Icon = panelIcons[panel.id] ?? (panel.id === 'schedules' ? IconClockOutlineRegular
        : panel.id === 'market-analysis' ? glyphs.analytics
          : ['local-dsh-erp', 'erp', 'product-library'].includes(panel.id) ? IconDatabaseOutlineRegular
            : panel.id === 'oldaai-content-studio' ? IconFolderOpenOutlineRegular : icons[group]);
      return h(Tooltip, { key: panel.id, label: panel.label, disabled: wide }, h('button', {
        type: 'button', className: `ecw-nav-row${active === panel.id ? ' ecw-active' : ''}`,
        'aria-current': active === panel.id ? 'page' : undefined, 'aria-label': panel.label,
        onClick: () => navigate(panel.id),
      }, h(Icon, { size: wide ? 16 : 18 }), wide && h('span', null, panel.label)));
    }
    return h('nav', { className: 'ecw-navigation', 'data-sidebar-mode': wide ? 'expanded' : 'collapsed', 'aria-label': t('platformFunctions') },
      ...groups.filter(group => group.id !== 'other').map(group => h('div', { key: group.id, className: 'ecw-nav-group' },
        wide && h('div', { className: 'ecw-nav-heading' }, t(`group.${group.id}`)),
        ...group.panels.map(panel => row(panel, group.id)))),
      more && h(Menu, { open: moreOpen, portal: true, className: 'ecw-more-anchor', listClassName: 'ecw-more-menu', side: wide ? 'right' : 'bottom', onClose: () => setMoreOpen(false),
        anchor: h(Tooltip, { label: t('group.other'), disabled: wide }, h('button', {
          type: 'button', className: 'ecw-nav-row', 'aria-label': t('group.other'), 'aria-haspopup': 'menu', 'aria-expanded': moreOpen,
          onClick: () => setMoreOpen(value => !value),
        }, h(IconEllipsisOutlineRegular, { size: wide ? 16 : 18 }), wide && h('span', null, t('group.other')))),
        items: more.panels.map(panel => ({ id: panel.id, label: h('span', { className: 'ecw-menu-entry' },
          h(panelIcons[panel.id] ?? IconFolderOpenOutlineRegular, { size: 16 }), h('span', null, panel.label)) })),
        onSelect: id => { setMoreOpen(false); navigate(id); },
      }));
  }

  function Integrations({ usePanels, navigate, close, t }) {
    const panels = usePanels(value => value);
    const settings = organizePanels([...panels.platform, ...panels.common]).settings;
    return h('section', { className: 'ecw-integrations' }, h('h2', null, t('integrations')),
      h('p', null, t('integrationsSub')),
      h('div', { className: 'ecw-settings-list' }, ...settings.map(panel =>
        h('button', { key: panel.id, type: 'button', onClick: () => { close(); navigate(panel.id); } },
          h('span', { className: 'ecw-menu-entry' }, h(panelIcons[panel.id] ?? IconFolderOpenOutlineRegular, { size: 18 }), h('span', null, panel.label)), h('span', { 'aria-hidden': true }, '›')))));
  }

  function Shortcuts({ usePanels, useSession, navigate, t }) {
    const blank = useSession(session => !session || session.blank && !session.running && !session.promptAttempted);
    const panels = usePanels(value => value);
    if (!blank) return null;
    const choices = [['orld-agent-team', 'team', IconUsersOutlineRegular], ['schedules', 'automation', IconClockOutlineRegular], ['dsh-skill-manager', 'skills', glyphs.skills]];
    return h('nav', { className: 'ecw-home-shortcuts', 'aria-label': t('quick') },
      ...choices.filter(([id]) => [...panels.platform, ...panels.common].some(panel => panel.id === id)).map(([id, label, Icon]) =>
        h('button', { key: id, type: 'button', onClick: () => navigate(id) }, h(Icon, { size: 18 }), t(label))));
  }

  function PanelNewChat({ useWorkbenchPanel, startPanelChat, t }) {
    const panel = useWorkbenchPanel(value => value.activePanelId);
    if (!['listing-agent', '@local/dsh-selection-agent', 'market-analysis'].includes(panel)) return null;
    return h('div', { className: 'ecw-panel-chat-actions' }, h('button', {
      type: 'button', className: 'ecw-panel-new-chat', onClick: startPanelChat,
    }, h(IconNewChatOutlineRegular, { size: 14 }), t('newChat')));
  }

  function AmazonRoot({ renderSlot }) { return renderSlot('ecommerce.home.amazon', {}); }
  function TiktokRoot({ renderSlot }) { return renderSlot('ecommerce.home.tiktok', {}); }

  function Home(props) {
    const { platform, useSession, useConversation, renderFactorySlot } = props;
    const session = useSession(value => value);
    const conversation = useConversation(value => value);
    const blank = !session || !(conversation?.activeTargets?.size > 0 || !session.blank && !session.awaitingFirstTurn || session.running || session.promptAttempted);
    return h('section', { className: `ecw-home${blank ? ' ecw-blank' : ''}`, 'data-platform-workbench': platform },
      h('div', { className: 'ecw-native' }, renderFactorySlot('conversation.content', {
        variant: 'embedded', phase: blank ? 'hero' : 'active', hero: blank,
      })));
  }

  return {
    inject: ['slots', 'locale', 'layout', 'uiWorkspace'],
    async apply(ctx) {
      const lifetime = new AbortController();
      ctx.effect(() => () => lifetime.abort());
      const transport = window.__DSH_TRANSPORT__;
      const fetcher = transport?.fetch ? transport.fetch.bind(transport) : globalThis.fetch.bind(globalThis);
      const response = await fetcher('api/platform-workbench-config', { signal: lifetime.signal });
      if (!response.ok) throw new Error('Cannot load platform navigation configuration');
      const config = await response.json();
      if (!config || !['amazonPanels', 'tiktokPanels', 'sharedPanels'].every(key =>
        Array.isArray(config[key]) && config[key].every(id => typeof id === 'string'))) {
        throw new Error('Invalid platform navigation configuration');
      }
      const selection = createPlatformSelection({
        getItem: key => window.sessionStorage.getItem(key), setItem: (key, value) => window.sessionStorage.setItem(key, value),
      });
      const platform = stores.createSnapshotStore(selection.current());
      const addMedia = window.matchMedia('(max-width: 860px)');
      const compactAdd = stores.createSnapshotStore(addMedia.matches);
      ctx.effect(() => {
        const update = () => compactAdd.set(addMedia.matches);
        addMedia.addEventListener('change', update);
        return () => addMedia.removeEventListener('change', update);
      });
      const panels = stores.createSnapshotStore({ platform: [], common: [] });
      ctx.effect(() => ctx.locale.register(NS, dictionaries));
      const t = ctx.locale.bind(NS);
      const sync = () => {
        const entries = ctx.slots.entriesOfSlot('sidebar.panellist').map(entry => ({
          id: entry.options.id, order: entry.options.order ?? 0,
          label: entry.options.id === 'oldaai-content-studio' ? t('content')
            : typeof entry.options.label === 'function' ? entry.options.label() : entry.options.label ?? entry.options.id,
        })).sort((a, b) => a.order - b.order);
        panels.set(partitionPanels(entries, platform.getSnapshot(), config));
      };
      const navigate = id => ctx.layout.selectPanel(id);
      const choosePlatform = next => {
        selection.select(next);
        platform.set(next);
        sync();
        navigate(homeId(next));
      };
      const injectFace = () => ({ choosePlatform, navigate, hooks: { platform, panels } });
      ctx.effect(() => { const style = document.createElement('style'); style.dataset.platformWorkbench = 'styles'; style.textContent = css; document.head.append(style); return () => style.remove(); });
      ctx.effect(() => ctx.slots.subscribe('sidebar.panellist', sync));
      ctx.effect(() => ctx.locale.subscribe(sync));
      ctx.effect(() => ctx.layout.panelInfo.subscribe(() => {
        const id = ctx.layout.panelInfo.getSnapshot().activePanelId;
        const next = id === homeId('amazon') || config.amazonPanels.includes(id) ? 'amazon'
          : id === homeId('tiktok') || config.tiktokPanels.includes(id) ? 'tiktok' : undefined;
        if (next && !config.sharedPanels.includes(id) && platform.getSnapshot() !== next) {
          selection.select(next); platform.set(next); sync();
        }
      }));
      for (const [id, Root] of [['amazon', AmazonRoot], ['tiktok', TiktokRoot]]) {
        ctx.effect(() => ctx.uiWorkspace.registerConversationPanel(homeId(id)));
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: homeId(id), locale: NS,
          children: { [`ecommerce.home.${id}`]: { kind: 'single', scope: 'session-maybe' } },
        }, Root));
        ctx.slots.inject(`ecommerce.home.${id}`, () => ctx.slots.register({ name: `ecommerce.home.${id}`, locale: NS,
          inject: () => ({ ...injectFace(), platform: id }),
        }, Home));
      }
      ctx.slots.inject('sidebar.header', () => ctx.slots.register({ name: 'sidebar.header', locale: NS, inject: injectFace }, Header));
      ctx.slots.inject('sidebar.navigation', () => ctx.slots.register({ name: 'sidebar.navigation', locale: NS, inject: injectFace }, Navigation));
      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({ name: 'conversation.input.dock', id: 'olda-shortcuts', order: 80, locale: NS, inject: injectFace }, Shortcuts));
      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({ name: 'conversation.input.dock', id: 'olda-panel-new-chat', order: 10, locale: NS,
        inject: () => ({ startPanelChat: () => ctx.uiWorkspace.startSession(), hooks: { workbenchPanel: ctx.layout.panelInfo } }),
      }, PanelNewChat));
      registerComposerAdd(ctx, ComposerAdd, NS, panels, compactAdd);
      ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'olda-integrations', order: 35,
        label: () => t('integrations'), locale: NS, inject: injectFace }, Integrations));
      sync();
    },
  };
}
