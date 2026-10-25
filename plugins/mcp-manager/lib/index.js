// plugins/mcp-manager/src/index.js
import z from "@deepseek-ai/schemastery";

// plugins/mcp-manager/src/manager.js
import { randomUUID } from "node:crypto";
import { createScope } from "@deepseek-ai/dsh-scope";
import { credentialKey } from "@deepseek-ai/dsh-credentials";
import * as McpClient from "@deepseek-ai/dsh-mcp-client";

// plugins/mcp-manager/src/protocol.js
var NS = "orld-mcp-manager";
var ID = /^[a-z][a-z0-9_-]{0,23}$/;
var UserError = class extends Error {
  constructor(message, code = "invalid") {
    super(message);
    this.code = code;
  }
};
function object(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) throw new UserError("\u8BF7\u6C42\u683C\u5F0F\u4E0D\u6B63\u786E\u3002");
  return value;
}
function idOf(value) {
  if (typeof value !== "string" || !ID.test(value)) throw new UserError("\u670D\u52A1 ID \u9700\u4EE5\u5C0F\u5199\u5B57\u6BCD\u5F00\u5934\uFF0C\u6700\u591A 24 \u4F4D\uFF0C\u4EC5\u542B\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u548C\u77ED\u6A2A\u7EBF\u3002");
  return value;
}
function string(value, max, label) {
  if (typeof value !== "string" || value.length > max || value.includes("\0")) throw new UserError(label + "\u683C\u5F0F\u4E0D\u6B63\u786E\u3002");
  return value;
}
function serverInput(value, developerMode) {
  const row = object(value);
  const result = { id: idOf(row.id), name: string(row.name, 100, "\u540D\u79F0").trim(), enabled: row.enabled === true, transport: row.transport };
  if (!result.name) throw new UserError("\u8BF7\u586B\u5199\u670D\u52A1\u540D\u79F0\u3002");
  if (row.transport === "streamable-http") {
    const raw = string(row.url, 4096, "URL");
    let url;
    try {
      url = new URL(raw);
    } catch {
      throw new UserError("\u8BF7\u8F93\u5165\u5B8C\u6574 MCP \u5730\u5740\u3002");
    }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new UserError("MCP \u5730\u5740\u9700\u4E3A HTTP(S)\uFF1B\u8BA4\u8BC1\u53C2\u6570\u8BF7\u586B\u5199\u5728\u8BF7\u6C42\u5934\u4E2D\uFF0C\u5730\u5740\u4E0D\u80FD\u542B\u8D26\u53F7\u3001\u67E5\u8BE2\u53C2\u6570\u6216\u7247\u6BB5\u3002");
    result.url = url.href;
  } else if (row.transport === "stdio") {
    if (!developerMode) throw new UserError("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F\u5F00\u53D1\u6A21\u5F0F\u3002");
    result.command = string(row.command, 4096, "\u7A0B\u5E8F\u8DEF\u5F84").trim();
    if (!result.command) throw new UserError("\u8BF7\u586B\u5199\u7A0B\u5E8F\u8DEF\u5F84\u3002");
    if (!Array.isArray(row.args) || row.args.length > 100) throw new UserError("\u53C2\u6570\u5FC5\u987B\u662F\u6700\u591A 100 \u9879\u7684\u5B57\u7B26\u4E32\u6570\u7EC4\u3002");
    result.args = row.args.map((arg) => string(arg, 4096, "\u7A0B\u5E8F\u53C2\u6570"));
    result.cwd = string(row.cwd ?? "", 4096, "\u5DE5\u4F5C\u76EE\u5F55");
  } else throw new UserError("\u9996\u7248\u652F\u6301 Streamable HTTP \u548C stdio\u3002");
  return result;
}
function secretInput(value, transport) {
  const input = object(value);
  const result = {};
  if (Object.keys(input).length > 64) throw new UserError("\u8BF7\u6C42\u5934\u6216\u73AF\u5883\u53D8\u91CF\u6700\u591A 64 \u9879\u3002");
  for (const [key, val] of Object.entries(input)) {
    if (["__proto__", "prototype", "constructor"].includes(key)) throw new UserError("\u4E0D\u652F\u6301\u6B64\u5B57\u6BB5\u540D\u79F0\u3002");
    if (!(transport === "stdio" ? /^[A-Za-z_][A-Za-z0-9_]*$/ : /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/).test(key)) throw new UserError("\u8BF7\u6C42\u5934\u6216\u73AF\u5883\u53D8\u91CF\u540D\u79F0\u4E0D\u5408\u6CD5\u3002");
    if (transport !== "stdio" && ["host", "content-length", "connection", "transfer-encoding"].includes(key.toLowerCase())) throw new UserError("\u4E0D\u80FD\u8986\u76D6\u4F20\u8F93\u5C42\u8BF7\u6C42\u5934\u3002");
    const text = string(val, 16384, "\u51ED\u8BC1");
    if (transport !== "stdio" && /[\r\n]/.test(text)) throw new UserError("\u8BF7\u6C42\u5934\u503C\u4E0D\u80FD\u5305\u542B\u6362\u884C\u3002");
    result[key] = text;
  }
  return result;
}
function parseCommand(raw) {
  const [action = "list", ...ids] = raw.trim().split(/\s+/).filter(Boolean);
  if (!["list", "on", "off", "only", "clear"].includes(action)) throw new UserError("\u7528\u6CD5\uFF1A/mcp list | on <ID> | off <ID> | only <ID...> | clear");
  if (["list", "clear"].includes(action) && ids.length || ["on", "off"].includes(action) && ids.length !== 1 || action === "only" && !ids.length) throw new UserError("\u547D\u4EE4\u53C2\u6570\u6570\u91CF\u4E0D\u6B63\u786E\u3002");
  ids.forEach(idOf);
  return { action, ids: [...new Set(ids)] };
}
function nextSelection(previous, command) {
  switch (command.action) {
    case "clear":
      return [];
    case "only":
      return command.ids;
    case "on":
      return [.../* @__PURE__ */ new Set([...previous, ...command.ids])];
    case "off":
      return previous.filter((id) => !command.ids.includes(id));
    default:
      return previous;
  }
}
function replaySelection(session, servers) {
  const runs = /* @__PURE__ */ new Map();
  let chosen = [];
  for (const event of session.snapshotEvents(session.inheritedEventCount ?? 0)) {
    if (event.seq < (session.inheritedEventCount ?? 0)) continue;
    if (event.type === "command/run" && event.data.name === "mcp") runs.set(event.data.commandId, event);
    if (event.type !== "command/done" || event.data.kind !== "success") continue;
    const run = runs.get(event.data.commandId);
    if (!run) continue;
    try {
      const command = parseCommand(run.data.args ?? "");
      command.ids = command.ids.filter((id) => command.action === "off" || servers.some((s) => s.id === id && s.enabled && run.time > (s.invalidatedAt ?? 0)));
      chosen = nextSelection(chosen, command);
    } catch {
    }
  }
  return chosen.filter((id) => servers.some((s) => s.id === id && s.enabled));
}
function connectionSignature(row) {
  const address = row.transport === "stdio" ? [row.command, row.args ?? [], row.cwd ?? ""] : [row.url];
  return JSON.stringify([row.transport, address, row.credentialSlot ?? "", row.invalidatedAt ?? 0, row.enabled]);
}
function safeFailure(error) {
  if (error instanceof UserError) return { code: error.code, message: error.message, details: {} };
  let text = "";
  const statuses = /* @__PURE__ */ new Set();
  const seen = /* @__PURE__ */ new Set();
  const queue = [error];
  for (let i = 0; i < queue.length && i < 12; i++) {
    const e = queue[i];
    if (!e || seen.has(e)) continue;
    seen.add(e);
    for (const value of [e.status, e.statusCode, e.code]) if (Number.isInteger(value) && value >= 100 && value <= 599) statuses.add(value);
    for (const match2 of String(e.message ?? "").matchAll(/(?:HTTP(?:\/\d(?:\.\d)?)?|status(?:\s+code)?)\s*[:=]?\s*(\d{3})\b/gi)) statuses.add(Number(match2[1]));
    text += " " + String(e.message ?? "") + " " + String(e.code ?? "") + " " + String(e.status ?? "");
    if (e.cause) queue.push(e.cause);
    if (Array.isArray(e.errors)) queue.push(...e.errors.slice(0, 8));
  }
  const rules = [
    [/(?:HTTP_STATUS_(?:401|403))|unauthoriz|forbidden/i, "auth", "\u8BA4\u8BC1\u5931\u8D25\uFF1A\u8BF7\u68C0\u67E5\u8BE5\u670D\u52A1\u8981\u6C42\u7684\u8BF7\u6C42\u5934\u540D\u79F0\u3001\u5BC6\u94A5\u53CA\u8D26\u53F7\u6743\u9650\u3002"],
    [/HTTP_STATUS_404/i, "endpoint", "MCP \u5730\u5740\u4E0D\u5B58\u5728\uFF08404\uFF09\uFF0C\u8BF7\u6838\u5BF9\u5B8C\u6574\u63A5\u53E3\u8DEF\u5F84\u3002"],
    [/HTTP_STATUS_(?:405|406|415)|content.type|method not allowed/i, "transport", "\u670D\u52A1\u62D2\u7EDD\u5F53\u524D HTTP \u534F\u8BAE\u6216\u5185\u5BB9\u7C7B\u578B\uFF0C\u8BF7\u786E\u8BA4\u5730\u5740\u652F\u6301 Streamable HTTP\u3002"],
    [/HTTP_STATUS_429|rate.?limit/i, "rate_limit", "\u670D\u52A1\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u5E76\u68C0\u67E5\u670D\u52A1\u914D\u989D\u3002"],
    [/HTTP_STATUS_5\d\d/i, "upstream", "\u8FDC\u7A0B MCP \u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"],
    [/ENOENT|spawn[^\n]*not found/i, "program", "\u627E\u4E0D\u5230 MCP \u7A0B\u5E8F\uFF0C\u8BF7\u68C0\u67E5\u7A0B\u5E8F\u8DEF\u5F84\u4EE5\u53CA\u5DF2\u5B89\u88C5\u7684\u672C\u5730\u8FD0\u884C\u73AF\u5883\u3002"],
    [/timeout|timed out|ETIMEDOUT/i, "timeout", "\u8FDE\u63A5\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u670D\u52A1\u540E\u91CD\u8BD5\u3002"],
    [/abort|cancel/i, "cancelled", "\u64CD\u4F5C\u5DF2\u53D6\u6D88\u3002"],
    [/CERT_|certificate|TLS|SSL/i, "tls", "TLS \u8FDE\u63A5\u6216\u8BC1\u4E66\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8BC1\u4E66\u94FE\u6216\u7F51\u7EDC\u4EE3\u7406\u3002"],
    [/ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ECONNRESET|fetch failed/i, "network", "\u65E0\u6CD5\u8FDE\u63A5 MCP \u670D\u52A1\uFF0C\u8BF7\u68C0\u67E5\u5730\u5740\u3001\u7F51\u7EDC\u4EE3\u7406\u548C\u670D\u52A1\u8FD0\u884C\u72B6\u6001\u3002"],
    [/schema|validation|ZodError|invalid.*(params|result)|unsupported.*(protocol|version)/i, "protocol", "MCP \u8FD4\u56DE\u7684\u534F\u8BAE\u6570\u636E\u6216\u5DE5\u5177\u5B9A\u4E49\u4E0D\u517C\u5BB9\uFF0C\u672A\u80FD\u5B8C\u6210\u5DE5\u5177\u53D1\u73B0\u3002"],
    [/connection closed|EPIPE|process.*exit/i, "closed", "MCP \u8FDE\u63A5\u5DF2\u5173\u95ED\uFF1B\u672C\u5730\u670D\u52A1\u8BF7\u68C0\u67E5\u542F\u52A8\u53C2\u6570\uFF0C\u8FDC\u7A0B\u670D\u52A1\u8BF7\u68C0\u67E5\u8FD0\u884C\u72B6\u6001\u3002"]
  ];
  text += " " + [...statuses].map((status) => "HTTP_STATUS_" + status).join(" ");
  const match = rules.find(([pattern]) => pattern.test(text));
  return { code: match?.[1] ?? "connection", message: match?.[2] ?? "MCP \u521D\u59CB\u5316\u6216\u5DE5\u5177\u53D1\u73B0\u5931\u8D25\u3002\u8BF7\u6838\u5BF9\u670D\u52A1\u5730\u5740\u3001\u8FDE\u63A5\u65B9\u5F0F\u53CA\u670D\u52A1\u7AEF\u65E5\u5FD7\u3002", details: {} };
}

// plugins/mcp-manager/src/import-config.js
var forbidden = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
var fields = /* @__PURE__ */ new Set(["id", "name", "enabled", "disabled", "type", "transport", "url", "serverUrl", "headers", "command", "args", "cwd", "env"]);
var aliases = /* @__PURE__ */ new Map([["http", "streamable-http"], ["streamable-http", "streamable-http"], ["streamableHttp", "streamable-http"], ["stdio", "stdio"]]);
var placeholder = /\$\{[^}]*\}|\{\{[^}]*\}\}|YOUR_(?:API_?KEY|TOKEN|SECRET)|<[^>]*(?:TOKEN|KEY|SECRET)[^>]*>/i;
function stableId(key) {
  if (ID.test(key)) return key;
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  let base = key.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "mcp";
  if (!/^[a-z]/.test(base)) base = "mcp-" + base;
  return base.slice(0, 15) + "-" + hash.toString(16).padStart(8, "0");
}
function rejectPlaceholders(value, path = "") {
  if (typeof value === "string" && placeholder.test(value)) throw new UserError(`${path || "\u914D\u7F6E"} \u542B\u6709\u5360\u4F4D\u7B26\uFF0C\u8BF7\u5148\u586B\u5199\u5B9E\u9645\u503C\u3002`);
  if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) {
    if (forbidden.has(key)) throw new UserError("\u4E0D\u652F\u6301\u6B64\u5B57\u6BB5\u540D\u79F0\u3002");
    rejectPlaceholders(child, path ? `${path}.${key}` : key);
  }
}
function normalize(key, value, developerMode) {
  const row = object(value);
  for (const key2 of Object.keys(row)) if (!fields.has(key2)) throw new UserError("\u914D\u7F6E\u542B\u6709\u4E0D\u652F\u6301\u7684\u5B57\u6BB5\uFF0C\u8BF7\u6309\u63A5\u5165\u6587\u6863\u8C03\u6574\uFF08OAuth\u3001SSE \u548C\u6269\u5C55\u9009\u9879\u6682\u4E0D\u652F\u6301\uFF09\u3002");
  rejectPlaceholders(row);
  if (row.type !== void 0 && !aliases.has(row.type) || row.transport !== void 0 && !aliases.has(row.transport)) throw new UserError("\u8FDE\u63A5\u65B9\u5F0F\u4E0D\u652F\u6301\uFF1B\u5F53\u524D\u652F\u6301 Streamable HTTP \u548C stdio\uFF0C\u6682\u4E0D\u652F\u6301 SSE\u3002");
  if (row.type !== void 0 && row.transport !== void 0 && aliases.get(row.type) !== aliases.get(row.transport)) throw new UserError("type \u4E0E transport \u7684\u8FDE\u63A5\u65B9\u5F0F\u4E0D\u4E00\u81F4\u3002");
  const transport = aliases.get(row.transport ?? row.type) ?? (row.command !== void 0 ? "stdio" : "streamable-http");
  if (row.enabled !== void 0 && typeof row.enabled !== "boolean" || row.disabled !== void 0 && typeof row.disabled !== "boolean") throw new UserError("enabled / disabled \u5FC5\u987B\u662F\u5E03\u5C14\u503C\u3002");
  if (row.enabled !== void 0 && row.disabled !== void 0 && row.enabled === row.disabled) throw new UserError("enabled \u4E0E disabled \u7684\u503C\u51B2\u7A81\u3002");
  if (row.url !== void 0 && row.serverUrl !== void 0 && row.url !== row.serverUrl) throw new UserError("url \u4E0E serverUrl \u5730\u5740\u4E0D\u4E00\u81F4\u3002");
  if (transport === "stdio" && (row.url !== void 0 || row.serverUrl !== void 0 || row.headers !== void 0)) throw new UserError("stdio \u914D\u7F6E\u4E0D\u80FD\u542B url \u6216 headers\uFF0C\u8BF7\u4F7F\u7528 command / args / env\u3002");
  if (transport !== "stdio" && ["command", "args", "cwd", "env"].some((k) => row[k] !== void 0)) throw new UserError("HTTP \u914D\u7F6E\u4E0D\u80FD\u542B command / args / cwd / env\u3002");
  if (row.args !== void 0 && (!Array.isArray(row.args) || !row.args.every((v) => typeof v === "string"))) throw new UserError("args \u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u6570\u7EC4\u3002");
  const server = serverInput({
    id: row.id ?? stableId(key),
    name: row.name ?? key,
    enabled: row.enabled ?? !row.disabled,
    transport,
    url: row.url ?? row.serverUrl,
    command: row.command,
    args: row.args ?? [],
    cwd: row.cwd ?? ""
  }, developerMode);
  const secrets = secretInput((transport === "stdio" ? row.env : row.headers) ?? {}, transport);
  if (transport !== "stdio" && new Set(Object.keys(secrets).map((k) => k.toLowerCase())).size !== Object.keys(secrets).length) throw new UserError("headers \u4E0D\u80FD\u91CD\u590D\u4F7F\u7528\u540C\u540D\u8BF7\u6C42\u5934\uFF08\u5FFD\u7565\u5927\u5C0F\u5199\uFF09\u3002");
  return { server, secrets };
}
function parseImport(raw, developerMode = false) {
  if (typeof raw !== "string" || raw.length > 1e5) throw new UserError("JSON \u914D\u7F6E\u8FC7\u5927\uFF0C\u6700\u591A 100000 \u5B57\u7B26\u3002");
  let data;
  try {
    data = object(JSON.parse(raw.replace(/^\uFEFF/, "")));
  } catch {
    throw new UserError("JSON \u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u8BF7\u68C0\u67E5\u9017\u53F7\u3001\u5F15\u53F7\u548C\u62EC\u53F7\u3002");
  }
  let map;
  if (data.mcpServers !== void 0 || data.servers !== void 0) {
    if (data.mcpServers !== void 0 && data.servers !== void 0) throw new UserError("\u8BF7\u4F7F\u7528 mcpServers \u6216 servers \u4E2D\u7684\u4E00\u79CD\u683C\u5F0F\u3002");
    if (Object.keys(data).some((k) => !["mcpServers", "servers", "$schema"].includes(k))) throw new UserError("\u6839\u914D\u7F6E\u542B\u6709\u4E0D\u652F\u6301\u7684\u5B57\u6BB5\uFF0C\u8BF7\u53EA\u5BFC\u5165 MCP \u914D\u7F6E\u90E8\u5206\u3002");
    map = object(data.mcpServers ?? data.servers);
  } else if (data.url !== void 0 || data.serverUrl !== void 0 || data.command !== void 0) {
    map = { [data.id ?? data.name ?? "imported-mcp"]: data };
  } else map = data;
  const entries = Object.entries(map);
  if (!entries.length || entries.length > 128) throw new UserError("\u8BF7\u63D0\u4F9B 1\uFF5E128 \u4E2A MCP \u914D\u7F6E\uFF1B\u6700\u591A\u4FDD\u5B58 32 \u4E2A\u670D\u52A1\u3002");
  if (entries.some(([key]) => forbidden.has(key))) throw new UserError("\u4E0D\u652F\u6301\u6B64\u670D\u52A1\u540D\u79F0\u3002");
  const occupied = /* @__PURE__ */ new Set();
  return entries.map(([key, value]) => {
    try {
      const result = normalize(key, value, developerMode);
      if (occupied.has(result.server.id)) throw new UserError("\u5BFC\u5165\u5185\u5BB9\u4E2D\u6709\u91CD\u590D\u7684\u670D\u52A1 ID\uFF0C\u8BF7\u4FEE\u6539\u540E\u518D\u8BD5\u3002");
      occupied.add(result.server.id);
      return { key, ...result };
    } catch (error) {
      return { key, error: error instanceof UserError ? error.message : "\u914D\u7F6E\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u8BF7\u68C0\u67E5\u5B57\u6BB5\u7C7B\u578B\u3002" };
    }
  });
}
function previewImport(raw, servers = [], developerMode = false) {
  return parseImport(raw, developerMode).map((row) => {
    if (row.error) return { key: row.key, error: row.error };
    const old = servers.find((s) => s.id === row.server.id);
    return {
      key: row.key,
      server: row.server,
      secretCount: Object.keys(row.secrets).length,
      duplicate: !!old,
      expectedVersion: old?.version,
      existingName: old?.name
    };
  });
}
function planImport(raw, choices, servers = [], developerMode = false) {
  if (!Array.isArray(choices) || choices.length > 128) throw new UserError("\u8BF7\u9009\u62E9\u8981\u5BFC\u5165\u7684\u670D\u52A1\u3002");
  const selected = /* @__PURE__ */ new Map();
  for (const choice of choices) {
    object(choice);
    if (typeof choice.key !== "string" || selected.has(choice.key) || !["skip", "new", "replace"].includes(choice.action)) throw new UserError("\u5BFC\u5165\u9009\u9879\u4E0D\u6B63\u786E\u3002");
    selected.set(choice.key, choice);
  }
  const entries = parseImport(raw, developerMode);
  if (choices.some((c) => !entries.some((e) => e.key === c.key))) throw new UserError("\u5BFC\u5165\u9884\u89C8\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6821\u9A8C\u3002");
  const reserved = /* @__PURE__ */ new Set();
  let count = servers.length;
  return entries.map((row) => {
    const choice = selected.get(row.key);
    const base = { key: row.key, id: row.server?.id, name: row.server?.name ?? row.key };
    if (!choice || choice.action === "skip") return { ...base, status: "skipped" };
    if (row.error) return { ...base, status: "error", message: row.error };
    try {
      const server = serverInput({ ...row.server, id: choice.id ?? row.server.id, name: choice.name ?? row.server.name }, developerMode);
      const old = servers.find((s) => s.id === server.id);
      if (reserved.has(server.id)) throw new UserError("\u672C\u6279\u6B21\u4E2D\u6709\u91CD\u590D\u7684\u76EE\u6807 ID\u3002");
      if (choice.action === "replace") {
        if (!old || choice.expectedVersion !== old.version) throw new UserError("\u539F\u914D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6821\u9A8C\u9884\u89C8\u540E\u518D\u66FF\u6362\u3002", "conflict");
      } else {
        if (old) throw new UserError("\u670D\u52A1 ID \u5DF2\u5B58\u5728\uFF0C\u8BF7\u9009\u62E9\u66FF\u6362\u6216\u4F7F\u7528\u65B0\u7684 ID\u3002", "conflict");
        if (count >= 32) throw new UserError("\u6700\u591A\u4FDD\u5B58 32 \u4E2A MCP \u670D\u52A1\uFF0C\u8BF7\u51CF\u5C11\u5BFC\u5165\u6570\u91CF\u3002");
        count++;
      }
      reserved.add(server.id);
      return { ...base, id: server.id, name: server.name, status: "ready", payload: {
        create: choice.action === "new",
        expectedVersion: old?.version,
        server,
        secrets: row.secrets
      } };
    } catch (error) {
      return { ...base, status: "error", message: error instanceof UserError ? error.message : "\u5BFC\u5165\u9009\u9879\u683C\u5F0F\u4E0D\u6B63\u786E\u3002" };
    }
  });
}

// plugins/mcp-manager/src/manager.js
var prefixOf = (id) => `mcp__orld_${id}__`;
var Manager = class {
  constructor(ctx, config) {
    this.ctx = ctx;
    this.config = new Proxy(config, { get: (target, key) => typeof target[key]?.get === "function" ? target[key].get() : target[key] });
    this.chain = Promise.resolve();
    this.states = /* @__PURE__ */ new Map();
    this.tests = /* @__PURE__ */ new Map();
    this.pending = /* @__PURE__ */ new Set();
    this.blocked = /* @__PURE__ */ new Set();
    this.closed = false;
  }
  serial(fn) {
    const next = this.chain.then(() => {
      if (this.closed) throw new UserError("\u63D2\u4EF6\u5DF2\u505C\u7528\u3002");
      return fn();
    });
    this.chain = next.catch(() => {
    });
    return next;
  }
  servers() {
    return this.config.servers ?? [];
  }
  row(id) {
    const found = this.servers().find((s) => s.id === id);
    if (!found) throw new UserError("\u6B64 MCP \u670D\u52A1\u5DF2\u4E0D\u5B58\u5728\u3002", "missing");
    return found;
  }
  state(agent) {
    if (!this.states.has(agent)) this.states.set(agent, { selected: [], mounts: /* @__PURE__ */ new Map(), error: null });
    return this.states.get(agent);
  }
  async catalog() {
    return { developerMode: this.config.developerMode, servers: await Promise.all(this.servers().map(async (row) => {
      const { credentialSlot, ...visible } = row;
      return { ...visible, hasCredentials: !!credentialSlot && (await this.ctx.credentials.describeRecord(credentialKey(NS, credentialSlot))).configured, lastTest: this.tests.get(row.id) ?? null };
    })) };
  }
  async persist(rows) {
    await this.ctx.settings.mutate(NS, [{ op: "set", path: ["servers"], value: rows }]);
  }
  previewImport(payload) {
    return { entries: previewImport(object(payload).json, this.servers(), this.config.developerMode) };
  }
  importConfig(payload) {
    return this.serial(async () => {
      const input = object(payload);
      const plan = planImport(input.json, input.choices, this.servers(), this.config.developerMode);
      const results = [];
      for (const item of plan) {
        const { payload: savePayload, ...result } = item;
        if (item.status !== "ready") {
          results.push(result);
          continue;
        }
        try {
          await this.saveNow(savePayload, false);
          results.push({ ...result, status: "imported" });
        } catch (error) {
          results.push({ ...result, status: error.code === "saved-warning" ? "imported" : "error", message: safeFailure(error).message });
        }
      }
      return { results, catalog: await this.catalog() };
    });
  }
  save(payload) {
    return this.serial(() => this.saveNow(payload));
  }
  async saveNow(payload, returnCatalog = true) {
    const input = object(payload);
    const row = serverInput(input.server, this.config.developerMode);
    const old = this.servers().find((s) => s.id === row.id);
    if (input.create === true === !!old) throw new UserError(old ? "\u670D\u52A1 ID \u5DF2\u5B58\u5728\u3002" : "\u670D\u52A1\u5DF2\u88AB\u5220\u9664\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002", "conflict");
    if (!old && this.servers().length >= 32) throw new UserError("\u6700\u591A\u914D\u7F6E 32 \u4E2A MCP \u670D\u52A1\u3002");
    if (old && input.expectedVersion !== old.version) throw new UserError("\u914D\u7F6E\u5DF2\u5728\u5176\u4ED6\u9875\u9762\u66F4\u6539\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002", "conflict");
    const replaceSecrets = input.secrets !== void 0 || input.clearSecrets === true || old && old.transport !== row.transport;
    let slot = old?.credentialSlot ?? "";
    let createdSlot;
    if (replaceSecrets) {
      const values = input.secrets === void 0 ? {} : secretInput(input.secrets, row.transport);
      slot = "";
      if (Object.keys(values).length) {
        slot = "secret-" + randomUUID();
        createdSlot = slot;
        await this.ctx.credentials.modifyRecord(credentialKey(NS, slot), () => ({ kind: "grant", payload: { values } }));
      }
    }
    row.credentialSlot = slot;
    row.version = randomUUID();
    row.invalidatedAt = old?.invalidatedAt ?? Date.now();
    const changed = !old || connectionSignature({ ...old, invalidatedAt: 0 }) !== connectionSignature({ ...row, invalidatedAt: 0 });
    if (changed) row.invalidatedAt = Math.max(Date.now(), (old?.invalidatedAt ?? 0) + 1);
    try {
      await this.persist(old ? this.servers().map((s) => s.id === row.id ? row : s) : [...this.servers(), row]);
    } catch (e) {
      if (createdSlot) await this.ctx.credentials.deleteRecord(credentialKey(NS, createdSlot));
      throw e;
    }
    if (changed) this.tests.delete(row.id);
    try {
      if (old && changed) await this.revoke(row.id);
      if (old?.credentialSlot && old.credentialSlot !== slot) await this.ctx.credentials.deleteRecord(credentialKey(NS, old.credentialSlot));
    } catch {
      throw new UserError("\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u65E7\u8FDE\u63A5\u6216\u51ED\u8BC1\u6E05\u7406\u5931\u8D25\u3002\u8BF7\u505C\u7528\u8BE5\u670D\u52A1\u5E76\u91CD\u65B0\u542F\u52A8 DSH \u540E\u518D\u6D4B\u8BD5\u3002", "saved-warning");
    }
    this.blocked.delete(row.id);
    if (returnCatalog) return this.catalog();
  }
  setEnabled(payload) {
    const input = object(payload);
    const id = idOf(input.id);
    if (typeof input.enabled !== "boolean") throw new UserError("\u542F\u7528\u72B6\u6001\u4E0D\u6B63\u786E\u3002");
    if (!input.enabled) this.cancelServer(id);
    return this.serial(async () => {
      const old = this.row(id);
      try {
        if (old.enabled !== input.enabled) {
          await this.persist(this.servers().map((s) => s.id === id ? { ...s, enabled: input.enabled, version: randomUUID(), invalidatedAt: Math.max(Date.now(), s.invalidatedAt + 1) } : s));
          await this.revoke(id);
        }
      } finally {
        this.blocked.delete(id);
      }
      return this.catalog();
    });
  }
  remove(payload) {
    const id = idOf(object(payload).id);
    this.cancelServer(id);
    return this.serial(async () => {
      const row = this.row(id);
      try {
        await this.persist(this.servers().filter((s) => s.id !== id));
        await this.revoke(id);
        this.tests.delete(id);
        if (row.credentialSlot) await this.ctx.credentials.deleteRecord(credentialKey(NS, row.credentialSlot));
      } finally {
        this.blocked.delete(id);
      }
      return this.catalog();
    });
  }
  cancelServer(id) {
    this.blocked.add(id);
    for (const job of this.pending) if (job.id === id) job.controller.abort();
  }
  async revoke(id) {
    this.cancelServer(id);
    for (const state of this.states.values()) {
      state.selected = state.selected.filter((x) => x !== id);
      const mount = state.mounts.get(id);
      state.mounts.delete(id);
      if (mount) await mount.dispose();
    }
  }
  async connectionConfig(row) {
    const hit = row.credentialSlot ? await this.ctx.credentials.readRecord(credentialKey(NS, row.credentialSlot)) : void 0;
    if (row.credentialSlot && !hit) throw new UserError("\u51ED\u8BC1\u5DF2\u4E22\u5931\uFF0C\u8BF7\u91CD\u65B0\u914D\u7F6E\u3002");
    const values = hit?.payload?.values ?? {};
    const common = { transport: row.transport, serverName: `orld_${row.id}`, failOnStartupError: true, toolCallTimeoutMs: this.config.toolCallTimeoutMs, reconnect: { enabled: true, initialDelayMs: 500, maxDelayMs: 3e4, maxAttempts: 5 } };
    return McpClient.Config(row.transport === "stdio" ? { ...common, command: row.command, args: row.args, cwd: row.cwd, env: values } : { ...common, url: row.url, headers: values, protocolMode: this.config.legacyHttpUrls.includes(row.url) ? "legacy" : "auto" });
  }
  async mount(agent, row, signal) {
    if (row.transport === "stdio" && !this.config.developerMode) throw new UserError("stdio \u9700\u8981\u5F00\u542F\u5F00\u53D1\u6A21\u5F0F\u3002");
    const config = await this.connectionConfig(row);
    const scope = createScope(this.ctx, agent);
    const controller = new AbortController();
    const job = { id: row.id, controller };
    this.pending.add(job);
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.config.connectTimeoutMs);
    let cancel;
    const cancellation = new Promise((_, reject) => {
      cancel = () => {
        void scope.dispose().catch(() => {
        });
        reject(new UserError(timedOut ? "\u8FDE\u63A5\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5 MCP \u670D\u52A1\u3002" : "\u64CD\u4F5C\u5DF2\u53D6\u6D88\u3002", timedOut ? "timeout" : "cancelled"));
      };
      controller.signal.addEventListener("abort", cancel, { once: true });
    });
    let fiber;
    try {
      if (signal?.aborted || this.closed || this.blocked.has(row.id)) controller.abort();
      if (controller.signal.aborted) await cancellation;
      fiber = scope.ctx.plugin({ name: "orld-mcp-connection", inject: ["tools"], async apply(inner) {
        try {
          await McpClient.apply(inner.intercept("logger", { level: -1 }), config);
        } catch (error) {
          const failure = safeFailure(error);
          throw new UserError(failure.message, failure.code);
        }
      } });
      await Promise.race([Promise.resolve(fiber), cancellation]);
      if (controller.signal.aborted) throw new UserError("\u64CD\u4F5C\u5DF2\u53D6\u6D88\u3002");
      return { dispose: () => scope.dispose(), signature: connectionSignature(row), tools: () => this.ctx.tools.schemas(agent).filter((t) => t.name.startsWith(prefixOf(row.id))).map((t) => ({ name: t.name, description: t.description, parameters: t.parameters })) };
    } catch (error) {
      await scope.dispose();
      throw error;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      controller.signal.removeEventListener("abort", cancel);
      this.pending.delete(job);
    }
  }
  async test(payload, signal) {
    const id = idOf(object(payload).id);
    const row = this.row(id);
    const signature = connectionSignature(row);
    const probe = { id: `orld-probe-${randomUUID()}` };
    let mount;
    try {
      mount = await this.mount(probe, row, signal);
      const hit = row.credentialSlot ? await this.ctx.credentials.readRecord(credentialKey(NS, row.credentialSlot)) : void 0;
      const secrets = Object.values(hit?.payload?.values ?? {}).filter((v) => typeof v === "string" && v.length).flatMap((v) => /^Bearer\s+/i.test(v) ? [v, v.replace(/^Bearer\s+/i, "")] : [v]);
      let text = JSON.stringify(mount.tools());
      for (const secret of secrets) text = text.split(JSON.stringify(secret).slice(1, -1)).join("[redacted]");
      const result = { status: "success", at: Date.now(), tools: JSON.parse(text), message: "\u8FDE\u63A5\u4E0E\u5DE5\u5177\u53D1\u73B0\u6210\u529F" };
      if (this.servers().some((s) => s.id === id && connectionSignature(s) === signature)) this.tests.set(id, result);
      return result;
    } catch (error) {
      const result = { status: "error", at: Date.now(), tools: [], message: safeFailure(error).message };
      if (this.servers().some((s) => s.id === id && connectionSignature(s) === signature)) this.tests.set(id, result);
      throw error;
    } finally {
      if (mount) await mount.dispose();
    }
  }
  async choose(agent, ids, signal, restoring = false) {
    const state = this.state(agent);
    if (!restoring && agent.status !== "idle") throw new UserError("\u4EFB\u52A1\u6B63\u5728\u6267\u884C\uFF0C\u8BF7\u7ED3\u675F\u6216\u505C\u6B62\u540E\u518D\u5207\u6362 MCP\u3002", "busy");
    const rows = [...new Set(ids)].map((id) => this.row(id));
    for (const row of rows) if (!row.enabled || this.blocked.has(row.id)) throw new UserError(`${row.name} \u5C1A\u672A\u542F\u7528\u3002`);
    const added = /* @__PURE__ */ new Map();
    try {
      for (const row of rows) if (!state.mounts.has(row.id)) {
        try {
          added.set(row.id, await this.mount(agent, row, signal));
        } catch (error) {
          const failure = safeFailure(error);
          throw new UserError(`${row.name}\uFF08${row.id}\uFF09\uFF1A${failure.message}`, failure.code);
        }
      }
      if (signal?.aborted || this.closed) throw new UserError("\u64CD\u4F5C\u5DF2\u53D6\u6D88\u3002");
      for (const row of rows) if (this.blocked.has(row.id) || !this.row(row.id).enabled || connectionSignature(this.row(row.id)) !== connectionSignature(row)) throw new UserError("\u670D\u52A1\u914D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002");
    } catch (error) {
      await Promise.allSettled([...added.values()].map((m) => m.dispose()));
      throw error;
    }
    state.selected = rows.map((s) => s.id);
    state.error = null;
    for (const [id, mount] of added) state.mounts.set(id, mount);
    for (const [id, mount] of [...state.mounts]) if (!state.selected.includes(id)) {
      state.mounts.delete(id);
      await mount.dispose();
    }
    return state.selected;
  }
  command({ agent, rawInput, signal }) {
    return this.serial(async () => {
      try {
        const parsed = parseCommand(rawInput);
        const state = this.state(agent);
        if (parsed.action === "list") return { kind: "success", text: "MCP \u670D\u52A1\u5217\u8868\n" + (this.servers().map((s) => `${state.selected.includes(s.id) ? "\u2713" : "\u25CB"} ${s.id} \xB7 ${s.name}${s.enabled ? "" : "\uFF08\u5DF2\u505C\u7528\uFF09"}`).join("\n") || "\u5C1A\u672A\u914D\u7F6E MCP\uFF0C\u8BF7\u6253\u5F00\u201C\u8FDE\u63A5\u5668\u201D\u6DFB\u52A0\u3002") };
        const ids = nextSelection(state.selected, parsed);
        const chosen = await this.choose(agent, ids, signal);
        return { kind: "success", text: chosen.length ? `\u5DF2\u9009\u62E9 MCP\uFF1A${chosen.map((id) => this.row(id).name).join("\u3001")}` : "\u5DF2\u6E05\u7A7A\u672C\u4F1A\u8BDD\u7684 MCP \u9009\u62E9\u3002" };
      } catch (error) {
        return { kind: "error", text: safeFailure(error).message };
      }
    });
  }
  async restore(agent, signal) {
    if (this.states.has(agent)) return;
    const desired = replaySelection(agent.session, this.servers());
    this.state(agent);
    if (!desired.length) return;
    try {
      await this.choose(agent, desired, signal, true);
    } catch (error) {
      this.state(agent).error = safeFailure(error).message;
    }
  }
  selection(agent) {
    const state = this.state(agent);
    return { sessionId: agent.id, selected: [...state.selected], running: agent.status !== "idle", error: state.error };
  }
  async detach(agent) {
    const state = this.states.get(agent);
    this.states.delete(agent);
    if (state) await Promise.allSettled([...state.mounts.values()].map((m) => m.dispose()));
  }
  async reconcile() {
    for (const state of this.states.values()) for (const [id, mount] of [...state.mounts]) {
      const row = this.servers().find((s) => s.id === id);
      if (!row || !row.enabled || row.transport === "stdio" && !this.config.developerMode || mount.signature !== connectionSignature(row)) {
        await this.revoke(id);
        this.blocked.delete(id);
      }
    }
  }
  guard(exec) {
    const state = this.states.get(exec.agent);
    for (const row of this.servers()) {
      const owns = exec.name.startsWith(prefixOf(row.id)) || ["list_mcp_resources", "list_mcp_resource_templates", "read_mcp_resource"].includes(exec.name) && exec.arguments?.server === `orld_${row.id}`;
      if (owns && (!row.enabled || this.blocked.has(row.id) || !state?.selected.includes(row.id))) return "\u6B64 MCP \u5C1A\u672A\u5728\u672C\u4F1A\u8BDD\u4E2D\u542F\u7528\u3002";
    }
  }
  async close() {
    this.closed = true;
    for (const job of this.pending) job.controller.abort();
    await this.chain;
    await Promise.allSettled([...this.states.keys()].map((a) => this.detach(a)));
  }
};

// plugins/mcp-manager/src/research-connectors.js
var researchConnectors = [
  {
    id: "sellersprite",
    serverId: "sellersprite",
    name: "\u5356\u5BB6\u7CBE\u7075",
    summary: "\u5B98\u65B9\u6258\u7BA1 \xB7 \u4E9A\u9A6C\u900A\u9009\u54C1\u3001\u5173\u952E\u8BCD\u4E0E\u7ADE\u54C1\u5206\u6790",
    provider: "\u5356\u5BB6\u7CBE\u7075 SellerSprite",
    icon: "layers",
    color: "amber",
    status: "ready",
    connection: { kind: "template", templateId: "sellersprite-http" },
    description: "\u8FDE\u63A5\u5356\u5BB6\u7CBE\u7075\u5B98\u65B9 MCP\uFF0C\u67E5\u8BE2\u4E9A\u9A6C\u900A\u5546\u54C1\u3001\u5173\u952E\u8BCD\u3001\u9500\u91CF\u8D8B\u52BF\u548C\u5E02\u573A\u6570\u636E\u3002\u586B\u5199\u5F00\u653E\u5E73\u53F0\u7B7E\u53D1\u7684 MCP Secret Key\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u6D4B\u8BD5\u8FDE\u63A5\uFF1B\u53EF\u7528\u5DE5\u5177\u548C\u989D\u5EA6\u53D6\u51B3\u4E8E\u8D26\u53F7\u6743\u9650\u3002",
    requirements: ["\u5728\u5356\u5BB6\u7CBE\u7075\u5F00\u653E\u5E73\u53F0\u7533\u8BF7 MCP Secret Key", "\u8D26\u53F7\u62E5\u6709\u6240\u9700 MCP \u6743\u9650\u4E0E\u53EF\u7528\u989D\u5EA6"],
    examples: ["\u5206\u6790\u7F8E\u56FD\u7AD9\u6307\u5B9A ASIN \u7684\u9500\u91CF\u8D8B\u52BF\u548C\u5173\u952E\u8BCD\u3002", "\u7B5B\u9009\u7F8E\u56FD\u7AD9\u6307\u5B9A\u7C7B\u76EE\u7684\u6F5C\u529B\u5546\u54C1\uFF0C\u5217\u51FA\u6570\u636E\u4F9D\u636E\u3002"],
    links: [{ label: "\u5B98\u65B9 MCP \u63A5\u5165\u6587\u6863", url: "https://open.sellersprite.com/mcp/16" }, { label: "\u5F00\u653E\u5E73\u53F0\u4E0E\u5BC6\u94A5\u7BA1\u7406", url: "https://open.sellersprite.com/mcp" }],
    fields: [{ key: "apiKey", label: "MCP Secret Key", type: "password", required: true, placeholder: "\u586B\u5199\u5356\u5BB6\u7CBE\u7075 MCP Secret Key", help: "\u586B\u5199 Key \u672C\u8EAB\uFF0C\u65E0\u9700\u6DFB\u52A0\u524D\u7F00" }]
  },
  {
    id: "zhenghe",
    serverId: "zhenghe",
    name: "\u90D1\u548C\u6570\u636E",
    summary: "\u5B98\u65B9\u6258\u7BA1 \xB7 TikTok \u9009\u54C1\u3001\u8FBE\u4EBA\u4E0E\u7ADE\u5E97\u6570\u636E",
    provider: "\u90D1\u548C\u6570\u636E",
    icon: "globe",
    color: "mint",
    status: "ready",
    connection: { kind: "template", templateId: "zhenghe-http" },
    description: "\u8FDE\u63A5\u90D1\u548C\u6570\u636E\u5B98\u65B9 MCP\uFF0C\u67E5\u8BE2 TikTok \u5546\u54C1\u3001\u8FBE\u4EBA\u3001\u5E97\u94FA\u3001\u89C6\u9891\u548C\u76F4\u64AD\u6570\u636E\u3002\u586B\u5199\u5F00\u653E\u5E73\u53F0\u7684 MCP Key\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u6D4B\u8BD5\u8FDE\u63A5\uFF1B\u53EF\u7528\u5DE5\u5177\u548C Credits \u53D6\u51B3\u4E8E\u8D26\u53F7\u6743\u9650\u3002",
    requirements: ["\u5728\u90D1\u548C\u6570\u636E\u5F00\u653E\u5E73\u53F0\u7533\u8BF7 MCP Key", "\u8D26\u53F7\u62E5\u6709\u6240\u9700 MCP \u6743\u9650\u4E0E\u53EF\u7528 Credits"],
    examples: ["\u5206\u6790\u7F8E\u56FD\u5E02\u573A\u6307\u5B9A\u7C7B\u76EE\u7684\u5546\u54C1\u8D8B\u52BF\uFF0C\u6CE8\u660E\u67E5\u8BE2\u5468\u671F\u3002", "\u6BD4\u8F83\u6307\u5B9A TikTok \u5E97\u94FA\u7684\u5546\u54C1\u548C\u8FBE\u4EBA\u5E26\u8D27\u8868\u73B0\u3002"],
    links: [{ label: "\u5B98\u65B9\u5F00\u653E\u5E73\u53F0\u4E0E\u5BC6\u94A5\u7BA1\u7406", url: "https://open.zhenghedata.com/" }, { label: "\u5B98\u65B9 MCP \u914D\u7F6E\u6587\u6863", url: "https://l1wcdv2qpgq.feishu.cn/docx/Bew4dOlw6oLYFAxvu6ocD8XCnjd" }],
    fields: [{ key: "apiKey", label: "MCP Key", type: "password", required: true, placeholder: "\u586B\u5199\u90D1\u548C\u6570\u636E MCP Key", help: "\u586B\u5199 Key \u672C\u8EAB\uFF0C\u81EA\u52A8\u6DFB\u52A0 Bearer \u524D\u7F00" }]
  },
  {
    id: "similarweb",
    serverId: "similarweb",
    name: "Similarweb",
    summary: "\u5B98\u65B9\u6258\u7BA1 \xB7 \u7F51\u7AD9\u6D41\u91CF\u3001\u6E20\u9053\u4E0E\u7ADE\u54C1\u5206\u6790",
    provider: "Similarweb",
    icon: "globe",
    color: "blue",
    status: "ready",
    connection: { kind: "template", templateId: "similarweb-http" },
    description: "\u8FDE\u63A5 Similarweb \u5B98\u65B9 MCP\uFF0C\u67E5\u8BE2\u7F51\u7AD9\u6D41\u91CF\u3001\u8BBF\u95EE\u8868\u73B0\u3001\u6765\u6E90\u6E20\u9053\u548C\u5173\u952E\u8BCD\u7B49\u6570\u636E\u3002\u586B\u5199\u5DF2\u6FC0\u6D3B\u7684 Similarweb API Key\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u6D4B\u8BD5\u8FDE\u63A5\uFF1B\u6570\u636E\u8303\u56F4\u548C Credits \u53D6\u51B3\u4E8E\u8BA2\u9605\u6743\u9650\u3002",
    requirements: ["Similarweb \u8BA2\u9605\u5305\u542B API \u8BBF\u95EE\u6743\u9650", "\u51C6\u5907\u5DF2\u6FC0\u6D3B\u7684 API Key \u4E0E\u53EF\u7528\u6570\u636E\u989D\u5EA6"],
    examples: ["\u6BD4\u8F83\u4E24\u4E2A\u7ADE\u54C1\u7F51\u7AD9\u8FD1\u4E09\u4E2A\u6708\u7684\u6D41\u91CF\u548C\u6765\u6E90\u6E20\u9053\u3002", "\u5206\u6790\u6307\u5B9A\u7F51\u7AD9\u7684\u4E3B\u8981\u81EA\u7136\u641C\u7D22\u5173\u952E\u8BCD\u3002"],
    links: [{ label: "\u5B98\u65B9 MCP \u8BF4\u660E", url: "https://developers.similarweb.com/docs/similarweb-mcp" }, { label: "\u5B98\u65B9 API Key \u63A5\u5165\u914D\u7F6E", url: "https://developers.similarweb.com/docs/copilot-mcp-integration" }],
    fields: [{ key: "apiKey", label: "Similarweb API Key", type: "password", required: true, placeholder: "\u586B\u5199 Similarweb API Key", help: "\u586B\u5199\u5DF2\u6FC0\u6D3B\u7684 API Key\uFF0C\u65E0\u9700\u6DFB\u52A0\u524D\u7F00" }]
  },
  {
    id: "google-trends",
    serverId: "google-trends",
    name: "\u8C37\u6B4C\u8D8B\u52BF Google Trends",
    summary: "\u901A\u8FC7 SerpApi \xB7 \u641C\u7D22\u70ED\u5EA6\u3001\u8D8B\u52BF\u4E0E\u76F8\u5173\u67E5\u8BE2",
    provider: "SerpApi\uFF08Google Trends \u6570\u636E\uFF09",
    icon: "globe",
    color: "blue",
    status: "ready",
    connection: { kind: "template", templateId: "google-trends-http" },
    description: "\u901A\u8FC7 SerpApi \u6258\u7BA1 MCP \u67E5\u8BE2 Google Trends \u6570\u636E\uFF0C\u4F7F\u7528 search \u5DE5\u5177\u7684 google_trends \u6216 google_trends_trending_now \u5F15\u64CE\u3002\u8FD9\u91CC\u586B\u5199 SerpApi API Key\uFF0C\u4FDD\u5B58\u540E\u81EA\u52A8\u6D4B\u8BD5 MCP \u8FDE\u63A5\u3002\u8FDE\u63A5\u6D4B\u8BD5\u53EA\u68C0\u67E5\u63E1\u624B\u548C\u5DE5\u5177\u53D1\u73B0\uFF1B\u67E5\u8BE2\u65F6\u624D\u6821\u9A8C Key \u548C\u67E5\u8BE2\u989D\u5EA6\u3002",
    requirements: ["\u5728 SerpApi \u6CE8\u518C\u5E76\u83B7\u53D6 API Key", "\u8D26\u53F7\u62E5\u6709\u53EF\u7528\u67E5\u8BE2\u989D\u5EA6\uFF1B\u6B64\u5904\u4F7F\u7528 SerpApi Key"],
    examples: ["\u4F7F\u7528 google_trends \u6BD4\u8F83\u7F8E\u56FD\u5E02\u573A\u4E09\u4E2A\u5173\u952E\u8BCD\u8FC7\u53BB\u5341\u4E8C\u4E2A\u6708\u7684\u641C\u7D22\u70ED\u5EA6\u3002", "\u4F7F\u7528 google_trends_trending_now \u67E5\u8BE2\u7F8E\u56FD\u5F53\u524D\u7684\u70ED\u95E8\u641C\u7D22\u3002"],
    links: [{ label: "SerpApi \u5B98\u65B9 MCP \u63A5\u5165", url: "https://serpapi.com/integrations/mcp" }, { label: "\u83B7\u53D6 SerpApi API Key", url: "https://serpapi.com/manage-api-key" }, { label: "Google Trends \u67E5\u8BE2\u6587\u6863", url: "https://serpapi.com/google-trends-api" }],
    fields: [{ key: "apiKey", label: "SerpApi API Key", type: "password", required: true, placeholder: "\u586B\u5199 SerpApi API Key", help: "\u4F7F\u7528 SerpApi \u7684 Key\uFF0C\u81EA\u52A8\u6DFB\u52A0 Bearer \u524D\u7F00" }]
  }
];

// plugins/mcp-manager/src/recommendation-catalog.js
var recommendationCatalog = [
  ...researchConnectors,
  {
    id: "lingxing",
    serverId: "lingxing",
    name: "\u9886\u661F ERP",
    summary: "\u793E\u533A\u5F00\u6E90 \xB7 \u8FDE\u63A5\u56E2\u961F\u90E8\u7F72\u7684\u53EA\u8BFB\u7F51\u5173",
    provider: "Zach / \u793E\u533A\u5F00\u6E90\uFF08MIT\uFF09",
    icon: "layers",
    color: "amber",
    status: "ready",
    connection: { kind: "template", templateId: "http-bearer" },
    description: "\u901A\u8FC7 zach22-1999/lingxing-mcp \u67E5\u8BE2\u9886\u661F ERP \u7684\u9500\u91CF\u3001\u5E7F\u544A\u3001\u5229\u6DA6\u3001\u5E93\u5B58\u548C\u8865\u8D27\u6570\u636E\u3002\u8BE5\u9879\u76EE\u4E3A\u793E\u533A\u5F00\u6E90\u5B9E\u73B0\uFF0C\u91C7\u7528 MIT \u8BB8\u53EF\u3002\u56E2\u961F\u7BA1\u7406\u5458\u9700\u8981\u5148\u90E8\u7F72\u56FA\u5B9A\u51FA\u53E3 HTTP \u7F51\u5173\u3001\u914D\u7F6E\u9886\u661F OpenAPI \u7684 IP \u767D\u540D\u5355\u548C API \u6743\u9650\uFF0C\u518D\u628A\u7F51\u5173\u5730\u5740\u4E0E\u6210\u5458\u4EE4\u724C\u4EA4\u7ED9\u7528\u6237\u3002\u6B64\u5904\u8FDE\u63A5\u5DF2\u6709\u7F51\u5173\uFF1B\u9886\u661F APP ID / AppSecret \u7531\u7F51\u5173\u7BA1\u7406\u5458\u914D\u7F6E\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u7BA1\u7406\u5458\u5DF2\u6309\u4ED3\u5E93\u6587\u6863\u90E8\u7F72\u652F\u6301 Streamable HTTP \u7684\u9886\u661F\u7F51\u5173", "\u9886\u661F\u8D85\u7EA7\u7BA1\u7406\u5458\u5DF2\u5F00\u901A OpenAPI\u3001\u8BBE\u7F6E\u51FA\u53E3 IP \u767D\u540D\u5355\u548C\u53EA\u8BFB\u6743\u9650", "\u7BA1\u7406\u5458\u63D0\u4F9B\u7684\u5B8C\u6574 MCP \u5730\u5740\u4E0E\u6210\u5458 Bearer Token"],
    examples: ["\u67E5\u8BE2\u6700\u8FD1 7 \u5929\u5404\u5E97\u94FA\u9500\u91CF\uFF0C\u6BD4\u8F83\u4E0E\u524D 7 \u5929\u7684\u53D8\u5316\u3002", "\u68C0\u67E5\u6307\u5B9A ASIN \u7684\u5E7F\u544A\u8868\u73B0\u4E0E\u5E93\u5B58\uFF0C\u5217\u51FA\u9700\u8981\u5173\u6CE8\u7684\u5F02\u5E38\u3002"],
    links: [{ label: "\u5F00\u6E90\u4ED3\u5E93\u4E0E\u8BF4\u660E", url: "https://github.com/zach22-1999/lingxing-mcp" }, { label: "\u7BA1\u7406\u5458\u90E8\u7F72\u6307\u5357", url: "https://github.com/zach22-1999/lingxing-mcp/blob/main/docs/admin-setup.md" }],
    fields: [
      { key: "url", label: "\u56E2\u961F MCP \u5730\u5740", type: "url", required: true, placeholder: "https://\u4F60\u7684\u7F51\u5173\u5730\u5740/mcp", help: "\u586B\u5199\u7BA1\u7406\u5458\u63D0\u4F9B\u7684\u5B8C\u6574 MCP \u5730\u5740\u3002" },
      { key: "token", label: "\u6210\u5458 Bearer Token", type: "password", required: true, placeholder: "\u586B\u5199\u6210\u5458\u4EE4\u724C", help: "\u586B\u5199\u4EE4\u724C\u672C\u8EAB\uFF0C\u65E0\u9700\u6DFB\u52A0 Bearer \u524D\u7F00\u3002" }
    ]
  },
  {
    id: "feishu",
    serverId: "feishu",
    name: "\u98DE\u4E66",
    summary: "\u5B98\u65B9\u5F00\u6E90 \xB7 \u6587\u6863\u3001\u6D88\u606F\u4E0E\u65E5\u7A0B",
    provider: "\u98DE\u4E66 / Lark \u5B98\u65B9\uFF08MIT\uFF09",
    icon: "book",
    color: "blue",
    status: "ready",
    connection: { kind: "template", templateId: "feishu-stdio" },
    description: "\u4F7F\u7528\u98DE\u4E66\u5B98\u65B9 lark-openapi-mcp\uFF0C\u4EE5\u5E94\u7528\u8EAB\u4EFD\u8BBF\u95EE\u5E94\u7528\u6709\u6743\u9650\u7684\u6587\u6863\u3001\u6D88\u606F\u548C\u65E5\u7A0B\u7B49\u8D44\u6E90\u3002\u9879\u76EE\u91C7\u7528 MIT \u8BB8\u53EF\uFF0C\u5177\u4F53\u5DE5\u5177\u4EE5\u5B98\u65B9\u5F53\u524D\u7248\u672C\u548C\u5E94\u7528\u6743\u9650\u4E3A\u51C6\u3002\u6B64\u6A21\u677F\u8FDE\u63A5\u4E2D\u56FD\u7248\u98DE\u4E66\uFF0C\u4EE5 tenant_access_token \u8C03\u7528\u63A5\u53E3\uFF1B\u4E2A\u4EBA\u79C1\u6709\u8D44\u6E90\u53EF\u80FD\u9700\u8981\u989D\u5916\u7684\u7528\u6237\u6388\u6743\uFF0C\u672C\u7A97\u53E3\u4E0D\u63D0\u4F9B OAuth \u767B\u5F55\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u672C\u673A\u5DF2\u5B89\u88C5 Node.js \u4E0E npm\uFF0Cnpx \u53EF\u4ECE PATH \u542F\u52A8", "\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F\u5F00\u53D1\u6A21\u5F0F\uFF0C\u4EE5\u8FD0\u884C\u672C\u5730 MCP", "\u5728\u98DE\u4E66\u5F00\u653E\u5E73\u53F0\u521B\u5EFA\u5E94\u7528\uFF0C\u53D6\u5F97 App ID \u548C App Secret\uFF0C\u6DFB\u52A0\u6240\u9700\u6743\u9650\u5E76\u53D1\u5E03", "\u5C06\u76EE\u6807\u6587\u6863\u6216\u591A\u7EF4\u8868\u683C\u6388\u6743\u7ED9\u5E94\u7528\uFF1B\u5E94\u7528\u8EAB\u4EFD\u53EA\u80FD\u8BBF\u95EE\u5176\u6743\u9650\u8303\u56F4\u5185\u7684\u8D44\u6E90"],
    examples: ["\u5217\u51FA\u5F53\u524D\u5E94\u7528\u6709\u6743\u9650\u8BBF\u95EE\u7684\u98DE\u4E66\u6587\u6863\uFF0C\u5E76\u6574\u7406\u6307\u5B9A\u6587\u6863\u7684\u91CD\u70B9\u3002", "\u67E5\u8BE2\u5E94\u7528\u53EF\u8BBF\u95EE\u7684\u65E5\u5386\u4E2D\u672C\u5468\u7684\u5B89\u6392\u3002"],
    links: [{ label: "\u5B98\u65B9\u5F00\u6E90\u4ED3\u5E93", url: "https://github.com/larksuite/lark-openapi-mcp" }, { label: "\u5E94\u7528\u4E0E\u73AF\u5883\u53D8\u91CF\u914D\u7F6E", url: "https://github.com/larksuite/lark-openapi-mcp/blob/main/docs/usage/configuration/configuration.md" }, { label: "\u98DE\u4E66\u5F00\u653E\u5E73\u53F0", url: "https://open.feishu.cn/" }],
    fields: [
      { key: "appId", label: "App ID", type: "text", required: true, placeholder: "cli_...", help: "\u586B\u5199\u4E2D\u56FD\u7248\u98DE\u4E66\u5E94\u7528\u7684 App ID\u3002" },
      { key: "appSecret", label: "App Secret", type: "password", required: true, placeholder: "\u586B\u5199\u5E94\u7528\u5BC6\u94A5", help: "\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\u4F20\u9012\uFF0C\u4FDD\u5B58\u5230 DSH \u51ED\u8BC1\u670D\u52A1\u3002" }
    ]
  },
  {
    id: "sif",
    serverId: "sif",
    name: "Sif",
    summary: "\u5B98\u65B9\u6258\u7BA1 \xB7 \u4E9A\u9A6C\u900A\u6D41\u91CF\u4E0E\u5173\u952E\u8BCD\u5206\u6790",
    provider: "Sif \u5B98\u65B9\u6258\u7BA1\u670D\u52A1",
    icon: "layers",
    color: "mint",
    status: "ready",
    connection: { kind: "template", templateId: "sif-http" },
    description: "\u8FDE\u63A5 Sif \u5B98\u65B9\u6258\u7BA1 MCP\uFF0C\u5206\u6790\u4E9A\u9A6C\u900A ASIN \u6D41\u91CF\u3001\u5173\u952E\u8BCD\u4E0E\u5E7F\u544A\u3002\u5DF2\u627E\u5230\u5F00\u6E90\u5BA2\u6237\u7AEF\u4E0E\u5206\u6790\u5DE5\u4F5C\u6D41\uFF0C\u4F46\u672A\u786E\u8BA4\u6258\u7BA1 MCP \u670D\u52A1\u7AEF\u5F00\u6E90\u3002\u6309\u5B98\u65B9\u63A5\u53E3\u4F7F\u7528 secret-key \u8BF7\u6C42\u5934\u4F20\u9012 MCP \u5BC6\u94A5\uFF0C\u8D26\u53F7\u6743\u9650\u4E0E\u70B9\u6570\u7531 Sif \u7BA1\u7406\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u5728 Sif \u7684 MCP \u5BC6\u94A5\u7BA1\u7406\u9875\u9762\u83B7\u53D6\u6709\u6548\u5BC6\u94A5", "\u8D26\u53F7\u62E5\u6709\u6240\u9700\u529F\u80FD\u6743\u9650\u4E0E\u53EF\u7528\u70B9\u6570", "\u672C\u673A\u7F51\u7EDC\u53EF\u8BBF\u95EE Sif \u5B98\u65B9 MCP \u670D\u52A1"],
    examples: ["\u5206\u6790\u6307\u5B9A ASIN \u6700\u8FD1 7 \u5929\u7684\u6D41\u91CF\u53D8\u5316\u548C\u5173\u952E\u8BCD\u8D21\u732E\u3002", "\u6BD4\u8F83\u4E24\u4E2A\u7ADE\u54C1\u7684\u5173\u952E\u8BCD\u8986\u76D6\uFF0C\u627E\u51FA\u53EF\u4EE5\u8FDB\u4E00\u6B65\u7814\u7A76\u7684\u6D41\u91CF\u8BCD\u3002"],
    links: [{ label: "\u5B98\u65B9\u5B89\u88C5\u6587\u6863", url: "https://blog.sif.com/article/mcp-install/Sif-MCP%E5%AE%89%E8%A3%85%E6%96%87%E6%A1%A3" }, { label: "\u83B7\u53D6 MCP \u5BC6\u94A5", url: "https://www.sif.com/mcp?tab=secret" }, { label: "\u793E\u533A\u5F00\u6E90\u5206\u6790\u5BA2\u6237\u7AEF", url: "https://github.com/liangdabiao/sif-amazon-research" }],
    fields: [{ key: "apiKey", label: "MCP \u5BC6\u94A5", type: "password", required: true, placeholder: "\u586B\u5199 Sif MCP \u5BC6\u94A5", help: "\u4F7F\u7528\u5B98\u65B9 secret-key \u8BF7\u6C42\u5934\uFF0C\u65E0\u9700\u586B\u5199 Bearer \u524D\u7F00\u3002" }]
  },
  {
    id: "fastmoss",
    serverId: "fastmoss",
    name: "FastMoss",
    summary: "\u5B98\u65B9\u6258\u7BA1 \xB7 TikTok \u5546\u54C1\u3001\u8FBE\u4EBA\u4E0E\u5E97\u94FA\u6570\u636E",
    provider: "FastMoss \u5B98\u65B9\u6258\u7BA1\u670D\u52A1",
    icon: "globe",
    color: "amber",
    status: "ready",
    connection: { kind: "template", templateId: "fastmoss-http" },
    description: "\u8FDE\u63A5 FastMoss \u5B98\u65B9 Streamable HTTP MCP\uFF0C\u67E5\u8BE2 TikTok Shop \u5546\u54C1\u3001\u8FBE\u4EBA\u3001\u5E97\u94FA\u53CA\u89C6\u9891\u7B49\u6570\u636E\u3002\u5B98\u65B9\u516C\u5F00\u4E86 CLI \u4E0E Skills \u4ED3\u5E93\uFF0C\u4F46\u672A\u786E\u8BA4\u6258\u7BA1 MCP \u670D\u52A1\u7AEF\u5F00\u6E90\u3002\u6B64\u63A5\u5165\u76F4\u63A5\u4F7F\u7528\u5B98\u65B9\u8FDC\u7A0B\u63A5\u53E3\uFF0C\u65E0\u9700\u5B89\u88C5 CLI\u3002\u5B9E\u9645\u5DE5\u5177\u3001\u989D\u5EA6\u548C\u8BA1\u8D39\u4EE5\u8D26\u53F7\u4E0E\u5B98\u65B9\u89C4\u5219\u4E3A\u51C6\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u5728 FastMoss \u5F00\u53D1\u8005\u5E73\u53F0\u83B7\u53D6 MCP API Key", "\u8D26\u53F7\u5177\u5907\u6240\u9700\u6743\u9650\u4E0E\u53EF\u7528 credits", "\u672C\u673A\u7F51\u7EDC\u53EF\u8BBF\u95EE FastMoss \u5B98\u65B9 MCP \u670D\u52A1"],
    examples: ["\u6BD4\u8F83\u8FD9\u4E09\u4E2A TikTok \u5546\u54C1 ID \u6700\u8FD1 7 \u5929\u7684\u9500\u91CF\u8D8B\u52BF\u3002", "\u67E5\u627E\u7F8E\u56FD\u5E02\u573A\u6307\u5B9A\u7C7B\u76EE\u7684\u589E\u957F\u5546\u54C1\u53CA\u76F8\u5173\u5E26\u8D27\u8FBE\u4EBA\u3002"],
    links: [{ label: "\u5B98\u65B9 MCP \u63A5\u5165\u6307\u5357", url: "https://developers.fastmoss.com/zh/mcp/setup" }, { label: "\u5F00\u53D1\u8005\u5E73\u53F0\u4E0E API Key", url: "https://developers.fastmoss.com/" }, { label: "\u5B98\u65B9\u516C\u5F00 CLI \u4ED3\u5E93", url: "https://github.com/FastMoss/cli" }, { label: "\u5B98\u65B9 Skills \u4ED3\u5E93", url: "https://github.com/FastMoss/fastmoss-skills" }],
    fields: [{ key: "apiKey", label: "MCP API Key", type: "password", required: true, placeholder: "fm_sk_...", help: "\u586B\u5199 Key \u672C\u8EAB\uFF0C\u81EA\u52A8\u751F\u6210 Bearer \u8BA4\u8BC1\u5934\u3002" }]
  },
  {
    id: "dingtalk",
    serverId: "dingtalk",
    name: "\u9489\u9489",
    summary: "\u5B98\u65B9\u516C\u5F00\u9879\u76EE \xB7 \u901A\u8BAF\u5F55\u3001\u65E5\u7A0B\u4E0E\u5F85\u529E",
    provider: "\u9489\u9489\u5F00\u653E\u5E73\u53F0 / open-dingtalk",
    icon: "book",
    color: "blue",
    status: "ready",
    connection: { kind: "template", templateId: "dingtalk-stdio" },
    description: "\u4F7F\u7528\u9489\u9489\u5F00\u653E\u5E73\u53F0\u516C\u5F00\u7684 dingtalk-mcp \u9879\u76EE\uFF0C\u4EE5\u81EA\u5EFA\u5E94\u7528\u8BBF\u95EE\u901A\u8BAF\u5F55\u3001\u65E5\u7A0B\u548C\u5176\u4ED6\u5DF2\u6388\u6743\u63A5\u53E3\u3002\u6E90\u7801\u516C\u5F00\uFF0C\u4F46\u672C\u6B21\u672A\u786E\u8BA4\u4ED3\u5E93\u6709\u660E\u786E\u5F00\u6E90\u8BB8\u53EF\u8BC1\uFF1B\u63A8\u8350\u9879\u53EA\u751F\u6210\u8FDE\u63A5\u914D\u7F6E\uFF0C\u4E0D\u5185\u5D4C\u6216\u518D\u5206\u53D1\u8BE5\u9879\u76EE\u4EE3\u7801\u3002\u9ED8\u8BA4\u542F\u7528\u901A\u8BAF\u5F55\u548C\u65E5\u7A0B\uFF0C\u53EF\u6309\u5B98\u65B9 Profile \u5217\u8868\u8C03\u6574\uFF1B\u673A\u5668\u4EBA\u6D88\u606F\u9700\u8981\u989D\u5916\u914D\u7F6E Robot Code \u548C\u6743\u9650\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u672C\u673A\u5DF2\u5B89\u88C5 Node.js \u4E0E npm\uFF0Cnpx \u53EF\u4ECE PATH \u542F\u52A8", "\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F\u5F00\u53D1\u6A21\u5F0F\uFF0C\u4EE5\u8FD0\u884C\u672C\u5730 MCP", "\u5728\u9489\u9489\u5F00\u653E\u5E73\u53F0\u521B\u5EFA\u5E94\u7528\u5E76\u53D6\u5F97 Client ID \u548C Client Secret", "\u6839\u636E\u542F\u7528\u7684 Profile \u5F00\u901A\u5BF9\u5E94 API \u6743\u9650\uFF1B\u53D1\u9001\u673A\u5668\u4EBA\u6D88\u606F\u8FD8\u9700 Robot Code"],
    examples: ["\u67E5\u8BE2\u6307\u5B9A\u90E8\u95E8\u7684\u6210\u5458\u4FE1\u606F\u3002", "\u67E5\u8BE2\u672C\u5468\u65E5\u7A0B\uFF0C\u5217\u51FA\u9700\u8981\u51C6\u5907\u7684\u4F1A\u8BAE\u3002"],
    links: [{ label: "\u5B98\u65B9\u516C\u5F00\u4ED3\u5E93\u4E0E Profile \u5217\u8868", url: "https://github.com/open-dingtalk/dingtalk-mcp" }, { label: "\u5B98\u65B9 MCP \u6982\u89C8", url: "https://open.dingtalk.com/document/ai-dev/dingtalk-server-api-mcp-overview" }, { label: "\u9489\u9489\u5F00\u653E\u5E73\u53F0", url: "https://open.dingtalk.com/" }, { label: "MIT \u793E\u533A\u5907\u9009\u5B9E\u73B0", url: "https://github.com/AIInfrastructure/dingtalk_mcp_server" }],
    fields: [
      { key: "clientId", label: "Client ID", type: "text", required: true, placeholder: "\u586B\u5199\u5E94\u7528 Client ID", help: "\u6765\u81EA\u5E94\u7528\u7684\u51ED\u8BC1\u4E0E\u57FA\u7840\u4FE1\u606F\u9875\u9762\u3002" },
      { key: "clientSecret", label: "Client Secret", type: "password", required: true, placeholder: "\u586B\u5199\u5E94\u7528\u5BC6\u94A5", help: "\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\u4F20\u9012\uFF0C\u4FDD\u5B58\u5230 DSH \u51ED\u8BC1\u670D\u52A1\u3002" },
      { key: "profiles", label: "\u542F\u7528\u7684\u529F\u80FD Profile", type: "text", required: false, placeholder: "dingtalk-contacts,dingtalk-calendar", help: "\u7559\u7A7A\u4F7F\u7528\u901A\u8BAF\u5F55\u548C\u65E5\u7A0B\uFF1B\u591A\u4E2A Profile \u7528\u82F1\u6587\u9017\u53F7\u5206\u9694\uFF0C\u540D\u79F0\u89C1\u5B98\u65B9\u4ED3\u5E93\u3002" },
      { key: "robotCode", label: "Robot Code\uFF08\u53EF\u9009\uFF09", type: "text", required: false, placeholder: "\u542F\u7528\u673A\u5668\u4EBA\u6D88\u606F\u529F\u80FD\u65F6\u586B\u5199", help: "\u5176\u4ED6\u529F\u80FD\u53EF\u4EE5\u7559\u7A7A\u3002" }
    ]
  },
  {
    id: "wecom",
    serverId: "wecom",
    name: "\u4F01\u4E1A\u5FAE\u4FE1",
    summary: "\u793E\u533A\u5F00\u6E90 \xB7 \u7FA4\u673A\u5668\u4EBA\u901A\u77E5\u4E0E\u62A5\u544A\u63A8\u9001",
    provider: "futuretea / \u793E\u533A\u5F00\u6E90\uFF08Apache-2.0\uFF09",
    icon: "globe",
    color: "mint",
    status: "ready",
    connection: { kind: "template", templateId: "wecom-bot-stdio" },
    description: "\u4F7F\u7528 futuretea/wecom-bot-mcp-server \u5411\u4F01\u4E1A\u5FAE\u4FE1\u7FA4\u673A\u5668\u4EBA\u53D1\u9001\u6587\u672C\u3001Markdown\u3001\u56FE\u7247\u3001\u56FE\u6587\u4E0E\u6587\u4EF6\u3002\u9879\u76EE\u91C7\u7528 Apache-2.0 \u8BB8\u53EF\u3002\u6B64\u5FEB\u901F\u63A5\u5165\u7684\u80FD\u529B\u662F\u7FA4\u901A\u77E5\uFF0C\u4E0D\u80FD\u8BFB\u53D6\u5386\u53F2\u804A\u5929\u3001\u901A\u8BAF\u5F55\u6216\u5BA2\u6237\u6570\u636E\u3002\u5982\u9700\u5E94\u7528\u6D88\u606F\u3001\u901A\u8BAF\u5F55\u67E5\u8BE2\u548C\u56DE\u8C03\u6D88\u606F\uFF0C\u53EF\u67E5\u770B\u76F8\u5173\u94FE\u63A5\u4E2D\u7684\u81EA\u5EFA\u5E94\u7528\u65B9\u6848\uFF0C\u90E8\u7F72\u540E\u901A\u8FC7\u5BFC\u5165 JSON \u63A5\u5165\u3002\u914D\u7F6E\u6A21\u677F\u5DF2\u6838\u5BF9\uFF0C\u5B9E\u9645\u8FDE\u63A5\u4E0E\u4E1A\u52A1\u6743\u9650\u4EE5\u4FDD\u5B58\u540E\u7684\u6D4B\u8BD5\u7ED3\u679C\u4E3A\u51C6\u3002",
    requirements: ["\u672C\u673A\u5DF2\u5B89\u88C5 Node.js \u4E0E npm\uFF0Cnpx \u53EF\u4ECE PATH \u542F\u52A8", "\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F\u5F00\u53D1\u6A21\u5F0F\uFF0C\u4EE5\u8FD0\u884C\u672C\u5730 MCP", "\u5728\u76EE\u6807\u4F01\u4E1A\u5FAE\u4FE1\u7FA4\u4E2D\u6DFB\u52A0\u7FA4\u673A\u5668\u4EBA\uFF0C\u53D6\u5F97 Webhook \u5730\u5740\u4E2D\u7684 key \u503C", "\u4EC5\u586B\u5199 key \u7684\u503C\uFF1B\u4E0D\u8981\u586B\u5199\u5B8C\u6574 Webhook \u5730\u5740"],
    examples: ["\u628A\u5DF2\u786E\u8BA4\u7684\u8FD0\u8425\u65E5\u62A5\u6574\u7406\u4E3A Markdown\uFF0C\u5E76\u63A8\u9001\u5230\u8FDE\u63A5\u7684\u4F01\u4E1A\u5FAE\u4FE1\u7FA4\u673A\u5668\u4EBA\u3002", "\u5C06\u8FD9\u4EFD\u5E93\u5B58\u9884\u8B66\u62A5\u544A\u53D1\u9001\u5230\u8FDE\u63A5\u7684\u7FA4\u3002"],
    links: [{ label: "\u7FA4\u673A\u5668\u4EBA\u5F00\u6E90\u4ED3\u5E93", url: "https://github.com/futuretea/wecom-bot-mcp-server" }, { label: "\u81EA\u5EFA\u5E94\u7528\u4E0E\u901A\u8BAF\u5F55\u65B9\u6848\uFF08MIT\uFF09", url: "https://github.com/atttx123/wecom-mcp-server" }, { label: "\u4F01\u4E1A\u5FAE\u4FE1\u7BA1\u7406\u540E\u53F0", url: "https://work.weixin.qq.com/" }],
    fields: [{ key: "botKey", label: "\u7FA4\u673A\u5668\u4EBA Webhook Key", type: "password", required: true, placeholder: "\u586B\u5199 Webhook \u4E2D key= \u540E\u9762\u7684\u503C", help: "\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\u4F20\u9012\uFF0C\u4FDD\u5B58\u5230 DSH \u51ED\u8BC1\u670D\u52A1\u3002" }]
  },
  {
    id: "example-knowledge",
    serverId: "example-knowledge",
    name: "\u793A\u4F8B\u77E5\u8BC6\u5E93",
    summary: "\u586B\u5199\u4F60\u7684 MCP \u5730\u5740\uFF0C\u4F53\u9A8C\u5FEB\u901F\u8FDE\u63A5",
    provider: "\u81EA\u5B9A\u4E49\u670D\u52A1",
    icon: "book",
    color: "mint",
    status: "ready",
    connection: { kind: "template", templateId: "http-bearer" },
    description: "\u8FD9\u662F\u4E00\u4E2A\u63A5\u5165\u793A\u4F8B\u3002\u586B\u5199\u4F60\u5DF2\u6709\u7684 Streamable HTTP MCP \u5730\u5740\uFF0C\u5373\u53EF\u4FDD\u5B58\u5E76\u6D4B\u8BD5\u8FDE\u63A5\u3002\u63A5\u5165\u540E\u53EF\u4EE5\u5728\u4F1A\u8BDD\u4E2D\u9009\u62E9\u5B83\uFF0C\u68C0\u7D22\u8D44\u6599\u3001\u6574\u7406\u6587\u6863\u6216\u56DE\u7B54\u77E5\u8BC6\u5E93\u76F8\u5173\u95EE\u9898\u3002\u5B9E\u9645\u80FD\u529B\u7531\u4F60\u8FDE\u63A5\u7684\u670D\u52A1\u63D0\u4F9B\u3002",
    requirements: ["\u4E00\u4E2A\u652F\u6301 Streamable HTTP \u7684 MCP \u670D\u52A1\u5730\u5740", "\u5982\u679C\u670D\u52A1\u8981\u6C42\u8BA4\u8BC1\uFF0C\u8BF7\u51C6\u5907\u5BF9\u5E94\u7684 Bearer Token"],
    examples: ["\u5E2E\u6211\u67E5\u627E\u77E5\u8BC6\u5E93\u4E2D\u4E0E\u4EA7\u54C1\u9000\u8D27\u653F\u7B56\u6709\u5173\u7684\u8D44\u6599\u3002", "\u628A\u8FD9\u4EFD\u6587\u6863\u6574\u7406\u6210\u64CD\u4F5C\u6B65\u9AA4\uFF0C\u5E76\u6807\u660E\u6765\u6E90\u3002", "\u6839\u636E\u77E5\u8BC6\u5E93\u5185\u5BB9\uFF0C\u5217\u51FA\u65B0\u5458\u5DE5\u6700\u5E38\u89C1\u7684\u4E94\u4E2A\u95EE\u9898\u3002"],
    links: [{ label: "MCP \u5B98\u7F51\u4E0E\u6587\u6863", url: "https://modelcontextprotocol.io/" }],
    fields: [
      { key: "url", label: "MCP \u5730\u5740", type: "url", required: true, placeholder: "https://\u4F60\u7684\u670D\u52A1\u5730\u5740/mcp", help: "\u586B\u5199\u5B8C\u6574\u63A5\u53E3\u5730\u5740\uFF0C\u793A\u4F8B\u5361\u7247\u4E0D\u63D0\u4F9B\u5728\u7EBF\u77E5\u8BC6\u5E93\u3002" },
      { key: "token", label: "Bearer Token", type: "password", required: false, placeholder: "\u670D\u52A1\u9700\u8981\u8BA4\u8BC1\u65F6\u586B\u5199", help: "\u4FDD\u5B58\u5230 DSH \u51ED\u8BC1\u670D\u52A1\uFF0C\u7BA1\u7406\u9875\u4E0D\u56DE\u663E\u3002" }
    ]
  },
  {
    id: "official-service-slot",
    serverId: "official-service-slot",
    name: "\u5B98\u65B9 MCP \u63A5\u53E3",
    summary: "\u5B98\u65B9\u5730\u5740\u548C\u8BA4\u8BC1\u4FE1\u606F\u8865\u9F50\u540E\u5F00\u653E\u8FDE\u63A5",
    provider: "\u5F85\u8865\u5145",
    icon: "globe",
    color: "blue",
    status: "pending",
    connection: { kind: "template", templateId: "official-service" },
    description: "\u8FD9\u91CC\u4E3A\u63D0\u4F9B\u5B98\u65B9 MCP \u63A5\u53E3\u7684\u670D\u52A1\u9884\u7559\u4F4D\u7F6E\u3002\u540E\u7EED\u8865\u5145\u670D\u52A1\u540D\u79F0\u3001\u5B98\u65B9\u5730\u5740\u3001\u8BA4\u8BC1\u5B57\u6BB5\u3001\u6587\u6863\u94FE\u63A5\u548C\u4F7F\u7528\u793A\u4F8B\u540E\uFF0C\u5373\u53EF\u5F00\u653E\u5FEB\u901F\u8FDE\u63A5\u3002",
    requirements: ["\u670D\u52A1\u5B98\u65B9\u63D0\u4F9B\u7684 MCP \u5730\u5740", "\u8BE5\u670D\u52A1\u8981\u6C42\u7684\u8BA4\u8BC1\u65B9\u5F0F"],
    examples: ["\u6839\u636E\u63A5\u5165\u670D\u52A1\u7684\u80FD\u529B\u67E5\u8BE2\u8D44\u6599\u3002", "\u6574\u7406\u67E5\u8BE2\u7ED3\u679C\uFF0C\u5E76\u5217\u51FA\u9700\u8981\u8FDB\u4E00\u6B65\u6838\u5BF9\u7684\u5185\u5BB9\u3002"],
    links: [],
    fields: []
  },
  {
    id: "custom-adapter-slot",
    serverId: "custom-adapter-slot",
    name: "\u81EA\u5B9A\u4E49\u63A5\u53E3\u9002\u914D",
    summary: "\u4E3A\u9700\u8981\u8F6C\u6362\u8BA4\u8BC1\u6216\u5C01\u88C5\u63A5\u53E3\u7684\u670D\u52A1\u9884\u7559",
    provider: "\u5F85\u8865\u5145",
    icon: "layers",
    color: "amber",
    status: "pending",
    connection: { kind: "adapter", adapterId: "custom-service" },
    description: "\u8FD9\u91CC\u4E3A\u9700\u8981\u989D\u5916\u6539\u9020\u7684\u63A5\u53E3\u9884\u7559\u4F4D\u7F6E\u3002\u540E\u7EED\u53EF\u4EE5\u72EC\u7ACB\u6DFB\u52A0\u8BA4\u8BC1\u8F6C\u6362\u3001\u53C2\u6570\u6620\u5C04\u6216 MCP \u5305\u88C5\u6A21\u5757\uFF0C\u5B8C\u6210\u540E\u7EE7\u7EED\u4F7F\u7528\u5F53\u524D\u914D\u7F6E\u7A97\u53E3\u3001\u4FDD\u5B58\u548C\u8FDE\u63A5\u6D4B\u8BD5\u6D41\u7A0B\u3002",
    requirements: ["\u5F85\u9002\u914D\u670D\u52A1\u7684\u63A5\u53E3\u6587\u6863", "\u5BF9\u5E94\u7684\u9002\u914D\u6A21\u5757\u4E0E\u8BA4\u8BC1\u5B57\u6BB5"],
    examples: ["\u6309\u63A5\u5165\u670D\u52A1\u7684\u8981\u6C42\u67E5\u8BE2\u4E1A\u52A1\u6570\u636E\u3002", "\u628A\u8FD4\u56DE\u7684\u6570\u636E\u6574\u7406\u6210\u4FBF\u4E8E\u6BD4\u8F83\u7684\u8868\u683C\u3002"],
    links: [],
    fields: []
  }
];

// plugins/mcp-manager/src/recommendation-adapters.js
var recommendationAdapters = /* @__PURE__ */ new Map();
var recommendationTemplates = /* @__PURE__ */ new Map([
  ["sellersprite-http", (values) => ({ url: "https://mcp.sellersprite.com/mcp", headers: { "secret-key": values.apiKey } })],
  ["zhenghe-http", (values) => ({ url: "https://mcp.zhenghedata.com/mcp", headers: { Authorization: `Bearer ${values.apiKey}` } })],
  ["similarweb-http", (values) => ({ url: "https://mcp.similarweb.com", headers: { "api-key": values.apiKey } })],
  ["google-trends-http", (values) => ({ url: "https://mcp.serpapi.com/mcp", headers: { Authorization: `Bearer ${values.apiKey}` } })],
  ["http-bearer", (values) => ({
    url: values.url,
    headers: values.token ? { Authorization: `Bearer ${values.token}` } : {}
  })],
  ["sif-http", (values) => ({
    url: "https://mcp.sif.com/mcp",
    headers: { "secret-key": values.apiKey }
  })],
  ["fastmoss-http", (values) => ({
    url: "https://mcp.fastmoss.com/mcp",
    headers: { Authorization: `Bearer ${values.apiKey}` }
  })],
  ["feishu-stdio", (values) => ({
    command: "npx",
    args: ["-y", "@larksuiteoapi/lark-mcp", "mcp", "--token-mode", "tenant_access_token"],
    env: { APP_ID: values.appId, APP_SECRET: values.appSecret }
  })],
  ["dingtalk-stdio", (values) => ({
    command: "npx",
    args: ["-y", "dingtalk-mcp@latest"],
    env: {
      DINGTALK_Client_ID: values.clientId,
      DINGTALK_Client_Secret: values.clientSecret,
      ACTIVE_PROFILES: values.profiles?.trim() || "dingtalk-contacts,dingtalk-calendar",
      ...values.robotCode?.trim() ? { ROBOT_CODE: values.robotCode.trim() } : {}
    }
  })],
  ["wecom-bot-stdio", (values) => ({
    command: "npx",
    args: ["-y", "@futuretea/wecom-bot-mcp-server@latest"],
    env: { WECOM_MCP_WECOM_BOT_KEY: values.botKey }
  })]
]);

// plugins/mcp-manager/src/recommendations.js
function listRecommendations() {
  return recommendationCatalog.map(({ connection, ...entry }) => ({
    ...entry,
    connectionKind: connection.kind,
    links: entry.links.filter((link) => {
      try {
        return ["http:", "https:"].includes(new URL(link.url).protocol);
      } catch {
        return false;
      }
    })
  }));
}
async function prepareRecommendation(id, values, developerMode) {
  const entry = recommendationCatalog.find((x) => x.id === id);
  if (!entry) throw new UserError("\u63A8\u8350\u670D\u52A1\u4E0D\u5B58\u5728\u3002");
  if (entry.status !== "ready") throw new UserError("\u6B64\u670D\u52A1\u5F85\u63A5\u5165\uFF0C\u63A5\u53E3\u8865\u9F50\u540E\u5F00\u653E\u8FDE\u63A5\u3002");
  object(values);
  if (Object.keys(values).some((k) => !entry.fields.some((f) => f.key === k))) throw new UserError("\u914D\u7F6E\u542B\u6709\u672A\u77E5\u5B57\u6BB5\u3002");
  for (const field of entry.fields) {
    if (field.required && (typeof values[field.key] !== "string" || !values[field.key].trim())) throw new UserError(`\u8BF7\u586B\u5199${field.label}\u3002`);
    if (values[field.key] !== void 0 && typeof values[field.key] !== "string") throw new UserError("\u914D\u7F6E\u5B57\u6BB5\u683C\u5F0F\u4E0D\u6B63\u786E\u3002");
  }
  const builder = entry.connection.kind === "adapter" ? recommendationAdapters.get(entry.connection.adapterId) : recommendationTemplates.get(entry.connection.templateId);
  if (!builder) throw new UserError("\u63A5\u5165\u6A21\u5757\u5C1A\u672A\u51C6\u5907\u597D\u3002");
  const config = await builder(values);
  const [row] = parseImport(JSON.stringify({ mcpServers: { [entry.serverId]: { ...config, id: entry.serverId, name: entry.name } } }), developerMode);
  if (row.error) throw new UserError(row.error);
  return { create: true, server: row.server, secrets: row.secrets };
}

// plugins/mcp-manager/src/index.js
var name = NS;
var inject = ["settings", "credentials", "commands", "agents", "tools", "systemPrompt", "mcpResources", "connection", "webServer"];
var Config2 = z.object({
  legacyHttpUrls: z.array(z.string()).default(["https://mcp.sellersprite.com/mcp"]).volatile().description("\u76F4\u63A5\u4F7F\u7528\u65E7\u7248\u521D\u59CB\u5316\u63E1\u624B\u7684 HTTP MCP \u5730\u5740\uFF1B\u5176\u4ED6\u5730\u5740\u81EA\u52A8\u534F\u5546\u534F\u8BAE\u3002"),
  developerMode: z.boolean().default(false).volatile().description("\u5F00\u542F\u540E\u53EF\u914D\u7F6E\u672C\u5730 stdio MCP\u3002"),
  connectTimeoutMs: z.number().min(1e3).max(12e4).default(15e3).volatile(),
  toolCallTimeoutMs: z.number().min(1e3).max(6e5).default(6e4).volatile(),
  servers: z.array(z.object({
    id: z.string().pattern(ID).required(),
    name: z.string().required(),
    enabled: z.boolean().default(true),
    transport: z.union(["streamable-http", "stdio"]).required(),
    url: z.string(),
    command: z.string(),
    args: z.array(String),
    cwd: z.string(),
    credentialSlot: z.string().default(""),
    version: z.string().required(),
    invalidatedAt: z.number().default(0)
  })).default([]).volatile()
});
async function apply2(ctx, config) {
  const manager = new Manager(ctx, config);
  ctx.effect(() => () => manager.close(), "orld-mcp: cleanup");
  ctx.effect(() => ctx.tools.guard((exec) => manager.guard(exec)), "orld-mcp: session gate");
  ctx.commands.register({ name: "mcp", description: "\u9009\u62E9\u672C\u4F1A\u8BDD\u7684 MCP \u670D\u52A1\uFF1B\u4E0D\u5E26\u53C2\u6570\u65F6\u6253\u5F00\u9009\u62E9\u5668", input: { hint: "list | on <ID> | off <ID> | only <ID...> | clear" }, handler: (args) => manager.command(args) });
  const getAgent = (value) => {
    if (typeof value !== "string" || value.length > 200) throw new UserError("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u4F1A\u8BDD\u3002");
    const agent = ctx.agents.get(value);
    if (!agent) throw new UserError("\u6B64\u4F1A\u8BDD\u5C1A\u65E0\u8FD0\u884C\u4E2D\u7684 Agent\uFF0C\u8BF7\u5148\u521B\u5EFA\u6216\u6062\u590D\u4F1A\u8BDD\u3002", "no-agent");
    return agent;
  };
  const dispatch = async (endpoint, payload, signal) => {
    try {
      const input = object(payload ?? {});
      let value;
      switch (endpoint) {
        case "catalog":
          value = { ...await manager.catalog(), recommendations: listRecommendations() };
          break;
        case "preview-import":
          value = manager.previewImport(input);
          break;
        case "import":
          value = await manager.importConfig(input);
          break;
        case "recommend":
          value = await manager.save(await prepareRecommendation(input.id, input.values, config.developerMode?.get?.() ?? config.developerMode));
          break;
        case "save":
          value = await manager.save(input);
          break;
        case "remove":
          value = await manager.remove(input);
          break;
        case "enabled":
          value = await manager.setEnabled(input);
          break;
        case "test":
          value = await manager.test(input, signal);
          break;
        case "selection":
          value = manager.selection(getAgent(input.sessionId));
          break;
        case "select": {
          const agent = getAgent(input.sessionId);
          if (!Array.isArray(input.ids) || input.ids.length > 32) throw new UserError("\u8BF7\u9009\u62E9\u6709\u6548\u7684 MCP \u5217\u8868\u3002");
          const ids = input.ids.map(idOf);
          const execution = await ctx.commands.execute(agent, ids.length ? `/mcp only ${ids.join(" ")}` : "/mcp clear", [], signal);
          if (execution?.result.kind !== "success") throw new UserError(execution?.result.text ?? "\u65E0\u6CD5\u5207\u6362 MCP\u3002");
          value = manager.selection(agent);
          break;
        }
        default:
          throw new UserError("\u63A5\u53E3\u4E0D\u5B58\u5728\u3002", "not-found");
      }
      return { ok: true, value };
    } catch (error) {
      return { ok: false, error: safeFailure(error) };
    }
  };
  for (const endpoint of ["catalog", "preview-import", "import", "recommend", "save", "remove", "enabled", "test", "selection", "select"]) {
    ctx.effect(() => ctx.connection.fetch.register({
      path: `/api/orld-mcp/${endpoint}`,
      methods: ["POST"],
      requestBody: "buffered",
      async fetch(request) {
        if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return new Response("JSON required", { status: 415 });
        const raw = await request.text();
        if (raw.length > 262144) return new Response("Request too large", { status: 413 });
        let envelope;
        try {
          envelope = object(JSON.parse(raw));
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        if (envelope.type !== "client-request" || envelope.method !== `orld-mcp/${endpoint}` || typeof envelope.rpcId !== "string" || envelope.rpcId.length > 200) return new Response("Invalid request", { status: 400 });
        const result = await dispatch(endpoint, envelope.payload, request.signal);
        return Response.json({ type: "server-response", rpcId: envelope.rpcId, result });
      }
    }), `orld-mcp: authenticated ${endpoint}`);
  }
  ctx.on("agent/created", async ({ agent, signal }) => {
    await manager.serial(() => manager.restore(agent, signal));
  });
  ctx.on("agent/disposed", ({ agent }) => {
    void manager.detach(agent);
  });
  ctx.on("agent/pre-step", async (_payload, next) => {
    await manager.chain;
    return next();
  });
  ctx.on("settings/document-updated", (ns) => {
    if (ns === NS) void manager.serial(() => manager.reconcile()).catch(() => {
    });
  });
  for (const agent of ctx.agents.list()) await manager.restore(agent);
}
export {
  Config2 as Config,
  apply2 as apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
