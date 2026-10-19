/* Injected into the pinned Case Center client factory; uses its React and controller. */
function caseReportKind(config) {
  if (/竞品|竞争|competitor/i.test(config.category)) return 'competitor';
  if (/广告|投放|advert/i.test(config.category)) return 'ads';
  if (/内容|创作|content/i.test(config.category)) return 'content';
  if (/市场|调研|market/i.test(config.category)) return 'market';
  return 'generic';
}

function reportTitle(config, page, t) { return t(`gallery.${caseReportKind(config)}.title${page}`); }
function reportPage(config, page, t) { return t(`gallery.${caseReportKind(config)}.page${page}`); }

async function copyCaseToWorkbench(model, item, t) {
  const config = item.release?.config ?? item.draft;
  const saved = await model.perform('save', {
    expectedRevision: model.state.library.revision,
    draft: { ...clone(config), title: t('gallery.copyName', { title: config.title }) },
  });
  model.navigate('editor', saved.id);
  model.set({ notice: t('copied') });
}

function ReportChart({ type }) {
  const line = (key, y) => h('line', { key, x1: 12, x2: 248, y1: y, y2: y, className: 'cc-chart-grid' });
  return h('svg', { viewBox: '0 0 260 134', 'aria-hidden': true, className: 'cc-chart' },
    ...[24, 64, 104].map((y, index) => line(index, y)),
    type === 'scatter' ? [[48, 87, 15], [94, 46, 23], [144, 82, 19], [181, 43, 11], [219, 96, 8]].map(([cx, cy, r], index) => h('circle', { key: index, cx, cy, r, className: `cc-chart-dot cc-chart-tone${index % 3}` }))
      : type === 'radar' ? h('g', null,
        h('polygon', { points: '130,12 231,62 193,120 67,120 29,62', className: 'cc-chart-radar-grid' }),
        h('polygon', { points: '130,29 211,64 178,109 83,104 51,62', className: 'cc-chart-radar' }),
        h('polygon', { points: '130,45 183,68 187,113 94,91 72,64', className: 'cc-chart-radar cc-chart-alternate' }))
        : type === 'trend' ? h('g', null,
          h('polyline', { points: '12,103 50,78 90,86 132,43 172,62 211,31 248,17', className: 'cc-chart-line' }),
          h('polyline', { points: '12,112 50,99 90,74 132,84 172,66 211,75 248,48', className: 'cc-chart-line cc-chart-alternate' }))
          : [30, 55, 78, 108, 87, 120].map((height, index) => h('rect', { key: index, x: 16 + index * 39, y: 130 - height, width: 23, height, rx: 2, className: `cc-chart-bar cc-chart-tone${index % 3}` })));
}

function ReportMatrix({ t }) {
  return h('div', { className: 'cc-report-matrix' },
    h('div', { className: 'cc-matrix-head' }, ...['dimensions', 'own', 'competitorA', 'competitorB'].map(key => h('span', { key }, t(`gallery.${key}`)))),
    ...['specs', 'page', 'reviews', 'cost'].map((key, index) => h('div', { key, className: 'cc-matrix-row' },
      h('span', null, t(`gallery.${key}`)), ...[0, 1, 2].map(column => h('span', { key: column, className: 'cc-matrix-cell', 'aria-hidden': true },
        h('i', { className: `cc-chart-tone${column}`, style: { width: `${36 + ((index + column * 2) % 4) * 13}%` } }))))));
}

function ReportSteps({ config, t }) {
  const steps = config.roles.length ? config.roles.slice(0, 4).map(role => role.name) : ['collect', 'analyze', 'review', 'deliver'].map(key => t(`gallery.${key}`));
  return h('ol', { className: 'cc-report-steps' }, ...steps.map((name, index) => h('li', { key: index }, h('span', null, index + 1), h('div', null, name))));
}

function ReportContent({ video = false, t }) {
  const names = video ? ['hook', 'demo', 'benefit', 'cta'] : ['mainImage', 'scene', 'selling', 'aplus'];
  return h('div', { className: `cc-report-modules ${video ? 'cc-storyboard' : ''}` }, ...names.map((name, index) =>
    h('div', { key: name }, h('div', { className: `cc-module-visual cc-module-${index}`, 'aria-hidden': true }, h('span'), h('i'), h('i')),
      h('span', null, t(`gallery.${name}`)))));
}

function ReportTargets({ t }) {
  return h('div', { className: 'cc-report-targets' },
    h('div', null, h('span', null, t('gallery.keyword')), h('span', null, t('gallery.action'))),
    ...['sampleA', 'sampleB', 'sampleC'].map((key, index) => h('div', { key }, h('span', null, t(`gallery.${key}`)), h('span', null, t(index === 1 ? 'gallery.observe' : 'gallery.test')))));
}

function Report({ config, page = 0, compact = false, t }) {
  const kind = caseReportKind(config);
  const metrics = kind === 'ads' ? ['metrics', 'keywords', 'budget'] : kind === 'content' ? ['content', 'evidence', 'storyboard'] : kind === 'competitor' ? ['dimensions', 'position', 'improve'] : ['demand', 'price', 'competition'];
  let first, second;
  const firstHeading = page === 2 || kind === 'generic' ? 'execute' : kind === 'content' ? 'content' : kind === 'ads' ? page === 1 ? 'keywords' : 'trend' : kind === 'market' && page === 0 ? 'demand' : 'dimensions';
  const secondHeading = page === 2 || kind === 'generic' ? 'opportunities' : kind === 'content' ? 'storyboard' : kind === 'ads' ? page === 1 ? 'trend' : 'keywords' : 'competition';
  if (page === 2 || kind === 'generic') {
    first = h(ReportSteps, { config, t });
    second = h('ul', { className: 'cc-report-points' }, ...t(`gallery.${kind}.points`).split('｜').map(point => h('li', { key: point }, point)));
  } else if (kind === 'content') {
    first = h(ReportContent, { t }); second = h(ReportContent, { video: true, t });
  } else if (kind === 'competitor' || page === 1) {
    first = kind === 'ads' ? h(ReportTargets, { t }) : h(ReportMatrix, { t });
    second = h(ReportChart, { type: kind === 'ads' ? 'trend' : 'radar' });
  } else {
    first = h(ReportChart, { type: kind === 'ads' ? 'trend' : 'bars' });
    second = kind === 'ads' ? h(ReportTargets, { t }) : h(ReportChart, { type: 'scatter' });
  }
  return h('div', { className: `cc-report ${compact ? 'cc-report-compact' : ''}`, 'data-report-kind': kind },
    h('div', { className: 'cc-report-caption' }, h('span', null, t('gallery.structure')), h('span', null, t(compact ? 'gallery.exampleShort' : 'gallery.example'))),
    h('h3', null, reportTitle(config, page, t)),
    h('p', { className: 'cc-report-subtitle' }, t(`gallery.${kind}.points`).split('｜').join(' · ')),
    h('div', { className: 'cc-report-metrics' }, ...metrics.map(key => h('div', { key }, h('span', null, t(`gallery.${key}`)), h('strong', null, '—')))),
    h('div', { className: 'cc-report-charts' },
      h('div', null, h('h4', null, t(`gallery.${firstHeading}`)), first),
      h('div', null, h('h4', null, t(`gallery.${secondHeading}`)), second)));
}

function Cover({ config, t }) {
  const [failed, setFailed] = React.useState(false);
  const url = imageUrl(config.cover);
  React.useEffect(() => setFailed(false), [config.cover]);
  if (url && !failed) return h('img', { className: 'cc-cover', src: url, alt: config.title, loading: 'lazy', onError: () => setFailed(true) });
  return h(Report, { config, compact: true, t });
}

function Library({ model, state, t, workbench = false }) {
  const [query, setQuery] = React.useState(''), [category, setCategory] = React.useState(''), [status, setStatus] = React.useState('');
  const importer = React.useRef(null);
  const configFor = item => workbench ? item.draft : item.release?.config ?? item.draft;
  const order = config => ['market', 'competitor', 'content', 'ads', 'generic'].indexOf(caseReportKind(config));
  const allCases = workbench ? state.library.cases : [...state.library.cases].sort((a, b) => order(configFor(a)) - order(configFor(b)));
  const categories = [...new Set(allCases.map(item => configFor(item).category))];
  const cases = allCases.filter(item => {
    const config = configFor(item);
    return (!category || config.category === category) && (!status || (status === 'sealed' ? !!item.release : !item.release)) && `${config.title} ${config.summary}`.toLowerCase().includes(query.trim().toLowerCase());
  });
  const importFile = async event => {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    try { const preset = JSON.parse(await file.text()); const item = await model.perform('import', { preset, expectedRevision: state.library.revision }); model.navigate('editor', item.id); model.set({ notice: t('imported') }); }
    catch (error) { model.set({ error: error.message }); }
  };
  return h('div', { className: 'cc-gallery' },
    h('div', { className: 'cc-gallery-heading' }, h('div', null, h('h2', null, t(workbench ? 'drafts' : 'gallery.title')), h('p', { className: 'cc-sub' }, t(workbench ? 'draftIntro' : 'gallery.intro'))),
      h('div', { className: 'cc-buttons' }, btn(t('import'), () => importer.current.click(), { disabled: state.busy }), btn(t('refresh'), () => attempt(() => model.load()), { quiet: true }), h('input', { className: 'cc-import', type: 'file', accept: '.json,application/json', ref: importer, onChange: importFile }))),
    h('div', { className: 'cc-toolbar' },
      h('div', { className: 'cc-filter', role: 'group', 'aria-label': t('category') }, ...['', ...categories].map(value => h('button', { key: value, type: 'button', className: `cc-btn cc-btn-small ${category === value ? 'cc-chip-active' : ''}`, onClick: () => setCategory(value), 'aria-pressed': category === value }, value || t('all')))),
      h('input', { className: 'cc-input cc-search', type: 'search', 'aria-label': t('search'), placeholder: t('search'), value: query, onChange: event => setQuery(event.target.value) })),
    h('div', { className: 'cc-gallery-status', role: 'group', 'aria-label': t('status') }, ...['', 'draft', 'sealed'].map(value => h('button', { key: value, type: 'button', className: `cc-btn cc-btn-small cc-btn-quiet ${status === value ? 'cc-chip-active' : ''}`, onClick: () => setStatus(value), 'aria-pressed': status === value }, t(value || 'all')))),
    cases.length ? h('div', { className: 'cc-gallery-grid' }, ...cases.map(item => {
      const config = configFor(item);
      return h('article', { className: 'cc-card', key: item.id },
        h('button', { type: 'button', className: 'cc-cover-button', 'aria-label': t('gallery.cover', { title: config.title }), onClick: () => model.navigate(workbench ? 'editor' : 'detail', item.id) }, h(Cover, { config, t })),
        h('div', { className: 'cc-card-body' }, h('div', { className: 'cc-card-top' }, chip(config.category), badge(t(item.release ? 'sealed' : 'gallery.draft'), !!item.release)),
          h('h3', { className: 'cc-card-title' }, config.title), h('p', { className: 'cc-card-summary' }, config.summary),
          h('div', { className: 'cc-gallery-meta' }, h('span', null, t('countFields', { n: config.fields.length })), h('span', null, t('gallery.steps', { n: config.roles.length })), h('span', null, t('countRuns', { n: state.library.runs.filter(run => run.caseId === item.id && run.mode === 'test').length })))),
        h('div', { className: 'cc-card-foot' }, btn(t('view'), () => model.navigate('detail', item.id), { quiet: true, small: true }),
          btn(t(workbench ? 'edit' : 'gallery.copy'), () => workbench ? model.navigate('editor', item.id) : attempt(() => copyCaseToWorkbench(model, item, t)), { primary: true, small: true, disabled: state.busy })));
    })) : empty(state.library.cases.length ? t('noResults') : t('empty'), t('emptyHelp'), btn(t('new'), () => model.navigate('editor'), { primary: true })));
}

function openCaseReport(element, config, t, reportError) {
  let popup;
  try { popup = window.open('about:blank', '_blank'); }
  catch (error) { reportError(t('gallery.popupError')); return; }
  if (!popup) { reportError(t('gallery.popupError')); return; }
  popup.opener = null;
  const doc = popup.document;
  doc.title = config.title;
  doc.documentElement.lang = document.documentElement.lang;
  const tokens = getComputedStyle(document.body);
  const names = ['--dsw-font-family', '--dsw-radius-sm', '--dsw-radius-md', '--dsw-radius-lg', '--dsw-alias-label-primary', '--dsw-alias-label-secondary', '--dsw-alias-label-tertiary', '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-border-l2', '--dsw-alias-border-l3', '--dsw-alias-brand-primary', '--dsw-alias-bg-multi-select', '--dsw-alias-state-success-primary'];
  const style = doc.createElement('style');
  style.textContent = `:root{${names.map(name => `${name}:${tokens.getPropertyValue(name)};`).join('')}} *{box-sizing:border-box} body{margin:0;padding:32px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:14px/1.6 var(--dsw-font-family)} .cc{max-width:1120px;margin:auto} h1{font-size:28px;font-weight:500} ${caseGalleryCss}`;
  doc.head.append(style);
  const main = doc.createElement('main'); main.className = 'cc';
  const title = doc.createElement('h1'); title.textContent = config.title;
  main.append(title, doc.importNode(element, true));
  doc.body.append(main);
  doc.close();
}

function Detail({ model, state, item, t }) {
  const config = item.release?.config ?? item.draft;
  const kind = caseReportKind(config);
  const [values, setValues] = React.useState({}), [cwd, setCwd] = React.useState(''), [tab, setTab] = React.useState('preview'), [page, setPage] = React.useState(0);
  const report = React.useRef(null);
  const tabsId = React.useId();
  React.useEffect(() => { void model.catalog({ agentPreset: config.agentPreset }); }, [model, config.agentPreset]);
  const apply = async () => {
    const run = await model.perform('launch', { caseId: item.id, mode: 'apply', launchId: crypto.randomUUID(), inputs: values, cwd, clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    model.navigate('runs', run.id); model.set({ notice: t(run.status) });
  };
  const tabKey = event => {
    let next;
    if (event.key === 'ArrowRight') next = (page + 1) % 3;
    else if (event.key === 'ArrowLeft') next = (page + 2) % 3;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 2;
    else return;
    event.preventDefault(); setPage(next);
    event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
  };
  return h('div', { className: 'cc-gallery-detail' },
    h('div', { className: 'cc-topline' }, btn(t('back'), () => model.navigate('library'), { quiet: true }), h('div', { className: 'cc-buttons' }, btn(t('edit'), () => model.navigate('editor', item.id)), btn(t('gallery.copy'), () => attempt(() => copyCaseToWorkbench(model, item, t)), { primary: true, disabled: state.busy }))),
    h('div', { className: 'cc-gallery-detail-heading' }, h('div', { className: 'cc-buttons' }, chip(config.category), badge(t(item.release ? 'sealed' : 'gallery.draft'), !!item.release)), h('h2', null, config.title), h('p', { className: 'cc-sub' }, config.summary)),
    h('section', { className: 'cc-showcase', 'aria-label': t('gallery.overview') },
      h('div', { className: 'cc-showcase-stage' }, h('div', { id: `${tabsId}-panel`, role: 'tabpanel', 'aria-labelledby': `${tabsId}-${page}`, tabIndex: 0 }, h(Report, { config, page, t })),
        h('div', { className: 'cc-report-pagination' }, btn(t('gallery.previous'), () => setPage((page + 2) % 3), { quiet: true, small: true }), h('span', { 'aria-live': 'polite' }, `${page + 1} / 3`), btn(t('gallery.next'), () => setPage((page + 1) % 3), { quiet: true, small: true }))),
      h('div', { className: 'cc-showcase-guide' }, h('h3', null, reportTitle(config, page, t)), h('p', null, t(`gallery.${kind}.description`)), h('h4', null, t('gallery.highlights')),
        h('ul', null, ...t(`gallery.${kind}.points`).split('｜').map(point => h('li', { key: point }, point))),
        h('div', { className: 'cc-report-tabs', role: 'tablist', 'aria-label': t('gallery.overview'), onKeyDown: tabKey }, ...[0, 1, 2].map(index => h('button', { key: index, id: `${tabsId}-${index}`, type: 'button', role: 'tab', 'aria-selected': index === page, 'aria-controls': `${tabsId}-panel`, tabIndex: index === page ? 0 : -1, onClick: () => setPage(index) },
          h('div', { className: 'cc-report-thumb', 'aria-hidden': true }, h(Report, { config, page: index, compact: true, t })), h('span', null, reportPage(config, index, t))))),
        h('div', { className: 'cc-gallery-meta' }, h('span', null, t('countFields', { n: config.fields.length })), h('span', null, t('gallery.steps', { n: config.roles.length }))))),
    h('section', { className: 'cc-workflow' }, h('h3', null, t('gallery.workflow')), h('p', { className: 'cc-sub' }, t('gallery.workflowHelp')),
      h('ol', null, ...[1, 2, 3, 4].map(index => h('li', { key: index }, h('span', null, index), h('div', null, h('h4', null, t(`gallery.workflow${index}`)), h('p', null, t(`gallery.workflow${index}Help`))))))),
    h('section', { className: 'cc-full-report' }, h('div', { className: 'cc-gallery-heading' }, h('div', null, h('h3', null, t('gallery.report')), h('p', { className: 'cc-sub' }, t('gallery.reportHelp'))),
      btn(t('gallery.open'), () => openCaseReport(report.current, config, t, error => model.set({ error })))),
      h('div', { ref: report, className: 'cc-visual-report' }, ...[0, 1, 2].map(index => h('section', { key: index }, h(Report, { config, page: index, t }))),
        h('section', { className: 'cc-report-outline' }, h('h3', null, t('preview')), h('div', { className: 'cc-output' }, config.preview || t('previewNone'))))),
    h('div', { className: 'cc-detail-grid cc-gallery-original' },
      h('section', { className: 'cc-section' }, h('div', { className: 'cc-editor-tabs', role: 'tablist', 'aria-label': t('case') }, ...['preview', 'prompt', 'guide'].map(key => h('button', { type: 'button', className: 'cc-tab', key, role: 'tab', 'aria-selected': tab === key, onClick: () => setTab(key) }, t(key)))),
        h('div', { className: 'cc-output' }, config[tab] || t('previewNone')), h('hr', { className: 'cc-divider' }), h('h3', null, t('composition')), h(ResourceSummary, { config, catalog: state.catalog, t })),
      h('aside', null, h('section', { className: 'cc-section' }, h('h3', null, t('configure')), h(Inputs, { config, values, setValues, t }), field(t('directory'), cwd, setCwd), help(t('directoryHelp')),
        item.release ? h(React.Fragment, null, btn(t('apply'), () => attempt(apply), { primary: true, disabled: state.busy }), help(t('applyHelp'))) : h(React.Fragment, null, btn(t('edit'), () => model.navigate('editor', item.id), { primary: true }), help(t('unsealedHelp')))))));
}
