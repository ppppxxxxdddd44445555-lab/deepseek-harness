import { DatabaseSync } from 'node:sqlite';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, renameSync, readFileSync, existsSync, realpathSync, lstatSync, unlinkSync } from 'node:fs';
import { resolve, join, relative, isAbsolute, basename, dirname } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

export class StudioError extends Error {
  constructor(code, message, details) { super(message); this.name = 'StudioError'; this.code = code; this.publicMessage = message; this.details = details; }
}

export function emptyState() {
  return { schemaVersion: 1, brand: { name: '', tagline: '', primary: '#BE5B35', secondary: '#8D9B72', language: '英文' },
    brandProfiles: [], assets: [], assetProducts: [], assetFolders: {}, tasks: [], videoProjects: [],
    selectedAssets: [], generated: {}, options: {}, editor: { title: '', subtitle: '', color: '#BE5B35', size: 34, image: 0, versions: [] },
    script: [], productSchemaVersion: 2, context: { region: '美国', platform: '亚马逊', brand: '全部' }, assetQuery: '' };
}

function json(value) {
  const encoded = JSON.stringify(value);
  if (!encoded || encoded.length > 16 * 1024 * 1024) throw new StudioError('invalid-state', '资料过大或不是有效 JSON，请使用文件上传入口。');
  return JSON.parse(encoded, (key, item) => {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new StudioError('invalid-state', '资料包含不支持的字段。');
    return item;
  });
}

function record(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function uniqueIds(items, name) {
  const ids = new Set();
  for (const item of items) {
    if (!record(item) || typeof item.id !== 'string' || !item.id || ids.has(item.id)) throw new StudioError('invalid-state', `${name}的 ID 缺失或重复。`);
    ids.add(item.id);
  }
  return ids;
}

export function normalizeState(input) {
  if (!record(input)) throw new StudioError('invalid-state', '资料必须是 JSON 对象。');
  const state = { ...emptyState(), ...json(input) };
  for (const key of ['assets', 'assetProducts', 'brandProfiles', 'tasks', 'videoProjects']) {
    if (!Array.isArray(state[key])) throw new StudioError('invalid-state', `${key} 必须是列表。`);
  }
  if (!record(state.brand) || !record(state.assetFolders)) throw new StudioError('invalid-state', '品牌或文件夹资料格式不正确。');
  const productIds = uniqueIds(state.assetProducts, '产品');
  for (const product of state.assetProducts) {
    if (typeof product.name !== 'string' || !product.name.trim()) throw new StudioError('invalid-product', '产品名称不能为空。');
    product.name = product.name.trim();
  }
  uniqueIds(state.assets, '素材');
  for (const [productId, folders] of Object.entries(state.assetFolders)) {
    if (!productIds.has(productId)) { delete state.assetFolders[productId]; continue; }
    if (!Array.isArray(folders)) throw new StudioError('invalid-folder', '文件夹列表格式不正确。');
    uniqueIds(folders, '文件夹');
    for (const folder of folders) if (typeof folder.name !== 'string' || !folder.name.trim()) throw new StudioError('invalid-folder', '文件夹名称不能为空。');
  }
  for (const asset of state.assets) {
    if (!productIds.has(asset.productId)) asset.productId = null;
    const folders = state.assetFolders[asset.productId] || [];
    if (!folders.some(folder => folder.id === asset.folderId)) asset.folderId = null;
  }
  state.schemaVersion = 1;
  return state;
}

const missing = Symbol('missing');
function keyedArray(value) { return Array.isArray(value) && value.every(item => record(item) && typeof item.id === 'string'); }

function mergeValue(base, next, current, path = '') {
  if (isDeepStrictEqual(base, next)) return current;
  if (isDeepStrictEqual(base, current) || isDeepStrictEqual(next, current)) return next;
  if (record(base) && record(next) && record(current)) {
    const output = {};
    for (const key of new Set([...Object.keys(base), ...Object.keys(next), ...Object.keys(current)])) {
      const item = mergeValue(Object.hasOwn(base, key) ? base[key] : missing,
        Object.hasOwn(next, key) ? next[key] : missing, Object.hasOwn(current, key) ? current[key] : missing, `${path}/${key}`);
      if (item !== missing) output[key] = item;
    }
    return output;
  }
  if (keyedArray(base) && keyedArray(next) && keyedArray(current)) {
    const maps = [base, next, current].map(items => new Map(items.map(item => [item.id, item])));
    const ids = [...new Set([...next.map(item => item.id), ...current.map(item => item.id), ...base.map(item => item.id)])];
    return ids.flatMap(id => {
      const result = mergeValue(...maps.map(map => map.has(id) ? map.get(id) : missing), `${path}/${id}`);
      return result === missing ? [] : [result];
    });
  }
  throw new StudioError('state-conflict', '资料已在其他操作中更新，当前修改仍保留，请刷新后核对。', { path });
}

export class StudioStore {
  constructor(directory,{productSource}={}) {
    this.productSource=productSource;
    if (typeof directory !== 'string' || !directory.trim()) throw new StudioError('data-directory-required', '请先配置 OLDAAI 数据目录。');
    this.root = resolve(directory);
    mkdirSync(this.root, { recursive: true });
    this.root = realpathSync(this.root);
    mkdirSync(join(this.root, 'files'), { recursive: true });
    if (lstatSync(join(this.root, 'files')).isSymbolicLink()) throw new StudioError('unsafe-path', '文件目录不能是符号链接。');
    this.db = new DatabaseSync(join(this.root, 'studio.sqlite'));
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS studio_state (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, payload TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
        sha256 TEXT NOT NULL, storage_key TEXT NOT NULL, created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, idempotency_key TEXT UNIQUE NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS task_items (id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES tasks(id), payload TEXT NOT NULL);`);
    this.db.exec('CREATE TABLE IF NOT EXISTS studio_settings (key TEXT PRIMARY KEY, payload TEXT NOT NULL)');
    this.db.prepare('INSERT OR IGNORE INTO studio_state(id,revision,payload) VALUES(1,0,?)').run(JSON.stringify(emptyState()));
    this.closed = false;
    this.pendingFiles = null;
  }
  read() {
    const row = this.db.prepare('SELECT revision,payload FROM studio_state WHERE id=1').get();
    const state=JSON.parse(row.payload);
    if(this.productSource){
      state.assetProducts=this.productSource().map(product=>({...product,...state.sharedProductCreative?.[product.id]}));
      state.options={...state.options,sharedMock:true};
    }
    return { revision: row.revision, state };
  }
  write(input, expectedRevision) {
    let state;
    if(this.productSource){
      const products=this.productSource();
      const creative=Object.fromEntries(products.map(product=>{
        const selected=input.assetProducts?.find(row=>row.id===product.id);
        return [product.id,{...(selected&&Object.hasOwn(selected,'cover')?{cover:selected.cover}:{}),...(selected&&Object.hasOwn(selected,'scenes')?{scenes:selected.scenes}:{})}];
      }));
      state=normalizeState({...input,assetProducts:products,sharedProductCreative:creative});
      state.assetProducts=[];
    }else state = normalizeState(input);
    const result = this.db.prepare('UPDATE studio_state SET payload=?,revision=revision+1 WHERE id=1 AND revision=?')
      .run(JSON.stringify(state), expectedRevision);
    if (!result.changes) throw new StudioError('revision-conflict', '资料已经更新，请重新读取后再保存。');
    return this.read();
  }
  mergeWrite(base, next) {
    const current = this.read();
    return this.write(mergeValue(json(base), json(next), current.state), current.revision);
  }
  transaction(work) {
    if (this.pendingFiles) throw new StudioError('nested-transaction', '资料事务不能嵌套。');
    const files = new Map();
    this.db.exec('BEGIN IMMEDIATE'); this.pendingFiles = files;
    try {
      const result = work();
      if (result && typeof result.then === 'function') throw new StudioError('async-transaction', '资料事务中不能包含异步请求。');
      this.db.exec('COMMIT'); return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      for (const [path, key] of files) {
        if (!this.db.prepare('SELECT COUNT(*) count FROM files WHERE storage_key=?').get(key).count) {
          try { unlinkSync(path); } catch (cleanupError) { if (cleanupError.code !== 'ENOENT') error.cleanupFailed = true; }
        }
      }
      throw error;
    } finally { this.pendingFiles = null; }
  }
  putFile({ name, mime = 'application/octet-stream', bytes }) {
    const limit = mime === 'application/zip' ? 512 * 1024 * 1024 : 200 * 1024 * 1024;
    if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0 || bytes.byteLength > limit) throw new StudioError('invalid-file', `文件不能为空，且不能超过 ${Math.floor(limit / 1024 / 1024)} MB。`);
    const safeName = basename(String(name || '未命名文件').replaceAll('\\', '/')).replace(/[\x00-\x1f<>:"|?*]/g, '_').slice(0, 180) || '未命名文件';
    const hash = createHash('sha256').update(bytes).digest('hex');
    const key = `files/${hash}`;
    const destination = this.#safePath(key);
    if (existsSync(destination) && lstatSync(destination).isSymbolicLink()) throw new StudioError('unsafe-path', '文件目标不能是符号链接。');
    if (!existsSync(destination)) {
      const temporary = join(this.root, 'files', `.upload-${randomUUID()}`);
      writeFileSync(temporary, bytes, { flag: 'wx', mode: 0o600 });
      renameSync(temporary, destination);
      this.pendingFiles?.set(destination, key);
    }
    const metadata = { id: randomUUID(), name: safeName, mime: String(mime).slice(0, 150), size: bytes.byteLength,
      sha256: hash, storageKey: key, createdAt: new Date().toISOString() };
    this.db.prepare('INSERT INTO files(id,name,mime,size,sha256,storage_key,created_at) VALUES(?,?,?,?,?,?,?)')
      .run(metadata.id, metadata.name, metadata.mime, metadata.size, hash, key, metadata.createdAt);
    return metadata;
  }
  fileMetadata(id) {
    const row = this.db.prepare('SELECT * FROM files WHERE id=?').get(String(id));
    if (!row) throw new StudioError('file-not-found', '文件不存在或已被移除。');
    return { id: row.id, name: row.name, mime: row.mime, size: row.size, sha256: row.sha256,
      storageKey: row.storage_key, createdAt: row.created_at };
  }
  filePath(id) {
    const file = this.fileMetadata(id);
    const candidate = this.#safePath(file.storageKey);
    const actual = realpathSync(candidate);
    const rel = relative(this.root, actual);
    if (rel.startsWith('..') || isAbsolute(rel)) throw new StudioError('unsafe-path', '文件路径超出资料目录。');
    return actual;
  }
  readFile(id) { return { metadata: this.fileMetadata(id), bytes: readFileSync(this.filePath(id)) }; }
  #safePath(key) {
    const candidate = resolve(this.root, key);
    const rel = relative(this.root, candidate);
    if (rel.startsWith('..') || isAbsolute(rel)) throw new StudioError('unsafe-path', '文件路径超出资料目录。');
    const parent = realpathSync(dirname(candidate));
    const parentRel = relative(this.root, parent);
    if (parentRel.startsWith('..') || isAbsolute(parentRel)) throw new StudioError('unsafe-path', '文件目录已改变，未写入资料目录外的路径。');
    return candidate;
  }
  close() { if (!this.closed) { this.db.close(); this.closed = true; } }
}
