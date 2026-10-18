/**
 * Build the deployment's reversible brand and theme contributions.
 * @param React - Shared host React instance.
 * @param palette - Theme tokens with explicit light and dark values.
 * @param css - Scoped application and business page styles.
 * @param artwork - Trusted SVG path elements from the supplied OLDA mark.
 * @returns Client plugin using the host's existing brand and composer slots.
 */
export function createSkinClient(React, palette, css, artwork) {
  const h = React.createElement;
  const NS = 'olda.skin';
  const dictionaries = {
    zh: { brand: 'OLDA AI', heading: '今天想推进什么工作？', subtitle: '把想法交给 OLDA，让工作从这里开始。', shortcuts: '快捷入口', team: 'Agent 团队', automation: '自动化', skills: '技能中心' },
    en: { brand: 'OLDA AI', heading: 'What would you like to work on?', subtitle: 'Bring your ideas to OLDA. Start your work here.', shortcuts: 'Quick access', team: 'Agent teams', automation: 'Automations', skills: 'Skills' },
  };
  function Mark({ size = 32, className = '' }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 512 512', className: `olda-mark ${className}`, 'aria-hidden': true,
      dangerouslySetInnerHTML: { __html: artwork } });
  }
  function Name() { return h('span', { className: 'olda-wordmark' }, 'OLDA', h('span', null, 'AI')); }
  function Hero({ t }) {
    return h('span', { className: 'olda-hero', 'data-olda-hero': '' },
      h('span', { className: 'olda-identity' }, h(Mark, { size: 30 }), h('span', null, t('brand'))),
      h('span', { className: 'olda-headline', role: 'heading', 'aria-level': 1 }, t('heading')),
      h('span', { className: 'olda-subtitle' }, t('subtitle')));
  }
  function Styles() {
    return h(React.Fragment, null, h('span', { 'data-olda-skin': 'active', hidden: true }), h('style', { 'data-olda-styles': '' }, css));
  }
  return {
    inject: ['slots', 'theme', 'locale'],
    apply(ctx) {
      ctx.effect(() => ctx.theme.overrideTokens('@olda/dsh-skin', palette));
      ctx.effect(() => ctx.locale.register(NS, dictionaries));
      ctx.effect(() => {
        const previous = document.title;
        document.title = 'OLDA AI';
        return () => { if (document.title === 'OLDA AI') document.title = previous; };
      });
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'olda-skin-styles', order: -100 }, Styles));
      ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({ name: 'sidebar.brand.mark', priority: -100 }, Mark));
      ctx.slots.inject('sidebar.brand.name', () => ctx.slots.register({ name: 'sidebar.brand.name', priority: -100 }, Name));
      ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({ name: 'conversation.hero.brand.mark', priority: -100, locale: NS }, Hero));
    },
  };
}
