export function applyCanvasVersion(state, previous, uploaded, overlay) {
  const asset = state.assets.find(item => item.id === previous.id);
  if (!asset || !uploaded.fileId) throw new Error('原作品或保存后的文件已不存在。');
  const previousFile = {};
  for (const key of ['name', 'fileId', 'image', 'url', 'source', 'mime', 'size', 'bytes', 'width', 'height', 'editorBase', 'editorOverlay']) if (previous[key] !== undefined) previousFile[key] = structuredClone(previous[key]);
  previousFile.at = new Date().toISOString();
  previousFile.title = previous.editorOverlay?.title || previous.name || '原始版本';
  asset.versions = [...(asset.versions || []), previousFile];
  asset.editorBase = structuredClone(previous.editorBase || Object.fromEntries(Object.entries(previousFile).filter(([key]) => !['editorBase', 'editorOverlay', 'at', 'title'].includes(key))));
  asset.editorOverlay = structuredClone(overlay);
  for (const key of ['fileId', 'mime', 'size', 'bytes', 'width', 'height']) if (uploaded[key] !== undefined) asset[key] = uploaded[key];
  asset.url = uploaded.url || uploaded.source || uploaded.image;
  asset.source = asset.url; asset.image = asset.url;
  asset.name = (previous.name || uploaded.name || '图片.png').replace(/\.[^.]+$/, '.png');
  const derivative = state.assets.find(item => item.id === uploaded.id);
  if (derivative && derivative.id !== asset.id) { derivative.parentAssetId = asset.id; derivative.origin = 'editor-version'; }
  state.editor ||= { image: 0 };
  Object.assign(state.editor, structuredClone(overlay));
  state.editor.versions = asset.versions.map(version => ({ title: version.editorOverlay?.title || version.title || '图片版本', image: state.editor.image }));
  state.editorAssetId = asset.id;
  return asset;
}

export function createActions({ controller, scope, root, realDocument, uploadFile, download, fetcher = globalThis.fetch, videoCopy }) {
  const modeDrafts = new Map();
  const studio = () => scope.Studio;
  const state = () => controller.state;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const imageAssets = () => state().assets.filter(asset => asset.type === '图片' && !asset.parentAssetId && (asset.fileId || asset.url));
  const source = asset => asset?.url || asset?.source || asset?.image || (asset?.fileId ? `/api/oldaai/file?id=${encodeURIComponent(asset.fileId)}` : '');
  const currentImage = () => imageAssets().find(asset => asset.id === state().editorAssetId) || imageAssets()[Number(state().editor?.image) || 0] || imageAssets()[0];
  const models = () => Array.isArray(controller.capabilities.models) ? controller.capabilities.models : [];
  const needModel = (kind, capability) => {
    const available = models().filter(model => model.kind === kind && model.configured);
    const model = available.find(item => !capability || item.capabilities?.[capability]);
    if (!model) {
      if (capability === 'productReference') throw new Error('商品参考图需要配置 Seedream；MiniMax image-01 只支持人物参考，不能保留商品外观。');
      if (capability === 'editing') throw new Error('图片编辑需要配置支持编辑的 Seedream 模型。');
      if (kind === 'text') throw new Error('请先在 OLDA AI 模型设置中配置文字模型，再生成脚本或分镜。');
      throw new Error(`请先在插件设置中配置${kind === 'video' ? ' Seedance 视频' : kind === 'vision' ? ' MiniMax 视觉分析' : '图像'}服务。`);
    }
    return model;
  };
  const assetIds = urls => (urls || []).map(url => state().assets.find(asset => [asset.image, asset.url, asset.source, asset.id].includes(url))?.id).filter(Boolean);
  const referenceProduct = ids => {
    const references = ids.map(id => state().assets.find(asset => asset.id === id));
    return references.length && references.every(asset => asset?.productId && asset.productId === references[0]?.productId) ? references[0].productId : undefined;
  };
  const selectedProduct = (module = studio().route, refs = []) => {
    const direct = module === 'video' ? state().video?.productId : module === 'images' || module?.startsWith('image-') ? state().imageStudio?.productId : module === 'assets' ? state().assetProductId : undefined;
    if (direct && direct !== 'unassigned' && state().assetProducts?.some(product => product.id === direct)) return direct;
    const referenced = referenceProduct(refs); if (referenced) return referenced;
    if (!(module === 'images' || module?.startsWith('image-'))) return undefined;
    const information = state().imageStudio?.productInfo || '';
    const matches = (state().assetProducts || []).filter(product => product.sku && information.includes(product.sku));
    return matches.length === 1 ? matches[0].id : undefined;
  };
  const freshId = () => globalThis.crypto.randomUUID();
  let uploadTarget = null, shownPendingVersion = null;

  async function submit(kind, params, references = [], productId) {
    const result = await controller.request('submit', { requestId: freshId(), kind, params, productId, referenceAssetIds: references });
    studio().render();
    studio().toast('任务已提交，可在任务区域查看真实处理状态。');
    return result;
  }

  async function submitImages(config, context) {
    if (!config.productInfo?.trim()) throw new Error('请补充商品信息。');
    const refs = assetIds(config.referenceImages);
    if (config.referenceImages?.length && refs.length !== config.referenceImages.length) throw new Error('请先上传真实商品参考图，排版示例不能作为商品参考素材。');
    const chosen = config.modelId ? models().find(model => model.id === config.modelId && model.kind === 'image' && model.configured) : undefined;
    if (config.modelId && !chosen) throw new Error('所选图像模型尚未配置。');
    if (chosen && refs.length && !chosen.capabilities?.productReference) throw new Error('所选模型不支持商品参考图，请选择 Seedream。');
    needModel('image', refs.length ? 'productReference' : undefined);
    if (config.checkTerms) {
      const conflicts = (state().brand?.avoidedTerms || []).filter(term => config.productInfo.normalize('NFKC').toLowerCase().includes(term.normalize('NFKC').toLowerCase()));
      if (conflicts.length) throw new Error('商品信息包含品牌避用词：' + conflicts.slice(0, 3).join('、'));
    }
    const specs = [];
    for (const [label, key] of [['白底图', 'countWhite'], ['场景图', 'countScene'], ['卖点图', 'countSelling'], ['特写图', 'countDetail'], ['视频封面', 'countCover']]) {
      for (let index = 0; index < Number(config[key] || 0); index++) specs.push({ label: `${label} ${index + 1}`, kind: key, ratio: config.ratio || '1:1' });
    }
    if (config.aplusEnabled) for (let index = 0; index < Number(config.aplusCount || 1); index++) specs.push({ label: `${config.aplusType || 'A+'} ${index + 1}`, kind: 'aplus', ratio: config.aplusType === '自定义比例' ? config.ratio : '16:9' });
    if (config.aplusEnabled && config.mobileAplus) for (let index = 0; index < Number(config.aplusCount || 1); index++) specs.push({ label: `手机 A+ ${index + 1}`, kind: 'aplus-mobile', ratio: '3:4' });
    if (config.mainEnabled) for (let index = 0; index < Number(config.mainCount || 1); index++) specs.push({ label: `商品主图 ${index + 1}`, kind: 'main', ratio: '1:1' });
    if (!specs.length) throw new Error('请至少选择一种生成内容。');
    const imageConfig = structuredClone(config);
    delete imageConfig.previews; delete imageConfig.picking;
    const selected = models().find(model => model.id === config.modelId && model.configured);
    return submit('image.batch', { imageConfig, context, productInfo: config.productInfo, outputSpecs: specs, ...(selected ? { model: selected.id, provider: selected.provider } : {}) }, refs, selectedProduct('images', refs));
  }

  async function submitComposer(form) {
    const config = state().composer || {};
    config.prompt = form.querySelector('textarea')?.value || config.prompt || '';
    if (!config.prompt.trim()) throw new Error('请先输入创作需求。');
    if (config.type === '音频生成') throw new Error('独立音频生成将在后续版本接入；视频流程包含配音。');
    const refs = (config.referenceIds || []).filter(id => state().assets.some(asset => asset.id === id && asset.fileId));
    if (config.type === '图片生成') {
      needModel('image', refs.length ? 'productReference' : undefined);
      const p = { ...config.imageParameters, ...config };
      const outputSpecs = Array.from({ length: Math.max(1, Math.min(4, Number(p.count) || 1)) }, (_, index) => ({ label: `创作图片 ${index + 1}`, prompt: config.prompt, ratio: p.ratio === '智能' ? '1:1' : p.ratio }));
      const model = models().find(item => item.id === config.modelId && item.kind === 'image' && item.configured);
      if (model && refs.length && !model.capabilities?.productReference) throw new Error('所选模型不支持商品参考图，请选择 Seedream。');
      return submit('image.batch', { imageConfig: { ...p, referenceImages: refs.map(id => source(state().assets.find(asset => asset.id === id))) }, productInfo: config.prompt, context: state().context, outputSpecs, ...(model ? { model: model.id, provider: model.provider } : {}) }, refs, referenceProduct(refs));
    }
    needModel('video');
    const model = models().find(item => item.id === config.modelId && item.kind === 'video' && item.configured);
    return submit('video.render', { video: { ...config.videoParameters, ...config, request: config.prompt }, mode: 'amazon', scenes: [], ...(model ? { model: model.id, provider: model.provider } : {}) }, refs, referenceProduct(refs));
  }

  function captureVideo() {
    const video = state().video ||= {};
    for (const [label, key] of [['目标平台', 'platform'], ['视频语言', 'language'], ['视频比例', 'ratio']]) {
      const element = root.querySelector(`.v-settings select[aria-label="${label}"]`);
      if (element) video[key] = key === 'ratio' ? element.value.split(/\s+/)[0] : element.value;
    }
    const duration = [...root.querySelectorAll?.('.v-settings .segment button.active') || []].map(element => element.dataset.value).find(value => /^\d+ 秒$/.test(value));
    if (duration) video.duration = Number.parseInt(duration);
    return video;
  }

  function saveVideoDraft(video) {
    state().videoProjects ||= [];
    let project = state().videoProjects.find(item => item.id === video.projectId);
    if (!project) { project = { id: 'vp-' + freshId(), name: (video.productName || video.productInfo?.split('\n')[0] || '视频') + ' · 草稿', status: '草稿', mode: video.mode || 'amazon', source: video.mode === 'remix' ? '参考爆款' : video.mode === 'talking' ? '数字人口播' : '商品素材', duration: String(video.duration || 25) + '秒' }; state().videoProjects.unshift(project); video.projectId = project.id; }
    project.video = structuredClone(video); project.script = structuredClone(state().script || []); project.productId = video.productId || null; project.mode = video.mode || 'amazon';
    project.projectImages = structuredClone(state().projectImages || []);
    project.projectAssets = structuredClone(state().projectAssets || []);
    project.videoVersions = structuredClone(state().videoVersions || []);
    controller.markDirty();
  }

  const videoDraftKeys = ['video', 'script', 'projectImages', 'projectAssets', 'videoVersions'];
  const videoSnapshot = () => Object.fromEntries(videoDraftKeys.map(key => [key, structuredClone(state()[key] || (key === 'video' ? {} : []))]));
  const hasVideoDraft = video => Boolean(video.projectId || video.productId || video.productInfo?.trim() || video.request?.trim() || video.script?.trim() || video.refUrl?.trim() || video.refAsset || video.avatarAssetId || video.resultAssetId || state().projectImages?.length || state().projectAssets?.length || state().script?.length);
  function resetVideoDraft(video, mode) {
    const settings = Object.fromEntries(['actorMode', 'modelId', 'planModelId', 'ratio', 'resolution', 'duration', 'platform', 'language', 'voice', 'shootingStyle'].filter(key => video[key] !== undefined).map(key => [key, video[key]]));
    state().video = { ...settings, mode, stage: 'draft', tab: 'script', refSource: '视频链接' };
    state().script = []; state().projectImages = []; state().projectAssets = []; state().videoVersions = []; state().videoTasksOpen = false;
  }
  function loadVideoProject(project) {
    state().video = { ...(project.video || {}), projectId: project.id, productId: project.productId || project.video?.productId || null, mode: project.mode || 'amazon', stage: project.status === '已完成' ? 'generated' : project.script?.length ? 'planned' : 'draft', tab: 'script', resultAssetId: project.resultAssetId };
    if (state().video.mode === 'talking') state().video.actorMode ||= 'authorized';
    state().projectImages = structuredClone(project.projectImages || []);
    state().projectAssets = structuredClone(project.projectAssets || []);
    state().videoVersions = structuredClone(project.videoVersions || []);
    state().script = structuredClone(project.script || []);
  }

  async function submitVideo(planning = false, scriptOnly = false, storyboardRevision) {
    const video = captureVideo();
    if (video.mode === 'talking') video.actorMode ||= 'auto';
    if (!video.productInfo?.trim() && !video.request?.trim() && !video.script?.trim()) throw new Error('请填写产品信息或视频创作要求。');
    needModel(planning ? 'text' : 'video');
    if (planning && video.planModelId && !models().some(model => model.kind === 'text' && model.configured && model.id === video.planModelId)) throw new Error('所选文字模型不可用，请重新选择或检查模型设置。');
    if (planning && !storyboardRevision && video.mode === 'remix' && !controller.capabilities.referenceVideoAnalysis) throw new Error('尚未配置参考视频分析模型；请配置视觉分析服务并上传本地参考视频。');
    if (!planning && video.mode === 'talking' && (video.actorMode || 'auto') === 'auto') {
      const selected = models().find(model => model.id === video.modelId && model.kind === 'video' && model.configured);
      if (!selected || selected.provider !== 'seedance' || !selected.capabilities?.nativeAudio) throw new Error('AI 自动选角口播需要支持原生声音的 Seedance 2.0 系列或 2.5，请切换视频模型。');
    }
    if (!planning && video.mode === 'talking' && video.actorMode === 'authorized') {
      const actors = controller.capabilities.actors || [];
      if (!controller.capabilities.digitalHuman || !actors.some(actor => actor.index === Number(video.avatar || 0))) {
        throw new Error(video.avatarAssetId ? '人物素材已保存；请先在方舟登记授权人物资产，并在工作室映射相应演员后生成。' : '尚未配置口播所需视频模型或授权演员，请先完成配置。');
      }
    }
    const refs = assetIds(state().projectImages || []);
    if (video.mode === 'remix' && video.refAsset && !refs.includes(video.refAsset)) refs.push(video.refAsset);
    if (!storyboardRevision && video.mode === 'remix' && !video.refAsset && !video.refUrl?.trim()) throw new Error('请选择或上传参考视频。');
    const scenes = structuredClone(state().script || []);
    if (!planning && video.mode === 'talking' && !scenes.length) scenes.push({ text: video.script || '', desc: video.request || video.productInfo || '', duration: video.duration || 5 });
    return submit(planning ? 'video.plan' : 'video.render', { video: structuredClone(video), mode: video.mode || 'amazon', scenes, scriptOnly, ...(storyboardRevision ? { storyboardRevision } : {}) }, refs, video.productId);
  }

  async function exportSelected(ids) {
    const selected = ids?.length ? ids : (state().selectedAssets?.length ? state().selectedAssets : state().assets.map(asset => asset.id));
    if (!selected.length) throw new Error('请先选择要下载的素材。');
    const result = await controller.request('exportFiles', { assetIds: selected });
    download(result.url, result.name);
    studio().toast('已开始下载。');
  }

  async function downloadImage(image, name) {
    const match = state().assets.find(asset => [asset.image, asset.url, asset.source].includes(image));
    if (match?.fileId) return exportSelected([match.id]);
    const url = studio().assetSrc(image);
    const response = await fetcher(url);
    if (!response.ok) throw new Error('图片文件读取失败。');
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    download(objectUrl, name || 'OLDA-排版示例.jpg');
    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
    studio().toast('已开始下载。');
  }

  function pickerProducts() {
    return [...(state().assetProducts || []), { id: 'unassigned', name: '未归类', sku: '', spec: '' }].map(product => ({
      ...product,
      materials: state().assets.filter(asset => asset.type === '图片' && (product.id === 'unassigned' ? !asset.productId : asset.productId === product.id)).map(asset => [source(asset), asset.name, asset.id]),
    }));
  }
  function pickerProduct() { return pickerProducts()[Number(state().pickerProduct) || 0] || { id: '', name: '', sku: '', spec: '', materials: [] }; }
  function dynamicProxy(getItems) { return new Proxy([], { get(_target, key) { const items = getItems(); const value = items[key]; return typeof value === 'function' ? value.bind(items) : value; } }); }

  function versionsModal(asset) {
    const versions = [...(asset?.versions || []), ...(asset ? [{ ...asset, current: true }] : [])];
    studio().openModal('素材版本', versions.length ? `<div class="grid two studio-version-history">${versions.map((version, index) => `<div>${scope.H.img(version.image || version.url, '', '版本 ' + (index + 1))}<p>v${index + 1}${version.current ? ' · 当前版本' : ''}</p><small>${escapeHtml(version.at || version.createdAt || '')}</small>${!version.current && version.fileId ? scope.H.btn('采用此版本', 'restore-asset-version', false, `data-id="${escapeHtml(asset.id)}" data-index="${index}"`) : ''}</div>`).join('')}</div>` : '<p>当前素材尚无版本记录。</p>');
  }

  function adoptVersion() {
    const config = state().imageStudio || {}, pending = config.pendingVersion;
    if (!pending) return;
    const original = state().assets.find(asset => asset.id === pending.id), edited = state().assets.find(asset => asset.id === pending.assetId);
    if (!original) throw new Error('原作品已不存在。');
    const previous = { image: original.image, url: original.url, fileId: original.fileId, source: original.source, mime: original.mime, size: original.size, bytes: original.bytes, width: original.width, height: original.height, at: new Date().toISOString() };
    original.versions = [...(original.versions || []), previous];
    original.image = pending.image; original.url = edited?.url || pending.image; original.source = original.url; original.fileId = pending.fileId || edited?.fileId;
    config.referenceImages = (config.referenceImages || []).map(reference => [previous.image, previous.url, previous.source].includes(reference) ? original.url : reference);
    if (edited) { original.size = edited.size; original.bytes = edited.bytes; original.mime = edited.mime; }
    config.pendingVersion = null;
    controller.markDirty(); studio().closeModal(); studio().render(); studio().toast('已采用新版本，原图已保留在版本记录中。');
  }

  async function saveEditor() {
    const asset = currentImage();
    if (!asset) throw new Error('请先选择真实图片作品。');
    const image = new Image(); image.src = source(asset.editorBase || asset); await image.decode();
    const canvas = realDocument.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
    const editor = state().editor || {}, displayed = root.querySelector('#image-canvas'), caption = root.querySelector('#canvas-caption');
    const rect = displayed?.getBoundingClientRect(), cap = caption?.getBoundingClientRect();
    const scale = rect?.width ? canvas.width / rect.width : 1;
    const x = cap && rect ? (cap.left - rect.left) * scale : canvas.width * .3;
    const y = cap && rect ? (cap.top - rect.top) * scale : canvas.height * .15;
    const overlay = { title: editor.title || '', subtitle: editor.subtitle || '', color: editor.color, size: Number(editor.size) || 34,
      position: { x: x / canvas.width, y: y / canvas.height } };
    context.fillStyle = editor.color || '#ffffff'; context.textBaseline = 'top'; context.font = `bold ${(Number(editor.size) || 34) * scale}px sans-serif`;
    context.fillText(editor.title || '', x, y, canvas.width - x);
    context.font = `${14 * scale}px sans-serif`; context.fillText(editor.subtitle || '', x, y + (Number(editor.size) || 34) * scale * 1.4, canvas.width - x);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('图片合成失败。')), 'image/png'));
    const uploaded = await uploadFile(new File([blob], asset.name.replace(/\.[^.]+$/, '') + '-编辑.png', { type: 'image/png' }), { productId: asset.productId, folderId: asset.folderId });
    await controller.adopt(uploaded);
    applyCanvasVersion(state(), asset, uploaded.asset, overlay);
    controller.markDirty(); studio().render(); studio().toast('图片版本已保存。');
  }

  async function upload(input) {
    const files = [...input.files || []], id = input.id, kind = input.dataset.kind;
    input.value = '';
    if (!files.length) return;
    if (id === 'file-upload' && kind === 'import-data') {
      let result;
      if (/\.zip$/i.test(files[0].name)) {
        const response = await fetcher('/api/oldaai/import', { method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: files[0] });
        const payload = await response.json(); if (!response.ok || payload.ok === false) throw new Error(payload.error?.message || payload.error || '备份导入失败。');
        result = payload.value || payload;
      } else {
        const parsed = JSON.parse(await files[0].text()); result = await controller.request('importData', { state: parsed.state || parsed });
      }
      await controller.adopt(result); studio().render(); studio().toast('数据已导入。'); return;
    }
    let count = 0;
    for (const file of files) {
      if (id === 'image-studio-upload') {
        if (!file.type.startsWith('image/')) throw new Error('商品参考图请选择图片文件。');
        if ((state().imageStudio?.referenceImages || []).length >= 4) throw new Error('商品参考图最多 4 张。');
      }
      if (id === 'composer-file-upload' && (state().composer?.referenceIds || []).length >= 12) throw new Error('最多引用 12 个参考素材。');
      if (kind === 'video-product' && !file.type.startsWith('image/')) throw new Error('商品参考素材请选择图片文件。');
      if (kind === 'video-reference' && !file.type.startsWith('video/')) throw new Error('参考视频请选择视频文件。');
      if (kind === 'logo' && !file.type.startsWith('image/')) throw new Error('品牌 Logo 请选择图片文件。');
      const productId = id === 'product-assets-file' ? uploadTarget || state().assetProductId : selectedProduct();
      const folderId = id === 'product-assets-file' && state().assetFolderFilter && !['all', 'none'].includes(state().assetFolderFilter) ? state().assetFolderFilter : undefined;
      const result = await uploadFile(file, { productId: productId === 'unassigned' ? undefined : productId, folderId });
      await controller.adopt(result);
      const asset = result.asset;
      if (id === 'image-studio-upload') { state().imageStudio ||= {}; state().imageStudio.referenceImages ||= []; state().imageStudio.referenceImages.push(source(asset)); }
      else if (id === 'composer-file-upload') { state().composer ||= {}; state().composer.referenceIds ||= []; state().composer.referenceIds.push(asset.id); }
      else if (kind === 'video-product') { state().projectImages ||= []; state().projectImages.push(source(asset)); }
      else if (kind === 'logo') {
        state().brand.logo = source(asset);
        const profile = state().brandProfiles?.find(brand => brand.name === state().brand.name); if (profile) profile.logo = source(asset);
      } else if (studio().route === 'video') {
        const video = state().video ||= {};
        if (video.mode === 'remix' && file.type.startsWith('video/')) video.refAsset = asset.id;
        else if (video.mode === 'talking') video.avatarAssetId = asset.id;
        else if (file.type.startsWith('image/')) { state().projectImages ||= []; state().projectImages.push(source(asset)); }
      }
      controller.markDirty(); count++;
    }
    studio().render(); studio().toast(`已上传 ${count} 个素材。`);
  }

  function attachViews() {
    scope.ViewActions['product-assets-catalog'] = button => action('product-assets-catalog', button);
    scope.ViewActions['product-assets-link'] = button => action('product-assets-link', button);
    scope.ViewInputHandlers['catalog-search'] = input => {
      const query = input.value.trim().toLowerCase();
      for (const row of root.querySelectorAll('[data-catalog-text]')) row.hidden = !row.dataset.catalogText.includes(query);
    };
    scope.ViewActions['video-tasks-toggle'] = () => action('video-tasks-toggle');
    scope.ViewActions['video-filter'] = button => action('video-filter', button);
    scope.ViewActions['video-script-rewrite'] = () => action('video-script-rewrite');
    scope.ViewActions['video-build-storyboard'] = () => action('video-build-storyboard');
    scope.ViewActions['video-revise'] = button => action('video-revise', button);
    scope.ViewActions['video-revise-submit'] = button => action('video-revise-submit', button);
    scope.ViewActions['composer-model'] = () => action('composer-model');
    scope.ViewActions['select-provider-model'] = button => action('select-provider-model', button);
    scope.ViewActions['restore-asset-version'] = button => action('restore-asset-version', button);
    scope.ViewActions['new-video'] = () => action('new-video');
    scope.ViewActions['video-mode'] = button => action('video-mode', button);
    const originalPicker = scope.Views['asset-picker'];
    const productButtons = product => pickerProducts().map((p, index) => {
      const preview = p.cover || p.materials[0]?.[0];
      return `<button data-action="library-product" data-index="${index}" class="${product.id === p.id ? 'active' : ''}">${preview ? scope.H.img(preview) : scope.H.icon('assets')}<span>${escapeHtml(p.name)}<small>${escapeHtml(p.sku || '')}</small></span></button>`;
    }).join('');
    scope.Views['asset-picker'] = () => {
      const product = pickerProduct();
      if (!product.materials.length) return `<section class="panel"><div class="section-head"><h3>选择素材</h3>${scope.H.btn('本地上传', 'upload')}</div><div class="lib-picker"><aside class="lib-product-list">${productButtons(product)}</aside><div class="empty">此产品暂无图片素材，请上传后继续。</div></div></section>`;
      state().pickerFocus = Math.min(Number(state().pickerFocus) || 0, product.materials.length - 1);
      state().pickerVersion = 1;
      if (!Array.isArray(state().pickerSelections)) state().pickerSelections = [];
      let markup = originalPicker();
      markup = markup.replace(/<div class="lib-product-list">[\s\S]*?<\/div>/, `<div class="lib-product-list">${productButtons(product)}</div>`);
      markup = markup.replace(/<dt>分辨率<\/dt><dd>2048 × 2048<\/dd>/g, '<dt>分辨率</dt><dd>原始文件</dd>').replace(/<dt>授权记录<\/dt><dd>示例已确认<\/dd>/g, '').replace(/<dt>使用记录<\/dt><dd>3 次<\/dd>/g, '');
      const material = product.materials[state().pickerFocus], asset = state().assets.find(item => item.id === material?.[2]);
      const versions = [...(asset?.versions || []), ...(asset ? [{ ...asset, current: true }] : [])];
      markup = markup.replace(/<div class="lib-version">[\s\S]*?<\/div>/, `<div class="lib-version">${versions.map((version, index) => `<button data-action="library-show-version">${scope.H.img(version.image || version.url, '', '版本预览')}<span>v${index + 1}${version.current ? ' 当前版本' : ''}</span></button>`).join('')}</div>`);
      return markup;
    };
    const originalEditor = scope.Views['image-results'];
    scope.Views['image-results'] = () => {
      const images = imageAssets(), selectedIndex = images.findIndex(asset => asset.id === state().editorAssetId);
      if (selectedIndex >= 0) state().editor.image = selectedIndex;
      const selected = images[Number(state().editor.image) || 0]; if (selected) state().projectName = selected.name;
      if (!images.length) return `<section class="panel empty"><p>请先生成或上传图片，再进行套图编辑。</p>${scope.H.route('商品图创作', 'images', true)}</section>`;
      state().editor.versions = (selected.versions || []).map(version => ({ title: version.editorOverlay?.title || version.title || '图片版本', image: state().editor.image }));
      const markup = originalEditor();
      return selected.editorBase ? markup.replace(/(<div class="canvas-wrap" id="image-canvas">)<img\b[^>]*>/, (_all, opening) => opening + scope.H.img(source(selected.editorBase), '', '可编辑原始底图')) : markup;
    };
    scope.Views['asset-export'] = () => {
      const assets = imageAssets(), index = Math.min(Number(state().exportImageIndex) || 0, assets.length - 1), selected = assets[index];
      if (!selected) return `<section class="panel empty"><p>暂无可导出的图片作品。</p>${scope.H.route('查看素材与作品', 'assets', true)}</section>`;
      return `<div class="library-view"><div class="lib-export"><section class="panel"><h3>作品素材 (${assets.length})</h3><div class="lib-export-gallery"><div class="lib-thumbs">${assets.map((asset, i) => `<button data-action="library-export-image" data-index="${i}" class="${index === i ? 'active' : ''}">${scope.H.img(source(asset), 'lib-image', asset.name)}</button>`).join('')}</div><div><div class="lib-main-preview">${scope.H.img(source(selected), 'lib-image', selected.name)}<span class="lib-image-count">${index + 1} / ${assets.length}</span></div><h3 style="margin-top:20px">版本记录</h3><div class="lib-flex">${[...(selected.versions || []), { ...selected, current: true }].map((version, i) => `<button class="lib-version-card" data-action="library-export-version" data-version="${i + 1}">${scope.H.img(version.image || version.url, 'lib-image')}<span>v${i + 1} ${version.current ? '当前版本' : ''}<small>${escapeHtml(version.at || version.createdAt || '')}</small></span></button>`).join('')}</div></div></div></section><aside class="panel"><h3>${scope.H.icon('download')} 导出设置</h3><p>${escapeHtml(selected.name)}</p><dl class="lib-detail-meta"><dt>文件格式</dt><dd>${escapeHtml(selected.mime || selected.type)}</dd><dt>文件大小</dt><dd>${((selected.size || selected.bytes || 0) / 1024 / 1024).toFixed(2)} MB</dd></dl><div class="toolbar">${scope.H.btn('下载当前作品', 'download', true, `data-asset="${escapeHtml(source(selected))}"`)}${scope.H.btn('导出所选/整套', 'export')}</div></aside></div></div>`;
    };
  }

  async function action(name, button) {
    if (name === 'product-assets-catalog') {
      const { products } = await controller.request('productCatalog');
      const body = `<div class="studio-catalog"><p class="muted small">基础资料由 ERP 维护。选择商品以关联或更新工作室资料快照；本地分组与已有素材保留。</p><label class="field">搜索商品<input type="search" data-input="catalog-search" placeholder="搜索名称或 SKU" aria-label="搜索 ERP 商品"></label><div class="studio-catalog-list">${products.length ? products.map(p=>`<button type="button" class="btn" data-action="product-assets-link" data-id="${escapeHtml(p.id)}" data-catalog-text="${escapeHtml((p.name+' '+(p.sku||'')).toLowerCase())}"><strong>${escapeHtml(p.name)}</strong><span class="muted">${escapeHtml(p.sku||'无 SKU')} · ${escapeHtml(p.status||'')}</span></button>`).join('') : '<p class="muted">ERP 暂无可关联商品，请先在 ERP 创建商品。</p>'}</div></div>`;
      controller.effect(()=>studio().openModal('ERP 商品库',body));
      return;
    }
    if (name === 'product-assets-link') {
      await controller.request('linkProduct', { id: button.dataset.id });
      state().assetFolderFilter = 'all'; state().selectedAssets = [];
      controller.effect(()=>{studio().closeModal();studio().navigate('assets');studio().toast('商品已关联，基础资料已从 ERP 读取');});
      return;
    }
    if (name === 'video-tasks-toggle' || name === 'video-filter') {
      if (name === 'video-filter') { state().videoFilter = button.dataset.value; controller.markDirty(); }
      const all = state().videoProjects || [], filter = state().videoFilter || '全部';
      const count = status => all.filter(project => project.status === status).length;
      const list = all.filter(project => filter === '全部' || project.status === filter);
      const body = `<div class="v-history-dialog"><div class="vf-filter">${['全部', '草稿', '生成中', '已完成'].map(value => `<button type="button" data-action="video-filter" data-value="${value}" class="${filter === value ? 'active' : ''}" aria-pressed="${filter === value}">${value}<span>${value === '全部' ? all.length : count(value)}</span></button>`).join('')}</div><div class="v-history-list">${list.length ? list.map(project => `<button type="button" class="v-task-row ${state().video?.projectId === project.id ? 'active' : ''}" data-action="video-project-open" data-id="${escapeHtml(project.id)}"><strong>${escapeHtml(project.name)}</strong><span class="badge">${escapeHtml(project.status)}</span><small>${escapeHtml(project.duration || '')} · ${escapeHtml(project.source || '')}</small><span class="v-task-go">打开</span></button>`).join('') : '<p class="small muted">暂无此类项目</p>'}</div></div>`;
      controller.effect(() => {
        const current = root.querySelector('.v-history-dialog');
        if (current && name === 'video-filter') {
          current.outerHTML = body;
          [...root.querySelectorAll('.v-history-dialog [data-action=video-filter]')].find(item => item.dataset.value === filter)?.focus();
        } else studio().openModal('历史项目', body);
      });
      return;
    }
    if (name === 'new-content') {
      studio().openModal('新建内容', `<p class="muted" style="margin-bottom:18px">选择一个创作方式，开始制作商品内容。</p><div class="grid two">${scope.H.route('单图与 A+ ' + scope.H.icon('arrow'), 'image-single')}${scope.H.btn('视频创作 ' + scope.H.icon('arrow'), 'new-video')}${scope.H.route('素材与作品 ' + scope.H.icon('arrow'), 'assets')}</div>`); return;
    }
    if (name === 'video-mode') {
      const mode = button.dataset.value;
      if (!['amazon', 'remix', 'talking'].includes(mode)) throw new Error('视频创作模式无效。');
      const video = captureVideo(), currentMode = video.mode || 'amazon';
      if (currentMode === mode) return;
      if (hasVideoDraft(video)) { saveVideoDraft(video); await controller.flush(); }
      const previousDraft = videoSnapshot();
      controller.effect(() => modeDrafts.set(currentMode, previousDraft));
      const target = modeDrafts.get(mode);
      const project = target?.video.projectId && state().videoProjects?.find(item => item.id === target.video.projectId);
      if (project) loadVideoProject(project);
      else if (target) for (const key of videoDraftKeys) state()[key] = structuredClone(target[key]);
      else resetVideoDraft(video, mode);
      scope.ViewActions?.['video-editor-reset']?.();
      controller.markDirty(); studio().render(); return;
    }
    if (name === 'new-video') {
      const video = captureVideo(), mode = video.mode || 'amazon';
      if (hasVideoDraft(video)) { saveVideoDraft(video); await controller.flush(); }
      resetVideoDraft(video, mode);
      const clearedDraft = videoSnapshot();
      controller.effect(() => modeDrafts.set(mode, clearedDraft));
      scope.ViewActions?.['video-editor-reset']?.();
      controller.markDirty(); studio().navigate('video'); return;
    }
    if (name === 'composer-model') {
      const kind = state().composer?.type === '图片生成' ? 'image' : 'video';
      const available = models().filter(model => model.kind === kind && model.configured);
      if (!available.length) throw new Error('此类型尚未配置可用模型。');
      studio().openModal('选择模型', `<div class="is-history">${available.map(model => `<button type="button" data-action="select-provider-model" data-id="${escapeHtml(model.id)}"><span><strong>${escapeHtml(model.provider)} · ${escapeHtml(model.id)}</strong><small>已配置，账户能力以实际调用为准${model.capabilities?.productReference === false ? '；不支持商品参考图' : ''}</small></span></button>`).join('')}</div>`); return;
    }
    if (name === 'select-provider-model') { state().composer.modelId = button.dataset.id; controller.markDirty(); studio().closeModal(); studio().render(); return; }
    if (name === 'settings' || name === 'demo-info') {
      const entries = models().map(model => `<p>${escapeHtml(model.provider)} · ${escapeHtml(model.id)}：${model.configured ? '已配置，账户能力以实际调用为准' : '未配置'}</p>`).join('');
      const backup = controller.settings.lastImportBackup;
      studio().openModal('内容工作室 · 插件设置', `<div class="panel"><h3>本地数据</h3><p class="muted small">资料、文件与任务保存在本机，重启后可恢复。</p><p class="small">${escapeHtml(controller.settings.storageDir || '')}</p><div class="toolbar">${scope.H.btn('导出完整备份', 'export-data')}${scope.H.btn('导入数据', 'import-data')}${backup?.url ? `<a class="btn" href="${escapeHtml(backup.url)}" download="${escapeHtml(backup.name)}">下载导入前备份</a>` : ''}</div></div><div class="panel" style="margin-top:12px"><h3>生成服务</h3>${entries || '<p>尚未配置生成服务。</p>'}<p class="muted small">在插件 Host 配置中设置环境变量名；密钥保留在本机 Host。</p><p class="muted small">独立音频生成后续接入。口播演员需配置已授权的人物资产映射。</p></div>`);
      return;
    }
    if (['reset-data', 'confirm-reset'].includes(name)) throw new Error('正式工作室不恢复演示数据；可通过导入完整备份恢复资料。');
    if (['export-data', 'download-json'].includes(name)) { const result = await controller.request('exportBackup'); download(result.url, result.name); studio().toast('已开始下载完整备份。'); return; }
    if (['export-image', 'export-html', 'library-save-work'].includes(name)) return exportSelected(name === 'export-image' && currentImage() ? [currentImage().id] : undefined);
    if (name === 'is-image-download-selected') return exportSelected(state().imageStudio?.selectedImages || []);
    if (name === 'image-studio-save-example') {
      const response = await fetcher(studio().assetSrc('bottle-scene'));
      if (!response.ok) throw new Error('示例文件读取失败。');
      const blob = await response.blob();
      const result = await uploadFile(new File([blob], 'OLDA-排版示例.jpg', { type: blob.type || 'image/jpeg' }));
      await controller.adopt(result);
      const asset = state().assets.find(item => item.id === result.asset.id); if (asset) asset.origin = 'prototype-example';
      controller.markDirty(); studio().toast('排版示例已作为素材保存。'); return;
    }
    if (name === 'image-studio-edit') {
      const task = state().tasks.find(item => item.id === button.dataset.id), output = task?.outputs?.[Number(button.dataset.index) || 0];
      const asset = state().assets.find(item => item.id === output?.assetId || (output?.image && item.image === output.image)) || currentImage();
      if (!asset) throw new Error('请先生成真实图片再编辑。');
      state().editorAssetId = asset.id; state().editor.image = Math.max(0, imageAssets().indexOf(asset));
      Object.assign(state().editor, { title: '', subtitle: '', position: undefined }, asset.editorOverlay || {});
      controller.markDirty(); studio().navigate('image-results'); return;
    }
    if (name === 'is-image-open') {
      const asset = state().assets.find(item => item.id === button.dataset.id); if (!asset) throw new Error('图片已不存在。');
      studio().openModal(asset.name, `<div class="is-image-modal">${scope.H.img(source(asset), '', asset.name)}<dl class="is-detail-meta"><dt>文件</dt><dd>${escapeHtml(asset.name)}</dd><dt>类型</dt><dd>${escapeHtml(asset.mime || asset.type)}</dd><dt>分辨率</dt><dd>${asset.width && asset.height ? `${asset.width} × ${asset.height}` : '原始文件'}</dd><dt>批次</dt><dd>${escapeHtml(asset.taskId || '本地上传')}</dd><dt>状态</dt><dd>${escapeHtml(asset.status || '已完成')}</dd></dl></div>`); return;
    }
    if (name === 'product-assets-download') return exportSelected([button.dataset.id]);
    if (name === 'product-assets-export') {
      const current = state(), folder = current.assetFolderFilter || 'all', query = String(current.assetProductQuery || '').toLowerCase();
      const all = current.assets.filter(asset => current.assetProductId === 'unassigned' ? !asset.productId : asset.productId === current.assetProductId)
        .filter(asset => folder === 'all' || (folder === 'none' ? !asset.folderId : asset.folderId === folder))
        .filter(asset => String(asset.name).toLowerCase().includes(query))
        .filter(asset => !current.assetProductType || current.assetProductType === '全部类型' || asset.type === current.assetProductType)
        .filter(asset => !current.assetProductStatus || current.assetProductStatus === '全部状态' || asset.status === current.assetProductStatus);
      const ids = state().selectedAssets?.filter(id => all.some(asset => asset.id === id)); return exportSelected(ids?.length ? ids : all.map(asset => asset.id));
    }
    if (name === 'cancel-task' || name === 'retry-task') { await controller.request('taskAction', { taskId: button.dataset.id, action: name === 'cancel-task' ? 'cancel' : 'retry' }); studio().render(); studio().toast(name === 'cancel-task' ? '取消请求已提交。' : '失败项已提交重试。'); return; }
    if (name === 'video-plan' || name === 'video-script-rewrite') return submitVideo(true, true);
    if (name === 'video-build-storyboard') {
      if (!state().video?.script?.trim()) throw new Error('请先生成或填写脚本，确认后再生成分镜。');
      return submitVideo(true);
    }
    if (name === 'optimize-script') return submitVideo(true);
    if (name === 'video-revise' || name === 'video-revise-submit') {
      const index = button.dataset.index === undefined ? undefined : Number(button.dataset.index);
      if (!state().script?.length || (index !== undefined && (!Number.isInteger(index) || !state().script[index]))) throw new Error(videoCopy.noShot);
      if (name === 'video-revise') {
        const title = index === undefined ? videoCopy.reviseAll : videoCopy.reviseShot + ' ' + (index + 1);
        const body = `<p class="small muted">${escapeHtml(videoCopy.revisionHint)}</p><label class="field"><span>${escapeHtml(videoCopy.feedback)}</span><textarea rows="5" maxlength="3000" data-storyboard-feedback aria-label="${escapeHtml(videoCopy.feedback)}" placeholder="${escapeHtml(videoCopy.feedbackExample)}"></textarea></label><div class="bottom-actions">${scope.H.btn(videoCopy.applyFeedback, 'video-revise-submit', true, index === undefined ? '' : `data-index="${index}"`)}</div>`;
        controller.effect(() => { studio().openModal(title, body); root.querySelector('[data-storyboard-feedback]')?.focus(); });
        return;
      }
      const feedback = root.querySelector('[data-storyboard-feedback]')?.value.trim();
      if (!feedback || feedback.length > 3000) throw new Error(videoCopy.feedbackRequired);
      const result = await submitVideo(true, false, { feedback, ...(index === undefined ? {} : { shotIndex: index }) });
      controller.effect(() => studio().closeModal());
      return result;
    }
    if (name === 'video-project-open') {
      const project = (state().videoProjects || []).find(item => item.id === button.dataset.id); if (!project) throw new Error('视频项目已不存在。');
      loadVideoProject(project); controller.markDirty(); studio().closeModal(); studio().render(); studio().toast('已载入项目：' + project.name); return;
    }
    if (name === 'video-avatar') { state().video ||= {}; state().video.avatar = Number(button.dataset.index); state().video.actorMode = 'authorized'; delete state().video.avatarAssetId; controller.markDirty(); studio().render(); return; }
    if (name === 'video-save-draft') {
      saveVideoDraft(captureVideo());
      studio().render(); studio().toast('草稿已保存。'); return;
    }
    if (name === 'video-script-ai') return submitVideo(true, true);
    if (name === 'video-generate') return submitVideo(false);
    if (name === 'play-video') { const video = root.querySelector('video[data-real-video]'); if (!video) throw new Error('当前还没有可播放的成片。'); if (video.paused) await video.play(); else video.pause(); return; }
    if (name === 'video-download') { const video = state().video || {}, project = state().videoProjects?.find(p => p.id === video.projectId); const id = video.resultAssetId || project?.resultAssetId; if (!id) throw new Error('当前项目尚未生成真实视频文件。'); return exportSelected([id]); }
    if (name === 'export-video') { studio().downloadText('OLDA-视频方案.json', JSON.stringify({ video: state().video, scenes: state().script, versions: state().videoVersions || [] }, null, 2)); studio().toast('视频方案已导出。'); return; }
    if (name === 'is-image-regen') {
      needModel('image', 'editing');
      const asset = state().assets.find(item => item.id === button.dataset.id);
      if (!asset?.fileId) throw new Error('请选择真实图片文件。');
      const prompt = root.querySelector('[name="imageEditPrompt"]')?.value?.trim(); if (!prompt) throw new Error('请输入修改要求。');
      const result = await submit('image.edit', { assetId: asset.id, prompt }, [asset.id], asset.productId);
      studio().closeModal(); return result;
    }
    if (name === 'is-image-adopt-version') return adoptVersion();
    if (name === 'is-image-keep-version') { state().imageStudio.pendingVersion = null; controller.markDirty(); studio().closeModal(); studio().toast('已保留原版本。'); return; }
    if (name === 'save-editor') return saveEditor();
    if (name === 'restore-asset-version') {
      const asset = state().assets.find(item => item.id === button.dataset.id), version = asset?.versions?.[Number(button.dataset.index)];
      if (!version?.fileId) throw new Error('此历史版本缺少原文件。');
      const current = { name: asset.name, image: asset.image, url: asset.url, source: asset.source, fileId: asset.fileId, mime: asset.mime, size: asset.size, bytes: asset.bytes, width: asset.width, height: asset.height, editorBase: asset.editorBase, editorOverlay: asset.editorOverlay, at: new Date().toISOString() };
      asset.versions.push(current);
      const previousUrls = [asset.image, asset.url, asset.source];
      asset.fileId = version.fileId; asset.image = version.image || version.url || `/api/oldaai/file?id=${encodeURIComponent(version.fileId)}`; asset.url = version.url || asset.image; asset.source = asset.url;
      for (const key of ['mime', 'size', 'bytes', 'width', 'height']) if (version[key] !== undefined) asset[key] = version[key];
      if (version.name) asset.name = version.name;
      for (const key of ['editorBase', 'editorOverlay']) { if (version[key]) asset[key] = structuredClone(version[key]); else delete asset[key]; }
      if (currentImage()?.id === asset.id) { state().editor ||= { image: 0 }; Object.assign(state().editor, { title: '', subtitle: '', position: undefined }, asset.editorOverlay || {}); }
      if (state().imageStudio) state().imageStudio.referenceImages = (state().imageStudio.referenceImages || []).map(reference => previousUrls.includes(reference) ? asset.url : reference);
      controller.markDirty(); studio().closeModal(); studio().render(); studio().toast('已采用历史版本，替换前文件仍保留在版本记录中。'); return;
    }
    if (name === 'edit-image') {
      const index = Number(button.dataset.index), asset = imageAssets()[index]; if (!asset) throw new Error('图片已不存在。');
      state().editor.image = index; state().editorAssetId = asset.id;
      Object.assign(state().editor, { title: '', subtitle: '', position: undefined }, asset.editorOverlay || {});
      controller.markDirty(); studio().render(); return;
    }
    if (name === 'restore-editor') { versionsModal(currentImage()); return; }
    if (name === 'review') { state().projectApproved = false; state().reviewRequestedAt = new Date().toISOString(); controller.markDirty(); studio().toast('作品已标记为待审核。'); return; }
    if (name === 'library-show-version' || name === 'library-picker-version') { const material = pickerProduct().materials[Number(state().pickerFocus) || 0]; versionsModal(state().assets.find(asset => asset.id === material?.[2])); return; }
    if (name === 'library-export-version') { versionsModal(imageAssets()[Number(state().exportImageIndex) || 0]); return; }
    if (name === 'library-add-project') {
      const materials = pickerProduct().materials, selected = (state().pickerSelections || []).map(index => materials[index]).filter(Boolean);
      if (!selected.length) throw new Error('请先选择素材。');
      const destination = state().returnRoute || 'images';
      if (destination === 'images' && selected.length > 4) throw new Error('商品图创作最多引用 4 张商品参考图。');
      state().projectAssets = selected.map(item => item[2]); state().projectImages = selected.map(item => item[0]);
      if (destination === 'images') studio().setImageStudioReferences(state().projectImages);
      controller.markDirty(); studio().navigate(destination); studio().toast(`${selected.length} 个素材已添加到当前项目。`); return;
    }
    if (name === 'product-assets-pick-files') { uploadTarget = root.querySelector('[name="assetProductTarget"]')?.value; studio().closeModal(); root.getElementById('product-assets-file')?.click(); return; }
    throw new Error('此操作尚未接入。');
  }

  function afterRender() {
    const caption = root.querySelector('#canvas-caption'), position = state().editor?.position;
    if (caption && position && Number.isFinite(position.x) && Number.isFinite(position.y)) { caption.style.left = position.x * 100 + '%'; caption.style.top = position.y * 100 + '%'; caption.style.right = 'auto'; }
    const badge = root.querySelector('.demo-badge'); if (badge) badge.textContent = '工作室状态';
    const label = root.querySelector('.prototype-page strong'); if (label) label.textContent = 'OLDAAI 内容工作室';
    const model = root.querySelector('.is-model>span:last-child'); if (model) model.textContent = models().some(item => item.provider === 'seedream' && item.configured) ? 'Seedream' : '待配置';
    const footer = root.querySelector('.is-create-footer>div>span:last-child'); if (footer) footer.textContent = '任务由本机工作室后台管理';
    const modelButton = root.querySelector('.composer-model');
    if (modelButton) {
      const kind = state().composer?.type === '图片生成' ? 'image' : state().composer?.type === '音频生成' ? 'audio' : 'video';
      const available = models().filter(model => model.kind === kind && model.configured);
      const selected = available.find(model => model.id === state().composer?.modelId) || available[0];
      modelButton.disabled = !selected; modelButton.setAttribute('aria-label', selected ? '选择模型' : '尚未配置模型'); modelButton.title = selected ? '选择已配置模型' : '请先配置生成服务';
      const text = modelButton.querySelector('span'); if (text) text.textContent = selected?.id || (kind === 'audio' ? '独立音频 · 后续接入' : '选择模型 · 待配置');
    }
    const video = state().video || {};
    for (const [labelText, key] of [['目标平台', 'platform'], ['视频语言', 'language'], ['视频比例', 'ratio']]) {
      const select = root.querySelector(`.v-settings select[aria-label="${labelText}"]`);
      if (select && video[key]) select.value = key === 'ratio' ? [...select.options].find(option => option.value.split(/\s+/)[0] === video[key])?.value || video[key] : video[key];
    }
    const resultNote = root.querySelector('.v-result>p'); if (resultNote) resultNote.textContent = '成片文件保存在「素材与作品」，可预览和下载。';
    const planBadge = root.querySelector('.v-plan .section-head .badge');
    if (planBadge) { const scenes = state().script || [], seconds = scenes.reduce((sum, scene) => sum + (Number(scene.duration) || 0), 0); planBadge.textContent = `${seconds || video.duration || 0} 秒 · ${scenes.length} 个镜头`; }
    const editNote = root.querySelector('.is-image-modal>p.muted'); if (editNote && editNote.textContent.startsWith('演示：')) editNote.textContent = '只编辑当前图片；新版本完成后可对比并决定是否采用。';
    const avatars = root.querySelector('.avatar-grid');
    if (avatars && !avatars.parentElement.querySelector('[data-avatar-service-note]')) {
      const actors = controller.capabilities.actors || [];
      for (const button of avatars.querySelectorAll('button')) {
        const actor = actors.find(item => item.index === Number(button.dataset.index));
        if (actor) { const name = button.querySelector('span'); if (name) name.textContent = actor.name; button.title = '已配置授权人物资产，效果以实际调用为准'; }
        else button.title = '此演员尚未映射已授权的人物资产';
      }
      const note = realDocument.createElement('p'); note.dataset.avatarServiceNote = ''; note.className = 'small muted'; note.textContent = controller.capabilities.digitalHuman ? '使用已登记的授权人物资产；逐字口型效果以实际生成结果为准。' : '演员卡片为形象示意；在方舟登记授权人物资产并映射后可生成口播。'; avatars.after(note);
    }
    const importInput = root.getElementById('file-upload'); if (importInput?.dataset.kind === 'import-data') importInput.accept = '.json,.zip';
    const pending = state().imageStudio?.pendingVersion;
    if (pending && shownPendingVersion !== pending.assetId) {
      shownPendingVersion = pending.assetId;
      const asset = state().assets.find(item => item.id === pending.id);
      if (asset && studio().route === 'images') studio().openModal('新版本预览', `<div class="is-image-compare"><div><p>原图</p>${scope.H.img(asset.image, '', '原图')}</div><div><p>新版本</p>${scope.H.img(pending.image, '', '新版本')}</div></div>${scope.H.btn('保留原版本', 'is-image-keep-version')}${scope.H.btn('采用新版本', 'is-image-adopt-version', true)}`);
    }
  }

  function videoPreview() {
    const video = state().video || {}, project = state().videoProjects?.find(item => item.id === video.projectId);
    const asset = state().assets.find(item => item.id === (video.resultAssetId || project?.resultAssetId));
    return asset?.fileId ? `<div class="video-preview" id="video-preview"><video data-real-video controls preload="metadata" style="width:100%;max-height:650px;background:#142031" src="${escapeHtml(source(asset))}"${asset.thumbnailUrl ? ` poster="${escapeHtml(asset.thumbnailUrl)}"` : ''}></video></div>` : '<div class="v-guide"><p>当前项目尚无可播放的视频文件。</p></div>';
  }

  return {
    planningModelSelector: () => {
      const id = state().video?.planModelId || '';
      const available = models().filter(model => model.kind === 'text');
      const missing = id && !available.some(model => model.id === id);
      return `<label class="v-planning-model"><span>文字模型</span><select aria-label="脚本与分镜模型" data-input="video-plan-model"><option value="">跟随设置默认模型</option>${missing ? `<option value="${escapeHtml(id)}" selected disabled>所选模型已不可用</option>` : ''}${available.map(model => `<option value="${escapeHtml(model.id)}"${id === model.id ? ' selected' : ''}${model.configured ? '' : ' disabled'}>${escapeHtml(model.name || model.id)}</option>`).join('')}</select></label>`;
    },
    root, scope, action, upload, afterRender, videoPreview, attachViews, submitImages, submitComposer,
    pickerProducts, pickerProduct, captureVideo,
    recentWorks: () => {
      const assets = state().assets.filter(asset => asset.fileId).slice(0, 3);
      const review = state().assets.filter(asset => asset.status === '待审核').length;
      const unfinished = (state().videoProjects || []).filter(project => project.status === '草稿').length;
      return `<section class="recent-section"><div class="section-head"><h2>最近的作品</h2>${scope.H.route('查看全部 ' + scope.H.icon('chevron'), 'assets')}</div><div class="grid three">${assets.length ? assets.map(asset => `<article class="recent-card">${asset.type === '图片' ? scope.H.img(source(asset), '', asset.name) : `<div class="lib-brand-mark">${scope.H.icon(asset.type === '视频' ? 'video' : 'book')}</div>`}<div><button class="link-button" data-route="assets"><h3>${escapeHtml(asset.name)}</h3></button><span class="badge">${escapeHtml(asset.type)}</span><p>${asset.createdAt ? escapeHtml(new Date(asset.createdAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })) : ''}</p></div></article>`).join('') : '<p class="muted small">暂无作品，上传素材或开始创作后会显示在这里。</p>'}</div></section><div class="assistant-strip"><span class="assistant-avatar">${scope.H.icon('user')}</span><strong>OLDA AI 助手</strong><span class="muted">${review} 个作品待审核，${unfinished} 个视频草稿待继续。</span></div>`;
    },
    pickerProductProxy: () => dynamicProxy(pickerProducts),
    editorImageProxy: samples => dynamicProxy(() => imageAssets().length ? imageAssets().map(source) : samples),
    submitLegacy: button => {
      if (studio().route === 'video') return submitVideo(false);
      if (studio().route === 'image-results') { const asset = currentImage(); if (!asset) throw new Error('请先选择图片作品。'); return submit('image.edit', { assetId: asset.id, prompt: root.querySelector('[name="editPrompt"]')?.value || '保留商品外观，优化背景光影。' }, [asset.id], asset.productId); }
      return submitImages(state().imageStudio || {}, state().context);
    },
    exportSelection: () => exportSelected(), downloadImage,
    openExport: () => studio().openModal('导出作品', `<p class="muted small">下载当前所选文件；多文件由工作室打包为 ZIP。</p><div class="toolbar">${scope.H.btn('导出所选/整套文件', 'export-html', true)}${scope.H.btn('导出完整备份', 'export-data')}</div>`),
    updateTaskBanner: () => {
      const element = root.getElementById('task-banner'); if (!element) return;
      const latest = state().tasks[0];
      const task = state().tasks.find(item => ['生成中', '等待中'].includes(item.status)) || (latest && ['失败', '部分失败'].includes(latest.status) ? latest : undefined);
      const failed = task && ['失败', '部分失败'].includes(task.status);
      const detail = task?.error?.message || task?.error || task?.items?.find(item => item.error)?.error?.message || task?.composition?.error?.message || task?.status;
      const phases = { queued: '等待', processing: '处理中', submitting: '提交中', upstream: '供应商生成中', downloading: '下载中', composing: '合成中', preflight: '准备检查', 'composition-failed': '合成失败', 'restore-review': '待核对' };
      const phaseLabel = Object.hasOwn(phases, task?.phase) ? phases[task.phase] : task?.status;
      element.innerHTML = task ? `<div class="task-running" data-state="${failed?'failed':'running'}" role="${failed?'alert':'status'}">${scope.H.icon(failed ? 'info' : 'refresh')}<strong>${escapeHtml(task.title)}</strong><span class="muted">${escapeHtml(failed ? detail : phaseLabel)}</span>${Number.isFinite(task.progress) ? `<div class="progress-bar"><span style="width:${Math.max(0, Math.min(100, task.progress))}%"></span></div><span>${task.progress}%</span>` : ''}${scope.H.btn(failed ? '重试失败项' : '取消任务', failed ? 'retry-task' : 'cancel-task', false, `data-id="${escapeHtml(task.id)}"`)}</div>` : '';
    },
  };
}
