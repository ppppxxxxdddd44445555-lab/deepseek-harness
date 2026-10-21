import {createViewMemory} from '../src/view-memory.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const domain = require('../vendor/domain.cjs');
const methodsCore = require('../vendor/methods-core.cjs');
const sourcePath = new URL('../src/candidates-ui.js', import.meta.url);
async function load() {
  assert.ok(fs.existsSync(sourcePath), 'the native candidate panel module must exist');
  return import('data:text/javascript;base64,' + fs.readFileSync(sourcePath).toString('base64'));
}
function harness(factory, rpc, initialProps = { workspaceId: 'ws-a', sessionId: 'session-a', targetPlatform:'Amazon' }, viewMemory=createViewMemory(()=>undefined)) {
  const hooks = []; let cursor = 0; let dirty = true; let tree; let props = initialProps; let effects = [];
  const React = {
    createElement(type, properties, ...children) { return { type, props: properties || {}, children: children.flat(Infinity).filter(x => x !== false && x != null) }; },
    useState(initial) { const index = cursor++; if (!hooks[index]) hooks[index] = { value: typeof initial === 'function' ? initial() : initial }; return [hooks[index].value, next => { hooks[index].value = typeof next === 'function' ? next(hooks[index].value) : next; dirty = true; }]; },
    useRef(initial) { const index = cursor++; if (!hooks[index]) hooks[index] = { current: initial }; return hooks[index]; },
    useEffect(callback, deps) { const index = cursor++; const previous = hooks[index]; if (!previous || deps.some((value, i) => value !== previous.deps[i])) { hooks[index] = { deps, cleanup: previous?.cleanup }; effects.push(() => { hooks[index].cleanup?.(); hooks[index].cleanup = callback(); }); } },
  };
  const Component = factory(React, { rpc, domain, methodsCore, viewMemory, translate: text => text });
  async function flush() { for (let i = 0; i < 12; i++) { if (dirty) { dirty = false; cursor = 0; tree = Component(props); const pending = effects; effects = []; pending.forEach(fn => fn()); } await Promise.resolve(); } return tree; }
  function nodes(node = tree) { if (node == null || typeof node !== 'object') return []; return [node, ...node.children.flatMap(child => nodes(child))]; }
  return { flush, nodes, text: () => nodes().flatMap(node => node.children.filter(child => typeof child === 'string' || typeof child === 'number')).join(' '),
    get: (key, value) => nodes().find(node => node.props[key] === value),
    setProps(next) { props = next; dirty = true; },
  };
}
const entry = (id, overrides = {}) => ({ id, title: id, targetPlatform:'Amazon', platform: 'Amazon', site: '美国', currency: 'USD', status: '待评估', source: '手动添加', addedAt: '2026-10-15T01:00:00Z', price: null, keywords: [], custom: {}, ...overrides });
const snap = candidates => ({ candidates, preferences: {}, library: { connected: false }, revision: 1 });

test('candidate thumbnails open an image preview without changing candidate records', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => snap([entry('photo', { image: 'https://example.com/product.png' })]));
  await ui.flush();
  const image = ui.get('data-action', 'preview-image');
  assert.ok(image);
  image.props.onClick(); await ui.flush();
  assert.ok(ui.get('src', 'https://example.com/product.png'));
});

test('connected product library requires an internal SKU before confirming development transfer', async () => {
  const {createCandidatesPanel}=await load(),calls=[];
  const ui=harness(createCandidatesPanel,async(action,args)=>{calls.push([action,args]);return {...snap([entry('a')]),library:{connected:true}};});
  await ui.flush();
  assert.equal(ui.get('data-action','row-import').props.disabled,false);
  ui.get('data-action','row-import').props.onClick();await ui.flush();
  ui.get('data-action','confirm-transfer').props.onClick();await ui.flush();
  assert.match(ui.text(),/请填写内部SKU/);
  assert.equal(calls.some(([a])=>a==='transferCandidate'),false);
  ui.get('name','sku').props.onChange({target:{value:'DEV-001'}});await ui.flush();
  await ui.get('data-action','confirm-transfer').props.onClick();await ui.flush();
  assert.ok(calls.some(([a,args])=>a==='transferCandidate'&&args.sku==='DEV-001'));
});

test('loads real empty state and identifies unavailable library transfer without an import action', async () => {
  const { createCandidatesPanel } = await load(); const calls = [];
  const ui = harness(createCandidatesPanel, async (action, args) => { calls.push([action, args]); return snap([]); });
  await ui.flush();
  assert.match(ui.text(), /还没有候选产品/);
  assert.match(ui.text(), /候选商品独立暂存，产品库未连接/);
  assert.equal(ui.get('data-action', 'import'), undefined);
  assert.deepEqual(calls, [['snapshot', { workspaceId: 'ws-a', targetPlatform:'Amazon', view:'active' }]]);
});

test('the reference table keeps its headers visible before the first real candidate is added', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => snap([])); await ui.flush();
  assert.ok(ui.nodes().find(node => node.type === 'table'));
  const headerText = ui.nodes().filter(node => node.type === 'th').flatMap(node => node.children).join(' ');
  assert.match(headerText, /主图/); assert.match(headerText, /标题/); assert.match(headerText, /商品编号/);
  assert.equal(ui.get('aria-label', '全选').props.disabled, true);
  assert.match(ui.text(), /产品列表/);
});

test('date shortcuts filter actual records and clearing filters restores the empty-result table', async () => {
  const { createCandidatesPanel } = await load();
  const recent = new Date().toISOString(), older = new Date(Date.now() - 40 * 86400000).toISOString();
  const ui = harness(createCandidatesPanel, async () => snap([entry('recent', { addedAt: recent }), entry('older', { addedAt: older })]));
  await ui.flush();
  ui.get('name', 'date-filter').props.onChange({ target: { value: '7' } }); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.props['data-candidate']).map(node => node.props['data-candidate']), ['recent']);
  ui.get('name', 'search').props.onChange({ target: { value: 'not-a-real-product' } }); await ui.flush();
  assert.match(ui.text(), /没有符合条件的候选产品/);
  assert.ok(ui.nodes().find(node => node.type === 'thead'));
  ui.get('data-action', 'clear-filters').props.onClick(); await ui.flush();
  assert.equal(ui.get('name', 'date-filter').props.value, '');
  assert.equal(ui.get('name', 'search').props.value, '');
  assert.equal(ui.nodes().filter(node => node.props['data-candidate']).length, 2);
});

test('advanced filters use the reference compact collapsible groups and reject invalid bounds without applying', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => snap([entry('a', { sales: 20 })])); await ui.flush();
  ui.get('data-action', 'advanced').props.onClick(); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.type === 'summary').map(node => node.children[0]), ['基础信息', '销售表现', '产品信息']);
  ui.get('name', 'salesMin').props.onChange({ target: { value: '30' } });
  ui.get('name', 'salesMax').props.onChange({ target: { value: '10' } }); await ui.flush();
  ui.get('data-action', 'apply-filters').props.onClick(); await ui.flush();
  assert.match(ui.text(), /最小值不能大于最大值/);
  assert.equal(ui.nodes().filter(node => node.props['data-candidate']).length, 1);
  assert.ok(ui.get('data-action', 'apply-filters'));
});

test('closing a form discards its validation error instead of leaving an alert in the candidate panel', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => snap([entry('a', { sales: 20 })])); await ui.flush();
  ui.get('data-action', 'advanced').props.onClick(); await ui.flush();
  ui.get('name', 'salesMin').props.onChange({ target: { value: '30' } });
  ui.get('name', 'salesMax').props.onChange({ target: { value: '10' } }); await ui.flush();
  ui.get('data-action', 'apply-filters').props.onClick(); await ui.flush();
  assert.match(ui.text(), /最小值不能大于最大值/);
  // Escape, the close icon, and backdrop clicks all invoke this same close handler.
  ui.get('title', '高级筛选').props.onClose(); await ui.flush();
  assert.doesNotMatch(ui.text(), /最小值不能大于最大值/);
  assert.equal(ui.nodes().some(node => node.props.role === 'alert'), false);
  assert.equal(ui.nodes().filter(node => node.props['data-candidate']).length, 1);
});

test('a failed main-panel status mutation still has a visible error without an open form', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async action => {
    if(action === 'updateStatus') throw new Error('Host could not save the status');
    return snap([entry('a')]);
  });
  await ui.flush(); ui.get('data-select', 'a').props.onChange({ target: { checked: true } }); await ui.flush();
  await ui.get('aria-label', '批量标记').props.onChange({ target: { value: '值得跟进' } }); await ui.flush();
  assert.match(ui.text(), /Host could not save the status/);
  assert.equal(ui.nodes().some(node => node.props.role === 'alert'), true);
});

test('column visibility is a draft until Save and the host receives the selected order unchanged', async () => {
  const { createCandidatesPanel } = await load(); const calls = [];
  let preferences = {};
  const ui = harness(createCandidatesPanel, async (action, args) => {
    calls.push([action,args]);
    if(action === 'savePreferences'){ preferences = { columns: args.value }; return {}; }
    return { ...snap([entry('a')]), preferences };
  });
  await ui.flush(); ui.get('data-action', 'columns').props.onClick(); await ui.flush();
  ui.get('data-column', 'sales').props.onChange({ target: { checked: false } }); await ui.flush();
  assert.equal(calls.some(([action]) => action === 'savePreferences'), false);
  assert.ok(ui.nodes().some(node => node.type === 'th' && node.children.includes('销量/月')));
  ui.get('aria-label', '上移 价格').props.onClick(); await ui.flush();
  await ui.get('data-action', 'save-columns').props.onClick(); await ui.flush();
  const saved = calls.find(([action]) => action === 'savePreferences')[1];
  assert.equal(saved.workspaceId, 'ws-a'); assert.equal(saved.key, 'columns');
  assert.equal(saved.value.visibleColumns.includes('sales'), false);
  assert.ok(saved.value.columnOrder.indexOf('price') < saved.value.columnOrder.indexOf('category'));
  assert.equal(ui.nodes().some(node => node.type === 'th' && node.children.includes('销量/月')), false);
});

test('custom numeric headers sort actual values numerically and missing metrics remain last in either direction', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => ({ ...snap([
    entry('high', { custom: { 'custom-cost': 999 } }),entry('missing'),entry('low', { custom: { 'custom-cost': 1 } }),
  ]), preferences: { columns: { columnOrder: ['custom-cost'], visibleColumns: ['custom-cost'], customFields: [{ id: 'custom-cost', label: '成本', type: 'number' }] } } }));
  await ui.flush();
  ui.get('data-sort', 'custom-cost').props.onClick(); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.props['data-candidate']).map(node => node.props['data-candidate']), ['low', 'high', 'missing']);
  ui.get('data-sort', 'custom-cost').props.onClick(); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.props['data-candidate']).map(node => node.props['data-candidate']), ['high', 'low', 'missing']);
});

test('failed loading is explicit and never masquerades as an empty successful library', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => { throw new Error('connection unavailable'); });
  await ui.flush();
  assert.match(ui.text(), /候选库加载失败/);
  assert.doesNotMatch(ui.text(), /还没有候选产品/);
  assert.equal(ui.get('data-action', 'add').props.disabled, true);
  assert.ok(ui.get('data-action', 'reload'));
});

test('candidate editing uses platform markets and clears money when the market changes', async () => {
  const { createCandidatesPanel } = await load(); const calls = [];
  const ui = harness(createCandidatesPanel, async (action, args) => { calls.push([action, args]); return action === 'snapshot' ? snap([]) : {}; });
  await ui.flush(); ui.get('data-action', 'add').props.onClick(); await ui.flush();
  ui.get('name', 'title').props.onChange({ target: { value: 'Actual researched product' } });
  ui.get('name', 'price').props.onChange({ target: { value: '19.99' } }); await ui.flush();
  ui.get('name', 'site').props.onChange({ target: { value: '日本' } }); await ui.flush();
  assert.equal(ui.get('name', 'price').props.value, '');
  assert.match(ui.text(), /JPY/);
  ui.get('name','image').props.onChange({target:{value:'https://example.com/product.jpg'}});
  ui.get('name', 'price').props.onChange({ target: { value: '1500' } }); await ui.flush();
  await ui.get('data-action', 'save-candidate').props.onClick(); await ui.flush();
  const saved = calls.find(([action]) => action === 'saveCandidate')[1];
  assert.equal(saved.candidate.price, 1500); assert.equal(saved.candidate.currency, 'JPY'); assert.equal(saved.candidate.site, '日本');
  assert.deepEqual(saved.scope, { workspaceId: 'ws-a', sessionId: 'session-a', targetPlatform:'Amazon', view:'active' });
});

test('unknown platform currency prevents adding a price and never guesses the currency', async () => {
  const { createCandidatesPanel } = await load();
  const ui = harness(createCandidatesPanel, async () => snap([])); await ui.flush();
  ui.get('data-action', 'add').props.onClick(); await ui.flush();
  ui.get('name', 'platform').props.onChange({ target: { value: 'TikTok' } }); await ui.flush();
  ui.get('name', 'site').props.onChange({ target: { value: '奥地利' } }); await ui.flush();
  assert.equal(ui.get('name', 'price').props.disabled, true);
  assert.match(ui.text(), /币种待核对/);
});

test('search and advanced filters combine with AND while category terms combine with OR', async () => {
  const { createCandidatesPanel } = await load();
  const rows = [entry('pet-water', { title: 'Pet water', category: 'Pet Travel', sales: 30 }), entry('desk-water', { title: 'Desk water', category: 'Home', sales: 30 }), entry('pet-bowl', { title: 'Pet bowl', category: 'Pet', sales: 5 })];
  const ui = harness(createCandidatesPanel, async () => snap(rows)); await ui.flush();
  ui.get('name', 'search').props.onChange({ target: { value: 'pet' } }); await ui.flush();
  ui.get('data-action', 'advanced').props.onClick(); await ui.flush();
  ui.get('name', 'categories').props.onChange({ target: { value: 'Pet，Home' } });
  ui.get('name', 'salesMin').props.onChange({ target: { value: '20' } }); await ui.flush();
  ui.get('data-action', 'apply-filters').props.onClick(); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.props['data-candidate']).map(node => node.props['data-candidate']), ['pet-water']);
});

test('bulk deletion requires confirmation and never invokes a formal-library operation', async () => {
  const { createCandidatesPanel } = await load(); const calls = [];
  const ui = harness(createCandidatesPanel, async (action, args) => { calls.push([action, args]); return snap([entry('a')]); }); await ui.flush();
  ui.get('data-select', 'a').props.onChange({ target: { checked: true } }); await ui.flush();
  ui.get('data-action', 'remove-selected').props.onClick(); await ui.flush();
  assert.equal(calls.some(([action]) => action === 'deleteCandidates'), false);
  await ui.get('data-action', 'confirm-remove').props.onClick(); await ui.flush();
  assert.deepEqual(calls.find(([action]) => action === 'deleteCandidates')[1], { ids: ['a'],scope:{ workspaceId: 'ws-a', sessionId: 'session-a', targetPlatform:'Amazon', view:'active' } });
  assert.equal(calls.some(([action]) => /import|commit|transfer/i.test(action)), false);
});

test('a late snapshot from a previous workspace cannot overwrite the active workspace', async () => {
  const { createCandidatesPanel } = await load(); let oldResolve;
  const ui = harness(createCandidatesPanel, (action, args) => args.workspaceId === 'ws-a' ? new Promise(resolve => { oldResolve = resolve; }) : Promise.resolve(snap([entry('new-workspace')])));
  await ui.flush(); ui.setProps({ workspaceId: 'ws-b', sessionId: 'session-b' }); await ui.flush();
  oldResolve(snap([entry('stale-workspace')])); await ui.flush();
  assert.deepEqual(ui.nodes().filter(node => node.props['data-candidate']).map(node => node.props['data-candidate']), ['new-workspace']);
});

test('locale keys and placeholders are complete and styles stay inside the plugin scope', async () => {
  await load();
  const locales = JSON.parse(fs.readFileSync(new URL('../src/candidates-locales.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(locales.zh).sort(), Object.keys(locales.en).sort());
  assert.ok(Object.keys(locales.zh).length > 70);
  for (const key of Object.keys(locales.zh)) { assert.ok(locales.en[key]); assert.deepEqual((locales.zh[key].match(/\{\w+\}/g) || []).sort(), (locales.en[key].match(/\{\w+\}/g) || []).sort(), key); }
  const css = fs.readFileSync(new URL('../src/candidates.css', import.meta.url), 'utf8');
  assert.ok(css.includes('--dsw-alias-'));
  assert.doesNotMatch(css, /(^|})\s*(?:body|html|:root)\b/);
});

test('changing the target platform closes drafts and clears selected candidates before another operation',async()=>{
  const {createCandidatesPanel}=await load();const calls=[];
  const ui=harness(createCandidatesPanel,async(action,args)=>{calls.push([action,args]);return snap([entry('a')]);});
  await ui.flush();ui.get('data-select','a').props.onChange({target:{checked:true}});await ui.flush();
  assert.match(ui.text(),/已选 1 个候选/);
  ui.setProps({workspaceId:'ws-a',sessionId:'session-a',targetPlatform:'TikTok Shop'});await ui.flush();
  assert.doesNotMatch(ui.text(),/已选 1 个候选/);
  assert.equal(calls.at(-1)[1].targetPlatform,'TikTok Shop');
  assert.equal(ui.get('data-action','confirm-remove'),undefined);
});

test('image is required in the add form and a missing image never reaches RPC',async()=>{
  const {createCandidatesPanel}=await load();const calls=[];
  const ui=harness(createCandidatesPanel,async(action,args)=>{calls.push([action,args]);return snap([]);});
  await ui.flush();ui.get('data-action','add').props.onClick();await ui.flush();
  ui.get('name','title').props.onChange({target:{value:'Cup'}});await ui.flush();
  assert.equal(ui.get('name','image').props.required,true);
  await ui.get('data-action','save-candidate').props.onClick();await ui.flush();
  assert.match(ui.text(),/新增候选必须提供真实商品图片链接/);
  assert.equal(calls.some(([action])=>action==='saveCandidate'),false);
});

test('legacy ownership confirmation names the target library and deletion retains its selected scope',async()=>{
  const {createCandidatesPanel}=await load();const calls=[];
  const ui=harness(createCandidatesPanel,async(action,args)=>{calls.push([action,args]);return{...snap([entry('old',{targetPlatform:null,image:''})]),unassignedCount:1};});
  await ui.flush();ui.get('name','library-view').props.onChange({target:{value:'unassigned'}});await ui.flush();
  ui.get('data-select','old').props.onChange({target:{checked:true}});await ui.flush();
  ui.get('data-action','assign-ownership').props.onClick();await ui.flush();
  assert.match(ui.text(),/将 1 条旧候选归入当前工作区的 Amazon 候选库/);
  await ui.get('data-action','confirm-ownership').props.onClick();await ui.flush();
  const args=calls.find(([action])=>action==='assignOwnership')[1];
  assert.equal(args.scope.targetPlatform,'Amazon');assert.equal(args.scope.view,'unassigned');assert.deepEqual(args.ids,['old']);
});

test('an empty target library points to retained legacy candidates and opens them without session or source filters',async()=>{
  const {createCandidatesPanel}=await load();const calls=[];
  const ui=harness(createCandidatesPanel,async(action,args)=>{calls.push([action,args]);return{...snap(args.view==='unassigned'?[entry('old',{targetPlatform:null})]:[]),unassignedCount:8};});
  await ui.flush();
  assert.doesNotMatch(ui.text(),/还没有候选产品/);
  assert.match(ui.text(),/8 条旧候选/);
  ui.get('name','platform-filter').props.onChange({target:{value:'Amazon'}});await ui.flush();
  ui.get('data-action','view-unassigned').props.onClick();await ui.flush();
  assert.equal(ui.get('name','library-view').props.value,'unassigned');
  assert.equal(ui.get('name','platform-filter').props.value,'');
  assert.equal(calls.at(-1)[1].sessionId,undefined);
  assert.equal(ui.nodes().filter(node=>node.props['data-candidate']).length,1);
  assert.equal(calls.some(([action])=>action!=='snapshot'),false);
});

test('a new chat starts at unassigned and restores its last range after switching chats and reopening',async()=>{
  const {createCandidatesPanel}=await load(),values=new Map();
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  const fresh={workspaceId:'ws-a',sessionId:'new-chat',targetPlatform:'Amazon',sessionBlank:true,sessionReady:true};
  const ui=harness(createCandidatesPanel,async()=>snap([]),fresh,createViewMemory(()=>storage));await ui.flush();
  assert.equal(ui.get('name','library-view').props.value,'unassigned');
  ui.get('name','library-view').props.onChange({target:{value:'transferred'}});await ui.flush();
  ui.setProps({...fresh,sessionId:'old-chat',sessionBlank:false});await ui.flush();
  assert.equal(ui.get('name','library-view').props.value,'active');
  ui.get('name','library-view').props.onChange({target:{value:'unassigned'}});await ui.flush();
  ui.setProps({...fresh,sessionBlank:false});await ui.flush();
  assert.equal(ui.get('name','library-view').props.value,'transferred');
  const reopened=harness(createCandidatesPanel,async()=>snap([]),{...fresh,sessionBlank:false},createViewMemory(()=>storage));await reopened.flush();
  assert.equal(reopened.get('name','library-view').props.value,'transferred');
});

test('a loading chat cannot store old defaults over the new-chat initial range',async()=>{
  const {createCandidatesPanel}=await load(),values=new Map();
  const memory=createViewMemory(()=>({getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)}));
  const ui=harness(createCandidatesPanel,async()=>snap([]),{workspaceId:'ws-a',sessionId:'loading',targetPlatform:'Amazon',sessionReady:false},memory);await ui.flush();
  assert.equal(values.size,0);
  ui.setProps({workspaceId:'ws-a',sessionId:'loading',targetPlatform:'Amazon',sessionReady:true,sessionBlank:true});await ui.flush();
  assert.equal(ui.get('name','library-view').props.value,'unassigned');
});
