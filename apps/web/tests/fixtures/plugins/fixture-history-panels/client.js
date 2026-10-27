/** Real embedded conversation and standalone page for history navigation acceptance. */
window.__ModuleLoader__.load({
  id: '@fixture/history-panels',
  factory(require) {
    const h = require('react').createElement
    function Root({ renderSlot }) { return renderSlot('fixture.history.conversation', {}) }
    function Conversation({ renderFactorySlot }) {
      return h('section', { style: { display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' } },
        renderFactorySlot('conversation.content', { variant: 'embedded', phase: 'active', hero: false }))
    }
    function Standalone({ t }) { return h('h1', null, t('standalone')) }
    function Icon() { return null }
    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register('historyFixture', {
          en: { conversation: 'History conversations', standalone: 'Standalone page' },
          zh: { conversation: '历史对话', standalone: '独立功能页' },
        }))
        const t = ctx.locale.bind('historyFixture')
        ctx.effect(() => ctx.uiWorkspace.registerConversationPanel('fixture-history'))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: 'fixture-history', children: { 'fixture.history.conversation': { kind: 'single', scope: 'session-maybe' } },
        }, Root))
        ctx.slots.inject('fixture.history.conversation', () => ctx.slots.register({ name: 'fixture.history.conversation' }, Conversation))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'fixture-standalone', locale: 'historyFixture' }, Standalone))
        for (const [id, label] of [['fixture-history', 'conversation'], ['fixture-standalone', 'standalone']]) {
          ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id, label: () => t(label) }, Icon))
        }
      },
    }
  },
})
