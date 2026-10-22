import { createModelPackages } from './content-models/packages.mjs';
import { randomUUID, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { StudioStore, StudioError, normalizeState } from './storage.mjs';
import { TaskEngine, validateTaskRecord } from './tasks.mjs';
import { createProviderRegistry as createBaseRegistry } from './providers/index.js';
const modelPresets=[{"id":"doubao-seedance-2-5-260628","name":"Seedance 2.5","provider":"seedance","kind":"video","capabilities":{"minDuration":4,"maxDuration":30,"resolutions":["480p","720p","1080p"],"ratios":["16:9","4:3","1:1","3:4","9:16","21:9","adaptive"],"referenceImages":true}},{"id":"doubao-seedance-2-0-260128","name":"Seedance 2.0","provider":"seedance","kind":"video","capabilities":{"minDuration":4,"maxDuration":15,"resolutions":["480p","720p","1080p","4k"],"ratios":["16:9","4:3","1:1","3:4","9:16","21:9","adaptive"],"referenceImages":true}},{"id":"doubao-seedance-2-0-fast-260128","name":"Seedance 2.0 Fast","provider":"seedance","kind":"video","capabilities":{"minDuration":4,"maxDuration":15,"resolutions":["480p","720p"],"ratios":["16:9","4:3","1:1","3:4","9:16","21:9","adaptive"],"referenceImages":true}},{"id":"doubao-seedance-2-0-mini-260615","name":"Seedance 2.0 Mini","provider":"seedance","kind":"video","capabilities":{"minDuration":4,"maxDuration":15,"resolutions":["480p","720p"],"ratios":["16:9","4:3","1:1","3:4","9:16","21:9","adaptive"],"referenceImages":true}},{"id":"doubao-seedream-5-0-pro-260628","name":"Seedream 5.0 Pro","provider":"seedream","kind":"image","capabilities":{"sizes":["1K","1.5K","2K"],"maxImages":1,"ratios":["1:1","16:9","4:3","3:2","2:3","3:4","9:16","21:9"],"productReference":true,"textToImage":true,"editing":true,"maxReferenceImages":10}},{"id":"doubao-seedream-5-0-flash-260915","name":"Seedream 5.0 Flash","provider":"seedream","kind":"image","capabilities":{"sizes":["1K","1.5K","2K"],"maxImages":1,"ratios":["1:1","16:9","4:3","3:2","2:3","3:4","9:16","21:9"],"productReference":true,"textToImage":true,"editing":true,"maxReferenceImages":10}},{"id":"doubao-seedream-5-0-lite-260128","name":"Seedream 5.0 Lite","provider":"seedream","kind":"image","capabilities":{"sizes":["2K","3K","4K"],"maxImages":4,"ratios":["1:1","16:9","4:3","3:2","2:3","3:4","9:16","21:9"],"productReference":true,"textToImage":true,"editing":true,"maxReferenceImages":14}},{"id":"doubao-seedream-4-5-251128","name":"Seedream 4.5","provider":"seedream","kind":"image","capabilities":{"sizes":["2K","4K"],"maxImages":4,"ratios":["1:1","16:9","4:3","3:2","2:3","3:4","9:16","21:9"],"productReference":true,"textToImage":true,"editing":true,"maxReferenceImages":14}},{"id":"seed-audio-1.0","name":"Seed-Audio 1.0","provider":"seed-audio","kind":"audio","capabilities":{"formats":["mp3"],"sampleRates":[48000],"maxImages":1}}];
function createVolcengineRegistry(createBase, config, dependencies) {
  const { presets=modelPresets, env=process.env, fetchImpl=globalThis.fetch }=dependencies;
  const baseConfig={...config,ark:{enabled:true,...config.ark}};
  const base=createBase(baseConfig,{env,fetchImpl});
  const configuredPresets=config.ark?.modelPresets ?? presets;
  if(!Array.isArray(configuredPresets))throw new Error('providers.ark.modelPresets must be an array');
  const entries=new Map();
  for(const preset of configuredPresets.filter(m=>['seedance','seedream'].includes(m.provider))){
    if(typeof preset.id!=='string'||!preset.id.trim()||!['image','video'].includes(preset.kind))throw new Error('Invalid Ark model preset');
    const field=preset.kind==='image'?'imageModel':'videoModel';
    const registry=createBase({...config,[preset.provider]:{...config.ark,...config[preset.provider],enabled:config[preset.provider]?.enabled??config.ark?.enabled??true,[field]:preset.id,...(preset.kind==='image'?{imageProfile:undefined}:{})}},{env,fetchImpl});
    const model=registry.listModels().find(m=>m.id===preset.id&&m.provider===preset.provider);
    if(model)entries.set(preset.id,{registry,model:{...model,name:preset.name||preset.id}});
  }
  const audio=config.mediakit||{};
  const keyEnv=audio.keyEnv||'MEDIAKIT_API_KEY';
  if(!/^[A-Z][A-Z0-9_]{0,79}$/.test(keyEnv))throw new Error('Invalid MediaKit key environment name');
  const audioConfigured=audio.enabled!==false&&Boolean(env[keyEnv]?.trim());
  const audioModel={id:'seed-audio-1.0',name:'Seed-Audio 1.0',provider:'seed-audio',kind:'audio',configured:audioConfigured,accountVerified:false,capabilities:{formats:['mp3'],sampleRates:[48000]}};
  const fail=(code,message,details={})=>{throw Object.assign(new Error(message),{name:'ProviderError',code,...details});};
  const check=(valid,message)=>{if(!valid)fail('INVALID_INPUT',message);};
  const timeout=audio.requestTimeoutMs??120000;
  check(Number.isInteger(timeout)&&timeout>0&&timeout<=600000,'音频请求超时设置无效');
  const api=async(path,body,signal)=>{
    if(!audioConfigured)fail('PROVIDER_NOT_CONFIGURED','请配置火山 MediaKit 的 MEDIAKIT_API_KEY，并开通音频生成服务');
    signal?.throwIfAborted();
    let response;
    try{response=await fetchImpl('https://mediakit.cn-beijing.volces.com/api/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env[keyEnv].trim(),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),redirect:'manual',signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(timeout)])});}
    catch(error){fail(body?'SUBMISSION_UNKNOWN':'PROVIDER_NETWORK_ERROR',body?'音频提交结果不明，请先核对火山任务和用量记录，勿直接重复提交':'音频任务查询失败，请稍后查询原任务',{ambiguous:Boolean(body),cause:error});}
    if(!response.ok){await response.body?.cancel();fail(body&&response.status>=500?'SUBMISSION_UNKNOWN':'PROVIDER_HTTP_ERROR','火山音频接口返回 HTTP '+response.status,{ambiguous:Boolean(body&&response.status>=500)});}
    let data;
    try{data=await response.json();}catch(error){fail(body?'SUBMISSION_UNKNOWN':'INVALID_RESPONSE','音频接口返回无效数据，请核对原任务',{ambiguous:Boolean(body),cause:error});}
    if(data.success!==true)fail('PROVIDER_REJECTED','火山音频服务未接受此请求，请检查权限和输入');
    return data;
  };
  const listModels=()=>{
    const result=base.listModels().map(m=>({...m,name:m.name||m.id}));
    for(const {model}of entries.values())if(!result.some(m=>m.id===model.id&&m.provider===model.provider))result.push(model);
    return [...result,audioModel];
  };
  const registryFor=req=>entries.get(req.model)?.registry||base;
  return Object.freeze({...base,listModels,
    submitImage:req=>registryFor(req).submitImage(req),submitVideo:req=>registryFor(req).submitVideo(req),
    async submitAudio(req){
      check(req.model===audioModel.id,'请选择已支持的火山音频模型');
      check(typeof req.prompt==='string'&&req.prompt.trim()&&req.prompt.length<=3000,'请填写 1–3000 字的音频创作需求');
      check(req.format==='mp3'&&req.sampleRate===48000,'此音频模型目前支持 MP3 / 48kHz');
      const data=await api('tools/call-maas-proxy',{api:'doubao.audio_generation',maas_params:{model:req.model,text_prompt:req.prompt,audio_config:{format:req.format,sample_rate:req.sampleRate,pitch_rate:0,speech_rate:0,loudness_rate:0}}},req.signal);
      if(typeof data.task_id!=='string'||!data.task_id||data.task_id.length>200)fail('SUBMISSION_UNKNOWN','音频提交未返回任务 ID，请核对火山任务记录',{ambiguous:true});
      return {provider:'seed-audio',taskId:data.task_id};
    },
    async pollAudio(req){
      check(typeof req.taskId==='string'&&/^[A-Za-z0-9_-]{1,200}$/.test(req.taskId),'音频任务 ID 无效');
      const data=await api('tasks/'+encodeURIComponent(req.taskId),undefined,req.signal);
      if(data.status==='completed'){
        const encoded=data.result?.maas_result?.audio;
        if(typeof encoded!=='string'||encoded.length>90*1024*1024||!encoded||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))fail('INVALID_RESPONSE','音频任务未返回有效文件');
        const bytes=Buffer.from(encoded,'base64');
        if(bytes.length<4||!(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===255&&(bytes[1]&224)===224))fail('INVALID_RESPONSE','音频文件格式不正确，未保存为作品');
        return {provider:'seed-audio',status:'succeeded',outputs:[{kind:'audio',mimeType:'audio/mpeg',bytes}]};
      }
      if(['failed','cancelled','expired'].includes(data.status))return {provider:'seed-audio',status:'failed'};
      if(!['pending','queued','processing','running','submitted'].includes(data.status))fail('INVALID_RESPONSE','音频任务状态无法识别，请核对原任务');
      return {provider:'seed-audio',status:'running'};
    },
    // Both Ark registries share the verified output URL checks, including restored descriptors.
    downloadOutput:base.downloadOutput,restoreOutput:base.restoreOutput,
  });
}
const createProviderRegistry=(config,deps)=>createVolcengineRegistry(createBaseRegistry,config,deps||{});

const MAX_FILE = 200 * 1024 * 1024;
const MAX_BACKUP = 512 * 1024 * 1024;
const ownUrl = id => `/api/oldaai/file?id=${encodeURIComponent(id)}`;
const clone = value => structuredClone(value);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const activeStatuses = new Set(['等待中', '生成中']);
const fileReferenceKeys = new Set(['fileId', 'audioFileId', 'narrationFileId', 'finalFileId']);

async function collect(body, limit, signal) {
  const chunks = []; let length = 0;
  for await (const chunk of body) {
    signal?.throwIfAborted();
    if (!(chunk instanceof Uint8Array)) throw new StudioError('invalid-file', '上传内容不是有效字节流。');
    length += chunk.byteLength;
    if (length > limit) throw new StudioError('upload-too-large', `文件超过 ${Math.floor(limit / 1024 / 1024)} MB 限制。`);
    chunks.push(Buffer.from(chunk));
  }
  signal?.throwIfAborted();
  if (!length) throw new StudioError('empty-file', '文件内容为空。');
  return Buffer.concat(chunks, length);
}

function walk(value, visit, depth = 0) {
  if (depth > 64) throw new StudioError('invalid-state', '资料嵌套层级过多。');
  if (Array.isArray(value)) return value.map(item => visit('', walk(item, visit, depth + 1)));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(key, walk(item, visit, depth + 1))]));
  return value;
}
function legacyAsset(asset, store) {
  const result = { ...asset };
  const content = [asset.image, asset.source].find(value => typeof value === 'string' && value.startsWith('data:'));
  if (content) {
    const match = /^data:([a-z0-9.+/-]+);base64,([A-Za-z0-9+/]*={0,2})$/i.exec(content);
    if (!match || !match[2]) throw new StudioError('invalid-legacy-file', '旧资料中的内嵌文件格式不正确。');
    const bytes = Buffer.from(match[2], 'base64');
    const file = store.putFile({ name: asset.name, mime: match[1], bytes });
    Object.assign(result, { fileId: file.id, mime: file.mime, size: file.size, url: ownUrl(file.id), source: ownUrl(file.id), origin: 'imported', fileMissing: false });
    if (file.mime.startsWith('image/')) result.image = ownUrl(file.id);
  } else if (!asset.fileId) {
    Object.assign(result, { origin: 'prototype', fileMissing: true, demo: true });
    delete result.url;
    if (result.type !== '图片') delete result.source;
  }
  return result;
}

export async function createStudioService({ dataDir, providerConfig = {}, providers, taskOptions = {}, ffmpegPath, credentials, productSource, catalogSource, planner } = {}) {
  const store = new StudioStore(dataDir,{productSource});
  let engine,modelPackages;
  try{modelPackages=await createModelPackages({store,credentials,registry:providers||createProviderRegistry(providerConfig),createBase:createBaseRegistry,isActive:id=>engine?.list().some(task=>!['已完成','失败','已取消','部分失败'].includes(task.status)&&[task.snapshot.params.model,task.snapshot.params.visionModelId].some(model=>String(model||'').startsWith('pkg:'+id+':')))});}
  catch(error){store.close();throw error;}
  const { withDeepSeekPlanner } = await import('./deepseek-planner.mjs');
  const registry=planner ? withDeepSeekPlanner(modelPackages.registry, planner) : modelPackages.registry;
  let renderer;
  if (ffmpegPath || process.env.OLDAAI_FFMPEG_PATH) {
    const { createVideoRenderer } = await import('./media.mjs');
    renderer = createVideoRenderer({ ffmpegPath: ffmpegPath || process.env.OLDAAI_FFMPEG_PATH, workDir: store.root });
  }
  engine = new TaskEngine({ store, providers: registry, ...taskOptions, renderer });
  engine.start();
  let closed = false;

  function bootstrap() {
    const snapshot = store.read();
    const actualTasks = engine.list();
    snapshot.state.tasks = [...actualTasks, ...snapshot.state.tasks.filter(task => !actualTasks.some(actual => actual.id === task.id))];
    const models = registry.listModels();
    const actors = registry.listActors?.() || [];
    const speechConfigured = models.some(model => model.kind === 'speech' && model.configured);
    const lastBackup = store.db.prepare('SELECT payload FROM studio_settings WHERE key=?').get('lastImportBackup');
    const productRevision=productSource?':'+createHash('sha256').update(JSON.stringify(snapshot.state.assetProducts)).digest('hex'):'';
    return { ...snapshot, ...(productSource?{testData:true,dataSource:'shared-mock'}:{}),schemaVersion: 1, cursor: `${snapshot.revision}:${actualTasks.map(task => task.updatedAt).join(',')}${productRevision}`,
      capabilities: { models, actors, digitalHuman: Boolean(renderer) && speechConfigured && actors.length > 0 && models.some(model => model.kind === 'video' && model.configured && model.capabilities?.fixedDigitalHuman),
        referenceVideoAnalysis: models.some(model => model.kind === 'vision' && model.configured && model.capabilities?.referenceVideoAnalysis), independentAudio: models.some(model=>model.kind==='audio'&&model.configured),
        videoNarration: Boolean(renderer) && speechConfigured },
      settings: { storageDir: store.root, minimaxConfigured: models.some(model => model.provider === 'minimax' && model.configured),
        seedanceConfigured: models.some(model => model.provider === 'seedance' && model.configured), seedreamConfigured: models.some(model => model.provider === 'seedream' && model.configured),
        videoCompositionConfigured: Boolean(renderer), maxFileBytes: MAX_FILE,
        ...(lastBackup ? { lastImportBackup: JSON.parse(lastBackup.payload) } : {}) } };
  }
  function save({ base, next } = {}) {
    if (!base || !next) throw new StudioError('invalid-state', '保存资料缺少原始状态或修改后的内容。');
    const basics = p => JSON.stringify(Object.fromEntries(['erpProductId', 'name', 'sku', 'brand', 'spec', 'desc', 'category'].map(key => [key, p[key]])));
    const existing = store.read().state.assetProducts;
    for (const product of next.assetProducts || []) {
      const previous = existing.find(row => row.id === product.id);
      if ((product.erpProductId || previous?.erpProductId) && (!previous || basics(product) !== basics(previous))) {
        throw new StudioError('erp-product-readonly', '关联商品的基础资料请在 ERP 修改，再从商品库更新关联。');
      }
    }
    if(productSource){
      const basics=rows=>JSON.stringify((rows||[]).map(({cover,scenes,...product})=>product));
      if(basics(base.assetProducts)!==basics(next.assetProducts))throw new StudioError('shared-product-readonly','共享模拟商品请到 ERP 维护；素材封面和场景仍可在这里保存。');
    }
    const savedTasks = store.read().state.tasks;
    const before = { ...clone(base), tasks: savedTasks };
    const after = { ...clone(next), tasks: savedTasks };
    store.mergeWrite(before, after);
    return bootstrap();
  }
  function readFile(id) { return { metadata: store.fileMetadata(id), path: store.filePath(id) }; }
  function exportFile(bytes, name, mime) {
    const file = store.putFile({ name, mime, bytes });
    return { url: `${ownUrl(file.id)}&download=1`, name: file.name, fileId: file.id };
  }
  async function upload({ name, mime, body, bytes, signal, productId, folderId } = {}) {
    const snapshot = store.read();
    if (productId && !snapshot.state.assetProducts.some(product => product.id === productId)) throw new StudioError('product-not-found', '所选产品已不存在，请重新选择。');
    if (folderId && !(snapshot.state.assetFolders[productId] || []).some(folder => folder.id === folderId)) throw new StudioError('folder-not-found', '所选文件夹已不存在，请重新选择。');
    const content = bytes instanceof Uint8Array ? bytes : await collect(body, MAX_FILE, signal);
    signal?.throwIfAborted();
    const file = store.putFile({ name, mime, bytes: content });
    const type = file.mime.startsWith('image/') ? '图片' : file.mime.startsWith('video/') ? '视频' : file.mime.startsWith('audio/') ? '音频' : /\.(txt|srt|vtt)$/i.test(file.name) ? '脚本' : '文件';
    const asset = { id: randomUUID(), name: file.name, fileId: file.id, type, mime: file.mime, size: file.size, byteSize: file.size,
      ...(type === '图片' ? { image: ownUrl(file.id) } : {}), source: ownUrl(file.id), url: ownUrl(file.id), status: '已完成',
      favorite: false, productId: productId || null, folderId: folderId || null, origin: 'uploaded', createdAt: file.createdAt };
    const current = store.read();
    if (productId && !current.state.assetProducts.some(product => product.id === productId)) throw new StudioError('product-not-found', '上传期间产品已被删除，文件已保留，请重新归类。');
    current.state.assets.unshift(asset); store.write(current.state, current.revision);
    return { asset, ...bootstrap() };
  }
  async function exportFiles({ assetIds } = {}) {
    if (!Array.isArray(assetIds) || !assetIds.length) throw new StudioError('no-selection', '请先选择要下载的素材。');
    const snapshot = store.read();
    const assets = [...new Set(assetIds)].map(id => snapshot.state.assets.find(asset => asset.id === id));
    if (assets.some(asset => !asset?.fileId)) throw new StudioError('file-missing', '所选素材含示例记录或缺少原文件，请重新上传后导出。');
    if (assets.length === 1) {
      const file = store.fileMetadata(assets[0].fileId);
      return { url: `${ownUrl(file.id)}&download=1`, name: file.name };
    }
    const { createArchive } = await import('./archive.mjs');
    const names = new Set(); let size = 0;
    const entries = assets.map((asset, index) => {
      const file = store.readFile(asset.fileId); size += file.bytes.length;
      let name = file.metadata.name;
      if (names.has(name)) name = `${String(index + 1).padStart(2, '0')}-${name}`;
      names.add(name); return { name, bytes: file.bytes };
    });
    if (size > MAX_BACKUP) throw new StudioError('export-too-large', '本次导出超过 512 MB，请分批下载。');
    return exportFile(createArchive(entries), 'OLDAAI-素材.zip', 'application/zip');
  }
  async function exportBackup() {
    const { createArchive } = await import('./archive.mjs');
    const snapshot = bootstrap();
    const ids = new Set();
    walk(snapshot.state, (key, item) => {
      if (fileReferenceKeys.has(key) && typeof item === 'string') ids.add(item);
      if (typeof item === 'string' && item.startsWith('/api/oldaai/file?')) {
        const id = new URL(item, 'http://local').searchParams.get('id'); if (id) ids.add(id);
      }
      return item;
    });
    const entries = []; const files = []; let total = 0;
    for (const id of ids) {
      const { metadata, bytes } = store.readFile(id);
      total += bytes.length;
      if (total > MAX_BACKUP - 16 * 1024 * 1024) throw new StudioError('backup-too-large', '完整备份超过单包 512 MB 限制，请先分批导出大文件。');
      const entry = `files/${metadata.id}`;
      files.push({ id: metadata.id, entry, name: metadata.name, mime: metadata.mime, size: metadata.size, sha256: metadata.sha256 });
      entries.push({ name: entry, bytes });
    }
    const manifest = { format: 'oldaai-studio-backup', version: 1, createdAt: new Date().toISOString(), state: snapshot.state,
      files, tasks: engine.list() };
    entries.unshift({ name: 'manifest.json', bytes: Buffer.from(JSON.stringify(manifest), 'utf8') });
    // Backups may contain several large assets; the file table supports the bounded archive as a file.
    const archive = createArchive(entries);
    return exportFile(archive, `OLDAAI-完整备份-${new Date().toISOString().slice(0, 10)}.zip`, 'application/zip');
  }
  function ensureImportAllowed() {
    if (engine.list().some(task => activeStatuses.has(task.status))) throw new StudioError('tasks-running', '请先等待或取消正在执行的任务，再导入资料。');
  }
  async function backupBeforeImport() {
    const before = store.read().state;
    if (before.assets.length || before.assetProducts.length || before.brandProfiles.length || before.brand.name || engine.list().length) {
      const backup = await exportBackup();
      store.db.prepare('INSERT INTO studio_settings(key,payload) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload')
        .run('lastImportBackup', JSON.stringify({ ...backup, createdAt: new Date().toISOString() }));
    }
  }
  async function importData({ state } = {}) {
    ensureImportAllowed();
    const normalized = normalizeState(state);
    if(productSource&&normalized.assetProducts.some(product=>!productSource().some(row=>row.id===product.id)))throw new StudioError('shared-product-readonly','模拟联调模式只能关联共享商品，请停用共享模拟数据后导入独立产品库。');
    await backupBeforeImport();
    ensureImportAllowed();
    store.transaction(() => {
      normalized.assets = normalized.assets.map(asset => legacyAsset(asset, store));
      normalized.tasks = normalized.tasks.map(task => ({ ...task, demo: true, origin: 'prototype' }));
      store.db.exec('DELETE FROM task_items; DELETE FROM tasks;');
      store.write(normalized, store.read().revision);
    });
    return bootstrap();
  }
  async function importFile({ name, body, signal } = {}) {
    ensureImportAllowed();
    const bytes = await collect(body, MAX_BACKUP, signal);
    if (/\.json$/i.test(name || '') || bytes[0] === 123) {
      let parsed;
      try { parsed = JSON.parse(bytes.toString('utf8')); } catch { throw new StudioError('invalid-import', '导入文件不是有效 JSON。'); }
      return importData({ state: parsed.state && parsed.format ? parsed.state : parsed });
    }
    const { readArchive } = await import('./archive.mjs');
    const entries = readArchive(bytes, { maxEntries: 10000, maxTotalBytes: MAX_BACKUP });
    let manifest;
    try { manifest = JSON.parse(entries.get('manifest.json')?.toString('utf8')); } catch { throw new StudioError('invalid-backup', '备份缺少有效清单。'); }
    if (manifest?.format !== 'oldaai-studio-backup' || manifest.version !== 1 || !Array.isArray(manifest.files)) throw new StudioError('invalid-backup', '不支持该备份格式。');
    const state = normalizeState(manifest.state);
    if(productSource&&state.assetProducts.some(product=>!productSource().some(row=>row.id===product.id)))throw new StudioError('shared-product-readonly','模拟联调模式只能关联共享商品，请停用共享模拟数据后恢复独立产品库。');
    if (!Array.isArray(manifest.tasks || [])) throw new StudioError('invalid-backup-task', '备份中的任务列表格式无效。');
    const taskIds = new Set(), requestIds = new Set();
    for (const task of manifest.tasks || []) {
      try { validateTaskRecord(task); } catch { throw new StudioError('invalid-backup-task', '备份中的任务记录不完整，原有资料未改动。'); }
      if (taskIds.has(task.id) || requestIds.has(task.requestId)) throw new StudioError('invalid-backup-task', '备份中的任务 ID 或请求 ID 重复。');
      taskIds.add(task.id); requestIds.add(task.requestId);
    }
    const seen = new Set();
    for (const file of manifest.files) {
      const content = entries.get(file.entry);
      if (seen.has(file.id) || typeof file.id !== 'string' || !content || content.length !== file.size || sha256(content) !== file.sha256) throw new StudioError('invalid-backup', '备份文件缺失、重复或校验失败，原有资料未改动。');
      seen.add(file.id);
    }
    const maps = new Map();
    await backupBeforeImport();
    ensureImportAllowed();
    store.transaction(() => {
      for (const file of manifest.files) maps.set(file.id, store.putFile({ name: file.name, mime: file.mime, bytes: entries.get(file.entry) }).id);
      const rewrite = (key, item) => {
        if (fileReferenceKeys.has(key) && typeof item === 'string') {
          if (!maps.has(item)) throw new StudioError('invalid-backup', '备份引用了缺失的文件。');
          return maps.get(item);
        }
        if (typeof item === 'string' && item.startsWith('/api/oldaai/file?')) {
          const id = new URL(item, 'http://local').searchParams.get('id');
          if (!maps.has(id)) throw new StudioError('invalid-backup', '备份中的文件链接无法恢复。');
          return ownUrl(maps.get(id));
        }
        return item;
      };
      const restored = walk(state, rewrite);
      store.db.exec('DELETE FROM task_items; DELETE FROM tasks;');
      for (const task of walk(manifest.tasks || [], rewrite)) {
        if (typeof task.id !== 'string' || typeof task.requestId !== 'string') throw new StudioError('invalid-backup', '备份中的任务记录无效。');
        if (activeStatuses.has(task.status)) {
          task.status = '失败'; task.phase = 'restore-review';
          task.items = (task.items || []).map(item => item.state === 'succeeded' ? item : { ...item, state: 'failed',
            error: { code: 'restore-review', message: '任务来自备份，请先核对供应商任务记录，再决定是否恢复。', ambiguous: true } });
        }
        store.db.prepare('INSERT INTO tasks(id,idempotency_key,payload,updated_at) VALUES(?,?,?,?)').run(task.id, task.requestId, JSON.stringify(task), task.updatedAt || task.createdAt || new Date().toISOString());
      }
      restored.tasks = restored.tasks.filter(task => task.origin === 'prototype');
      store.write(restored, store.read().revision);
    });
    return bootstrap();
  }
  async function call(operation, payload, signal) {
    if (closed) throw new StudioError('closed', '工作室服务已经关闭。');
    signal?.throwIfAborted();
    switch (operation) {
      case 'productCatalog': {
        if (!catalogSource || productSource) throw new StudioError('product-catalog-unavailable', '正式商品库不可用，请启用 ERP 插件后重新打开。');
        return { products: await catalogSource(signal) };
      }
      case 'linkProduct': {
        if (!catalogSource || productSource) throw new StudioError('product-catalog-unavailable', '正式商品库不可用，请启用 ERP 插件后重新打开。');
        const rows = await catalogSource(signal);
        const product = rows.find(row => row.id === payload?.id);
        if (!product || product.archived) throw new StudioError('product-not-found', '该商品已移除或停用，请刷新商品库。');
        const current = store.read(), state = current.state;
        const existing = state.assetProducts.find(row => row.erpProductId === product.id);
        const linked = { ...existing, id: existing?.id || randomUUID(), erpProductId: product.id, name: product.name,
          sku: product.sku || '', brand: product.brand || '', spec: product.material || '', category: product.category || '',
          desc: product.description || '', cover: existing?.cover || product.images?.[0] || '', linkedAt: new Date().toISOString() };
        if (existing) Object.assign(existing, linked); else state.assetProducts.push(linked);
        state.assetProductId = linked.id;
        store.write(state, current.revision);
        return bootstrap();
      }
      case 'bootstrap': case 'refresh': await modelPackages.call('list',{});await registry.refreshPlanningModels?.();return bootstrap();
      case 'save': return save(payload);
      case 'submit': { const task = engine.submit(modelPackages.prepareSubmission(payload)); return { task, ...bootstrap() }; }
      case 'taskAction': {
        if (!payload || !['cancel', 'retry'].includes(payload.action)) throw new StudioError('invalid-task-action', '不支持该任务操作。');
        const task = payload.action === 'cancel' ? engine.cancel(payload.taskId) : engine.retry(payload.taskId);
        return { task, ...bootstrap() };
      }
      case 'exportFiles': return exportFiles(payload);
      case 'exportBackup': return exportBackup();
      case 'importData': return importData(payload);
      default: throw new StudioError('unsupported-operation', '不支持该工作室操作。');
    }
  }
  return { modelPackages, call, upload, readFile, importFile, async close() {
    if (closed) return;
    closed = true;
    await engine.close();
    if (planner) await registry.closePlanner();
    store.close();
  } };
}
