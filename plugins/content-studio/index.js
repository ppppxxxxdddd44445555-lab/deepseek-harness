import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { resolve } from 'node:path';

export const name = 'oldaai-content-studio';
export const inject = ['connection', 'tools', 'credentials', 'llm', 'agentDefaultModel', 'sessions', 'sessionPersistence'];

const OPERATIONS = new Set(['bootstrap', 'save', 'submit', 'refresh', 'taskAction', 'exportFiles', 'exportBackup', 'importData', 'productCatalog', 'linkProduct']);
const FILE_ROUTE = '/api/oldaai/file';
const UPLOAD_ROUTE = '/api/oldaai/upload';
const IMPORT_ROUTE = '/api/oldaai/import';
const DEFAULT_MAX_UPLOAD_BYTES = 2 * 1024 * 1024 * 1024;

class HostInputError extends Error {
  constructor(code, publicMessage, status = 400) {
    super(publicMessage);
    this.code = code;
    this.publicMessage = publicMessage;
    this.status = status;
  }
}

function safeError(error) {
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
    return { code: 'oldaai/cancelled', message: '操作已取消。', details: {} };
  }
  if (typeof error?.publicMessage === 'string' && typeof error?.code === 'string' && /^(?:oldaai\/)?[a-z0-9-]+$/.test(error.code)) {
    return { code: error.code.startsWith('oldaai/') ? error.code : `oldaai/${error.code}`, message: error.publicMessage.slice(0, 1000), details: {} };
  }
  return { code: 'oldaai/internal', message: '操作未完成，请检查任务详情或稍后重试。', details: {} };
}

function errorResponse(error) {
  const value = safeError(error);
  const status = error instanceof HostInputError ? error.status : value.code === 'oldaai/cancelled' ? 499 : ['oldaai/not-found', 'oldaai/file-not-found'].includes(value.code) ? 404 : value.code === 'oldaai/revision-conflict' ? 409 : value.code === 'oldaai/internal' ? 500 : 400;
  return Response.json({ ok: false, error: value }, { status });
}

function requestSignal(request, lifetime) {
  return AbortSignal.any([request.signal, lifetime]);
}

function assetId(url) {
  const value = url.searchParams.get('id');
  if (value === null || value.length > 200 || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new HostInputError('oldaai/input-invalid', '文件标识无效。');
  }
  return value;
}

function optionalId(value, label) {
  if (value === null || value === '') return undefined;
  if (value.length > 200 || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new HostInputError('oldaai/input-invalid', `${label}标识无效。`);
  }
  return value;
}

function cleanName(value) {
  const name = String(value || 'upload.bin').split(/[\\/]/).at(-1).replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!name || name.length > 300) throw new HostInputError('oldaai/input-invalid', '文件名无效。');
  return name;
}

function mediaType(value) {
  const type = String(value || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  return /^(image\/(?:png|jpeg|webp|gif|avif|bmp)|video\/(?:mp4|webm|quicktime)|audio\/(?:mpeg|mp4|wav|x-wav|ogg|webm)|application\/(?:zip|json|octet-stream))$/.test(type)
    ? type : 'application/octet-stream';
}

function attachmentHeader(name, download) {
  const ascii = name.replace(/[^\x20-\x7e]|["\\]/g, '_');
  const encoded = encodeURIComponent(name).replace(/['()*]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
  return `${download ? 'attachment' : 'inline'}; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

function byteRange(header, size) {
  if (header === null) return undefined;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2]) || size === 0) return null;
  let start;
  let end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) return null;
    end = Math.min(end, size - 1);
  }
  return { start, end };
}

async function serveFile(service, request, lifetime) {
  try {
    const url = new URL(request.url);
    const id = assetId(url);
    const file = await service.readFile(id);
    if (!file) throw new HostInputError('oldaai/not-found', '文件不存在。', 404);
    const bytes = file.bytes;
    const size = file.path ? (await stat(file.path)).size : bytes?.byteLength;
    if (!Number.isSafeInteger(size) || size < 0) throw new Error('invalid stored file');
    const metadata = file.metadata || {};
    const headers = new Headers({
      'accept-ranges': 'bytes',
      'content-type': mediaType(metadata.mime || metadata.type),
      'content-disposition': attachmentHeader(cleanName(metadata.name || `${id}.bin`), url.searchParams.get('download') === '1'),
      'x-content-type-options': 'nosniff',
      'content-security-policy': "sandbox; default-src 'none'",
      'cache-control': 'private, no-store',
    });
    const range = byteRange(request.headers.get('range'), size);
    if (range === null) {
      headers.set('content-range', `bytes */${size}`);
      headers.set('content-length', '0');
      return new Response(null, { status: 416, headers });
    }
    const start = range?.start ?? 0;
    const end = range?.end ?? size - 1;
    headers.set('content-length', String(range ? end - start + 1 : size));
    if (range) headers.set('content-range', `bytes ${start}-${end}/${size}`);
    let body = null;
    if (request.method !== 'HEAD' && size > 0) {
      body = file.path
        ? Readable.toWeb(createReadStream(file.path, { start, end, signal: requestSignal(request, lifetime) }))
        : new Uint8Array(bytes.buffer, bytes.byteOffset + start, end - start + 1);
    }
    return new Response(body, { status: range ? 206 : 200, headers });
  } catch (error) {
    if (error?.code === 'ENOENT') error = new HostInputError('oldaai/not-found', '文件不存在。', 404);
    return errorResponse(error);
  }
}

async function receiveUpload(service, request, lifetime, maxUploadBytes, importing = false) {
  try {
    const url = new URL(request.url);
    const declared = request.headers.get('content-length');
    if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxUploadBytes)) {
      throw new HostInputError('oldaai/upload-too-large', '文件超过上传大小限制。', 413);
    }
    if (request.body === null) throw new HostInputError('oldaai/input-invalid', '请选择需要上传的文件。');
    const signal = requestSignal(request, lifetime);
    async function* limitedBody() {
      let received = 0;
      for await (const chunk of request.body) {
        signal.throwIfAborted();
        received += chunk.byteLength;
        if (received > maxUploadBytes) throw new HostInputError('oldaai/upload-too-large', '文件超过上传大小限制。', 413);
        yield chunk;
      }
      signal.throwIfAborted();
    }
    const value = await service[importing ? 'importFile' : 'upload']({
      name: cleanName(url.searchParams.get('name')),
      mime: mediaType(request.headers.get('content-type')),
      ...importing ? {} : {
        productId: optionalId(url.searchParams.get('productId'), '产品'),
        folderId: optionalId(url.searchParams.get('folderId'), '文件夹'),
      },
      body: limitedBody(),
      signal,
    });
    return Response.json({ ok: true, value }, { status: importing ? 200 : 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Mount only this plugin's routes. The Connection carrier owns admission and authentication. */
export async function mountStudioHost(ctx, service, config = {}) {
  const limit = config.maxUploadBytes ?? DEFAULT_MAX_UPLOAD_BYTES;
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    await service.close();
    throw new HostInputError('oldaai/config-invalid', 'maxUploadBytes 必须为正整数。');
  }
  const lifetime = new AbortController();
  const disposers = [];
  let closed = false;
  const cleanup = async () => {
    if (closed) return;
    closed = true;
    lifetime.abort();
    const failures = [];
    for (const dispose of disposers.reverse()) {
      try { await dispose(); } catch (error) { failures.push(error); }
    }
    try { await service.close(); } catch (error) { failures.push(error); }
    if (failures.length) throw new AggregateError(failures, 'OLDAAI cleanup failed');
  };
  const invoke = async (operation, payload, signal) => {
    try {
      if (!OPERATIONS.has(operation)) throw new HostInputError('oldaai/operation-invalid', '工作室操作不存在。');
      if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) throw new HostInputError('oldaai/input-invalid', '操作参数必须为对象。');
      const callSignal = signal ? AbortSignal.any([signal, lifetime.signal]) : lifetime.signal;
      callSignal.throwIfAborted();
      return { ok: true, value: await service.call(operation, payload, callSignal) };
    } catch (error) {
      return { ok: false, error: safeError(error) };
    }
  };
  try {
    disposers.push(ctx.connection.fetch.register({
      path: '/api/oldaai/rpc', methods: ['POST'], requestBody: 'buffered',
      fetch: async request => {
        let body;
        try { body = await request.json(); }
        catch { return Response.json({ ok: false, error: { code: 'oldaai/input-invalid', message: '请求必须为 JSON 对象。' } }, { status: 400 }); }
        return Response.json(await invoke(body?.operation, body?.payload, request.signal));
      },
    }));
    disposers.push(ctx.connection.fetch.register({path:'/api/oldaai/model-packages',methods:['POST'],requestBody:'buffered',fetch:async request=>{
      try{const body=await request.json();if(!body||!['list','save','remove','verify'].includes(body.operation)||!body.payload||typeof body.payload!=='object'||Array.isArray(body.payload))throw new HostInputError('oldaai/input-invalid','套餐操作参数无效');const result=await service.modelPackages.call(body.operation,body.payload,requestSignal(request,lifetime.signal));return Response.json({ok:true,value:result});}
      catch(error){return errorResponse(error);}
    }}));
    disposers.push(ctx.connection.fetch.register({
      path: UPLOAD_ROUTE, methods: ['POST'], requestBody: 'streaming',
      fetch: request => receiveUpload(service, request, lifetime.signal, limit),
    }));
    disposers.push(ctx.connection.fetch.register({
      path: FILE_ROUTE, methods: ['GET', 'HEAD'], requestBody: 'buffered',
      fetch: request => serveFile(service, request, lifetime.signal),
    }));
    disposers.push(ctx.connection.fetch.register({
      path: IMPORT_ROUTE, methods: ['POST'], requestBody: 'streaming',
      fetch: request => receiveUpload(service, request, lifetime.signal, limit, true),
    }));
    if (ctx.tools) {
      disposers.push(ctx.tools.register({
        name: 'oldaai_studio',
        description: '读取或操作 OLDAAI 内容工作室。bootstrap 读取产品、品牌、素材与任务，refresh 查询已提交任务；save 保存业务资料，submit 提交真实生成，taskAction 取消或重试任务，exportFiles/exportBackup 导出，importData 导入。submit 与 retry 可能产生供应商费用，必须由宿主向用户请求一次性批准。不能配置密钥、代表用户批准操作或修改权限。payload 与工作室界面使用相同业务参数，先 bootstrap 读取当前状态再修改。',
        parameters: {
          type: 'object', additionalProperties: false,
          properties: {
            operation: { type: 'string', enum: [...OPERATIONS].filter(operation=>!['productCatalog','linkProduct'].includes(operation)), description: '工作室业务操作。' },
            payload: { type: 'object', additionalProperties: true, description: '对应操作的业务参数；读取时传空对象。' },
          },
          required: ['operation', 'payload'],
        },
        output: {
          schema: {},
          render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
        },
        isConcurrencySafe: args => args?.operation === 'bootstrap',
        execute: (args, exec) => {
          if(['productCatalog','linkProduct'].includes(args?.operation))throw new HostInputError('oldaai/unsupported-operation','正式商品库选择仅在工作室界面开放。');
          return invoke(args?.operation, args?.payload, exec.signal);
        },
      }));
      disposers.push(ctx.on('tools/pre-execute', async (exec, next) => {
        const decision = await next();
        if (decision.kind !== 'allow' || exec.name !== 'oldaai_studio') return decision;
        const args = exec.arguments;
        const paid = args?.operation === 'submit' || (args?.operation === 'taskAction' && args?.payload?.action === 'retry');
        if (!paid) return decision;
        return {
          kind: 'ask',
          reason: 'OLDAAI generation may incur provider charges; approve this request once before submitting or retrying.',
          displayReason: {
            en: 'This OLDAAI generation may incur provider charges. Approve this request once?',
            zh: '本次 OLDAAI 生成或重试可能产生供应商费用，请确认是否执行。',
          },
        };
      }));
    }
    ctx.effect(() => cleanup, 'oldaai: routes and studio service');
    return cleanup;
  } catch (error) {
    await cleanup();
    throw error;
  }
}

function approvedList(value, label) {
  if (value === undefined || value === null || value === '') return [];
  let parsed;
  try { parsed = typeof value === 'string' ? JSON.parse(value) : structuredClone(value); }
  catch { throw new HostInputError('oldaai/config-invalid', `${label} 必须是有效的 JSON 数组。`); }
  if (!Array.isArray(parsed)) throw new HostInputError('oldaai/config-invalid', `${label} 必须为数组。`);
  const ids = new Set();
  const indexes = new Set();
  const assets = new Set();
  const actors = label.endsWith('.avatars');
  if (actors && parsed.length > 6) throw new HostInputError('oldaai/config-invalid', '演员配置最多包含 6 项。');
  for (const item of parsed) {
    if (!item || typeof item !== 'object' || typeof item.assetId !== 'string' || !/^asset-[A-Za-z0-9_-]+$/.test(item.assetId)) {
      throw new HostInputError('oldaai/config-invalid', `${label} 只能使用用户明确配置的已批准 Asset ID。`);
    }
    if (assets.has(item.assetId)) throw new HostInputError('oldaai/config-invalid', `${label} 的 Asset ID 不能重复。`);
    assets.add(item.assetId);
    if (actors) {
      if (!Number.isInteger(item.index) || item.index < 0 || item.index > 5 || indexes.has(item.index)
        || typeof item.id !== 'string' || !item.id.trim() || item.id.length > 160 || ids.has(item.id)
        || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 160) {
        throw new HostInputError('oldaai/config-invalid', '演员需要唯一的位置 0–5、ID、名称与已批准 Asset ID。');
      }
      indexes.add(item.index); ids.add(item.id);
    } else if (!['image', 'video', 'audio'].includes(item.kind)) {
      throw new HostInputError('oldaai/config-invalid', `${label} 的 kind 必须为 image、video 或 audio。`);
    }
  }
  return parsed;
}

/** Resolve Host-only configuration before opening storage; never copies credential values from env. */
export function resolveHostOptions(config = {}, env = process.env) {
  const configuredDirectory = config.dataDir || env.OLDAAI_DATA_DIR;
  if (typeof configuredDirectory !== 'string' || !configuredDirectory.trim()) {
    throw new HostInputError('oldaai/config-invalid', '请设置 OLDAAI_DATA_DIR 环境变量或插件 dataDir 配置，指向工作室的数据目录。');
  }
  if (config.providers !== undefined && (!config.providers || typeof config.providers !== 'object' || Array.isArray(config.providers))) {
    throw new HostInputError('oldaai/config-invalid', 'providers 必须为对象。');
  }
  const providerConfig = structuredClone(config.providers || {});
  for (const name of ['ark', 'minimax', 'seedance']) {
    if (providerConfig[name] !== undefined && (!providerConfig[name] || typeof providerConfig[name] !== 'object' || Array.isArray(providerConfig[name]))) {
      throw new HostInputError('oldaai/config-invalid', `providers.${name} 必须为对象。`);
    }
  }
  providerConfig.minimax ||= {};
  if (!Object.hasOwn(providerConfig.minimax, 'visionModel') && env.OLDAAI_MINIMAX_VISION_MODEL) providerConfig.minimax.visionModel = env.OLDAAI_MINIMAX_VISION_MODEL;
  providerConfig.ark ||= {};
  providerConfig.ark.avatars = approvedList(providerConfig.ark.avatars ?? env.OLDAAI_ARK_ACTORS_JSON, 'providers.ark.avatars');
  providerConfig.ark.approvedAssets = approvedList(providerConfig.ark.approvedAssets ?? env.OLDAAI_ARK_APPROVED_ASSETS_JSON, 'providers.ark.approvedAssets');
  for (const field of ['avatars', 'approvedAssets']) {
    if (Object.hasOwn(providerConfig.seedance || {}, field)) providerConfig.seedance[field] = approvedList(providerConfig.seedance[field], `providers.seedance.${field}`);
  }
  const planMaxTokens = config.planMaxTokens ?? 16384;
  const planTimeoutMs = config.planTimeoutMs ?? 120000;
  if (!Number.isInteger(planMaxTokens) || planMaxTokens < 1024 || planMaxTokens > 32768
    || !Number.isInteger(planTimeoutMs) || planTimeoutMs < 1000 || planTimeoutMs > 600000) {
    throw new HostInputError('oldaai/config-invalid', 'planMaxTokens 须为 1024–32768，planTimeoutMs 须为 1000–600000。');
  }
  return { dataDir: resolve(configuredDirectory), providerConfig, ffmpegPath: config.ffmpegPath || env.OLDAAI_FFMPEG_PATH,
    plannerLimits: { maxTokens: planMaxTokens, timeoutMs: planTimeoutMs } };
}

export async function apply(ctx, config = {}) {
  const options = resolveHostOptions(config);
  options.planner = { llm: ctx.llm, selection: () => ctx.agentDefaultModel?.currentSelection(), sessions: ctx.sessions, persistence: ctx.sessionPersistence,
    ...options.plannerLimits };
  const { createStudioService } = await import('./src/service.mjs');
  if(config.sharedMock===true){ctx.inject(['sharedMockData'],async bound=>{
    const service=await createStudioService({...options,dataDir:resolve(options.dataDir,'shared-mock'),credentials:ctx.credentials,
      productSource:()=>bound.sharedMockData.studioProducts()});
    return mountStudioHost(bound,service,config);
  });return;}
  const service = await createStudioService({...options,credentials:ctx.credentials,catalogSource:async signal=>{
    const library=ctx.get('erpProducts');
    if(!library?.list)throw new HostInputError('oldaai/product-catalog-unavailable','正式商品库不可用，请启用 ERP 插件后重新打开。');
    return library.list(signal);
  }});
  return mountStudioHost(ctx, service, config);
}
