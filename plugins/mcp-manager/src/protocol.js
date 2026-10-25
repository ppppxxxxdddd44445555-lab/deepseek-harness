export const NS = 'orld-mcp-manager';
export const ID = /^[a-z][a-z0-9_-]{0,23}$/;
export class UserError extends Error { constructor(message, code = 'invalid') { super(message); this.code = code; } }
export function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) throw new UserError('请求格式不正确。');
  return value;
}
export function idOf(value) { if (typeof value !== 'string' || !ID.test(value)) throw new UserError('服务 ID 需以小写字母开头，最多 24 位，仅含字母、数字、下划线和短横线。'); return value; }
function string(value, max, label) { if (typeof value !== 'string' || value.length > max || value.includes('\0')) throw new UserError(label + '格式不正确。'); return value; }
export function serverInput(value, developerMode) {
  const row = object(value);
  const result = { id: idOf(row.id), name: string(row.name, 100, '名称').trim(), enabled: row.enabled === true, transport: row.transport };
  if (!result.name) throw new UserError('请填写服务名称。');
  if (row.transport === 'streamable-http') {
    const raw = string(row.url, 4096, 'URL'); let url;
    try { url = new URL(raw); } catch { throw new UserError('请输入完整 MCP 地址。'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new UserError('MCP 地址需为 HTTP(S)；认证参数请填写在请求头中，地址不能含账号、查询参数或片段。');
    result.url = url.href;
  } else if (row.transport === 'stdio') {
    if (!developerMode) throw new UserError('请先在插件设置中开启开发模式。');
    result.command = string(row.command, 4096, '程序路径').trim();
    if (!result.command) throw new UserError('请填写程序路径。');
    if (!Array.isArray(row.args) || row.args.length > 100) throw new UserError('参数必须是最多 100 项的字符串数组。');
    result.args = row.args.map(arg => string(arg, 4096, '程序参数'));
    result.cwd = string(row.cwd ?? '', 4096, '工作目录');
  } else throw new UserError('首版支持 Streamable HTTP 和 stdio。');
  return result;
}
export function secretInput(value, transport) {
  const input = object(value); const result = {};
  if (Object.keys(input).length > 64) throw new UserError('请求头或环境变量最多 64 项。');
  for (const [key, val] of Object.entries(input)) {
    if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new UserError('不支持此字段名称。');
    if (!(transport === 'stdio' ? /^[A-Za-z_][A-Za-z0-9_]*$/ : /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/).test(key)) throw new UserError('请求头或环境变量名称不合法。');
    if (transport !== 'stdio' && ['host', 'content-length', 'connection', 'transfer-encoding'].includes(key.toLowerCase())) throw new UserError('不能覆盖传输层请求头。');
    const text = string(val, 16384, '凭证');
    if (transport !== 'stdio' && /[\r\n]/.test(text)) throw new UserError('请求头值不能包含换行。');
    result[key] = text;
  }
  return result;
}
export function parseCommand(raw) {
  const [action = 'list', ...ids] = raw.trim().split(/\s+/).filter(Boolean);
  if (!['list', 'on', 'off', 'only', 'clear'].includes(action)) throw new UserError('用法：/mcp list | on <ID> | off <ID> | only <ID...> | clear');
  if ((['list', 'clear'].includes(action) && ids.length) || (['on', 'off'].includes(action) && ids.length !== 1) || (action === 'only' && !ids.length)) throw new UserError('命令参数数量不正确。');
  ids.forEach(idOf);
  return { action, ids: [...new Set(ids)] };
}
export function nextSelection(previous, command) {
  switch (command.action) {
    case 'clear': return [];
    case 'only': return command.ids;
    case 'on': return [...new Set([...previous, ...command.ids])];
    case 'off': return previous.filter(id => !command.ids.includes(id));
    default: return previous;
  }
}
// Replay only successful commands owned by THIS session, excluding a fork's copied prefix.
export function replaySelection(session, servers) {
  const runs = new Map(); let chosen = [];
  for (const event of session.snapshotEvents(session.inheritedEventCount ?? 0)) {
    if (event.seq < (session.inheritedEventCount ?? 0)) continue;
    if (event.type === 'command/run' && event.data.name === 'mcp') runs.set(event.data.commandId, event);
    if (event.type !== 'command/done' || event.data.kind !== 'success') continue;
    const run = runs.get(event.data.commandId); if (!run) continue;
    try {
      const command = parseCommand(run.data.args ?? '');
      command.ids = command.ids.filter(id => command.action === 'off' || servers.some(s => s.id === id && s.enabled && run.time > (s.invalidatedAt ?? 0)));
      chosen = nextSelection(chosen, command);
    } catch { /* unrelated/old malformed commands cannot grant a connection */ }
  }
  return chosen.filter(id => servers.some(s => s.id === id && s.enabled));
}
export function connectionSignature(row) {
  const address = row.transport === 'stdio' ? [row.command, row.args ?? [], row.cwd ?? ''] : [row.url];
  return JSON.stringify([row.transport, address, row.credentialSlot ?? '', row.invalidatedAt ?? 0, row.enabled]);
}
export function safeFailure(error) {
  if (error instanceof UserError) return { code: error.code, message: error.message, details: {} };
  // Classify internally; never return raw SDK messages, URLs, headers or child stderr.
  let text = ''; const statuses = new Set(); const seen = new Set(); const queue = [error];
  for (let i = 0; i < queue.length && i < 12; i++) {
    const e = queue[i]; if (!e || seen.has(e)) continue; seen.add(e);
    for (const value of [e.status, e.statusCode, e.code]) if (Number.isInteger(value) && value >= 100 && value <= 599) statuses.add(value);
    for (const match of String(e.message ?? '').matchAll(/(?:HTTP(?:\/\d(?:\.\d)?)?|status(?:\s+code)?)\s*[:=]?\s*(\d{3})\b/gi)) statuses.add(Number(match[1]));
    text += ' ' + String(e.message ?? '') + ' ' + String(e.code ?? '') + ' ' + String(e.status ?? '');
    if (e.cause) queue.push(e.cause);
    if (Array.isArray(e.errors)) queue.push(...e.errors.slice(0, 8));
  }
  const rules = [
    [/(?:HTTP_STATUS_(?:401|403))|unauthoriz|forbidden/i, 'auth', '认证失败：请检查该服务要求的请求头名称、密钥及账号权限。'],
    [/HTTP_STATUS_404/i, 'endpoint', 'MCP 地址不存在（404），请核对完整接口路径。'],
    [/HTTP_STATUS_(?:405|406|415)|content.type|method not allowed/i, 'transport', '服务拒绝当前 HTTP 协议或内容类型，请确认地址支持 Streamable HTTP。'],
    [/HTTP_STATUS_429|rate.?limit/i, 'rate_limit', '服务请求过于频繁，请稍后重试并检查服务配额。'],
    [/HTTP_STATUS_5\d\d/i, 'upstream', '远程 MCP 服务暂时不可用，请稍后重试。'],
    [/ENOENT|spawn[^\n]*not found/i, 'program', '找不到 MCP 程序，请检查程序路径以及已安装的本地运行环境。'],
    [/timeout|timed out|ETIMEDOUT/i, 'timeout', '连接超时，请检查服务后重试。'],
    [/abort|cancel/i, 'cancelled', '操作已取消。'],
    [/CERT_|certificate|TLS|SSL/i, 'tls', 'TLS 连接或证书校验失败，请检查证书链或网络代理。'],
    [/ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ECONNRESET|fetch failed/i, 'network', '无法连接 MCP 服务，请检查地址、网络代理和服务运行状态。'],
    [/schema|validation|ZodError|invalid.*(params|result)|unsupported.*(protocol|version)/i, 'protocol', 'MCP 返回的协议数据或工具定义不兼容，未能完成工具发现。'],
    [/connection closed|EPIPE|process.*exit/i, 'closed', 'MCP 连接已关闭；本地服务请检查启动参数，远程服务请检查运行状态。'],
  ];
  text += ' ' + [...statuses].map(status => 'HTTP_STATUS_' + status).join(' ');
  const match = rules.find(([pattern]) => pattern.test(text));
  return { code: match?.[1] ?? 'connection', message: match?.[2] ?? 'MCP 初始化或工具发现失败。请核对服务地址、连接方式及服务端日志。', details: {} };
}
