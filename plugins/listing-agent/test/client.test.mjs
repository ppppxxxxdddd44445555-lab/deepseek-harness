import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { normalizeProducts } from '../lib/core.js';

function loadClient(react = {}, globals = {}) {
  const path = new URL('../client.js', import.meta.url);
  if (!fs.existsSync(path)) return {};
  let entry;
  vm.runInNewContext(fs.readFileSync(path, 'utf8'), {
    window: { __ModuleLoader__: { load(value) { entry = value; } } },
    AbortController, URL, Blob, console, setTimeout, clearTimeout,
    crypto: { randomUUID: () => 'client-test-request' },
    ...globals,
  });
  return entry.factory(name => {
    if (name === 'react') return react;
    assert.equal(name, '@deepseek-ai/dsh-client-ui-primitives');
    return { Tooltip: ({ children }) => children };
  });
}

test('Listing and selection switch to one pane at the same available width', () => {
  const listing = fs.readFileSync(new URL('../client.css', import.meta.url), 'utf8');
  const selection = fs.readFileSync(new URL('../../selection-agent/src/client.css', import.meta.url), 'utf8');
  const paneRule = (css, container, selector) => [...css.matchAll(/@container ([\w-]+) \(max-width:(\d+)px\)\{([\s\S]*?)(?=@container|@media|$)/g)]
    .find(match => match[1] === container && match[3].includes(selector));
  const actual = paneRule(listing, 'listing-workbench', '[data-mobile-tab=conversation] .la-materials{display:none}');
  const reference = paneRule(selection, 'dsa-workbench', '.dsa-mobile-chat .dsa-candidate-pane{display:none}');
  assert.ok(actual && reference);
  assert.equal(Number(actual[2]), Number(reference[2]), 'both plugins must leave split view at the same container width');
});

test('completed tasks open once without replacing an edited result or reopening on refresh', () => {
  const client = loadClient();
  const old = { id: 'old', status: 'completed', completedSeq: 8 };
  const recent = { id: 'new', status: 'completed', completedSeq: 18 };
  const current = { bootstrap: { tasks: [old, { ...recent, status: 'running' }] }, activeTaskId: 'old' };
  const selection = client.completedResultSelection(current, [old, recent]);
  assert.equal(selection.activeTaskId, 'new');
  assert.equal(selection.materialsTab, 'history');
  assert.equal(selection.mobileTab, 'materials');
  assert.equal(client.completedResultSelection({ ...current, resultDirty: true }, [old, recent]), null);
  assert.equal(client.completedResultSelection({ bootstrap: { tasks: [old, recent] } }, [old, recent]), null);
  assert.equal(client.completedResultSelection(current, [old, { ...recent, status: 'failed' }]), null);
  assert.equal(client.completedResultSelection({ bootstrap: null }, [old, recent]).activeTaskId, 'new');
});

test('shared product material selection keeps its exact reference and does not turn missing facts into copy',()=>{
  const client=loadClient();
  assert.equal(typeof client.productFromQuery,'function');
  const product=client.productFromQuery({ref:{dataset:'product',id:'internal-p',revision:'r2'},fields:{
    name:{state:'present',value:'TEST ONLY cup'},material:{state:'present',value:'Steel'},
    productDimensions:{state:'missing',reason:'not_provided'},brand:{state:'missing',reason:'not_provided'},
  }});
  assert.equal(product.id,'internal-p');assert.equal(product.name,'TEST ONLY cup');
  assert.deepEqual(JSON.parse(JSON.stringify(product.features)),['Steel']);
  assert.ok(product.source.includes('"revision":"r2"'));assert.ok(product.source.includes('productDimensions'));
  assert.ok(!product.source.includes('product-library'));assert.ok(!Object.hasOwn(product,'asin'));
});

test('only blank Listing conversations use the compact creation layout', () => {
  const client = loadClient({
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useMemo: factory => factory(), useRef: current => ({ current }),
    useEffect() {}, useState: initial => [initial, () => {}],
  }, {
    fetch: async () => { throw new Error('Rendering layout must not send a request'); },
    document: { createElement: () => ({ dataset: {}, remove() {} }), head: { appendChild() {} },
  } });
  let workspace;
  const dispose = client.apply({
    locale: { register: () => () => {} },
    slots: { inject: (_name, setup) => setup(), register(options, component) {
      if (options.name === 'listing.agent.workspace') workspace = component;
      return () => {};
    } },
    uiWorkspace: { registerConversationPanel: () => () => {} },
    uiConversation: { events: { register: () => () => {} } }, effect: setup => setup(),
  });
  let session = { blank: true, openState: 'open' };
  const props = { sessionId: 'layout-test-session', t: key => key,
    useSession: select => select(session), useConversation: select => select({ activeTargets: new Set() }),
    useSessions: select => select({ byId: { 'layout-test-session': { blank: true } } }),
    renderFactorySlot: () => null,
  };
  const native = () => workspace(props).props.children.find(node => node?.props?.className === 'la-columns').props.children[0];
  try {
    assert.equal(native().props['data-listing-empty'], true);
    session = { blank: true, openState: 'open', running: true };
    assert.equal(native().props['data-listing-empty'], false, 'generation retains the active transcript layout');
    session = { blank: false, openState: 'open' };
    assert.equal(native().props['data-listing-empty'], false, 'history retains the active transcript layout');
  } finally { dispose(); }
});

test('Listing input controls appear only in the Listing panel when the same session changes pages', () => {
  const client = loadClient({
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useMemo: factory => factory(), useRef: current => ({ current }),
    useEffect() {}, useState: initial => [initial, () => {}],
  }, {
    fetch: async () => { throw new Error('Rendering controls must not send a request'); },
    document: { createElement: () => ({ dataset: {}, remove() {} }), head: { appendChild() {} } },
  });
  let dock;
  const dispose = client.apply({
    locale: { register: () => () => {} },
    slots: {
      inject: (_name, setup) => setup(),
      register(options, component) {
        if (options.name === 'conversation.input.dock') dock = component;
        return () => {};
      },
    },
    uiWorkspace: { registerConversationPanel: () => () => {} },
    uiConversation: { events: { register: () => () => {} } },
    effect: setup => setup(),
  });
  let activePanelId = null;
  const props = {
    sessionId: 'shared-session', t: key => key,
    usePanelInfo: selector => selector({ activePanelId }),
    useInput: selector => selector({ draft: 'Existing native draft' }),
    useSession: selector => selector({ openState: 'open' }),
  };
  const render = () => {
    let node = dock(props);
    while (node && typeof node.type === 'function') node = node.type(node.props);
    return node;
  };
  try {
    assert.equal(render(), null, 'the home conversation must not show Listing input controls');
    activePanelId = 'listing-agent';
    assert.equal(render()?.props['data-listing-agent'], 'dock', 'the embedded Listing conversation retains its controls');
    activePanelId = 'another-plugin';
    assert.equal(render(), null, 'another plugin must not receive Listing input controls');
    activePanelId = null;
    assert.equal(render(), null, 'returning home with the same session must hide the controls again');
  } finally { dispose(); }
});

test('the hub dock leads with the scenario guide callout and the toolbox row only ships working entries', () => {
  const client = loadClient({
    createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useMemo: factory => factory(), useRef: current => ({ current }),
    useEffect() {}, useState: initial => [initial, () => {}],
  }, {
    fetch: async () => { throw new Error('Rendering controls must not send a request'); },
    document: { createElement: () => ({ dataset: {}, remove() {} }), head: { appendChild() {} } },
  });
  let dock, resources;
  const dispose = client.apply({
    locale: { register: () => () => {} },
    slots: {
      inject: (_name, setup) => setup(),
      register(options, component) {
        if (options.name === 'conversation.input.dock') dock = component;
        if (options.name === 'conversation.composer.dock') resources = component;
        return () => {};
      },
    },
    uiWorkspace: { registerConversationPanel: () => () => {} },
    uiConversation: { events: { register: () => () => {} } },
    effect: setup => setup(),
  });
  const texts = node => {
    const found = [];
    const walk = value => {
      if (typeof value === 'string') found.push(value);
      else if (value && typeof value === 'object') [].concat(value.props?.children ?? []).forEach(walk);
    };
    walk(node);
    return found;
  };
  let activePanelId = null;
  const props = {
    sessionId: 'hub-session', t: key => key,
    usePanelInfo: selector => selector({ activePanelId }),
    useInput: selector => selector({ draft: '' }),
    useSession: selector => selector({ openState: 'open' }),
  };
  const unwrap = component => {
    let node = component(props);
    while (node && typeof node.type === 'function') node = node.type(node.props);
    return node;
  };
  try {
    activePanelId = 'listing-agent';
    const hub = unwrap(dock);
    assert.equal(hub.props['data-listing-agent'], 'dock');
    assert.equal(hub.props.className, 'la-hub');
    const hubText = texts(hub);
    for (const label of ['guideFill', 'modeFree', 'modeGuide', 'attachUpload']) {
      assert.ok(hubText.includes(label), `the composer card must offer ${label}`);
    }
    assert.equal(unwrap(resources)?.props['data-listing-agent'], 'resources');
    const barText = texts(unwrap(resources));
    for (const label of ['resourceLibrary', 'prefs', 'toolbox']) {
      assert.ok(barText.includes(label), `the toolbox row must offer ${label}`);
    }
    activePanelId = null;
    assert.equal(unwrap(resources), null, 'the toolbox row follows the same panel gate as the hub dock');
  } finally { dispose(); }
});

test('an old task preparation cannot write into a newly selected session', () => {
  const client = loadClient();
  let writes = 0;
  const result = client.insertPreparedDraft?.({
    actions: { insertText() { writes++; return true; } },
    span: { start: 0, end: 0, draftRev: 1 },
    sessionId: 'old', currentSessionId: 'new', text: 'prepared task',
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result ?? null)), { ok: false, reason: 'session-changed' });
  assert.equal(writes, 0);
});

test('native insertion preserves the selected text and refuses an out-of-date draft', () => {
  const client = loadClient();
  let inserted;
  const result = client.insertPreparedDraft?.({
    actions: { insertText(text, span) { inserted = { text, span }; return false; } },
    span: { start: 1, end: 5, draftRev: 8 },
    sessionId: 'session-a', currentSessionId: 'session-a', text: 'new task',
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result ?? null)), { ok: false, reason: 'draft-changed' });
  assert.deepEqual(JSON.parse(JSON.stringify(inserted ?? null)), {
    text: '\n\nnew task\n', span: { start: 5, end: 5, draftRev: 8 },
  });
});

test('a second Listing task cannot be appended over an unsent Listing task marker', () => {
  const client = loadClient();
  let writes = 0;
  const result = client.insertPreparedDraft({
    actions: { insertText() { writes++; return true; } }, span: { start: 0, end: 0, draftRev: 1 },
    sessionId: 's1', currentSessionId: 's1', text: 'next task',
    draft: '保留的普通文字\n```listing-task\n{"kind":"listing-task","taskId":"already-in-draft"}\n```',
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'task-present');
  assert.equal(writes, 0);
});

test('the exact Fetch bridge receives the product-library route and its correlated envelope', async () => {
  const client = loadClient();
  const call = client.createRpcClient?.(async (url, init) => {
    assert.equal(url, 'api/product-library');
    assert.equal(init.method, 'POST');
    const request = JSON.parse(init.body);
    assert.equal(request.type, 'client-request');
    assert.equal(request.method, 'product-library');
    assert.deepEqual(request.payload, { action: 'list', args: { query: 'lamp' } });
    return { ok: true, json: async () => ({ type: 'server-response', rpcId: request.rpcId, result: { ok: true, value: { products: [] } } }) };
  });
  const value = call ? await call('list', { query: 'lamp' }, undefined, 'product-library') : null;
  assert.deepEqual(JSON.parse(JSON.stringify(value)), { products: [] });
});

test('a mismatched response cannot be accepted as a task creation', async () => {
  const client = loadClient();
  const call = client.createRpcClient?.(async () => ({
    ok: true, json: async () => ({ type: 'server-response', rpcId: 'someone-else', result: { ok: true, value: { id: 'bad' } } }),
  }));
  assert.equal(typeof call, 'function');
  await assert.rejects(() => call('task.create', {}), /RPC_RESPONSE_MISMATCH/);
});

test('only an append-origin assistant result can request a native result card', () => {
  const client = loadClient();
  const def = client.createResultDefinition?.();
  assert.equal(typeof def?.match, 'function');
  assert.equal(def.match({ type: 'assistant/live-chunk', data: { turn: 1 } }), null);
  assert.equal(def.match({ type: 'user/message', seq: 2, surfaceOp: 'append', data: {
    id: 'input-1', source: { kind: 'user', rpcId: 'native-rpc' },
    content: [{ type: 'text', text: '```listing-result\n{"kind":"listing-result","taskId":"task-a","items":[]}\n```' }],
  } }), null);
  const assistant = {
    type: 'assistant/message', seq: 9, time: 20, surfaceOp: 'append',
    data: { turn: 1, step: 1, message: { id: 'answer-1', content: [{ type: 'text', text: '```listing-result\n{"kind":"listing-result","taskId":"task-a","items":[]}\n```' }] } },
  };
  assert.equal(def.match({ ...assistant, surfaceOp: 'replace' }), null);
  const match = { ...def.match(assistant), event: assistant, location: { kind: 'step', turn: { turn: 1 }, step: { step: 1 } } };
  const context = { key: 'listing:answer-1', id: 'answer-1', start: match, matches: [match], state: def.start({}, match) };
  const row = def.buildViewNode(context);
  assert.equal(row?.data.taskId, 'task-a');
  assert.equal(row?.anchorSeq, 9);
  assert.equal(row?.data.assistantSeq, 9);
  const withUnrelatedJson = { ...assistant, data: { ...assistant.data, message: { ...assistant.data.message,
    content: [{ type: 'text', text: '```json\n{"note":"context"}\n```\n```listing-result\n{"kind":"listing-result","taskId":"task-a","items":[]}\n```' }],
  } } };
  assert.ok(def.match(withUnrelatedJson), 'unrelated JSON must not hide an accepted Listing result');
});

test('a candidate card stays invisible until the Host confirms completed result data', () => {
  const client = loadClient();
  const forged = { task: { status: 'running', result: { items: [{ title: 'not accepted' }] } } };
  assert.equal(client.confirmedResult?.(forged), null);
  const accepted = { task: { status: 'completed', result: { kind: 'listing-result', items: [{ productId: 'p1', title: 'Accepted' }] } } };
  assert.equal(client.confirmedResult?.(accepted)?.items[0]?.title, 'Accepted');
  assert.equal(client.confirmedResult?.({ ...accepted, task: { ...accepted.task, assistantSeq: 7 } }, 9), null);
  assert.equal(client.confirmedResult?.({ ...accepted, task: { ...accepted.task, assistantSeq: 9 } }, 9)?.items[0]?.title, 'Accepted');
});

test('imports with different product facts retain distinct identities', () => {
  const client = loadClient();
  const first = client.addImportedProducts?.([], [{ id: 'product-1', name: 'A' }], 'batch-a');
  assert.ok(first);
  const second = client.addImportedProducts(first, [{ id: 'product-1', name: 'B' }], 'batch-b');
  const referenced = client.productsForTask?.({ products: second, fields: { product: '已引用商品作为事实来源' } }, 'session-a');
  const normalized = normalizeProducts(referenced);
  assert.deepEqual(JSON.parse(JSON.stringify(normalized.map(product => product.name))), ['A', 'B']);
  assert.equal(new Set(normalized.map(product => product.id)).size, 3 - 1);
});

test('reimporting CSV products keeps their identities and chosen roles without adding duplicates', () => {
  const client = loadClient();
  const incoming = [{ id: 'product-1', name: 'A', brand: 'QA', features: ['650mL'], keywords: ['cup'], source: 'csv' }];
  const first = client.addImportedProducts([], incoming, 'first');
  first[0].role = 'reference';
  const second = client.addImportedProducts(first, incoming, 'second');
  assert.equal(second.length, 1);
  assert.equal(second[0].id, first[0].id);
  assert.equal(second[0].role, 'reference');
  const changed = client.addImportedProducts(second, [{ ...incoming[0], features: ['350mL'] }], 'changed');
  assert.equal(changed.length, 2, 'matching names must not merge different product facts');
  const restored = JSON.parse(JSON.stringify(first));
  assert.equal(client.addImportedProducts(restored, incoming, 'after-restart').length, 1);
  assert.equal(client.addImportedProducts([{ ...incoming[0], id: 'manual-one' }], incoming, 'csv').length, 2);
});

test('a product brief without references synthesizes one writable product from the first line', () => {
  const client = loadClient();
  const products = client.productsForTask?.({ products: [], fields: {
    product: 'Manual product\nfeature line one\nfeature line two', brand: 'Acme', keywords: 'lamp, desk',
  } }, 'session-a');
  const normalized = normalizeProducts(products);
  assert.deepEqual(JSON.parse(JSON.stringify(normalized)), [{ id: 'manual-session-a', name: 'Manual product', brand: 'Acme',
    features: ['feature line one', 'feature line two'], keywords: ['lamp', 'desk'], source: 'user-provided' }]);
});

test('labelled product facts use the product name and retain all usage restrictions', () => {
  const client = loadClient();
  const [product] = client.productsForTask({ products: [], fields: {
    product: '品牌：TESTPAW\nSKU：TEST-LINT-001\n商品：手动宠物除毛刷，2件套\n手柄：ABS塑料\n刷头：硅胶\n尺寸：15×6厘米\n限制：不用于真皮、丝绸\n清水冲洗后晾干',
  } }, 's1');
  assert.equal(product.name, '手动宠物除毛刷，2件套');
  assert.equal(product.brand, 'TESTPAW');
  assert.ok(product.features.includes('限制：不用于真皮、丝绸'));
  assert.ok(product.features.includes('清水冲洗后晾干'));
});

test('reference-role products stay out of the writable list and feed competitor references', () => {
  const client = loadClient();
  const state = { fields: {}, products: [
    { id: 'own-1', name: 'Own product', brand: 'Own', features: ['portable'], keywords: ['own'], source: 'library' },
    { id: 'ref-1', name: 'Competitor', brand: 'Comp', asin: 'B012345678', features: ['rugged'], keywords: ['comp'], source: 'library', role: 'reference' },
  ] };
  const writable = normalizeProducts(client.productsForTask(state, 'session-a'));
  assert.deepEqual(writable.map(product => product.name), ['Own product']);
  const references = client.referencesForTask(state);
  assert.deepEqual(JSON.parse(JSON.stringify(references)), [{ name: 'Competitor', brand: 'Comp', asin: 'B012345678',
    features: ['rugged'], keywords: ['comp'], source: 'library' }]);
});

test('scenario validation mirrors the HTML guide form rules', () => {
  const client = loadClient();
  const t = key => key;
  const base = { scenario: 'create', fields: { product: '产品资料' }, products: [], bootstrap: null };
  assert.equal(client.validateFormState?.(base, t), null, 'a filled product brief passes');
  assert.equal(client.validateFormState?.({ ...base, fields: {} }, t)?.product, 'errProduct');
  assert.equal(client.validateFormState?.({ ...base, fields: { product: '资料' } }, t)?.product, undefined, 'an own product reference also satisfies the rule');
  const reference = { scenario: 'reference', fields: { product: '资料' }, products: [], bootstrap: null };
  assert.equal(client.validateFormState?.(reference, t)?.competitors, 'errCompetitors');
  assert.equal(client.validateFormState?.({ ...reference, fields: { product: '资料', competitors: 'not an asin' } }, t)?.competitors, 'errCompetitorsAsin');
  assert.equal(client.validateFormState?.({ ...reference, fields: { product: '资料', competitors: 'B0GKJZ864R B0HJB69GJL B0GVTPKJVT', sourceMode: 'text' } }, t), null, 'text mode skips ASIN parsing');
  const crowded = { ...reference, fields: { product: '资料', competitors: Array.from({ length: 21 }, (_, i) => `B${String(i).padStart(9, '0')}`).join('\n') } };
  assert.equal(client.validateFormState?.(crowded, t)?.competitors, 'errCompetitorsMany');
  const migrate = { scenario: 'migrate', fields: { product: '资料' }, products: [], bootstrap: null };
  assert.equal(client.validateFormState?.(migrate, t)?.original, 'errOriginal');
  const batch = { scenario: 'batch', fields: { product: Array.from({ length: 51 }, (_, i) => `P${i}`).join('\n') }, products: [], bootstrap: null };
  assert.equal(client.validateFormState?.(batch, t)?.product, 'errBatchMany');
});

test('example fields cover every scenario and stay demo-labeled', () => {
  const client = loadClient();
  const ids = ['reference', 'diagnose', 'create', 'batch', 'migrate', 'title', 'keywords', 'bullets', 'compliance', 'guide', 'alexa'];
  for (const id of ids) {
    const fields = client.fillExampleFields?.(id, id === 'reference' ? 'asin' : undefined);
    assert.ok(fields.product, `${id} needs a product example`);
    assert.ok(fields.brand && fields.keywords && fields.requirements, `${id} needs advanced example fields`);
  }
  const reference = client.fillExampleFields('reference', 'asin');
  assert.equal(reference.sourceMode, 'asin');
  assert.match(reference.competitors, /B0GKJZ864R/);
  assert.equal(client.fillExampleFields('reference', 'text').sourceMode, 'text');
  assert.equal(client.fillExampleFields('migrate').original.length > 0, true);
  assert.equal(client.fillExampleFields('guide').questions.length > 0, true);
  assert.equal(client.fillExampleFields('alexa').questions.length > 0, true);
  assert.equal(client.fillExampleFields('diagnose').goal.length > 0, true);
  assert.equal(client.fillExampleFields('batch').product.includes('|'), true);
});

test('workbench payloads keep form data and roles without transient UI state', () => {
  const client = loadClient();
  const payload = client.workbenchOf?.({ scenario: 'reference', site: 'DE', language: 'de-DE',
    fields: { product: '资料', competitors: 'B0GKJZ864R' }, notice: 'ignore me', query: 'lamp', formOpen: true,
    products: [{ id: 'p1', name: 'Own', brand: '', features: [], keywords: [], source: '', role: 'own' },
      { id: 'p2', name: 'Ref', brand: '', features: [], keywords: [], source: '', role: 'reference' }],
    attachments: [{ name: 'notes.txt', text: '资料' }] });
  assert.deepEqual(JSON.parse(JSON.stringify(payload)), { scenario: 'reference', site: 'DE', language: 'de-DE',
    fields: { product: '资料', competitors: 'B0GKJZ864R' },
    products: [{ id: 'p1', name: 'Own', brand: '', features: [], keywords: [], source: '', role: 'own' },
      { id: 'p2', name: 'Ref', brand: '', features: [], keywords: [], source: '', role: 'reference' }],
    attachments: [{ name: 'notes.txt', text: '资料' }] });
  assert.equal(payload.notice, undefined);
  assert.equal(payload.query, undefined);
});

test('attachment merges replace same-name files and keep the rest', () => {
  const client = loadClient();
  const first = client.mergeAttachments?.([], { name: 'a.txt', text: 'one' });
  const second = client.mergeAttachments(first, { name: 'b.txt', text: 'two' });
  assert.deepEqual(JSON.parse(JSON.stringify(second.map(item => item.name))), ['a.txt', 'b.txt']);
  const replaced = client.mergeAttachments(second, { name: 'a.txt', text: 'updated' });
  assert.deepEqual(JSON.parse(JSON.stringify(replaced)), [{ name: 'b.txt', text: 'two' }, { name: 'a.txt', text: 'updated' }]);
});

test('asin extraction dedupes and requires both letters and digits', () => {
  const client = loadClient();
  assert.deepEqual(JSON.parse(JSON.stringify(client.asinListOf?.('b0gkjz864r, B0GKJZ864R B0HJB69GJL 1234567890 AAAAAAAAAA'))), ['B0GKJZ864R', 'B0HJB69GJL']);
});

test('restoring one product creates preparation data without overwriting a completed task', () => {
  const client = loadClient();
  const task = { id: 'old-task', status: 'completed', scenario: 'new-title', site: 'US', language: 'en-US',
    products: [{ id: 'p1', name: 'One' }, { id: 'p2', name: 'Two' }],
    fields: { productName: 'One', features: 'old manual input', requirements: 'For small rooms' },
  };
  const patch = client.restoreTaskMaterials?.(task, 'p2');
  assert.equal(patch?.formOpen, true);
  assert.deepEqual(JSON.parse(JSON.stringify(patch?.products)), [{ id: 'p2', name: 'Two' }]);
  const normalized = normalizeProducts(client.productsForTask(patch, 's1'));
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].name, 'Two');
  assert.equal(task.status, 'completed');
  assert.equal(task.products.length, 2);
  assert.equal(patch.prepared, null);
});

test('restoring a historical draft version yields independent editable content', () => {
  const client = loadClient();
  const draft = { version: 3, content: { title: 'Current', bullets: ['Current bullet'] }, versions: [
    { version: 1, content: { title: 'Original', bullets: ['Original bullet'] } },
  ] };
  const restored = client.restoreDraftVersion?.(draft, 1);
  assert.equal(restored?.title, 'Original');
  restored.bullets[0] = 'Changed in editor';
  assert.equal(draft.versions[0].content.bullets[0], 'Original bullet');
  assert.equal(draft.version, 3);
  assert.equal(draft.content.title, 'Current');
});

test('product references contain detail facts and explicit source attribution without credentials', () => {
  const client = loadClient();
  const value = client.productFromDetail?.({
    id: 'p1', name: 'Desk lamp', brand: 'A', asin: 'B000000000', spec: '5 W',
    description: 'Adjustable arm', properties: [{ key: 'Color', value: 'White' }],
    source: { provider: 'sp-api', url: 'https://example.com/item', fetchedAt: 100 },
    updatedAt: 200, connections: [{ token: 'private' }],
  });
  assert.deepEqual(JSON.parse(JSON.stringify(value ?? null)), {
    id: 'p1', name: 'Desk lamp', brand: 'A', asin: 'B000000000',
    features: ['5 W', 'Adjustable arm', 'Color: White'], keywords: [],
    source: 'sp-api; https://example.com/item; fetchedAt=100; updatedAt=200',
  });
});
