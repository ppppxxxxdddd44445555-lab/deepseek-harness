import { ID, UserError, object, serverInput, secretInput } from './protocol.js';

const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
const fields = new Set(['id', 'name', 'enabled', 'disabled', 'type', 'transport', 'url', 'serverUrl', 'headers', 'command', 'args', 'cwd', 'env']);
const aliases = new Map([['http', 'streamable-http'], ['streamable-http', 'streamable-http'], ['streamableHttp', 'streamable-http'], ['stdio', 'stdio']]);
const placeholder = /\$\{[^}]*\}|\{\{[^}]*\}\}|YOUR_(?:API_?KEY|TOKEN|SECRET)|<[^>]*(?:TOKEN|KEY|SECRET)[^>]*>/i;

function stableId(key) {
  if (ID.test(key)) return key;
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  let base = key.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'mcp';
  if (!/^[a-z]/.test(base)) base = 'mcp-' + base;
  return base.slice(0, 15) + '-' + hash.toString(16).padStart(8, '0');
}

function rejectPlaceholders(value, path = '') {
  if (typeof value === 'string' && placeholder.test(value)) throw new UserError(`${path || '配置'} 含有占位符，请先填写实际值。`);
  if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
    if (forbidden.has(key)) throw new UserError('不支持此字段名称。');
    rejectPlaceholders(child, path ? `${path}.${key}` : key);
  }
}

function normalize(key, value, developerMode) {
  const row = object(value);
  for (const key of Object.keys(row)) if (!fields.has(key)) throw new UserError('配置含有不支持的字段，请按接入文档调整（OAuth、SSE 和扩展选项暂不支持）。');
  rejectPlaceholders(row);
  if (row.type !== undefined && !aliases.has(row.type) || row.transport !== undefined && !aliases.has(row.transport)) throw new UserError('连接方式不支持；当前支持 Streamable HTTP 和 stdio，暂不支持 SSE。');
  if (row.type !== undefined && row.transport !== undefined && aliases.get(row.type) !== aliases.get(row.transport)) throw new UserError('type 与 transport 的连接方式不一致。');
  const transport = aliases.get(row.transport ?? row.type) ?? (row.command !== undefined ? 'stdio' : 'streamable-http');
  if (row.enabled !== undefined && typeof row.enabled !== 'boolean' || row.disabled !== undefined && typeof row.disabled !== 'boolean') throw new UserError('enabled / disabled 必须是布尔值。');
  if (row.enabled !== undefined && row.disabled !== undefined && row.enabled === row.disabled) throw new UserError('enabled 与 disabled 的值冲突。');
  if (row.url !== undefined && row.serverUrl !== undefined && row.url !== row.serverUrl) throw new UserError('url 与 serverUrl 地址不一致。');
  if (transport === 'stdio' && (row.url !== undefined || row.serverUrl !== undefined || row.headers !== undefined)) throw new UserError('stdio 配置不能含 url 或 headers，请使用 command / args / env。');
  if (transport !== 'stdio' && ['command', 'args', 'cwd', 'env'].some(k => row[k] !== undefined)) throw new UserError('HTTP 配置不能含 command / args / cwd / env。');
  if (row.args !== undefined && (!Array.isArray(row.args) || !row.args.every(v => typeof v === 'string'))) throw new UserError('args 必须是字符串数组。');
  const server = serverInput({
    id: row.id ?? stableId(key), name: row.name ?? key, enabled: row.enabled ?? !row.disabled, transport,
    url: row.url ?? row.serverUrl, command: row.command, args: row.args ?? [], cwd: row.cwd ?? '',
  }, developerMode);
  const secrets = secretInput((transport === 'stdio' ? row.env : row.headers) ?? {}, transport);
  if (transport !== 'stdio' && new Set(Object.keys(secrets).map(k => k.toLowerCase())).size !== Object.keys(secrets).length) throw new UserError('headers 不能重复使用同名请求头（忽略大小写）。');
  return { server, secrets };
}

export function parseImport(raw, developerMode = false) {
  if (typeof raw !== 'string' || raw.length > 100000) throw new UserError('JSON 配置过大，最多 100000 字符。');
  let data;
  try { data = object(JSON.parse(raw.replace(/^\uFEFF/, ''))); }
  catch { throw new UserError('JSON 格式不正确，请检查逗号、引号和括号。'); }
  let map;
  if (data.mcpServers !== undefined || data.servers !== undefined) {
    if (data.mcpServers !== undefined && data.servers !== undefined) throw new UserError('请使用 mcpServers 或 servers 中的一种格式。');
    if (Object.keys(data).some(k => !['mcpServers', 'servers', '$schema'].includes(k))) throw new UserError('根配置含有不支持的字段，请只导入 MCP 配置部分。');
    map = object(data.mcpServers ?? data.servers);
  } else if (data.url !== undefined || data.serverUrl !== undefined || data.command !== undefined) {
    map = { [data.id ?? data.name ?? 'imported-mcp']: data };
  } else map = data;
  const entries = Object.entries(map);
  if (!entries.length || entries.length > 128) throw new UserError('请提供 1～128 个 MCP 配置；最多保存 32 个服务。');
  if (entries.some(([key]) => forbidden.has(key))) throw new UserError('不支持此服务名称。');
  const occupied = new Set();
  return entries.map(([key, value]) => {
    try {
      const result = normalize(key, value, developerMode);
      if (occupied.has(result.server.id)) throw new UserError('导入内容中有重复的服务 ID，请修改后再试。');
      occupied.add(result.server.id);
      return { key, ...result };
    } catch (error) {
      return { key, error: error instanceof UserError ? error.message : '配置格式不正确，请检查字段类型。' };
    }
  });
}

export function previewImport(raw, servers = [], developerMode = false) {
  return parseImport(raw, developerMode).map(row => {
    if (row.error) return { key: row.key, error: row.error };
    const old = servers.find(s => s.id === row.server.id);
    // Only normalized metadata leaves the host; headers/env never leave this module.
    return { key: row.key, server: row.server, secretCount: Object.keys(row.secrets).length,
      duplicate: !!old, expectedVersion: old?.version, existingName: old?.name };
  });
}

export function planImport(raw, choices, servers = [], developerMode = false) {
  if (!Array.isArray(choices) || choices.length > 128) throw new UserError('请选择要导入的服务。');
  const selected = new Map();
  for (const choice of choices) {
    object(choice);
    if (typeof choice.key !== 'string' || selected.has(choice.key) || !['skip', 'new', 'replace'].includes(choice.action)) throw new UserError('导入选项不正确。');
    selected.set(choice.key, choice);
  }
  const entries = parseImport(raw, developerMode);
  if (choices.some(c => !entries.some(e => e.key === c.key))) throw new UserError('导入预览已变化，请重新校验。');
  const reserved = new Set();
  let count = servers.length;
  return entries.map(row => {
    const choice = selected.get(row.key);
    const base = { key: row.key, id: row.server?.id, name: row.server?.name ?? row.key };
    if (!choice || choice.action === 'skip') return { ...base, status: 'skipped' };
    if (row.error) return { ...base, status: 'error', message: row.error };
    try {
      const server = serverInput({ ...row.server, id: choice.id ?? row.server.id, name: choice.name ?? row.server.name }, developerMode);
      const old = servers.find(s => s.id === server.id);
      if (reserved.has(server.id)) throw new UserError('本批次中有重复的目标 ID。');
      if (choice.action === 'replace') {
        if (!old || choice.expectedVersion !== old.version) throw new UserError('原配置已变化，请重新校验预览后再替换。', 'conflict');
      } else {
        if (old) throw new UserError('服务 ID 已存在，请选择替换或使用新的 ID。', 'conflict');
        if (count >= 32) throw new UserError('最多保存 32 个 MCP 服务，请减少导入数量。');
        count++;
      }
      reserved.add(server.id);
      return { ...base, id: server.id, name: server.name, status: 'ready', payload: {
        create: choice.action === 'new', expectedVersion: old?.version, server, secrets: row.secrets,
      } };
    } catch (error) { return { ...base, status: 'error', message: error instanceof UserError ? error.message : '导入选项格式不正确。' }; }
  });
}
