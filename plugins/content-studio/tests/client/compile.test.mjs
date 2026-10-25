import { videoControlCopy } from '../../../olda-skin/src/content-models/video-controls.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { compilePrototype } from '../../scripts/build-client.mjs';

const prototype = await fs.readFile(new URL('../../src/client/prototype-source.html', import.meta.url), 'utf8');
const talkingEditor = JSON.parse(await fs.readFile(new URL('../expected/talking-editor.json', import.meta.url), 'utf8'));

test('saving an empty brand tagline clears it while a missing field preserves it', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  for (const value of ['', undefined]) {
    const env = environment(); ctx.runPrototype(env);
    const studio = env.window.Studio;
    studio.state.brand = { name: 'Brand A', tagline: 'Original', country: '美国' };
    studio.state.brandProfiles = [structuredClone(studio.state.brand)];
    const form = { querySelector(selector) {
      if (selector === '[name="brandName"]') return { value: 'Brand A' };
      if (selector === '[name="brandCountry"]') return { value: '美国' };
      if (selector === '[name="brandTagline"]' && value !== undefined) return { value };
      return null;
    } };
    env.document.getElementById = () => form;
    studio.save = () => true; studio.render = () => {}; studio.toast = () => {};
    studio.syncContextControls = () => {};
    assert.equal(env.window.ViewActions['save-brand'](), true);
    assert.equal(studio.state.brand.tagline, value === undefined ? 'Original' : '');
  }
});

function environment() {
  const scope = { timers: 0, dirty: false, submitted: null, addEventListener() {} };
  const document = { addEventListener() {}, getElementById() { return { addEventListener() {} }; }, querySelector() { return null; }, querySelectorAll() { return []; } };
  return { window: scope, document, bridge: {
    videoCopy: videoControlCopy.zh,
    initialState(seed) { return { ...structuredClone(seed), context: { region: '全部', platform: '全部', brand: '全部' }, assets: [], tasks: [], assetProducts: [], assetFolders: {}, productSchemaVersion: 2, videoProjects: [] }; },
    markDirty() { scope.dirty = true; return true; },
    effect(callback) { callback(); },
    pickerProducts() { return []; },
    pickerProductProxy() { return []; },
    editorImageProxy(samples) { return samples; },
    pickerProduct() { return { name: '', sku: '', spec: '', materials: [] }; },
    submitImages(config) { scope.submitted = config; return 'host-task'; },
  }, setTimeout() { scope.timers++; }, setInterval() { scope.timers++; }, clearTimeout() {}, clearInterval() {}, location: { hash: '' }, history: {}, innerWidth: 1200, innerHeight: 900, localStorage: { getItem() { throw new Error('DSH localStorage must not be read'); } } };
}

test('the compiled prototype keeps eleven routes in separate runtime scopes', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const first = environment(), second = environment();
  ctx.runPrototype(first); ctx.runPrototype(second);
  assert.equal(first.window.Studio.routes.length, 11);
  assert.equal(first.window.Studio.routes.filter(route => !route.parent).length, 5);
  assert.notEqual(first.window.ViewActions, second.window.ViewActions);
  first.window.Studio.state.assetProducts.push({ id: 'only-first' });
  assert.deepEqual(second.window.Studio.state.assetProducts, []);
  assert.equal(ctx.Studio, undefined);
});

test('the compiled image action submits through the host without scheduling fake completion', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  assert.equal(env.window.ViewActions['image-studio-generate'](), 'host-task');
  assert.equal(env.window.submitted.resolution, '2K');
  assert.equal(env.window.timers, 0);
  assert.deepEqual(env.window.Studio.state.tasks, []);
});

test('styles inside an exported HTML string do not overwrite the native studio layout', () => {
  const fixture = '<html><head><style>body{color:red}</style></head><body>' +
    '<script>const exportHtml = `<style>main{display:grid}</style>`;</script>' + '<script>void 0;</script>'.repeat(4) + '</body></html>';
  assert.equal(compilePrototype(fixture).css, '.oldaai-root{color:red}');
});

test('library view styles remain available to views that replace example data with real files', () => {
  const fixture = '<style>body{color:red}</style><script>void 0;</script>' +
    '<script>const style = `<style>.gallery{display:grid}</style>`;</script>' + '<script>void 0;</script>'.repeat(3);
  assert.equal(compilePrototype(fixture).css, '.oldaai-root{color:red}\n.gallery{display:grid}');
});

test('a pending single-image revision does not insert a duplicate card ahead of existing batch images', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  env.window.Studio.state.assets = [
    { id: 'revision', type: '图片', taskId: 'edit', parentAssetId: 'original', name: '新版本.jpg', image: '/revision' },
    { id: 'original', type: '图片', taskId: 'batch', name: '原图.jpg', image: '/original' },
    { id: 'neighbor', type: '图片', taskId: 'batch', name: '第二张.jpg', image: '/neighbor' },
  ];
  const markup = env.window.Views.images();
  const ids = [...markup.matchAll(/data-action="is-image-open" data-id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, ['original', 'neighbor']);
});

test('video creation offers direct generation alongside optional storyboard confirmation', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  env.window.Studio.state.video = { mode: 'amazon', stage: 'draft', tab: 'script' };
  let markup = env.window.Views.video();
  assert.match(markup, /aria-label="视频脚本"/);
  assert.match(markup, /确认脚本，生成分镜/);
  assert.match(markup, /data-action="video-generate"/);
  env.window.Studio.state.video.script = '只展示瓶身外观';
  markup = env.window.Views.video();
  assert.match(markup, /只展示瓶身外观/);
  assert.doesNotMatch(markup, /data-action="video-build-storyboard"[^>]*disabled/);
  assert.doesNotMatch(markup, /生成完成的成片会自动保存/);
  assert.doesNotMatch(markup, /<span class="small muted">DeepSeek<\/span>/);
});

test('storyboard editing offers expansion without changing scenes or script', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  env.window.Studio.state.video = { mode: 'amazon', stage: 'planned', tab: 'storyboard', script: '已确认台词' };
  env.window.Studio.state.script = [{ time: '0–5s', text: '已确认台词', desc: '完整镜头说明', duration: 5 }];
  assert.match(env.window.Views.video(), /data-action="video-editor-expand"/);
  const before = JSON.stringify(env.window.Studio.state);
  env.bridge.deferRender = () => true;
  env.window.ViewActions['video-editor-expand']();
  assert.match(env.window.Views.video(), /video-work is-expanded/);
  assert.equal(JSON.stringify(env.window.Studio.state), before);
  env.window.ViewActions['video-editor-expand']();
  assert.doesNotMatch(env.window.Views.video(), /video-work is-expanded/);
});


test('the full Skill document is expandable text and cannot execute supplied markup', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  env.window.Studio.state.video = { mode: 'amazon', stage: 'planned', tab: 'script', script: '已选台词', planSkill: { name: 'Seedance UGC' }, planDocument: '<script>untrusted()</script> 完整方案' };
  assert.doesNotMatch(env.window.Views.video(), /v-skill-document|untrusted/);
  env.window.Studio.state.video.tab = 'storyboard';
  const markup = env.window.Views.video();
  assert.match(markup, /<details class="v-skill-document">/);
  assert.match(markup, /分镜方案与修改说明/);
  assert.match(markup, /data-action="video-revise"/);
  assert.ok(markup.includes('&lt;script&gt;untrusted()&lt;/script&gt;'));
  assert.ok(!markup.includes('<script>untrusted()'));
});


test('an uploaded remix reference shows its real video and can be detached without deleting the asset', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  const studio = env.window.Studio;
  studio.state.video = { mode: 'remix', refSource: '上传视频', refAsset: 'uploaded' };
  studio.state.assets = [{ id: 'uploaded', name: '参考<片>.mp4', type: '视频', fileId: 'video-file' }];
  const html = env.window.Views.video();
  assert.match(html, /<video[^>]*controls[^>]*src="\/api\/oldaai\/file\?id=video-file"/);
  assert.match(html, /参考&lt;片&gt;\.mp4/);
  assert.match(html, /data-kind="video-reference"/);
  env.bridge.deferRender = () => true;
  env.window.ViewActions['video-ref-remove']();
  assert.equal(studio.state.video.refAsset, undefined);
  assert.equal(studio.state.assets.length, 1);
  assert.doesNotMatch(env.window.Views.video(), /video-file/);
});


test('talking videos default to automatic fictional casting and keep authorized portraits as an explicit choice', () => {
  const { javascript } = compilePrototype(prototype);
  const ctx = vm.createContext({ structuredClone, console, crypto });
  vm.runInContext(javascript.replace('export function runPrototype', 'function runPrototype') + '\nthis.runPrototype=runPrototype;', ctx);
  const env = environment(); ctx.runPrototype(env);
  env.window.Studio.state.video = { mode: 'talking', script: '保留脚本', avatarAssetId: 'old-portrait' };
  const html = env.window.Views.video();
  assert.match(html, /AI 自动选角/);
  assert.match(html, /AI 虚构人物/);
  assert.doesNotMatch(html, /class="avatar-card/);
  assert.match(html, /data-kind="video-product"/);
  assert.deepEqual({ scriptEditors: (html.match(/data-input="video-script-text"/g) || []).length,
    redundantGenerators: (html.match(/data-action="video-script-ai"/g) || []).length,
    savedScriptRetained: html.includes('保留脚本'), saveDraftAvailable: html.includes('data-action="video-save-draft"') }, talkingEditor);
  env.bridge.deferRender = () => true;
  env.window.ViewActions['video-actor-mode']({ dataset: { value: 'authorized' } });
  assert.match(env.window.Views.video(), /class="avatar-card/);
  assert.equal(env.window.Studio.state.video.avatarAssetId, undefined);
  assert.equal(env.window.Studio.state.video.script, '保留脚本');
});
