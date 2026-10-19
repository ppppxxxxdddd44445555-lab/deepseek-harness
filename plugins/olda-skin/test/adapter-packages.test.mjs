import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';
import * as tar from 'tar';

const repository = resolve(import.meta.dirname, '../../..');
const script = join(repository, 'plugins/olda-skin/scripts/repack-business-ui.mjs');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

async function verifyContentScope(source) {
  const require = createRequire(join(repository, 'apps/web/package.json'));
  const { chromium } = require('playwright');
  const css = JSON.parse(source.match(/^const prototypeCss = ("[^\r\n]+");/m)[1]);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    await page.setContent('<div id="studio"></div>');
    const colors = await page.evaluate(css => {
      document.body.style.cssText = '--dsw-alias-bg-base:#242422;--dsw-alias-bg-layer-1:#30302c;--dsw-alias-label-primary:#f2f0e8;--dsw-alias-label-secondary:#c5c1b7;--dsw-alias-border-l2:#4a483f';
      const root = document.querySelector('#studio').attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = css;
      root.append(style);
      const panel = document.createElement('section');
      panel.className = 'product-assets-view';
      const viewport = document.createElement('div');
      viewport.className = 'oldaai-root';
      viewport.append(panel);
      const controls = document.createElement('main');
      controls.className = 'main';
      controls.innerHTML = '<a class="skip-link" href="#image-studio">跳转到主要内容</a><section id="image-studio" class="image-studio"><div class="is-config"><h2 class="is-group-toggle">生成设置</h2><p class="is-section-desc">添加白底图或实拍图，保留商品外观。</p></div><div class="is-results"><div class="is-results-toolbar">生成结果</div><button class="is-image-view">图片</button><div class="is-poster">作品</div></div></section><section class="v-section"><div class="segment"><button>15 秒</button><button class="active">25 秒</button></div><textarea data-input="video-request">视频要求</textarea><div class="v-guide"><strong>生成方案前</strong></div></section><div class="video-cover">视频</div><div class="canvas-wrap">画布</div>';
      viewport.append(controls);
      root.append(viewport);
      const sample = () => Object.fromEntries(['.is-config', '.is-group-toggle', '.is-section-desc', '.is-results', '.is-results-toolbar', '.segment button', '[data-input="video-request"]', '.v-guide strong', '.skip-link', '.is-image-view', '.is-poster', '.video-cover', '.canvas-wrap'].map(selector => {
        const style = getComputedStyle(root.querySelector(selector));
        return [selector, { background: style.backgroundColor, color: style.color }];
      }));
      const original = getComputedStyle(panel).backgroundColor;
      const originalControls = sample();
      document.body.setAttribute('data-olda-appearance', 'active');
      const active = getComputedStyle(panel).backgroundColor;
      const activeControls = sample();
      document.body.removeAttribute('data-olda-appearance');
      return { original, active, restored: getComputedStyle(panel).backgroundColor, originalControls, activeControls, restoredControls: sample() };
    }, css);
    assert.deepEqual({ original: colors.original, active: colors.active, restored: colors.restored }, { original: 'rgb(255, 255, 255)', active: 'rgb(48, 48, 44)', restored: 'rgb(255, 255, 255)' }, 'emitted content styles follow the live skin marker and restore original appearance');
    for (const selector of ['.is-config', '.is-results-toolbar', '.segment button', '[data-input="video-request"]', '.skip-link']) {
      assert.equal(colors.activeControls[selector].background, 'rgb(48, 48, 44)', selector + ' uses the themed control surface');
    }
    for (const selector of ['.is-group-toggle', '.segment button', '[data-input="video-request"]', '.v-guide strong', '.skip-link']) {
      assert.equal(colors.activeControls[selector].color, 'rgb(242, 240, 232)', selector + ' keeps readable theme text');
    }
    assert.equal(colors.activeControls['.is-section-desc'].color, 'rgb(197, 193, 183)');
    assert.equal(colors.activeControls['.is-results'].background, 'rgb(36, 36, 34)');
    for (const selector of ['.is-image-view', '.is-poster', '.video-cover', '.canvas-wrap']) {
      assert.equal(colors.activeControls[selector].background, colors.originalControls[selector].background, selector + ' keeps its media backdrop');
    }
    assert.deepEqual(colors.restoredControls, colors.originalControls, 'removing the skin restores every tested internal control');
  } finally {
    await browser.close();
  }
}

async function readArchive(file) {
  const files = new Map();
  await tar.t({ file, onReadEntry(entry) {
    if (entry.type === 'Directory') return;
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
  } });
  return files;
}

function dictionaries(source) {
  let plugin, result;
  const stop = new Error('locale captured');
  const React = { createContext: () => ({}), createElement: () => ({}) };
  const window = { __ModuleLoader__: { load: entry => { plugin = entry.factory(() => React); } } };
  vm.runInNewContext(source, { window, URL, AbortController });
  try {
    plugin.apply({
      effect: action => action(),
      slots: { inject: () => {} },
      locale: { bind: () => key => key, register: (namespace, value) => { if(namespace==='oldaai.packages'||namespace==='oldaai.selects'||namespace==='oldaai.video')return;result = value; throw stop; } },
    });
  } catch (error) {
    if (error !== stop) throw error;
  }
  assert.ok(result, 'client registers its real dictionaries');
  return result;
}

test('business adapters retain unlisted entries and register OLDA copy', async t => {
  const outputDirectory = await mkdtemp(join(tmpdir(), 'olda-ui-adapters-'));
  t.after(() => rm(outputDirectory, { recursive: true, force: true }));
  const result = spawnSync(process.execPath, [script, '--output-dir', outputDirectory], { cwd: repository, encoding: 'utf8', timeout: 120000 });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(await readFile(join(outputDirectory, 'adapter-packages.json'), 'utf8'));
  assert.equal(report.plugins.length, 10);
  const expected = JSON.parse(await readFile(new URL('./expected/adapter-brand-copy.json', import.meta.url), 'utf8'));
  const recorded = {};
  for (const item of report.plugins) {
    const original = join(repository, 'plugins', item.baselineArchive);
    const output = join(outputDirectory, item.archive);
    assert.equal(sha256(await readFile(original)), item.baselineSha256);
    assert.equal(sha256(await readFile(output)), item.sha256);
    const originalFiles = await readArchive(original), outputFiles = await readArchive(output);
    const runtimeFiles=item.name==='@oldaai/dsh-content-studio'?['package/src/content-models/catalog.mjs','package/src/content-models/aliyun.mjs','package/src/content-models/packages.mjs']:[];
    assert.deepEqual([...outputFiles.keys()].sort(), [...originalFiles.keys(),...runtimeFiles].sort(), item.name + ' file inventory');
    const originalManifest = JSON.parse(originalFiles.get('package/package.json'));
    const manifest = JSON.parse(outputFiles.get('package/package.json'));
    if (item.name === '@oldaai/dsh-content-studio') assert.equal(manifest.version, '0.1.4-olda.22+dsh.0.2.1-alpha.4');
    else if (item.name === '@orld/dsh-automation') assert.equal(manifest.version, '1.0.0-olda.2+dsh.0.2.1-alpha.4');
    else if (item.name === '@orld/dsh-agent-team') assert.equal(manifest.version, '1.0.0-olda.2+dsh.0.2.1-alpha.4');
    else if (item.name === '@local/dsh-case-center') assert.equal(manifest.version, '0.1.1-olda.3+dsh.0.2.1-alpha.4');
    else assert.match(manifest.version, /-olda\.1\+dsh\.0\.2\.1-alpha\.4$/);
    assert.deepEqual({ ...manifest, version: originalManifest.version,files:originalManifest.files }, originalManifest, item.name + ' manifest preserves existing metadata');
    assert.deepEqual(manifest.files,item.name==='@oldaai/dsh-content-studio'?[...originalManifest.files,'src/content-models']:originalManifest.files);
    const clientPath = 'package/' + manifest.exports['./client'].replace(/^\.\//, '');
    const allowed = new Set(['package/package.json', clientPath, 'package/locale/zh.json', 'package/locale/en.json']);
    if(item.name==='@oldaai/dsh-content-studio'){allowed.add('package/src/service.mjs');allowed.add('package/src/tasks.mjs');allowed.add('package/index.js');}
    const actualChanged = [...runtimeFiles];
    for (const [entry, bytes] of originalFiles) {
      if (!outputFiles.get(entry).equals(bytes)) {
        assert.ok(allowed.has(entry), item.name + ' unexpected modification: ' + entry);
        actualChanged.push(entry);
      }
    }
    assert.deepEqual(actualChanged.sort(), [...item.changedFiles].sort(), item.name + ' complete change inventory');
    assert.ok(actualChanged.includes(clientPath));
    const source = outputFiles.get(clientPath).toString('utf8');
    new vm.Script(source);
    if (item.name === '@oldaai/dsh-content-studio') {
      await verifyContentScope(source);
      assert.doesNotMatch(source, /window\.Views\['image-single'\]/, 'standalone creation form is removed');
      assert.doesNotMatch(source, /\['image-single','单图与 A\+ 创作'/, 'removed page is absent from the route directory');
      assert.doesNotMatch(source, /new-content|新建内容/, 'shared creation button, dispatcher and dialog are removed');
      const navigate = source.split('\n').find(line => line.trimStart().startsWith('function navigate(id)'));
      const targets = [];
      vm.runInNewContext(navigate + '\nnavigate("image-single");', {
        routes: [{ id: 'images' }, { id: 'overview' }], closeModal() {}, render() {},
        bridge: { setRoute: id => targets.push(id) },
      });
      assert.deepEqual(targets, ['images'], 'old navigation targets open product-image creation');
      const restoreRoute = source.split('\n').find(line => line.includes("let id=decodeURIComponent(location.hash.slice(1))"));
      const hashes = [];
      const restored = vm.runInNewContext(restoreRoute + '\nroute.id;', {
        location: { hash: '#image-single' }, routes: [{ id: 'overview' }, { id: 'images' }], Studio: {},
        history: { replaceState: (_state, _title, hash) => hashes.push(hash) },
      });
      assert.equal(restored, 'images');
      assert.deepEqual(hashes, ['#images'], 'old bookmarks replace the removed route');
      const controls = source.split('\n').find(line => line.trimStart().startsWith('function moduleContextControls()'));
      assert.ok(controls, 'pinned content renderer exists');
      const render = route => vm.runInNewContext(controls + '\nmoduleContextControls();', {
        Studio: { route }, contextRegions: ['美国'], contextPlatforms: ['亚马逊'], icon: () => '<svg/>',
      });
      for (const route of ['images', 'video', 'assets']) assert.equal(render(route), '', route + ' omits the entire context row');
      assert.match(render('brand'), /context-region/);
      assert.match(render('brand'), /context-platform/);
      assert.doesNotMatch(render('brand'), /context-brand-group/);
    }
    if (expected[item.name]) {
      const copy = dictionaries(source);
      recorded[item.name] = Object.fromEntries(['zh', 'en'].map(locale => [locale,
        Object.fromEntries(Object.keys(expected[item.name][locale]).map(key => [key, copy[locale][key]])),
      ]));
    }
    if (item.name === '@local/dsh-amazon-ads-workbench') {
      const declaration = source.match(/^var originLabel = [^\r\n]+;/m)?.[0];
      const originLabel = vm.runInNewContext(declaration + '\noriginLabel;');
      assert.equal(originLabel('DSH', value => value), 'OLDA AI');
      assert.equal(originLabel('amazon_console', value => value), '亚马逊后台');
      assert.equal(originLabel('external_unknown', value => value), '外部来源未确认');
    }
  }
  assert.deepEqual(recorded, expected, 'registered client copy matches the owner-local keyless snapshot');
  const second = spawnSync(process.execPath, [script, '--output-dir', outputDirectory], { cwd: repository, encoding: 'utf8', timeout: 120000 });
  assert.equal(second.status, 0, second.stderr);
  const repeated = JSON.parse(await readFile(join(outputDirectory, 'adapter-packages.json'), 'utf8'));
  assert.deepEqual(repeated.plugins.map(item => item.sha256), report.plugins.map(item => item.sha256), 'rebuilding unchanged inputs is deterministic');
});

test('repacking rejects changed baseline archives and unexpected literal counts before writing output', async t => {
  const { repackAdapter } = await import('../scripts/repack-business-ui.mjs');
  const specifications = JSON.parse(await readFile(new URL('../src/brand-replacements.json', import.meta.url), 'utf8'));
  const outputDirectory = await mkdtemp(join(tmpdir(), 'olda-ui-reject-'));
  t.after(() => rm(outputDirectory, { recursive: true, force: true }));
  const specification = specifications.plugins.find(item => item.name === '@orld/dsh-mcp-manager');
  await assert.rejects(repackAdapter({ ...specification, sha256: '0'.repeat(64) }, { outputDirectory }), /baseline.*SHA256/i);
  const changed = structuredClone(specification);
  changed.replacements[0].count += 1;
  await assert.rejects(repackAdapter(changed, { outputDirectory }), /literal.*count/i);
  assert.deepEqual(await readdir(outputDirectory), [], 'rejected inputs create no partial packages');
});
