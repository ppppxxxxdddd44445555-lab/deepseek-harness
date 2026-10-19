/** Browser-only layout for the pinned ORLD Agent Team client. */
export const agentTeamLayoutLocales = {
  zh: { teamSection: '团队与自动化', manualSetup: '手动配置', setupSteps: '创建流程', defineRole: '定义角色', configureAbilities: '配置能力', startWorking: '开始协作' },
  en: { teamSection: 'Team & automation', manualSetup: 'Configure manually', setupSteps: 'Setup steps', defineRole: 'Define a role', configureAbilities: 'Configure abilities', startWorking: 'Start collaborating' },
};

/**
 * Render workspace-local filters and search without retaining duplicate state.
 * @param props - Existing React, controls, translator, role data and event callbacks.
 * @returns Toolbar with live counts and accessible filter buttons.
 */
export function AgentTeamToolbar({ React, Button, Icon, t, roles, filter, query, onFilter, onQuery, onRefresh }) {
  const h = React.createElement;
  const counts = { all: roles.length, available: roles.filter(r => r.enabled && !r.healthError && !r.current).length, running: roles.filter(r => r.current).length };
  return h('div', { className: 'at-toolbar' },
    h('div', { className: 'at-tabs' }, ...['all', 'available', 'running'].map(key => h('button', {
      type: 'button', key, 'aria-pressed': filter === key, onClick: () => onFilter(key),
    }, t(key), h('span', { className: 'at-tab-count' }, counts[key])))),
    h('div', { className: 'at-toolbar-actions' },
      h('label', { className: 'at-search' }, h(Icon, { kind: 'search', size: 18 }), h('input', {
        'aria-label': t('search'), placeholder: t('search'), value: query, onChange: event => onQuery(event.target.value),
      })), h(Button, { onClick: onRefresh }, t('refresh'))));
}

/**
 * Render empty-team onboarding using the client's existing creation dialogs.
 * @param props - Existing React, controls, translator and dialog-opening callbacks.
 * @returns Empty state and localized three-step setup guide.
 */
export function AgentTeamEmpty({ React, Button, Icon, t, onAI, onManual }) {
  const h = React.createElement;
  return h('div', { className: 'at-empty at-team-empty' },
    h(Icon, { kind: 'team', size: 44 }), h('h2', null, t('empty')), h('p', null, t('emptyHint')),
    h('div', { className: 'at-empty-actions' }, h(Button, { primary: true, onClick: onAI }, t('aiCreate')),
      h('button', { type: 'button', className: 'at-manual-setup', onClick: onManual }, t('manualSetup'), h('span', { 'aria-hidden': true }, ' →'))),
    h('ol', { className: 'at-setup-steps', 'aria-label': t('setupSteps') },
      ...['defineRole', 'configureAbilities', 'startWorking'].map((key, index) => h('li', { key },
        h('span', { className: 'at-step-number', 'aria-hidden': true }, index + 1), t(key)))));
}

/**
 * Patch only known render expressions; reject a changed upstream bundle.
 * @param source - Client text after branding replacements.
 * @returns Client text retaining Host calls, persistence and editor behavior.
 */
export function patchAgentTeamLayout(source) {
  const replace = (from, to) => {
    if (source.split(from).length !== 2) throw new Error('Agent team layout: expected one occurrence of ' + from);
    source = source.replace(from, to);
  };
  const h = 'import_react.default.createElement';
  const pure = '/* @__PURE__ */ ';
  const toolbarStart = `${pure}${h}("div", { className: "at-toolbar" },`;
  const toolbarEnd = ')), !loaded ?';
  const start = source.indexOf(toolbarStart), end = source.indexOf(toolbarEnd, start);
  if (start < 0 || end < 0) throw new Error('Agent team toolbar expression is missing');
  replace(source.slice(start, end + 2), `${h}(AgentTeamToolbar, { React: import_react.default, Button, Icon, t, roles, filter, query: q, onFilter: setFilter, onQuery: setQ, onRefresh: () => act(async () => { await refresh(); await loadHistory(); }) })`);
  const header = `${pure}${h}("header", { className: "at-top" },`;
  const topbar = `${h}("div", { className: "at-workspace-bar" }, ${h}("nav", { "aria-label": t("teamSection"), className: "at-breadcrumb" }, ${h}("span", null, t("teamSection")), ${h}("span", { "aria-hidden": true }, "/"), ${h}("span", { "aria-current": "page" }, t("title"))), ${h}("select", { "aria-label": t("workspace"), value: wid, onChange: e => { setWid(e.target.value); setSelected(null); } }, cat.projects.map(w => ${h}("option", { key: w.id, value: w.id }, w.title)))), `;
  replace(header, topbar + header);
  replace(`${pure}${h}("p", { className: "at-eyebrow" }, "OLDA · AI WORKSPACE"), `, '');
  const emptyStart = `${pure}${h}("div", { className: "at-empty" }, ${pure}${h}(Icon, { kind: "spark", size: 44 }),`;
  const emptyEnd = 't("newAgent")))';
  const emptyIndex = source.indexOf(emptyStart), emptyLast = source.indexOf(emptyEnd, emptyIndex);
  if (emptyIndex < 0 || emptyLast < 0) throw new Error('Agent team empty expression is missing');
  replace(source.slice(emptyIndex, emptyLast + emptyEnd.length), `${h}(AgentTeamEmpty, { React: import_react.default, Button, Icon, t, onAI: () => setAi(true), onManual: () => setEditor({}) })`);
  const panel = 'function Panel({ api, t, sessionId, openSession }) {';
  replace(panel, `Object.assign(zh, ${JSON.stringify(agentTeamLayoutLocales.zh)});\nObject.assign(en, ${JSON.stringify(agentTeamLayoutLocales.en)});\n${AgentTeamToolbar.toString()}\n${AgentTeamEmpty.toString()}\n${panel}`);
  return source;
}
