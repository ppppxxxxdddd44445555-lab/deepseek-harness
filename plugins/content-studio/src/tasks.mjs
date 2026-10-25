import { randomUUID, createHash } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { StudioError } from './storage.mjs';
import { validateStoryboardRevision, checkStoryboardRevision } from './storyboard-revision.mjs';

const TERMINAL = new Set(['已完成', '部分失败', '失败', '已取消']);
const KINDS = new Set(['audio.generate', 'image.batch', 'image.edit', 'video.plan', 'video.render', 'video.remix', 'video.avatar']);
const clone = value => structuredClone(value);
const fileUrl = id => `/api/oldaai/file?id=${encodeURIComponent(id)}`;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const requestFingerprint = request => createHash('sha256').update(JSON.stringify(canonical({ kind: request.kind, productId: request.productId || null,
  title: request.title || null, params: request.params || {}, referenceAssetIds: request.referenceAssetIds || [] }))).digest('hex');

export function validateTaskRecord(task) {
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const id = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
  const fail = () => { throw new StudioError('invalid-task-record', '生成任务记录格式无效，未载入不完整的任务。'); };
  if (!object(task) || !id(task.id) || !id(task.requestId) || !KINDS.has(task.kind) ||
    !['等待中', '生成中', ...TERMINAL].includes(task.status) || !Array.isArray(task.items) || task.items.length < 1 || task.items.length > 64 ||
    !object(task.snapshot) || !object(task.snapshot.params) || !Array.isArray(task.snapshot.referenceFiles)) fail();
  if (task.composition !== undefined) {
    if (!object(task.composition)) fail();
    for (const key of ['audioFileId', 'finalFileId', 'finalAssetId']) if (task.composition[key] !== undefined && !id(task.composition[key])) fail();
    for (const key of ['dialogue', 'speechPending']) if (task.composition[key] !== undefined && typeof task.composition[key] !== 'boolean') fail();
    if (task.composition.narration !== undefined && typeof task.composition.narration !== 'string') fail();
    if (task.composition.audioSegments !== undefined && (!Array.isArray(task.composition.audioSegments) || task.composition.audioSegments.length > 64 || task.composition.audioSegments.some(segment => !object(segment) ||
      typeof segment.text !== 'string' || !Number.isFinite(segment.start) || segment.start < 0 || !Number.isFinite(segment.duration) || segment.duration <= 0 ||
      (segment.audioFileId !== undefined && !id(segment.audioFileId)) || (segment.speechPending !== undefined && typeof segment.speechPending !== 'boolean')))) fail();
  }
  const ids = new Set();
  for (const item of task.items) {
    if (!object(item) || !id(item.id) || ids.has(item.id) || !Number.isInteger(item.index) || item.index < 0 ||
      !['queued', 'running', 'succeeded', 'failed', 'cancelled'].includes(item.state) || !Array.isArray(item.outputs) ||
      !object(item.spec) || !Number.isInteger(item.attempts) || item.attempts < 0 ||
      (item.providerJobId !== undefined && !id(item.providerJobId))) fail();
    if (item.outputs.length > 1 || item.outputs.some(output => !object(output) || !id(output.fileId))) fail();
    if (item.narrationFileId !== undefined && !id(item.narrationFileId)) fail();
    if (item.speechPending !== undefined && typeof item.speechPending !== 'boolean') fail();
    if (item.resultDescriptor && (!object(item.resultDescriptor) || !['minimax', 'seedance', 'seedream', 'aliyun'].includes(item.resultDescriptor.provider) ||
      !Array.isArray(item.resultDescriptor.outputs) || item.resultDescriptor.outputs.length !== 1 || !item.resultDescriptor.outputs.every(output => object(output) && typeof output.url === 'string'))) fail();
    ids.add(item.id);
  }
  for (const ref of task.snapshot.referenceFiles) if (!object(ref) || !id(ref.fileId) || typeof ref.mime !== 'string') fail();
  return task;
}

function abortable(promise, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
    Promise.resolve(promise).then(value => { signal.removeEventListener('abort', abort); resolve(value); }, error => {
      signal.removeEventListener('abort', abort); reject(error);
    });
  });
}
function sleep(ms, signal) { return delay(ms, undefined, { signal }); }
function userError(error) {
  const message = error?.publicMessage || (error?.name === 'ProviderError' ? error.message : '任务未完成，请检查输入、模型配置或供应商任务记录。');
  return { code: /^[A-Za-z0-9_/-]{1,90}$/.test(error?.code || '') ? error.code : 'task-failed',
    message: String(message).slice(0, 1000), ambiguous: error?.ambiguous === true };
}
function mediaSignature(bytes, mime) {
  const data = Buffer.from(bytes);
  if (mime === 'image/png') return data.length > 32 && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) && data.subarray(-8, -4).toString('ascii') === 'IEND';
  if (mime === 'image/jpeg') return data.length > 10 && data[0] === 255 && data[1] === 216 && data.at(-2) === 255 && data.at(-1) === 217;
  if (mime === 'image/webp') return data.length > 16 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
  if (mime === 'image/gif') return data.length > 16 && /^GIF8[79]a$/.test(data.toString('ascii', 0, 6));
  if (mime === 'video/mp4') return data.length > 12 && data.toString('ascii', 4, 8) === 'ftyp';
  if (mime === 'audio/mpeg') return data.length > 4 && (data.toString('ascii', 0, 3) === 'ID3' || (data[0] === 255 && (data[1] & 224) === 224));
  if (mime === 'audio/wav') return data.length > 16 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WAVE';
  return false;
}

export class TaskEngine {
  constructor({ store, providers, pollIntervalMs = 3000, concurrency = 2, renderer } = {}) {
    this.store = store; this.providers = providers; this.pollIntervalMs = pollIntervalMs;
    this.concurrency = Math.max(1, Math.min(4, concurrency)); this.renderer = renderer;
    this.active = new Map(); this.started = false; this.closed = false;
  }
  list() { return this.store.db.prepare('SELECT payload FROM tasks ORDER BY updated_at DESC,id DESC').all().map(row => this.#project(validateTaskRecord(JSON.parse(row.payload)))); }
  get(id) {
    const row = this.store.db.prepare('SELECT payload FROM tasks WHERE id=?').get(String(id));
    if (!row) throw new StudioError('task-not-found', '找不到该生成任务。');
    return this.#project(validateTaskRecord(JSON.parse(row.payload)));
  }
  #project(task) {
    task.context = clone(task.snapshot.context || {});
    if (task.kind.startsWith('image')) {
      task.origin = 'image-studio';
      task.imageConfig = { referenceImages: [], resolution: '2K', language: '英文', ...clone(task.snapshot.params.imageConfig || {}) };
    }
    task.outputs = task.composition ? (task.composition.finalFileId ? [{ fileId: task.composition.finalFileId,
      assetId: task.composition.finalAssetId, url: fileUrl(task.composition.finalFileId) }] : []) : task.items.flatMap(item => item.outputs.map(output => ({
      ...output, label: item.label, ratio: item.spec.ratio || task.imageConfig?.ratio || '1:1',
      image: task.kind.startsWith('image') ? fileUrl(output.fileId) : '', url: fileUrl(output.fileId)
    })));
    return task;
  }
  #save(task) {
    task.updatedAt = new Date().toISOString();
    this.#project(task);
    this.store.db.prepare('INSERT INTO tasks(id,idempotency_key,payload,updated_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at')
      .run(task.id, task.requestId, JSON.stringify(task), task.updatedAt);
  }
  start() {
    if (this.started || this.closed) return;
    this.started = true;
    for (const task of this.list()) {
      if (TERMINAL.has(task.status)) continue;
      if (task.composition?.speechPending || task.composition?.audioSegments?.some(segment => segment.speechPending) || task.items.some(item => item.speechPending)) {
        task.status = '失败'; task.phase = 'preflight';
        task.composition.error = { code: 'submission-unknown', message: '上次配音请求结果不明，请先核对 MiniMax 用量与记录，再决定是否创建新任务。', ambiguous: true };
        this.#save(task); this.#projectTask(task); continue;
      }
      for (const item of task.items) {
        if (item.state === 'running' && !item.providerJobId && !item.resultDescriptor) {
          item.state = 'failed'; item.error = { code: 'submission-unknown', message: '上次提交结果不明，请先核对供应商记录，再决定是否重试。', ambiguous: true };
        }
      }
      task.status = '等待中'; this.#save(task);
    }
    this.#wake();
  }
  submit(request = {}) {
    if (this.closed) throw new StudioError('closed', '任务执行器已经关闭。');
    this.start();
    if (!KINDS.has(request.kind)) throw new StudioError('invalid-task-kind', '不支持该创作类型。');
    if (typeof request.requestId !== 'string' || request.requestId.length < 1 || request.requestId.length > 150) throw new StudioError('invalid-request-id', '任务缺少有效的请求标识。');
    if (request.params !== undefined && (!request.params || typeof request.params !== 'object' || Array.isArray(request.params))) throw new StudioError('invalid-task-params', '生成参数必须为对象。');
    if (request.referenceAssetIds !== undefined && (!Array.isArray(request.referenceAssetIds) || request.referenceAssetIds.some(id => typeof id !== 'string' || !id || id.length > 200))) throw new StudioError('invalid-references', '参考素材必须为有效的素材 ID 列表。');
    const fingerprint = requestFingerprint(request);
    const existing = this.store.db.prepare('SELECT payload FROM tasks WHERE idempotency_key=?').get(request.requestId);
    if (existing) {
      const previous = JSON.parse(existing.payload);
      if (previous.requestFingerprint && previous.requestFingerprint !== fingerprint) throw new StudioError('request-id-conflict', '同一请求标识已用于不同内容，请重新提交。');
      return this.#project(previous);
    }
    const before = this.store.read();
    const state = before.state;
    const params = clone(request.params || {});
    if (params.storyboardRevision !== undefined) {
      if (request.kind !== 'video.plan' || params.scriptOnly) throw new StudioError('invalid-plan-revision', '请在分镜中提交修改意见。');
      const shots = Array.isArray(params.scenes) ? params.scenes.map(scene => ({ prompt: scene.desc, narration: scene.text, duration: scene.duration })) : [];
      params.storyboardRevision = validateStoryboardRevision({ ...params.storyboardRevision, shots }, Number(params.video?.duration));
    }
    if (request.kind === 'video.plan' && !params.storyboardRevision && (params.mode || params.video?.mode) === 'remix') {
      const vision = this.#model('vision', params);
      if (!vision.model) throw new StudioError('vision-not-configured', '请先配置参考视频分析模型。');
      params.visionModelId = vision.model;
      if (vision.mediaConnectionRevision !== undefined) params.visionConnectionRevision = vision.mediaConnectionRevision;
    }
    const product = request.productId ? state.assetProducts.find(item => item.id === request.productId) : null;
    if (request.productId && !product) throw new StudioError('product-not-found', '所选产品已不存在，请重新选择。');
    const refs = [...new Set([...(request.referenceAssetIds || []), ...(request.kind === 'image.edit' && (params.sourceAssetId || params.assetId) ? [params.sourceAssetId || params.assetId] : [])])];
    const referenceFiles = refs.map(id => {
      const asset = state.assets.find(item => item.id === id);
      if (!asset?.fileId) throw new StudioError('reference-file-missing', '参考素材缺少真实文件，请重新上传。');
      const meta = this.store.fileMetadata(asset.fileId);
      return { assetId: id, fileId: meta.id, mime: meta.mime };
    });
    if (referenceFiles.length > 12) throw new StudioError('too-many-references', '最多引用 12 个参考素材。');
    if(request.kind==='audio.generate'){
      const selected=this.providers.listModels().find(m=>m.kind==='audio'&&m.id===params.model&&m.provider===params.provider&&m.configured);
      if(!selected)throw new StudioError('audio-not-configured','请先配置已开通的火山音频模型和 MediaKit 凭据');
      if(referenceFiles.length)throw new StudioError('unsupported-audio-reference','当前音频入口仅支持文字创作');
      if(typeof params.prompt!=='string'||!params.prompt.trim()||params.prompt.length>3000||!selected.capabilities.formats.includes(params.format)||!selected.capabilities.sampleRates.includes(params.sampleRate))throw new StudioError('invalid-audio-parameters','音频创作需求或输出参数无效');
    }
    const talking = request.kind === 'video.avatar' || (request.kind !== 'video.plan' && (params.mode || params.video?.mode) === 'talking');
    let actor, automaticActor = false;
    if (talking) {
      params.video ||= {};
      const actorMode = params.video.actorMode ?? 'authorized';
      if (!['auto', 'authorized'].includes(actorMode)) throw new StudioError('invalid-actor-mode', '请选择 AI 自动选角或指定授权人物。');
      params.video.actorMode = actorMode;
      automaticActor = actorMode === 'auto';
      const model = this.#model('video', { ...params, provider: params.provider || 'seedance' });
      if (automaticActor) {
        if (model.provider !== 'seedance' || !model.capabilities.nativeAudio || !Number.isFinite(model.capabilities.maxDuration) || !Number.isFinite(model.capabilities.minDuration)) throw new StudioError('native-dialogue-unavailable', 'AI 自动选角口播需要支持原生声音的 Seedance 2.0 系列或 2.5，请切换视频模型。');
        delete params.video.avatarAssetId;
      } else {
        actor = (this.providers.listActors?.() || []).find(item => item.index === Number(params.video.avatar || 0));
        if (!actor || params.video.avatarAssetId) throw new StudioError('actor-not-configured', '请先将所选演员映射到方舟已授权的人物资产；普通上传照片不能直接代替授权演员。');
        if (!model.capabilities.fixedDigitalHuman) throw new StudioError('actor-model-not-configured', '请配置支持人物资产与音频参考的 Seedance 视频模型。');
      }
      params.provider = model.provider; params.model = model.model;
      if (!Array.isArray(params.scenes) || !params.scenes.length) throw new StudioError('video-scenes-required', '请先生成并确认口播分镜。');
      params.mode = 'talking';
    }
    let compoundVideo = request.kind !== 'video.plan' && request.kind.startsWith('video.') && Array.isArray(params.scenes) && params.scenes.length > 0;
    if (request.kind.startsWith('video.') && request.kind !== 'video.plan') {
      const selected = this.#model('video', params);
      if (this.providers.listModels && !selected.model) throw new StudioError('video-model-not-configured', '请先配置视频生成模型。');
      params.video ||= {};
      const ratio = String(params.ratio || params.video.ratio || '16:9');
      params.video.ratio = ratio.match(/^\s*\d+\s*:\s*\d+/)?.[0].replace(/\s/g, '') || ratio;
      if (params.ratio) params.ratio = params.video.ratio;
      if (!compoundVideo && (selected.provider === 'minimax' || Number(params.duration || params.video.duration) > selected.capabilities.maxDuration)) {
        params.scenes = [{ desc: params.prompt || params.video.request || params.video.productInfo || '商品展示', duration: Number(params.duration || params.video.duration) || selected.capabilities.minDuration || 6 }];
        compoundVideo = true;
      }
      if (compoundVideo && !/^\d+:\d+$/.test(params.video.ratio)) throw new StudioError('invalid-video-ratio', '分镜合成需要固定视频比例，请选择 9:16、16:9 或 1:1。');
      if (selected.capabilities.ratios?.length && !selected.capabilities.ratios.includes(params.video.ratio)) throw new StudioError('unsupported-video-ratio', '所选模型不支持当前视频比例，请调整参数或切换模型。');
      const supported = selected.capabilities.resolutions || [];
      const defaultResolution = supported.find(value => value.toLowerCase() === '720p') || supported[0] || '720p';
      const resolution = String(params.resolution || params.video.resolution || defaultResolution);
      if (selected.capabilities.resolutions?.length && !selected.capabilities.resolutions.some(value => value.toLowerCase() === resolution.toLowerCase())) throw new StudioError('unsupported-video-resolution', `所选模型不支持 ${resolution}，请切换支持该分辨率的模型。`);
      params.video.resolution = resolution;
      if (compoundVideo) this.#dimensions(params);
      const imageCount = referenceFiles.filter(ref => ref.mime.startsWith('image/')).length;
      if(params.video.mode==='首尾帧'&&imageCount>2)throw new StudioError('too-many-frame-references','首尾帧模式最多使用两张图片');
      const limit = selected.capabilities.maxImages || (selected.provider === 'minimax' ? 1 : selected.capabilities.referenceImages || actor ? 9 : 2);
      if (imageCount + (actor ? 1 : 0) > limit) throw new StudioError('too-many-video-references', `所选模型最多接受 ${limit} 张图片，请调整参考素材。`);
      if (referenceFiles.some(ref => !ref.mime.startsWith('image/') && !((params.mode || params.video.mode) === 'remix' && ref.mime.startsWith('video/')))) throw new StudioError('unsupported-video-reference', '当前视频工作流不支持此参考文件类型。');
      if (selected.capabilities.textToVideo === false && !imageCount) throw new StudioError('video-reference-required', '所选视频模型需要首帧参考图，请先添加商品图片。');
      if (selected.capabilities.imageToVideo === false && imageCount) throw new StudioError('unsupported-video-reference', '所选视频模型不支持图片参考，请切换模型。');
    }
    let outputSpecs = compoundVideo ? this.#videoSpecs(params) : params.outputs || params.outputSpecs || [{ label: request.kind.startsWith('image') ? '图片' : '成片' }];
    if (automaticActor) {
      const caps = this.#model('video', params).capabilities;
      const duration = outputSpecs.reduce((sum, spec) => sum + spec.trimDuration, 0);
      if (duration > caps.maxDuration) throw new StudioError('native-dialogue-too-long', `AI 自动选角整段生成，当前模型最多 ${caps.maxDuration} 秒；请缩短脚本或切换支持更长时长的模型。`);
      if (duration < caps.minDuration) throw new StudioError('native-dialogue-too-short', `当前模型口播至少需要 ${caps.minDuration} 秒，请延长分镜。`);
      if (!outputSpecs.some(spec => spec.narration.trim())) throw new StudioError('dialogue-missing', '请先填写并确认口播台词。');
      let start = 0;
      const prompt = outputSpecs.map(spec => { const end = start + spec.trimDuration; const text = `${start}–${end} 秒：${spec.prompt}\n口播台词：${spec.narration || '此段无台词'}`; start = end; return text; }).join('\n');
      outputSpecs = [{ label: '虚构人物口播', sceneIndex: 0, prompt, narration: outputSpecs.map(spec => spec.narration).filter(Boolean).join('\n'), trimDuration: duration, providerDuration: Math.ceil(duration) }];
    }
    if (!Array.isArray(outputSpecs) || !outputSpecs.length || outputSpecs.length > 64) throw new StudioError('invalid-output-count', '生成数量必须为 1–64。');
    let projectChanged = false;
    if (request.kind.startsWith('video.')) {
      params.video ||= {};
      const projectId = params.video.projectId;
      if (projectId && !state.videoProjects.some(project => project.id === projectId)) throw new StudioError('project-not-found', '此视频项目已不存在，请创建新项目。');
      if (!projectId) {
        params.video.projectId = randomUUID();
        const mode = params.mode || params.video.mode || 'amazon';
        state.videoProjects.unshift({ id: params.video.projectId, name: request.title || `${product?.name || '内容创作'} · ${mode === 'talking' ? '口播视频' : mode === 'remix' ? '参考改编' : '商品视频'}`,
          status: '草稿', mode, source: mode === 'talking' ? '人物口播' : mode === 'remix' ? '参考视频' : '商品素材',
          duration: `${Number(params.video.duration || params.duration) || 25} 秒`, video: clone(params.video), script: clone(params.scenes || []) });
        state.video = { ...state.video, planDocument: '', planSkill: null, ...clone(params.video), mode };
        projectChanged = true;
      }
      const project = state.videoProjects.find(item => item.id === params.video.projectId);
      if (request.kind !== 'video.plan') { project.status = '生成中'; projectChanged = true; }
    }
    const id = randomUUID();
    const task = { id, requestId: request.requestId, requestFingerprint: fingerprint, kind: request.kind, type: request.kind === 'audio.generate' ? '音频' : request.kind.startsWith('image') ? '图片' : request.kind === 'video.plan' ? '脚本' : '视频',
      title: request.title || params.title || `${product?.name || '内容创作'} · ${request.kind.startsWith('image') ? '商品图片' : request.kind === 'video.plan' ? '视频方案' : '视频'}`,
      productId: product?.id || null, status: '等待中', phase: 'queued', progress: null, createdAt: new Date().toISOString(),
      snapshot: { product: clone(product), brand: clone(state.brand), context: clone(params.context || state.context), params, referenceFiles,
        videoProjectId: params.video?.projectId || null, ...(actor ? { actor: clone(actor) } : {}) },
      items: outputSpecs.map((spec, index) => ({ id: `${id}-${index}`, index, label: String(spec.label || `输出${index + 1}`),
        spec: clone(spec), state: 'queued', attempts: 0, outputs: [] })), failed: 0 };
    if (compoundVideo) {
      task.composition = { narration: '', dialogue: talking && !automaticActor };
    }
    if (request.kind.startsWith('video.') && request.kind !== 'video.plan') {
      const maximum = this.#model('video', params).provider === 'minimax' ? 2000 : 10000;
      if (task.items.some(item => this.#videoPrompt(task, item).length > maximum)) throw new StudioError('video-prompt-too-long', `商品资料、品牌与镜头合计超过所选模型的 ${maximum} 字符限制，请简化内容或更换模型。`);
      if (task.composition?.audioSegments?.some(segment => segment.text.length > 10000) || (talking && task.items.some(item => item.spec.narration.length > 10000))) throw new StudioError('speech-input-too-long', '配音文本超过模型单次上限，请拆分口播台词。');
    }
    this.store.transaction(() => { if (projectChanged) this.store.write(state, before.revision); this.#save(task); });
    this.#wake(); return clone(task);
  }
  retry(id) {
    const task = this.get(id);
    if (this.active.has(id)) throw new StudioError('task-running', '任务仍在执行，请稍后重试。');
    if (!['失败', '部分失败'].includes(task.status)) throw new StudioError('task-not-retryable', '该任务没有需要重试的失败项目。');
    if (task.items.some(item => item.state === 'failed' && item.error?.ambiguous) || task.composition?.error?.ambiguous) throw new StudioError('submission-unknown', '请求可能已经计费，请先核对供应商记录。需要重新制作时，请明确创建新的生成任务。');
    for (const item of task.items) if (item.state === 'failed') {
      if (item.error?.code === 'upstream-failed') delete item.providerJobId;
      item.state = 'queued'; item.error = null;
    }
    if (task.composition?.error?.code === 'speech-not-configured' && !task.composition.dialogue
      && !task.composition.audioFileId && !task.composition.speechPending && !task.composition.audioSegments?.some(segment => segment.audioFileId || segment.speechPending)
      && task.items.every(item => !item.providerJobId && !item.outputs.length)) {
      task.composition = { narration: '', dialogue: false };
    }
    if (task.composition) task.composition.error = null;
    task.status = '等待中'; task.phase = 'queued'; this.#save(task); this.#wake(); return clone(task);
  }
  cancel(id) {
    const task = this.get(id);
    if (TERMINAL.has(task.status)) return task;
    task.status = '已取消'; task.phase = 'cancelled'; task.progress = null;
    for (const item of task.items) if (!['succeeded', 'failed'].includes(item.state)) item.state = 'cancelled';
    this.#save(task); this.active.get(id)?.controller.abort(new DOMException('Cancelled', 'AbortError'));
    return clone(task);
  }
  #wake() {
    if (this.closed || !this.started) return;
    queueMicrotask(() => {
      if (this.closed) return;
      for (const task of this.list().filter(item => !TERMINAL.has(item.status))) {
        if (this.active.size >= this.concurrency) break;
        if (this.active.has(task.id)) continue;
        const controller = new AbortController();
        const entry = { controller, promise: null };
        this.active.set(task.id, entry);
        entry.promise = this.#run(task.id, controller.signal).catch(() => {}).finally(() => {
          this.active.delete(task.id); this.#wake();
        });
      }
    });
  }
  #model(kind, params) {
    const models = this.providers.listModels?.() || [];
    if (kind === 'vision') {
      const model = params.visionModelId ? models.find(item => item.kind === kind && item.configured && item.id === params.visionModelId)
        : models.find(item => item.kind === kind && item.configured);
      if (params.visionModelId && !model) throw new StudioError('vision-model-unavailable', '原任务的视觉模型已停用或删除，请重新配置后创建新任务。');
      return { provider: model?.provider || 'minimax', model: model?.id, capabilities: model?.capabilities || {},
        ...(params.visionConnectionRevision === undefined && model?.connectionRevision === undefined ? {} : { mediaConnectionRevision: params.visionConnectionRevision ?? model.connectionRevision }) };
    }
    let model = !params.provider && !params.model ? models.find(item => item.kind === kind && item.configured && (kind === 'image' ? item.capabilities?.productReference : kind === 'video' ? item.provider === 'seedance' : false)) : undefined;
    model ||= models.find(item => item.kind === kind && item.configured && (!params.model || item.id === params.model) && (!params.provider || item.provider === params.provider));
    if (!model) model = models.find(item => item.kind === kind && item.configured && (kind !== 'image' || item.capabilities?.productReference));
    return { provider: params.provider || model?.provider || (kind === 'image' ? 'seedream' : kind === 'video' ? 'seedance' : 'minimax'), model: params.model || model?.id, capabilities: model?.capabilities || {}, ...(params.mediaConnectionRevision===undefined?{}:{mediaConnectionRevision:params.mediaConnectionRevision}) };
  }
  #videoSpecs(params) {
    const caps = this.#model('video', params).capabilities;
    const resolution = String(params.video?.resolution || params.resolution || '720p').toUpperCase();
    const discrete = caps.resolutionDurations?.[resolution] || caps.durations;
    const min = discrete ? Math.min(...discrete) : caps.minDuration || 4;
    const max = discrete ? Math.max(...discrete) : caps.maxDuration || 12;
    const specs = [];
    for (const [index, scene] of params.scenes.entries()) {
      let remaining = Number(scene.duration);
      if (!(remaining > 0) || !Number.isFinite(remaining)) {
        const times = String(scene.time || '').match(/\d+(?:\.\d+)?/g)?.map(Number);
        remaining = times?.length === 2 && times[1] > times[0] ? times[1] - times[0] : 5;
      }
      if (remaining > 300) throw new StudioError('invalid-scene-duration', '单个分镜时长不能超过 300 秒。');
      const narration = String(scene.text || scene.narration || '').trim();
      if ((params.mode || params.video?.mode) === 'talking' && remaining > max && narration) throw new StudioError('split-dialogue-scene', '此口播分镜超出单次生成时长，请先拆分镜头与对应台词。');
      let part = 0;
      while (remaining > 0.001) {
        const duration = Math.min(remaining, max);
        const providerDuration = discrete ? discrete.find(value => value >= duration) || max : Math.max(min, Math.ceil(duration));
        specs.push({ label: `镜头${index + 1}${part ? `-${part + 1}` : ''}`, prompt: scene.desc || scene.prompt || '',
          sceneIndex: index, narration, trimDuration: duration, providerDuration });
        remaining -= duration; part++;
      }
    }
    return specs;
  }
  #dimensions(params) {
    const ratio = String(params.video?.ratio || params.ratio || '16:9');
    const [rw, rh] = ratio.split(':').map(Number);
    const resolution = String(params.video?.resolution || params.resolution || '720p').toLowerCase();
    const shortSide = resolution === '4k' ? 2160 : { '480p': 480, '720p': 720, '768p': 768, '1080p': 1080 }[resolution];
    const even = number => Math.round(number / 2) * 2;
    const width = rw >= rh ? even(shortSide * rw / rh) : shortSide;
    const height = rw >= rh ? shortSide : even(shortSide * rh / rw);
    if (![width, height].every(value => Number.isFinite(value) && value >= 64 && value <= 4096)) throw new StudioError('invalid-video-ratio', '本地成片无法使用此分辨率与比例组合，请调整视频设置。');
    return { width, height };
  }
  #references(snapshot) {
    return snapshot.referenceFiles.filter(ref => ref.mime.startsWith('image/')).map(ref => {
      const { metadata, bytes } = this.store.readFile(ref.fileId);
      return { ...ref, url: `data:${metadata.mime};base64,${bytes.toString('base64')}` };
    });
  }
  async #run(id, signal) {
    let task = this.get(id);
    task.status = '生成中'; task.phase = 'processing'; this.#save(task);
    try {
      if (task.kind.startsWith('video.') && task.kind !== 'video.plan' && task.items.some(item => !item.providerJobId && !item.resultDescriptor && item.state !== 'succeeded')) {
        const selected = this.#model('video', task.snapshot.params);
        const limits = selected.capabilities.referenceImageLimits;
        const images = task.snapshot.referenceFiles.filter(ref => ref.mime.startsWith('image/'));
        if (limits && images.length) {
          if (!this.renderer?.probeImage) throw new StudioError('image-probe-unavailable', '生成前需要检查商品图片尺寸，请检查本地媒体组件。');
          for (const [index, ref] of images.entries()) {
            const { width, height } = await abortable(this.renderer.probeImage({ path: this.store.filePath(ref.fileId), signal }), signal);
            if (width < limits.minSide || height < limits.minSide || width > limits.maxSide || height > limits.maxSide || width / height < limits.minRatio || width / height > limits.maxRatio) {
              throw new StudioError('invalid-video-image-size', `第 ${index + 1} 张商品图为 ${width}×${height} 像素。所选视频模型要求宽高均为 ${limits.minSide}–${limits.maxSide} 像素，宽高比为 ${limits.minRatio}–${limits.maxRatio}；请换用符合规格的原图。`);
            }
          }
        }
      }
      if (task.composition) {
        if (!this.renderer?.check || !this.renderer?.compose) throw new StudioError('renderer-not-configured', '分镜成片需要本地 FFmpeg，请先配置 OLDAAI_FFMPEG_PATH。');
        await abortable(this.renderer.check({ signal }), signal);
        if ((task.composition.narration || task.composition.dialogue) && !this.#model('speech', {}).model) throw new StudioError('speech-not-configured', '分镜包含口播，请先配置 MiniMax 配音模型与声音。');
        if (task.composition.dialogue) {
          for (const item of task.items) {
            if (!item.spec.narration) throw new StudioError('dialogue-missing', '请为每个口播镜头填写台词。');
            await this.#makeSpeech(task, item.spec.narration, item.label, signal, item, 'narrationFileId', 'narrationDurationMs');
            if (!(item.narrationDurationMs > 0)) throw new StudioError('audio-duration-unknown', '无法确认口播音频实际时长，请检查配音结果或 FFmpeg。');
            if (item.narrationDurationMs > item.spec.trimDuration * 1000 + 40) throw new StudioError('narration-too-long', '口播音频长于对应镜头，请缩短台词或延长镜头。');
          }
        } else if (task.composition.audioSegments) {
          for (const [index, segment] of task.composition.audioSegments.entries()) {
            await this.#makeSpeech(task, segment.text, `镜头配音${index + 1}`, signal, segment);
            if (segment.audioDurationMs > segment.duration * 1000 + 40) throw new StudioError('narration-too-long', '配音长于对应分镜，请缩短台词或延长该镜头。');
          }
        } else if (task.composition.narration) {
          await this.#makeSpeech(task, task.composition.narration, '配音', signal, task.composition);
          if (task.composition.audioDurationMs > task.items.reduce((total, item) => total + item.spec.trimDuration, 0) * 1000 + 40) throw new StudioError('narration-too-long', '配音长于分镜总时长，请缩短台词或延长镜头。');
        }
      }
    } catch (error) {
      if (signal.aborted || this.closed) return;
      task = this.get(id); task.status = '失败'; task.phase = 'preflight'; if (task.composition) task.composition.error = userError(error);
      for (const item of task.items) if (item.state !== 'succeeded') { item.state = 'failed'; item.error = userError(error); }
      this.#save(task); this.#projectTask(task); return;
    }
    for (let index = 0; index < task.items.length; index++) {
      task = this.get(id);
      if (signal.aborted || task.status === '已取消') return;
      const item = task.items[index];
      if (['succeeded', 'failed', 'cancelled'].includes(item.state)) continue;
      try {
        const resuming = Boolean(item.providerJobId);
        item.state = 'running'; if (!resuming) item.attempts++;
        task.phase = resuming ? 'upstream' : 'submitting'; this.#save(task);
        const result = await this.#produce(task, item, signal);
        signal.throwIfAborted();
        if (this.get(id).status === '已取消') return;
        task = this.get(id);
        const current = task.items[index];
        if (task.kind === 'video.plan') {
          this.#savePlan(task, result);
        } else {
          if (!Array.isArray(result.outputs) || result.outputs.length !== 1) throw new StudioError('invalid-output-count', '单个制作项目必须返回一个真实文件；未将数量异常的响应写入作品。');
          if (result.outputs.every(output => typeof output.url === 'string' && !output.bytes)) {
            current.resultDescriptor = { provider: result.provider || current.provider, outputs: clone(result.outputs) };
          }
          task.phase = 'downloading'; this.#save(task);
          for (let outputIndex = 0; outputIndex < result.outputs.length; outputIndex++) {
            signal.throwIfAborted();
            const output = result.outputs[outputIndex];
            if (current.resultDescriptor) this.providers.restoreOutput?.({ provider: result.provider || current.provider, url: output.url, kind: output.kind });
            const downloaded = output.bytes ? output : await abortable(this.providers.downloadOutput({ provider: result.provider || current.provider, url: output.url, signal }), signal);
            const bytes = downloaded.bytes;
            if (!(bytes instanceof Uint8Array) || !bytes.byteLength) throw new StudioError('invalid-output', '产物文件为空，未写入素材库。');
            const kind = output.kind || (task.type === '图片' ? 'image' : 'video');
            const mime = downloaded.mimeType || output.mimeType || (kind === 'image' ? 'image/png' : 'video/mp4');
            if (!mediaSignature(bytes, mime)) throw new StudioError('invalid-media-output', '产物格式校验失败，未将错误响应保存为作品。');
            const extension = mime === 'image/jpeg' ? 'jpg' : mime.split('/')[1]?.replace(/[^a-z0-9]/g, '') || 'bin';
            const file = this.store.putFile({ name: `${task.title}-${current.label}.${extension}`, mime, bytes });
            signal.throwIfAborted();
            const asset = { id: `${current.id}-${outputIndex}`, name: file.name, type: kind === 'image' ? '图片' : kind === 'audio' ? '音频' : '视频',
              fileId: file.id, image: kind === 'image' ? fileUrl(file.id) : '', url: fileUrl(file.id), source: fileUrl(file.id),
              mime, size: file.size, byteSize: file.size, status: '已完成', favorite: false, productId: task.productId,
              folderId: null, taskId: task.id, createdAt: new Date().toISOString(), origin: 'generated',
              parentAssetId: task.snapshot.params.sourceAssetId || task.snapshot.params.assetId || null };
            this.store.transaction(() => {
              if (!task.composition) this.#addAsset(task, asset);
              current.outputs = [{ fileId: file.id, ...(task.composition ? {} : { assetId: asset.id }) }];
              current.state = 'succeeded'; current.error = null; this.#save(task);
            });
          }
        }
        current.state = 'succeeded'; current.error = null; this.#save(task);
      } catch (error) {
        if (signal.aborted || this.closed) return;
        task = this.get(id); task.items[index].state = 'failed'; task.items[index].error = userError(error); this.#save(task);
      }
    }
    task = this.get(id);
    if (task.status === '已取消' || this.closed) return;
    if (task.composition && task.items.every(item => item.state === 'succeeded')) {
      try { await this.#compose(task, signal); }
      catch (error) {
        if (signal.aborted || this.closed) return;
        task = this.get(id); task.composition.error = userError(error); task.status = '失败'; task.phase = 'composition-failed'; this.#save(task); this.#projectTask(task); return;
      }
      task = this.get(id);
    }
    task.failed = task.items.filter(item => item.state === 'failed').length;
    const succeeded = task.items.filter(item => item.state === 'succeeded').length;
    task.status = task.failed ? succeeded ? '部分失败' : '失败' : '已完成';
    task.progress = task.status === '已完成' ? 100 : null;
    task.phase = task.status === '已完成' ? 'completed' : 'failed'; this.#save(task);
    this.#projectTask(task);
  }
  #prompt(task, item) {
    const params = task.snapshot.params;
    const config = params.imageConfig || {};
    const video = params.video || {};
    const product = task.snapshot.product;
    const brand = config.applyBrand === false ? null : task.snapshot.brand;
    const context = clone(task.snapshot.context || {});
    if (config.applyBrand === false) delete context.brand;
    return [...new Set([params.prompt, params.productInfo || config.productInfo || video.productInfo,
      product ? `产品档案：${JSON.stringify({ name: product.name, sku: product.sku, spec: product.spec, desc: product.desc, scenes: product.scenes })}` : '',
      video.request || video.requirements || video.requirement, task.kind === 'video.plan' && params.scriptOnly ? '' : video.script, item.spec.prompt || item.label,
      brand ? `品牌资料：${JSON.stringify(brand)}` : '',
      `地区与平台：${JSON.stringify(context)}`,
      config.layout ? `布局风格：${config.layout}` : '',
      config.noText ? '图片内不要绘制文字，保留可供后期编辑排版的干净画面。' : '',
      config.language || video.language ? `输出语言：${config.language || video.language}` : ''
    ].filter(Boolean))].join('\n');
  }
  #videoPrompt(task, item) {
    const params = task.snapshot.params, video = params.video || {};
    const scenes = task.composition ? [] : params.scenes || [];
    return [this.#prompt(task, item), video.requirements || video.requirement || '', task.composition ? '此镜头用于后期剪辑，画面保持商品外观一致。' : '',
      ...scenes.map(scene => `${scene.desc || scene.prompt || ''}\n对白：${scene.text || scene.narration || ''}`),
      task.snapshot.actor ? `保持授权演员身份，按参考声音与台词讲解：${item.spec.narration}` : params.mode === 'talking' && video.actorMode === 'auto' ? '生成一名成年虚构主持人，不模仿具体真人。整段视频保持同一人物外观，按照各段口播台词自然说话并同步口型，由模型生成声音；未提供人物参考素材，商品图只作为商品外观参考。' : ''].filter(Boolean).join('\n');
  }
  async #produce(task, item, signal) {
    if (item.resultDescriptor) return clone(item.resultDescriptor);
    const params = task.snapshot.params;
    const config = params.imageConfig || {};
    const video = params.video || {};
    const references = this.#references(task.snapshot);
    const product = task.snapshot.product;
    const prompt = this.#prompt(task, item);
    if (task.kind.startsWith('image')) {
      if (task.snapshot.referenceFiles.some(ref => !ref.mime.startsWith('image/'))) throw new StudioError('unsupported-image-reference', '图片生成请使用图片参考；音视频参考不能直接提交给图像模型。');
      const selected = this.#model('image', params);
      item.provider = selected.provider; this.#save(task);
      const sourceId = params.sourceAssetId || params.assetId;
      if (sourceId && !references.length) {
        const source = this.store.read().state.assets.find(asset => asset.id === sourceId);
        if (!source?.fileId) throw new StudioError('reference-file-missing', '原图缺少真实文件，无法进行生成编辑。');
        const file = this.store.readFile(source.fileId);
        references.push({ mime: file.metadata.mime, url: `data:${file.metadata.mime};base64,${file.bytes.toString('base64')}` });
      }
      const resolution = item.spec.size || config.resolution || '2K';
      const request = { ...selected, prompt, count: 1, ratio: item.spec.ratio || config.ratio || '1:1',
        referenceImages: references.filter(ref => ref.mime.startsWith('image/')).map(ref => ref.url),
        ...(['seedream','aliyun'].includes(selected.provider) ? { size: resolution, mode: task.kind === 'image.edit' ? 'edit' : 'generate' } : {}), signal };
      return abortable(this.providers.submitImage(request), signal);
    }
    if (task.kind === 'video.plan') {
      const request = { ...this.#model('text', params), prompt, product, duration: Number(video.duration) || Number(params.duration) || 25, signal,
        planModelId: video.planModelId || '', mode: params.mode || video.mode || 'amazon', phase: params.scriptOnly ? 'script' : 'storyboard', confirmedScript: params.scriptOnly ? '' : video.script || '',
        settings: { ...((params.mode || video.mode) === 'talking' ? { actorMode: video.actorMode || 'auto' } : {}), modelId: video.modelId, duration: video.duration, ratio: video.ratio, resolution: video.resolution,
          platform: video.platform, language: video.language, voice: video.voice, shootingStyle: video.shootingStyle, audience: video.audience,
          context: clone(task.snapshot.context || {}), modelCapabilities: clone(this.providers.listModels?.().find(model => model.kind === 'video' && model.id === video.modelId)?.capabilities || {}) },
        materialReferences: task.snapshot.referenceFiles.filter(ref => ref.mime.startsWith('image/')).map((ref, index) => ({ assetId: ref.assetId, label: `图片${index + 1}`, status: 'stored-locally-not-yet-submitted' })),
        ...(params.storyboardRevision ? { storyboardRevision: params.storyboardRevision } : {}) };
      if (!params.storyboardRevision && (params.mode || video.mode) === 'remix') {
        Object.assign(request, this.#model('vision', params));
        const ref = task.snapshot.referenceFiles.find(ref => ref.mime.startsWith('video/') && (!video.refAsset || ref.assetId === video.refAsset));
        if (ref) {
          if (!this.renderer?.extractFrames) throw new StudioError('renderer-not-configured', '参考视频分析需要配置本地 FFmpeg。');
          const frames = await abortable(this.renderer.extractFrames({ path: this.store.filePath(ref.fileId), count: 8, signal }), signal);
          request.frames = frames.map(frame => ({ time: frame.time, url: `data:${frame.mimeType};base64,${Buffer.from(frame.bytes).toString('base64')}` }));
          request.prompt += '\n参考帧仅提供画面与节奏线索，不是原声转写。请以本次产品资料重新创作台词，不推断销量、播放量或营销成绩。';
        } else if (video.refUrl?.trim()) request.referenceVideo = video.refUrl.trim();
        else throw new StudioError('reference-video-missing', '请上传参考视频或填写可访问的视频直链。');
      }
      return abortable(this.providers.planVideo(request), signal);
    }
    if(task.kind==='audio.generate'){
      item.provider='seed-audio';
      if(!item.providerJobId){const submitted=await abortable(this.providers.submitAudio({...params,signal}),signal);signal.throwIfAborted();item.providerJobId=submitted.taskId;this.#save(task);}
      for(;;){signal.throwIfAborted();const result=await abortable(this.providers.pollAudio({taskId:item.providerJobId,signal}),signal);if(result.status==='succeeded')return result;if(result.status==='failed')throw new StudioError('upstream-failed','火山音频任务失败，请核对原任务');await sleep(this.pollIntervalMs,signal);}
    }
    const selected = this.#model('video', params);
    item.provider = item.provider || selected.provider;
    if (!item.providerJobId) {
      const video = params.video || {};
      const request = { ...selected, prompt: this.#videoPrompt(task, item), duration: item.spec.providerDuration || Number(params.duration || video.duration) || 5,
        ratio: params.ratio || video.ratio || '16:9', resolution: String(params.resolution || video.resolution || '720p').toLowerCase(),
        images: references.map((ref, index) => ({ url: ref.url, role: (selected.capabilities.referenceImages && video.mode!=='首尾帧') || task.snapshot.actor ? 'reference_image' : index === 0 ? 'first_frame' : 'last_frame' })), signal };
      if (task.snapshot.actor) {
        const audio = this.store.readFile(item.narrationFileId);
        request.mode = 'digital-human'; request.actorAssetUrl = task.snapshot.actor.assetUrl;
        request.images.unshift({ url: request.actorAssetUrl, role: 'reference_image' });
        request.audios = [{ url: `data:audio/${audio.metadata.mime === 'audio/wav' ? 'wav' : 'mp3'};base64,${audio.bytes.toString('base64')}`, duration: item.narrationDurationMs / 1000, role: 'reference_audio' }];
        request.generateAudio = true;
      }
      const nativeDialogue = params.mode === 'talking' && video.actorMode === 'auto' && !task.snapshot.actor;
      if (nativeDialogue) request.generateAudio = true;
      else if (task.composition && !task.composition.dialogue && selected.capabilities.nativeAudio) request.generateAudio = false;
      const limit = selected.capabilities.maxImages || (selected.capabilities.referenceImages || task.snapshot.actor ? 9 : 2);
      if (request.images.length > limit) throw new StudioError('too-many-video-references', `当前视频模型最多使用 ${limit} 张参考图片，请调整素材。`);
      if (task.snapshot.referenceFiles.some(ref => !ref.mime.startsWith('image/') && !((params.mode || params.video?.mode) === 'remix' && ref.mime.startsWith('video/')))) throw new StudioError('unsupported-video-reference', '当前工作流暂不支持此参考文件类型。');
      if (selected.provider === 'minimax') {
        if (request.images.length > 1) throw new StudioError('too-many-video-references', 'MiniMax 此工作流仅支持一张首帧参考图。');
        if (request.images.length) request.firstFrameImage = request.images[0].url;
        delete request.images;
        delete request.ratio;
      }
      const submitted = await abortable(this.providers.submitVideo(request), signal);
      signal.throwIfAborted(); item.providerJobId = submitted.taskId; item.provider = submitted.provider || selected.provider; this.#save(task);
    }
    for (;;) {
      signal.throwIfAborted();
      const result = await abortable(this.providers.pollVideo({ provider: item.provider, model: selected.model, mediaConnectionRevision: params.mediaConnectionRevision, taskId: item.providerJobId, signal }), signal);
      if (result.status === 'succeeded') return result;
      if (['failed', 'cancelled', 'expired'].includes(result.status)) throw new StudioError('upstream-failed', '供应商任务未成功，请核对任务记录后决定是否重试。');
      await sleep(this.pollIntervalMs, signal);
    }
  }
  async #makeSpeech(task, text, label, signal, owner, fileKey = 'audioFileId', durationKey = 'audioDurationMs') {
    if (!owner[fileKey]) {
      const selection = this.#model('speech', {});
      owner.speechPending = true; this.#save(task);
      try {
        const result = await abortable(this.providers.synthesizeSpeech({ provider: selection.provider, model: selection.model, text, signal }), signal);
        signal.throwIfAborted();
        const output = result.outputs?.[0];
        if (!output?.bytes || !mediaSignature(output.bytes, output.mimeType || 'audio/mpeg')) throw new StudioError('invalid-audio-output', '配音未返回有效音频文件。');
        const mime = output.mimeType || 'audio/mpeg';
        const audio = this.store.putFile({ name: `${task.title}-${label}.${mime === 'audio/wav' ? 'wav' : 'mp3'}`, mime, bytes: output.bytes });
        owner[fileKey] = audio.id; owner.speechPending = false;
        if (Number.isFinite(output.durationMs) && output.durationMs > 0) owner[durationKey] = output.durationMs;
        this.#save(task);
      } catch (error) {
        if (!signal.aborted && !this.closed) { owner.speechPending = false; this.#save(task); }
        throw error;
      }
    }
    if (this.renderer?.probeDuration && !owner.audioInspected) {
      const actual = await abortable(this.renderer.probeDuration({ path: this.store.filePath(owner[fileKey]), signal }), signal);
      if (!actual.hasAudio) throw new StudioError('invalid-audio-output', '配音文件不含可播放音轨。');
      owner[durationKey] = actual.durationMs; owner.audioInspected = true; this.#save(task);
    }
  }
  async #compose(task, signal) {
    if (task.composition.finalAssetId) return;
    const params = task.snapshot.params;
    task = this.get(task.id); task.phase = 'composing'; this.#save(task);
    const { width, height } = this.#dimensions(params);
    const composed = await abortable(this.renderer.compose({
      clips: task.items.map(item => ({ path: this.store.filePath(item.outputs[0].fileId), duration: item.spec.trimDuration })),
      ...(task.composition.audioSegments ? { audioSegments: task.composition.audioSegments.map(segment => ({ path: this.store.filePath(segment.audioFileId), start: segment.start, duration: segment.duration })) } :
        task.composition.audioFileId ? { audioPath: this.store.filePath(task.composition.audioFileId) } : {}), width, height, signal }), signal);
    signal.throwIfAborted();
    if (!composed.bytes || !mediaSignature(composed.bytes, 'video/mp4')) throw new StudioError('invalid-video-output', '合成成片未通过文件格式校验。');
    const file = this.store.putFile({ name: `${task.title}.mp4`, mime: 'video/mp4', bytes: composed.bytes });
    const asset = { id: `${task.id}-final`, name: file.name, type: '视频', fileId: file.id, url: fileUrl(file.id), source: fileUrl(file.id), image: '',
      mime: 'video/mp4', size: file.size, byteSize: file.size, status: '已完成', favorite: false, productId: task.productId, folderId: null,
      taskId: task.id, origin: 'generated', createdAt: new Date().toISOString(), duration: task.items.reduce((total, item) => total + item.spec.trimDuration, 0) };
    this.store.transaction(() => { this.#addAsset(task, asset); task.composition.finalAssetId = asset.id; task.composition.finalFileId = file.id; this.#save(task); });
  }
  #addAsset(task, asset) {
    const snapshot = this.store.read();
    if (!snapshot.state.assets.some(item => item.id === asset.id)) snapshot.state.assets.unshift(asset);
    if (task.kind === 'image.edit') snapshot.state.imageStudio = { ...snapshot.state.imageStudio,
      pendingVersion: { id: asset.parentAssetId, image: asset.image, fileId: asset.fileId, assetId: asset.id } };
    if (asset.type === '视频') {
      if ((snapshot.state.video?.projectId || null) === task.snapshot.videoProjectId) snapshot.state.video = { ...snapshot.state.video, stage: 'generated', tab: 'result', resultAssetId: asset.id, resultUrl: asset.url };
      const project = snapshot.state.videoProjects.find(item => item.id === task.snapshot.videoProjectId);
      if (project) Object.assign(project, { status: '已完成', resultAssetId: asset.id, resultUrl: asset.url, productId: task.productId });
    }
    this.store.write(snapshot.state, snapshot.revision);
  }
  #savePlan(task, result) {
    if (!Array.isArray(result.shots) || !result.shots.length) throw new StudioError('invalid-plan', '未返回可编辑分镜。');
    const revision = task.snapshot.params.storyboardRevision;
    checkStoryboardRevision(result.shots, revision);
    let elapsed = 0;
    const script = result.shots.map((shot, index) => {
      if (revision) return { ...clone(task.snapshot.params.scenes[index]), desc: shot.prompt };
      const start = elapsed; elapsed += Number(shot.duration) || 5;
      return { title: shot.title || `镜头${index + 1}`, time: `${start}–${elapsed}s`, duration: Number(shot.duration) || 5,
        text: shot.narration || '', desc: shot.prompt || '', image: '', origin: 'generated' };
    });
    const snapshot = this.store.read();
    if (revision) {
      const project = snapshot.state.videoProjects.find(item => item.id === task.snapshot.videoProjectId);
      const active = (snapshot.state.video?.projectId || null) === task.snapshot.videoProjectId;
      const currentScenes = active ? snapshot.state.script : project?.script;
      const currentScript = active ? snapshot.state.video?.script : project?.video?.script;
      if (!currentScenes || JSON.stringify(currentScenes) !== JSON.stringify(task.snapshot.params.scenes)
        || currentScript !== task.snapshot.params.video?.script) throw new StudioError('storyboard-changed', '分镜或脚本已被修改，本次结果未覆盖当前内容，请按最新分镜重新提交意见。');
    }
    const scriptOnly = task.snapshot.params.scriptOnly;
    const planDetails = { ...(result.document ? { planDocument: result.document } : {}), ...(result.skill ? { planSkill: result.skill } : {}) };
    const editableScript = result.script || script.map(shot => shot.text || shot.desc).filter(Boolean).join('\n');
    if ((snapshot.state.video?.projectId || null) === task.snapshot.videoProjectId) {
      if (scriptOnly) { snapshot.state.script = []; snapshot.state.video = { ...snapshot.state.video,
        stage: task.snapshot.params.mode === 'talking' ? 'draft' : 'scripted',
        tab: 'script', script: editableScript, ...planDetails }; }
      else { snapshot.state.script = script; snapshot.state.video = { ...snapshot.state.video, stage: 'planned', tab: 'storyboard', ...planDetails }; }
    }
    const project = snapshot.state.videoProjects.find(item => item.id === task.snapshot.videoProjectId);
    if (project) {
      if (scriptOnly) { project.script = []; project.video = { ...project.video, stage: 'scripted', tab: 'script', script: editableScript, ...planDetails }; }
      else { Object.assign(project, { script, status: '草稿' }); project.video = { ...project.video, ...planDetails }; }
    }
    this.store.write(snapshot.state, snapshot.revision);
    task.plan = { title: result.title, script, ...planDetails, ...(result.auditSessionId ? { auditSessionId: result.auditSessionId } : {}) };
  }
  #projectTask(task) {
    const snapshot = this.store.read();
    snapshot.state.generated ||= {};
    if (task.status === '已完成' && task.kind !== 'video.plan') snapshot.state.generated[task.kind==='audio.generate'?'audio':task.kind.startsWith('image') ? 'images' : 'video'] = true;
    const project = snapshot.state.videoProjects.find(item => item.id === task.snapshot.videoProjectId);
    if (project && task.kind !== 'video.plan' && task.status !== '已完成') project.status = task.status;
    this.store.write(snapshot.state, snapshot.revision);
  }
  async waitForIdle() {
    for (;;) {
      await new Promise(resolve => setImmediate(resolve));
      const active = [...this.active.values()].map(item => item.promise);
      if (!active.length && (this.closed || !this.list().some(task => !TERMINAL.has(task.status)))) return;
      if (active.length) await Promise.allSettled(active);
    }
  }
  async close() {
    if (this.closed) return;
    this.closed = true;
    for (const entry of this.active.values()) entry.controller.abort(new DOMException('Host closed', 'AbortError'));
    await Promise.allSettled([...this.active.values()].map(item => item.promise));
  }
}
