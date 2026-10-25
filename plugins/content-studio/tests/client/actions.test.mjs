import test from 'node:test';
import assert from 'node:assert/strict';
import { createActions, applyCanvasVersion } from '../../src/client/actions.mjs';
import { createController } from '../../src/client/controller.mjs';
import { videoControlCopy } from '../../../olda-skin/src/content-models/video-controls.mjs';

const config = () => ({ productInfo: '真实产品', referenceImages: ['/api/oldaai/file?id=f1'], resolution: '2K', ratio: '1:1', aplusEnabled: false, mainEnabled: true, mainCount: 2, countWhite: 1, countScene: 0, countSelling: 0, countDetail: 0, countCover: 0 });

test('storyboard feedback submits the current scenes without rewriting the script or rendering video', async () => {
  const env = setup([{ id: 'text', kind: 'text', configured: true }]);
  env.controller.state.video = { mode: 'amazon', script: '已确认台词', duration: 5 };
  env.controller.state.script = [{ text: '已确认台词', desc: '正面展示', duration: 5 }];
  env.actions.root.querySelector = () => ({ value: '改成手持特写' });
  await env.actions.action('video-revise-submit', { dataset: { index: '0' } });
  assert.equal(env.sent.payload.kind, 'video.plan');
  assert.deepEqual(env.sent.payload.params.storyboardRevision, { feedback: '改成手持特写', shotIndex: 0 });
  assert.equal(env.sent.payload.params.video.script, '已确认台词');
  assert.deepEqual(env.sent.payload.params.scenes, env.controller.state.script);
  env.controller.dispose();
});

test('empty feedback and removed shots cannot start a revision', async () => {
  const env = setup([{ id: 'text', kind: 'text', configured: true }]);
  env.controller.state.video = { script: '台词' };
  env.controller.state.script = [{ text: '台词', desc: '画面', duration: 5 }];
  env.actions.root.querySelector = () => ({ value: ' ' });
  await assert.rejects(env.actions.action('video-revise-submit', { dataset: {} }), /修改意见/);
  env.actions.root.querySelector = () => ({ value: '产品特写' });
  await assert.rejects(env.actions.action('video-revise-submit', { dataset: { index: '9' } }), /镜头/);
  assert.equal(env.sent, undefined);
  env.controller.dispose();
});
function setup(models, { failSave = false } = {}) {
  const state = { assets: [{ id: 'asset1', fileId: 'f1', type: '图片', image: '/api/oldaai/file?id=f1' }], tasks: [], assetProducts: [], context: {}, imageStudio: config() };
  let sent;
  const controller = createController({ snapshot: { revision: 1, state, capabilities: { models }, settings: {} }, call: async (operation, payload) => { if (failSave && operation === 'save') throw new Error('保存失败'); sent = { operation, payload }; return { revision: 2, state: controller.state, task: { id: 'real-task', status: '等待中' } }; } });
  const scope = { Studio: { state: controller.state, toast() {}, render() {}, navigate() {}, closeModal() {} } };
  const actions = createActions({ controller, scope, root: { querySelector: () => null, querySelectorAll: () => [] }, realDocument: {}, videoCopy: videoControlCopy.zh, uploadFile: async () => { throw new Error('unexpected upload'); }, download() {} });
  return { controller, actions, get sent() { return sent; } };
}

test('the ERP picker escapes owner labels and a failed association leaves the current form open', async () => {
  const env = setup([]);
  let modal, closed = false;
  env.actions.scope.Studio.openModal = (title, html) => { modal = { title, html }; };
  env.actions.scope.Studio.closeModal = () => { closed = true; };
  env.controller.request = async operation => {
    if (operation === 'productCatalog') return { products: [{ id: 'p1', name: '<img src=x>', sku: 'SKU-1' }] };
    throw new Error('ERP unavailable');
  };
  await env.actions.action('product-assets-catalog');
  assert.equal(modal.title, 'ERP 商品库');
  assert.match(modal.html, /&lt;img src=x&gt;/);
  assert.doesNotMatch(modal.html, /<img src=x>/);
  const before = structuredClone(env.controller.state);
  await assert.rejects(env.actions.action('product-assets-link', { dataset: { id: 'p1' } }), /ERP unavailable/);
  assert.equal(closed, false);
  assert.deepEqual(env.controller.state, before);
});

test('the material picker shows real media or an icon instead of an unrelated example cover', () => {
  const env = setup([]), scope = env.actions.scope;
  env.controller.state.assetProducts = [{ id: 'p1', name: 'Actual product' }, { id: 'p2', name: 'No cover' }];
  env.controller.state.assets[0].productId = 'p1';
  scope.Views = { 'asset-picker': () => '<div class="lib-product-list"><button><img src="unrelated-example"></button></div>' };
  scope.ViewActions = {}; scope.ViewInputHandlers = {};
  scope.H = { img: url => `<img src="${url}">`, icon: () => '<svg></svg>' };
  env.actions.attachViews();
  const html = scope.Views['asset-picker']();
  assert.doesNotMatch(html, /unrelated-example/);
  assert.match(html, /\/api\/oldaai\/file\?id=f1/);
  assert.match(html, /<svg><\/svg><span>No cover/);
});

test('product image batches reject MiniMax portrait-only references rather than promising product preservation', async () => {
  const env = setup([{ id: 'image-01', provider: 'minimax', kind: 'image', configured: true, capabilities: { productReference: false } }]);
  await assert.rejects(() => env.actions.submitImages(config(), {}), /商品参考/);
  assert.deepEqual(env.controller.state.tasks, []);
});

test('Seedream batches submit real asset IDs and all selected output kinds to the host', async () => {
  const env = setup([{ id: 'seedream', provider: 'seedream', kind: 'image', configured: true, capabilities: { productReference: true, editing: true } }]);
  await env.actions.submitImages(config(), {});
  assert.equal(env.sent.operation, 'submit');
  assert.equal(env.sent.payload.kind, 'image.batch');
  assert.deepEqual(env.sent.payload.referenceAssetIds, ['asset1']);
  assert.deepEqual(env.sent.payload.params.outputSpecs.map(item => item.label), ['白底图 1', '商品主图 1', '商品主图 2']);
});

test('image regeneration sends the selected original and edit prompt without changing its file in advance', async () => {
  const env = setup([{ id: 'seedream', provider: 'seedream', kind: 'image', configured: true, capabilities: { productReference: true, editing: true } }]);
  env.actions.root.querySelector = () => ({ value: '改成白底，保留商品' });
  env.actions.scope.Studio.closeModal = () => {};
  await env.actions.action('is-image-regen', { dataset: { id: 'asset1' } });
  assert.equal(env.sent.payload.kind, 'image.edit');
  assert.equal(env.sent.payload.params.assetId, 'asset1');
  assert.equal(env.sent.payload.params.prompt, '改成白底，保留商品');
  assert.equal(env.controller.state.assets[0].fileId, 'f1');
});

test('an image batch uses its image product instead of the previously selected video product', async () => {
  const env = setup([{ id: 'seedream', provider: 'seedream', kind: 'image', configured: true, capabilities: { productReference: true } }]);
  env.controller.state.assetProducts = [{ id: 'video-product', name: '视频商品' }, { id: 'image-product', name: '图片商品' }];
  env.controller.state.video = { productId: 'video-product' };
  env.controller.state.imageStudio.productId = 'image-product';
  await env.actions.submitImages(env.controller.state.imageStudio, {});
  assert.equal(env.sent.payload.productId, 'image-product');
});

test('an explicitly selected MiniMax image model cannot silently submit product references through Seedream', async () => {
  const env = setup([
    { id: 'seedream', provider: 'seedream', kind: 'image', configured: true, capabilities: { productReference: true } },
    { id: 'image-01', provider: 'minimax', kind: 'image', configured: true, capabilities: { productReference: false } },
  ]);
  const requested = { ...config(), modelId: 'image-01' };
  await assert.rejects(() => env.actions.submitImages(requested, {}), /所选模型.*商品参考/);
  assert.deepEqual(env.controller.state.tasks, []);
});

test('opening a video project loads that project script instead of a different active script', async () => {
  const env = setup([]);
  env.controller.state.video = { projectId: 'second' };
  env.controller.state.script = [{ text: '第二项目' }];
  env.controller.state.videoProjects = [{ id: 'first', name: '第一项目', mode: 'amazon', status: '草稿', script: [{ text: '第一项目' }] }];
  await env.actions.action('video-project-open', { dataset: { id: 'first' } });
  assert.equal(env.controller.state.script[0].text, '第一项目');
  assert.equal(env.controller.state.video.projectId, 'first');
  env.controller.dispose();
});

test('history opens a filterable dialog and selecting a project closes it', async () => {
  const env = setup([]);
  env.controller.state.videoProjects = [{ id: 'first', name: '<产品甲>', status: '草稿', script: [], video: {} }];
  let modal, closed = false;
  env.actions.scope.Studio.openModal = (title, body) => { modal = { title, body }; };
  env.actions.scope.Studio.closeModal = () => { closed = true; };
  await env.actions.action('video-tasks-toggle');
  assert.equal(modal.title, '历史项目');
  assert.match(modal.body, /&lt;产品甲&gt;/);
  await env.actions.action('video-filter', { dataset: { value: '已完成' } });
  assert.match(modal.body, /暂无此类项目/);
  await env.actions.action('video-project-open', { dataset: { id: 'first' } });
  assert.equal(closed, true);
  env.controller.dispose();
});

test('new video saves the current product and references before clearing while retaining common settings', async () => {
  const env = setup([]);
  env.actions.root.querySelector = () => null;
  env.actions.root.querySelectorAll = () => [];
  Object.assign(env.controller.state, { video: { productInfo: '产品甲', script: '台词甲', modelId: 'video-model', planModelId: 'writer', ratio: '9:16', duration: 5, resultAssetId: 'old-result', refUrl: 'https://example.com/ref', planDocument: '方案甲' }, script: [{ text: '台词甲' }], projectImages: ['/api/oldaai/file?id=f1'], projectAssets: ['asset1'] });
  const result = await env.controller.transaction(() => env.actions.action('new-video'));
  assert.equal(result.ok, true);
  const project = env.controller.state.videoProjects[0];
  assert.equal(project.video.script, '台词甲');
  assert.deepEqual(project.projectImages, ['/api/oldaai/file?id=f1']);
  assert.equal(env.controller.state.video.planModelId, 'writer');
  assert.equal(env.controller.state.video.ratio, '9:16');
  for (const key of ['projectId', 'productInfo', 'script', 'resultAssetId', 'refUrl', 'planDocument']) assert.equal(env.controller.state.video[key], undefined);
  assert.deepEqual(env.controller.state.script, []);
  assert.deepEqual(env.controller.state.projectImages, []);
  assert.equal(env.controller.state.assets.length, 1);
  await env.controller.transaction(() => env.actions.action('new-video'));
  assert.equal(env.controller.state.videoProjects.length, 1, 'starting again from an empty page must not add empty history');
  await env.actions.action('video-project-open', { dataset: { id: project.id } });
  assert.equal(env.controller.state.video.script, '台词甲');
  assert.deepEqual(env.controller.state.projectImages, ['/api/oldaai/file?id=f1']);
  env.controller.dispose();
});

test('a failed save keeps the current product on the page instead of starting a new one', async () => {
  const env = setup([], { failSave: true });
  env.actions.root.querySelector = () => null;
  env.actions.root.querySelectorAll = () => [];
  env.controller.state.video = { productInfo: '不能丢失的产品' };
  const before = structuredClone(env.controller.state);
  const result = await env.controller.transaction(() => env.actions.action('new-video'));
  assert.equal(result.ok, false);
  assert.deepEqual(env.controller.state, before);
  env.controller.dispose();
});

test('selecting an authorized actor card clears a previously uploaded unregistered portrait', async () => {
  const env = setup([]);
  env.controller.state.video = { avatarAssetId: 'unregistered-photo', avatar: 5 };
  await env.actions.action('video-avatar', { dataset: { index: '0' } });
  assert.equal(env.controller.state.video.avatar, 0);
  assert.equal(env.controller.state.video.avatarAssetId, undefined);
  env.controller.dispose();
});

test('video submission sends a numeric aspect ratio while preserving the existing labeled control', async () => {
  const env = setup([{ provider: 'deepseek', id: 'deepseek-chat', kind: 'text', configured: true, capabilities: {} }]);
  env.controller.state.video = { productInfo: '商品资料', mode: 'amazon' };
  env.actions.root.querySelector = selector => selector.includes('视频比例') ? { value: '9:16 竖屏' } : null;
  env.actions.root.querySelectorAll = () => [];
  await env.actions.action('video-plan');
  assert.equal(env.sent.payload.params.video.ratio, '9:16');
  assert.equal(env.sent.payload.params.scriptOnly, true);
  env.controller.dispose();
});

test('storyboard generation requires the editable script and submits it after confirmation', async () => {
  const env = setup([{ provider: 'deepseek', id: 'deepseek-chat', kind: 'text', configured: true, capabilities: {} }]);
  env.controller.state.video = { productInfo: '瓶子', mode: 'amazon' };
  env.actions.root.querySelector = () => null;
  env.actions.root.querySelectorAll = () => [];
  await assert.rejects(env.actions.action('video-build-storyboard'), /脚本/);
  env.controller.state.video.script = '展示瓶身，不增加功效宣称';
  await env.actions.action('video-build-storyboard');
  assert.equal(env.sent.payload.params.scriptOnly, false);
  assert.equal(env.sent.payload.params.video.script, '展示瓶身，不增加功效宣称');
  env.controller.dispose();
});

test('script and storyboard share the explicit settings model and block a removed selection', async () => {
  const env = setup([{ provider: 'custom', id: 'host:custom:writer', name: '<自定义写作>', kind: 'text', configured: true }]);
  env.controller.state.video = { productInfo: '瓶子', mode: 'amazon', script: '台词', planModelId: 'host:custom:writer' };
  env.actions.root.querySelector = () => null;
  env.actions.root.querySelectorAll = () => [];
  const markup = env.actions.planningModelSelector();
  assert.match(markup, /selected>&lt;自定义写作&gt;/);
  await env.actions.action('video-plan');
  assert.equal(env.sent.payload.params.video.planModelId, 'host:custom:writer');
  await env.actions.action('video-build-storyboard');
  assert.equal(env.sent.payload.params.video.planModelId, 'host:custom:writer');
  env.controller.state.video.planModelId = 'removed';
  await assert.rejects(env.actions.action('video-plan'), /所选文字模型不可用/);
  assert.match(env.actions.planningModelSelector(), /所选模型已不可用/);
  env.controller.dispose();
});

test('adopting a generated version updates the canonical file while preserving identity and selection', async () => {
  const env = setup([]);
  const original = env.controller.state.assets[0];
  Object.assign(original, { productId: 'p1', folderId: 'folder1', source: original.image, url: original.image });
  env.controller.state.assets.push({ id: 'edited', fileId: 'f2', image: '/api/oldaai/file?id=f2', url: '/api/oldaai/file?id=f2', type: '图片' });
  env.controller.state.imageStudio.pendingVersion = { id: 'asset1', assetId: 'edited', image: '/api/oldaai/file?id=f2', fileId: 'f2' };
  env.controller.state.imageStudio.selectedImages = ['asset1'];
  env.actions.scope.Studio.closeModal = () => {};
  await env.actions.action('is-image-adopt-version');
  const adopted = env.controller.state.assets[0];
  assert.equal(adopted.id, 'asset1');
  assert.equal(adopted.fileId, 'f2');
  assert.equal(adopted.source, '/api/oldaai/file?id=f2');
  assert.equal(adopted.versions[0].fileId, 'f1');
  assert.equal(adopted.productId, 'p1');
  assert.equal(adopted.folderId, 'folder1');
  assert.deepEqual(env.controller.state.imageStudio.selectedImages, ['asset1']);
  assert.deepEqual(env.controller.state.imageStudio.referenceImages, ['/api/oldaai/file?id=f2']);
  env.controller.dispose();
});

test('export current product files respects the selected folder and current name filter', async () => {
  const env = setup([]);
  env.controller.state.assetProductId = 'p1';
  env.controller.state.assetFolderFilter = 'folder1';
  env.controller.state.assetProductQuery = '符合';
  env.controller.state.assets = [
    { id: 'wanted', productId: 'p1', folderId: 'folder1', name: '符合图片.jpg', fileId: 'f1' },
    { id: 'other-name', productId: 'p1', folderId: 'folder1', name: '无关图片.jpg', fileId: 'f2' },
    { id: 'other-folder', productId: 'p1', folderId: 'folder2', name: '符合但另文件夹.jpg', fileId: 'f3' },
  ];
  await env.actions.action('product-assets-export');
  assert.deepEqual(env.sent.payload.assetIds, ['wanted']);
  env.controller.dispose();
});

test('selecting an editor thumbnail changes the saved asset identity as well as its displayed index', async () => {
  const env = setup([]);
  env.controller.state.editor = { image: 0 };
  env.controller.state.editorAssetId = 'asset1';
  env.controller.state.assets.push({ id: 'second', fileId: 'f2', image: '/api/oldaai/file?id=f2', type: '图片' });
  await env.actions.action('edit-image', { dataset: { index: '1' } });
  assert.equal(env.controller.state.editor.image, 1);
  assert.equal(env.controller.state.editorAssetId, 'second');
  env.controller.dispose();
});

test('restoring a historical file preserves the current file as another recoverable version', async () => {
  const env = setup([]);
  const asset = env.controller.state.assets[0];
  Object.assign(asset, { fileId: 'f2', image: '/api/oldaai/file?id=f2', url: '/api/oldaai/file?id=f2', productId: 'p1', folderId: 'folder1', versions: [{ fileId: 'f1', image: '/api/oldaai/file?id=f1', url: '/api/oldaai/file?id=f1' }] });
  env.controller.state.imageStudio.selectedImages = ['asset1'];
  env.actions.scope.Studio.closeModal = () => {};
  await env.actions.action('restore-asset-version', { dataset: { id: 'asset1', index: '0' } });
  assert.equal(asset.fileId, 'f1');
  assert.equal(asset.source, '/api/oldaai/file?id=f1');
  assert.equal(asset.versions.at(-1).fileId, 'f2');
  assert.equal(asset.productId, 'p1');
  assert.equal(asset.folderId, 'folder1');
  assert.deepEqual(env.controller.state.imageStudio.selectedImages, ['asset1']);
  env.controller.dispose();
});

test('new video content starts an independent draft without changing the saved project', async () => {
  const env = setup([]);
  env.controller.state.video = { projectId: 'saved', productId: 'p1', stage: 'generated', resultAssetId: 'old-result' };
  env.controller.state.script = [{ text: '旧项目脚本' }];
  env.controller.state.videoProjects = [{ id: 'saved', status: '已完成', script: [{ text: '旧项目脚本' }], resultAssetId: 'old-result' }];
  env.controller.state.projectImages = ['/old-product.jpg']; env.controller.state.projectAssets = ['old-reference'];
  env.actions.scope.Studio.navigate = route => { env.actions.scope.Studio.route = route; };
  await env.actions.action('new-video');
  assert.equal(env.controller.state.video.projectId, undefined);
  assert.equal(env.controller.state.video.stage, 'draft');
  assert.deepEqual(env.controller.state.script, []);
  assert.deepEqual(env.controller.state.projectImages, []);
  assert.deepEqual(env.controller.state.projectAssets, []);
  assert.equal(env.controller.state.videoProjects[0].resultAssetId, 'old-result');
  assert.equal(env.controller.state.videoProjects[0].script[0].text, '旧项目脚本');
  assert.equal(env.actions.scope.Studio.route, 'video');
  env.controller.dispose();
});

test('a saved canvas PNG replaces its original file metadata and retains the uploaded file as a derived version', () => {
  const original = { id: 'original', name: '水杯.jpg', type: '图片', fileId: 'jpeg', image: '/jpeg', url: '/jpeg', source: '/jpeg', mime: 'image/jpeg', size: 100, productId: 'p1', folderId: 'f1' };
  const uploaded = { id: 'upload', name: '水杯-编辑.png', type: '图片', fileId: 'png', image: '/png', url: '/png', source: '/png', mime: 'image/png', size: 400, productId: 'p1', folderId: 'f1' };
  const state = { assets: [structuredClone(uploaded), structuredClone(original)], editor: { image: 0 }, imageStudio: { selectedImages: ['original'] } };
  applyCanvasVersion(state, original, uploaded, { title: 'CANVAS VERSION', subtitle: 'PNG', size: 24, color: '#b55431', position: { x: .2, y: .3 } });
  const saved = state.assets.find(asset => asset.id === 'original');
  assert.equal(saved.fileId, 'png');
  assert.equal(saved.mime, 'image/png');
  assert.equal(saved.size, 400);
  assert.equal(saved.source, '/png');
  assert.equal(saved.versions.at(-1).fileId, 'jpeg');
  assert.equal(saved.editorBase.fileId, 'jpeg');
  assert.equal(saved.editorOverlay.title, 'CANVAS VERSION');
  assert.equal(saved.productId, 'p1');
  assert.equal(saved.folderId, 'f1');
  assert.equal(state.assets.find(asset => asset.id === 'upload').parentAssetId, 'original');
  assert.deepEqual(state.imageStudio.selectedImages, ['original']);
  assert.equal(state.assets.filter(asset => !asset.parentAssetId).length, 1);
});

test('saving a second text edit keeps the unbaked base file and records the first composed PNG as history', () => {
  const previous = { id: 'original', type: '图片', name: '水杯.png', fileId: 'png1', image: '/png1', url: '/png1', source: '/png1', mime: 'image/png', editorBase: { fileId: 'jpeg', image: '/jpeg', url: '/jpeg' }, editorOverlay: { title: 'First' }, versions: [{ fileId: 'jpeg', image: '/jpeg' }] };
  const uploaded = { id: 'second', fileId: 'png2', image: '/png2', url: '/png2', mime: 'image/png' };
  const state = { assets: [structuredClone(uploaded), structuredClone(previous)], editor: { image: 0 } };
  applyCanvasVersion(state, previous, uploaded, { title: 'Second' });
  const saved = state.assets.find(asset => asset.id === 'original');
  assert.equal(saved.fileId, 'png2');
  assert.equal(saved.editorBase.fileId, 'jpeg');
  assert.equal(saved.versions.at(-1).fileId, 'png1');
  assert.equal(saved.versions.at(-1).editorOverlay.title, 'First');
});

test('the rendered task banner shows Chinese phases and falls back to its Chinese status', () => {
  const env = setup([]);
  const banner = { innerHTML: '' };
  env.actions.root.getElementById = id => id === 'task-banner' ? banner : null;
  env.actions.scope.H = { icon: () => '', btn: label => `<button>${label}</button>` };
  try {
    for (const [phase, label] of [
      ['queued', '等待'], ['processing', '处理中'], ['submitting', '提交中'],
      ['upstream', '供应商生成中'], ['downloading', '下载中'], ['composing', '合成中'],
      ['preflight', '准备检查'], ['composition-failed', '合成失败'], ['restore-review', '待核对'],
      ['future-provider-phase', '生成中'], [undefined, '生成中'],
    ]) {
      env.controller.state.tasks = [{ id: 'task', title: '商品图任务', status: '生成中', phase }];
      env.actions.updateTaskBanner();
      assert.match(banner.innerHTML, new RegExp(`<span class="muted">${label}</span>`), `phase ${phase}`);
      if (phase) assert.ok(!banner.innerHTML.includes(phase), `raw phase ${phase} must stay private`);
    }
  } finally { env.controller.dispose(); }
});

test('a completed latest task clears an older failure banner while retaining its history', () => {
  const env = setup([]), banner = { innerHTML: '' };
  env.actions.root.getElementById = () => banner;
  env.actions.scope.H = { icon: () => '', btn: label => `<button>${label}</button>` };
  env.controller.state.tasks = [{ id: 'new', status: '已完成' }, { id: 'old', status: '失败', error: { message: '旧失败' } }];
  env.actions.updateTaskBanner();
  assert.equal(banner.innerHTML, '');
  assert.equal(env.controller.state.tasks.length, 2);
  env.controller.dispose();
});


test('reference uploads attach the returned video and reject images before upload', async () => {
  const env = setup([]);
  env.controller.state.video = { mode: 'remix', refSource: '上传视频' };
  env.actions.scope.Studio.route = 'video';
  let uploads = 0;
  const asset = { id: 'uploaded-video', type: '视频', name: 'reference.mp4', fileId: 'video' };
  const actions = createActions({ controller: env.controller, scope: env.actions.scope, root: {}, realDocument: {}, download() {}, uploadFile: async () => {
    uploads++;
    return { asset, revision: 2, state: { ...structuredClone(env.controller.state), assets: [...env.controller.state.assets, asset] } };
  } });
  await assert.rejects(actions.upload({ id: 'file-upload', dataset: { kind: 'video-reference' }, files: [{ name: 'wrong.png', type: 'image/png' }] }), /请选择视频/);
  assert.equal(uploads, 0);
  await actions.upload({ id: 'file-upload', dataset: { kind: 'video-reference' }, files: [{ name: 'reference.mp4', type: 'video/mp4' }] });
  assert.equal(uploads, 1);
  assert.equal(env.controller.state.video.refAsset, asset.id);
  assert.equal(env.controller.state.projectImages, undefined);
  env.controller.dispose();
});


test('automatic talking submits without registered actors and excludes a stale remix reference', async () => {
  const env = setup([{ id: 'native', kind: 'video', provider: 'seedance', configured: true, capabilities: { nativeAudio: true } }]);
  env.controller.state.video = { mode: 'talking', modelId: 'native', productInfo: '产品', script: 'Hello', refAsset: 'old-remix-video' };
  await env.actions.action('video-generate');
  assert.equal(env.sent.payload.params.video.actorMode, 'auto');
  assert.deepEqual(env.sent.payload.referenceAssetIds, []);
  env.controller.dispose();
});

test('legacy talking history retains authorized casting while a product upload becomes a product reference', async () => {
  const env = setup([]);
  env.controller.state.videoProjects = [{ id: 'legacy', name: 'Old', mode: 'talking', video: { avatar: 0 } }];
  await env.actions.action('video-project-open', { dataset: { id: 'legacy' } });
  assert.equal(env.controller.state.video.actorMode, 'authorized');
  const asset = { id: 'product-new', type: '图片', fileId: 'new-image' };
  const actions = createActions({ controller: env.controller, scope: env.actions.scope, root: {}, realDocument: {}, download() {}, uploadFile: async () => ({ asset, revision: 2, state: { ...structuredClone(env.controller.state), assets: [...env.controller.state.assets, asset] } }) });
  await actions.upload({ id: 'file-upload', dataset: { kind: 'video-product' }, files: [{ name: 'product.png', type: 'image/png' }] });
  assert.deepEqual(env.controller.state.projectImages, ['/api/oldaai/file?id=new-image']);
  assert.equal(env.controller.state.video.avatarAssetId, undefined);
  env.controller.dispose();
});

test('video modes retain independent drafts without moving a project into another mode',async()=>{
 const env=setup([]),state=env.controller.state;
 Object.assign(state,{video:{mode:'amazon',productInfo:'商品甲',script:'商品脚本',modelId:'video',planModelId:'writer',ratio:'9:16',duration:5},script:[{text:'甲分镜'}],projectImages:['甲图'],projectAssets:['甲素材'],videoVersions:['甲版本']});
 const change=mode=>env.controller.transaction(()=>env.actions.action('video-mode',{dataset:{value:mode}}));
 try{
  assert.equal((await change('remix')).ok,true);
  assert.equal(state.video.mode,'remix');assert.equal(state.video.script,undefined);assert.deepEqual(state.projectImages,[]);assert.deepEqual(state.script,[]);
  assert.equal(state.videoProjects[0].mode,'amazon');assert.equal(state.videoProjects[0].video.script,'商品脚本');
  state.video.script='复刻脚本';state.video.refAsset='参考视频';state.projectImages=['复刻图'];
  await change('talking');assert.equal(state.video.script,undefined);assert.equal(state.video.refAsset,undefined);
  state.video.script='口播脚本';
  await change('amazon');assert.equal(state.video.script,'商品脚本');assert.deepEqual(state.projectImages,['甲图']);assert.deepEqual(state.script,[{text:'甲分镜'}]);
  await change('remix');assert.equal(state.video.script,'复刻脚本');assert.equal(state.video.refAsset,'参考视频');
  await env.controller.transaction(()=>env.actions.action('new-video'));
  assert.equal(state.video.script,undefined);assert.equal(state.video.refAsset,undefined);assert.deepEqual(state.projectImages,[]);
  await change('talking');assert.equal(state.video.script,'口播脚本');
  await change('remix');assert.equal(state.video.script,undefined,'cleared drafts must not resurrect from history');
 }finally{env.controller.dispose();}
});

test('a failed mode switch keeps the current script and references',async()=>{
 const env=setup([],{failSave:true});env.controller.state.video={mode:'amazon',script:'不能丢失'};
 const before=structuredClone(env.controller.state);
 try{const result=await env.controller.transaction(()=>env.actions.action('video-mode',{dataset:{value:'remix'}}));assert.equal(result.ok,false);assert.deepEqual(env.controller.state,before);}finally{env.controller.dispose();}
});

test('video generation submits the current script without requiring an explicit saved project',async()=>{
 const env=setup([{id:'video',kind:'video',provider:'seedance',configured:true,capabilities:{nativeAudio:true}}]);
 try{
  env.controller.state.video={mode:'amazon',modelId:'video',script:'正在编辑的脚本',request:'突出杯子外观',duration:5};env.controller.state.script=[];
  await env.actions.action('video-generate');
  assert.equal(env.sent.operation,'submit');assert.equal(env.sent.payload.kind,'video.render');assert.equal(env.sent.payload.params.video.script,'正在编辑的脚本');assert.equal(env.sent.payload.params.video.projectId,undefined);
  env.controller.state.video.mode='talking';
  await env.actions.action('video-generate');
  assert.equal(env.sent.payload.params.scenes.length,1);assert.equal(env.sent.payload.params.scenes[0].text,'正在编辑的脚本');
 }finally{env.controller.dispose();}
});
