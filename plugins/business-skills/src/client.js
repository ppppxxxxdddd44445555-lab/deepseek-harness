import { SOURCE, cancelShortcuts, createSkillSource, insertShortcut, isShortcutHome } from './insertion.js';

/**
 * Create localized homepage shortcuts over the native Session draft.
 * @param React - Host-owned React module.
 * @param primitives - Existing host icon components.
 * @param catalog - Five packaged workflows.
 * @param css - Scoped stylesheet.
 * @returns Reversible client plugin.
 */
export function createClient(React, primitives, catalog, css) {
  const h = React.createElement;
  const NS = 'oldaBusinessSkills';
  const dictionary = Object.fromEntries(catalog.map(row => [row.id, row.name]));
  const icons = [primitives.IconSearchOutlineRegular, primitives.IconFolderOpenOutlineRegular,
    primitives.IconEditOutlineRegular, primitives.IconFolderOpenOutlineRegular, primitives.IconDatabaseOutlineRegular];
  function Shortcuts({ session, input, inputActions, useWorkbenchPanel, insert, cancel, t }) {
    const panel = useWorkbenchPanel(value => value.activePanelId);
    const [error, setError] = React.useState(false);
    if (!isShortcutHome(panel, session)) return null;
    const selected = input.occurrences.filter(ref => ref.source === SOURCE);
    return h('div', { className: 'olda-business-shortcuts' },
      h('nav', { 'aria-label': t('title') }, ...catalog.map((row, i) => {
        const active = selected.some(ref => ref.ref === row.id);
        return h('span', { key: row.id, className: 'olda-business-shortcut', 'data-selected': active },
          h('button', {
            type: 'button', 'data-olda-business-skill': row.id,
            disabled: input.phase !== 'plain', 'aria-pressed': active,
            onClick: () => setError(insert(row.id, inputActions) === 'blocked'),
          }, h(icons[i], { size: 16 }), t(row.id)),
          active && h(primitives.Tooltip, { label: t('cancel'), side: 'top', portal: true },
            h('button', { type: 'button', className: 'olda-business-cancel',
              'data-olda-cancel-skill': row.id, 'aria-label': t('cancel'), disabled: input.phase !== 'plain',
              onClick: () => setError(cancel(inputActions) === 'blocked'),
            }, h(primitives.IconCloseOutlineRegular, { size: 12 }))));
      })),
      error && h('p', { role: 'status' }, t('blocked')));
  }
  return { inject: ['slots', 'locale', 'sessions', 'conversation', 'inputTriggers', 'layout'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, {
        zh: { ...dictionary, title: '常用技能', cancel: '取消技能', blocked: '草稿暂不可修改，请稍后重试' },
        en: { ...dictionary, title: 'Business skills', cancel: 'Cancel skill', blocked: 'The draft cannot be edited yet. Try again shortly.' },
      }));
      ctx.effect(() => ctx.inputTriggers.registerSource(createSkillSource(catalog)));
      ctx.effect(() => {
        const style = document.createElement('style'); style.textContent = css;
        style.dataset.oldaBusinessSkills = 'styles'; document.head.append(style);
        return () => style.remove();
      });
      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock', id: SOURCE, locale: NS, order: 75,
        inject: sessionId => ({ hooks: { workbenchPanel: ctx.layout.panelInfo },
          insert: (id, actions) => {
            const scope = ctx.sessions.scope(sessionId);
            if (!scope) return 'blocked';
            const skill = catalog.find(row => row.id === id);
            if (!skill) throw new Error(`Unknown OLDA shortcut: ${id}`);
            return insertShortcut(ctx.conversation.input.for(scope), actions, skill, catalog);
          },
          cancel: actions => {
            const scope = ctx.sessions.scope(sessionId);
            if (!scope) return 'blocked';
            return cancelShortcuts(ctx.conversation.input.for(scope), actions, catalog);
          },
        }),
      }, Shortcuts));
    },
  };
}
