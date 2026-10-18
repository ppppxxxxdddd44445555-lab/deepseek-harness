const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = path.resolve(__dirname, '../src/client.cjs');
const createClient = fs.existsSync(source) ? require(source) : () => ({ apply() {} });

function harness() {
  const registrations = [], cleanups = [], dictionaries = [];
  const ctx = {
    locale: {
      register(ns, value) { dictionaries.push({ns, value}); return () => dictionaries.pop(); },
      bind() { return key => key; },
    },
    slots: {
      inject(name, callback) { const cleanup = callback(); cleanups.push(cleanup); return cleanup; },
      register(options, component) { const row = { options, component }; registrations.push(row); return () => registrations.splice(registrations.indexOf(row), 1); },
    },
    effect(callback) { cleanups.push(callback()); },
    sessions: { create: async () => 'session-one' },
    remote: { session: { prompt: async () => ({ok:true,value:{accepted:true}}) } },
    uiWorkspace: { openSession() {}, registerConversationPanel: () => () => {} }, layout: { selectPanel() {} },
  };
  return {ctx, registrations, dictionaries, dispose: () => cleanups.reverse().forEach(fn => fn?.())};
}

test('market page registers within DSH slots and exposes a real session action', async () => {
  const env = harness();
  const plugin = createClient({}, require('../src/core.cjs'), require('../src/bridge.cjs'), '', null, require('../src/state.cjs'));
  assert.equal(env.registrations.length, 0, 'factory must not mutate the application');
  plugin.apply(env.ctx, {});
  const page = env.registrations.find(row => row.options.name === 'main');
  assert.ok(page, 'page must be registered');
  assert.equal(page.options.key, 'market-analysis');
  assert.equal(typeof page.options.inject, 'function');
  const actions = page.options.inject();
  const result = await actions.bridge.startAnalysis({prompt:'分析保温杯市场'});
  assert.equal(result.sessionId, 'session-one');
  assert.equal(result.status, 'submitted');
  assert.ok(env.registrations.some(row => row.options.name === 'sidebar.panellist' && row.options.id === 'market-analysis'));
  env.dispose();
  assert.equal(env.registrations.length, 0);
  assert.equal(env.dictionaries.length, 0);
});

test('sidebar icon consumes framework properties without leaking them into SVG attributes', () => {
  const React = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  const env = harness();
  createClient(React, require('../src/core.cjs'), require('../src/bridge.cjs'), '', null, require('../src/state.cjs')).apply(env.ctx, {});
  const icon = env.registrations.find(row => row.options.name === 'sidebar.panellist').component;
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args);
  try {
    const markup = renderToStaticMarkup(React.createElement(icon, {size:18,active:true,t:()=>'',renderSlot:()=>null}));
    assert.ok(markup.includes('width="18"'));
    assert.deepEqual(errors, [], 'framework-only props must not reach the DOM');
  } finally {console.error=original;env.dispose();}
});

test('production page mounts the real projection source and releases its subscription on unload',async()=>{
  const env=harness();const subscriptions=new Set();
  env.ctx.sessions.list={getSnapshot:()=>({byId:{},projectionsBySession:{}}),subscribe:fn=>{subscriptions.add(fn);return()=>subscriptions.delete(fn);}};
  env.ctx.sessions.refreshProjections=async()=>{};
  const UI={Results:require('../src/analysis-results.cjs'),...require('../src/report-source.cjs'),ReportProtocol:require('../src/report-projection.cjs')};
  const Core=require('../src/core.cjs');
  createClient({},Core,require('../src/bridge.cjs'),'',null,require('../src/state.cjs'),UI).apply(env.ctx,{});
  const actions=env.registrations.find(row=>row.options.name==='main').options.inject();
  assert.ok(actions.reportSource,'production main page needs the real Host result source');
  const prepared=actions.reportSource.prepare({prompt:'Research coffee cups',brief:Core.createBrief({query:'coffee cups'}),requestId:'request-ui'});
  assert.ok(prepared.prompt.includes('<dsh-market-analysis-request>'));
  assert.equal(prepared.requestId,'request-ui');
  assert.equal(subscriptions.size,1);
  env.dispose();assert.equal(subscriptions.size,0);
});

test('workbench receives native Session scope and embeds the DSH conversation instead of a second composer',()=>{
  const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
  const env=harness();
  createClient(React,require('../src/core.cjs'),require('../src/bridge.cjs'),'',null,require('../src/state.cjs')).apply(env.ctx,{});
  const main=env.registrations.find(row=>row.options.name==='main');
  assert.equal(main.options.children?.['market-analysis.page']?.scope,'session-maybe','main page must declare the session scope for native conversation props');
  const page=env.registrations.find(row=>row.options.name==='market-analysis.page');
  const calls=[];
  const markup=renderToStaticMarkup(React.createElement(page.component,{...page.options.inject(),t:key=>key,sessionId:'native-session',useSession:selector=>selector({openState:'open',blank:true}),useSessions:selector=>selector({byId:{}}),renderFactorySlot(name,props,options){calls.push({name,props,options});return React.createElement('section',{'data-native-conversation':true},'DSH conversation');}}));
  assert.equal(calls[0].name,'conversation.content');
  assert.equal(calls[0].props.variant,'embedded');
  assert.equal(calls[0].props.phase,'active');
  assert.ok(markup.includes('data-native-conversation'));
  assert.ok(!markup.includes('class="ma-composer"'),'native mode must not mount the custom textarea or send action');
  assert.ok(env.registrations.some(row=>row.options.name==='conversation.input.dock'));
  env.dispose();
});
