import { randomUUID } from 'node:crypto';
import { createScope } from '@deepseek-ai/dsh-scope';
import { credentialKey } from '@deepseek-ai/dsh-credentials';
import * as McpClient from '@deepseek-ai/dsh-mcp-client';
import { NS, UserError, object, idOf, serverInput, secretInput, connectionSignature, nextSelection, parseCommand, replaySelection, safeFailure } from './protocol.js';
import { planImport, previewImport } from './import-config.js';

const prefixOf = id => `mcp__orld_${id}__`;
export class Manager {
  constructor(ctx, config) {
    this.ctx = ctx; this.config = new Proxy(config, { get: (target, key) => typeof target[key]?.get === 'function' ? target[key].get() : target[key] }); this.chain = Promise.resolve(); this.states = new Map(); this.tests = new Map(); this.pending = new Set(); this.blocked = new Set(); this.closed = false;
  }
  serial(fn) {
    const next = this.chain.then(() => { if (this.closed) throw new UserError('插件已停用。'); return fn(); });
    this.chain = next.catch(() => {}); return next;
  }
  servers() { return this.config.servers ?? []; }
  row(id) { const found = this.servers().find(s => s.id === id); if (!found) throw new UserError('此 MCP 服务已不存在。', 'missing'); return found; }
  state(agent) { if (!this.states.has(agent)) this.states.set(agent, { selected: [], mounts: new Map(), error: null }); return this.states.get(agent); }
  async catalog() {
    return { developerMode: this.config.developerMode, servers: await Promise.all(this.servers().map(async row => {
      const { credentialSlot, ...visible } = row;
      return { ...visible, hasCredentials: !!credentialSlot && (await this.ctx.credentials.describeRecord(credentialKey(NS, credentialSlot))).configured, lastTest: this.tests.get(row.id) ?? null };
    })) };
  }
  async persist(rows) { await this.ctx.settings.mutate(NS, [{ op: 'set', path: ['servers'], value: rows }]); }
  previewImport(payload) { return { entries: previewImport(object(payload).json, this.servers(), this.config.developerMode) }; }
  importConfig(payload) {
    return this.serial(async () => {
      const input = object(payload);
      const plan = planImport(input.json, input.choices, this.servers(), this.config.developerMode);
      const results = [];
      for (const item of plan) {
        const { payload: savePayload, ...result } = item;
        if (item.status !== 'ready') { results.push(result); continue; }
        try {
          await this.saveNow(savePayload, false);
          results.push({ ...result, status: 'imported' });
        } catch (error) {
          results.push({ ...result, status: error.code === 'saved-warning' ? 'imported' : 'error', message: safeFailure(error).message });
        }
      }
      return { results, catalog: await this.catalog() };
    });
  }
  save(payload) { return this.serial(() => this.saveNow(payload)); }
  async saveNow(payload, returnCatalog = true) {
    const input = object(payload); const row = serverInput(input.server, this.config.developerMode);
    const old = this.servers().find(s => s.id === row.id);
    if ((input.create === true) === !!old) throw new UserError(old ? '服务 ID 已存在。' : '服务已被删除，请刷新后重试。', 'conflict');
    if (!old && this.servers().length >= 32) throw new UserError('最多配置 32 个 MCP 服务。');
    if (old && input.expectedVersion !== old.version) throw new UserError('配置已在其他页面更改，请刷新后重试。', 'conflict');
    const replaceSecrets = input.secrets !== undefined || input.clearSecrets === true || (old && old.transport !== row.transport);
    let slot = old?.credentialSlot ?? ''; let createdSlot;
    if (replaceSecrets) {
      const values = input.secrets === undefined ? {} : secretInput(input.secrets, row.transport);
      slot = '';
      if (Object.keys(values).length) {
        slot = 'secret-' + randomUUID(); createdSlot = slot;
        await this.ctx.credentials.modifyRecord(credentialKey(NS, slot), () => ({ kind: 'grant', payload: { values } }));
      }
    }
    row.credentialSlot = slot; row.version = randomUUID(); row.invalidatedAt = old?.invalidatedAt ?? Date.now();
    const changed = !old || connectionSignature({ ...old, invalidatedAt: 0 }) !== connectionSignature({ ...row, invalidatedAt: 0 });
    if (changed) row.invalidatedAt = Math.max(Date.now(), (old?.invalidatedAt ?? 0) + 1);
    try { await this.persist(old ? this.servers().map(s => s.id === row.id ? row : s) : [...this.servers(), row]); }
    catch (e) { if (createdSlot) await this.ctx.credentials.deleteRecord(credentialKey(NS, createdSlot)); throw e; }
    if (changed) this.tests.delete(row.id);
    try {
      if (old && changed) await this.revoke(row.id);
      if (old?.credentialSlot && old.credentialSlot !== slot) await this.ctx.credentials.deleteRecord(credentialKey(NS, old.credentialSlot));
    } catch {
      throw new UserError('配置已保存，但旧连接或凭证清理失败。请停用该服务并重新启动 DSH 后再测试。', 'saved-warning');
    }
    this.blocked.delete(row.id);
    if (returnCatalog) return this.catalog();
  }
  setEnabled(payload) {
    const input = object(payload); const id = idOf(input.id);
    if (typeof input.enabled !== 'boolean') throw new UserError('启用状态不正确。');
    if (!input.enabled) this.cancelServer(id);
    return this.serial(async () => {
      const old = this.row(id);
      try {
        if (old.enabled !== input.enabled) {
          await this.persist(this.servers().map(s => s.id === id ? { ...s, enabled: input.enabled, version: randomUUID(), invalidatedAt: Math.max(Date.now(), s.invalidatedAt + 1) } : s));
          await this.revoke(id);
        }
      } finally { this.blocked.delete(id); }
      return this.catalog();
    });
  }
  remove(payload) {
    const id = idOf(object(payload).id); this.cancelServer(id);
    return this.serial(async () => {
      const row = this.row(id);
      try { await this.persist(this.servers().filter(s => s.id !== id)); await this.revoke(id); this.tests.delete(id);
        if (row.credentialSlot) await this.ctx.credentials.deleteRecord(credentialKey(NS, row.credentialSlot));
      } finally { this.blocked.delete(id); }
      return this.catalog();
    });
  }
  cancelServer(id) { this.blocked.add(id); for (const job of this.pending) if (job.id === id) job.controller.abort(); }
  async revoke(id) {
    this.cancelServer(id);
    for (const state of this.states.values()) {
      state.selected = state.selected.filter(x => x !== id);
      const mount = state.mounts.get(id); state.mounts.delete(id);
      if (mount) await mount.dispose();
    }
  }
  async connectionConfig(row) {
    const hit = row.credentialSlot ? await this.ctx.credentials.readRecord(credentialKey(NS, row.credentialSlot)) : undefined;
    if (row.credentialSlot && !hit) throw new UserError('凭证已丢失，请重新配置。');
    const values = hit?.payload?.values ?? {};
    const common = { transport: row.transport, serverName: `orld_${row.id}`, failOnStartupError: true, toolCallTimeoutMs: this.config.toolCallTimeoutMs, reconnect: { enabled: true, initialDelayMs: 500, maxDelayMs: 30000, maxAttempts: 5 } };
    return McpClient.Config(row.transport === 'stdio' ? { ...common, command: row.command, args: row.args, cwd: row.cwd, env: values } : { ...common, url: row.url, headers: values, protocolMode: this.config.legacyHttpUrls.includes(row.url) ? 'legacy' : 'auto' });
  }
  async mount(agent, row, signal) {
    if (row.transport === 'stdio' && !this.config.developerMode) throw new UserError('stdio 需要开启开发模式。');
    const config = await this.connectionConfig(row);
    const scope = createScope(this.ctx, agent);
    const controller = new AbortController(); const job = { id: row.id, controller }; this.pending.add(job);
    const abort = () => controller.abort(); signal?.addEventListener('abort', abort, { once: true });
    let timedOut = false; const timer = setTimeout(() => { timedOut = true; controller.abort(); }, this.config.connectTimeoutMs);
    let cancel;
    const cancellation = new Promise((_, reject) => {
      cancel = () => { void scope.dispose().catch(() => {}); reject(new UserError(timedOut ? '连接超时，请检查 MCP 服务。' : '操作已取消。', timedOut ? 'timeout' : 'cancelled')); };
      controller.signal.addEventListener('abort', cancel, { once: true });
    });
    let fiber;
    try {
      if (signal?.aborted || this.closed || this.blocked.has(row.id)) controller.abort();
      if (controller.signal.aborted) await cancellation;
      // Keep credentials out of loader config inspectors and contain raw SDK diagnostics.
      fiber = scope.ctx.plugin({ name: 'orld-mcp-connection', inject: ['tools'], async apply(inner) {
        try { await McpClient.apply(inner.intercept('logger', { level: -1 }), config); }
        catch (error) { const failure = safeFailure(error); throw new UserError(failure.message, failure.code); }
      } });
      await Promise.race([Promise.resolve(fiber), cancellation]);
      if (controller.signal.aborted) throw new UserError('操作已取消。');
      return { dispose: () => scope.dispose(), signature: connectionSignature(row), tools: () => this.ctx.tools.schemas(agent).filter(t => t.name.startsWith(prefixOf(row.id))).map(t => ({ name: t.name, description: t.description, parameters: t.parameters })) };
    } catch (error) { await scope.dispose(); throw error; }
    finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); controller.signal.removeEventListener('abort', cancel); this.pending.delete(job); }
  }
  async test(payload, signal) {
    const id = idOf(object(payload).id); const row = this.row(id); const signature = connectionSignature(row);
    const probe = { id: `orld-probe-${randomUUID()}` };
    let mount;
    try {
      mount = await this.mount(probe, row, signal);
      // Test metadata never echoes saved credentials, even if a remote description does.
      const hit = row.credentialSlot ? await this.ctx.credentials.readRecord(credentialKey(NS, row.credentialSlot)) : undefined;
      const secrets = Object.values(hit?.payload?.values ?? {}).filter(v => typeof v === 'string' && v.length).flatMap(v => /^Bearer\s+/i.test(v) ? [v, v.replace(/^Bearer\s+/i, '')] : [v]);
      let text = JSON.stringify(mount.tools()); for (const secret of secrets) text = text.split(JSON.stringify(secret).slice(1, -1)).join('[redacted]');
      const result = { status: 'success', at: Date.now(), tools: JSON.parse(text), message: '连接与工具发现成功' };
      if (this.servers().some(s => s.id === id && connectionSignature(s) === signature)) this.tests.set(id, result);
      return result;
    } catch (error) {
      const result = { status: 'error', at: Date.now(), tools: [], message: safeFailure(error).message };
      if (this.servers().some(s => s.id === id && connectionSignature(s) === signature)) this.tests.set(id, result);
      throw error;
    } finally { if (mount) await mount.dispose(); }
  }
  async choose(agent, ids, signal, restoring = false) {
    const state = this.state(agent);
    if (!restoring && agent.status !== 'idle') throw new UserError('任务正在执行，请结束或停止后再切换 MCP。', 'busy');
    const rows = [...new Set(ids)].map(id => this.row(id));
    for (const row of rows) if (!row.enabled || this.blocked.has(row.id)) throw new UserError(`${row.name} 尚未启用。`);
    const added = new Map();
    try {
      for (const row of rows) if (!state.mounts.has(row.id)) {
        try { added.set(row.id, await this.mount(agent, row, signal)); }
        catch (error) { const failure = safeFailure(error); throw new UserError(`${row.name}（${row.id}）：${failure.message}`, failure.code); }
      }
      if (signal?.aborted || this.closed) throw new UserError('操作已取消。');
      for (const row of rows) if (this.blocked.has(row.id) || !this.row(row.id).enabled || connectionSignature(this.row(row.id)) !== connectionSignature(row)) throw new UserError('服务配置已变化，请重新选择。');
    } catch (error) { await Promise.allSettled([...added.values()].map(m => m.dispose())); throw error; }
    state.selected = rows.map(s => s.id); state.error = null;
    for (const [id, mount] of added) state.mounts.set(id, mount);
    for (const [id, mount] of [...state.mounts]) if (!state.selected.includes(id)) { state.mounts.delete(id); await mount.dispose(); }
    return state.selected;
  }
  command({ agent, rawInput, signal }) { return this.serial(async () => {
    try {
      const parsed = parseCommand(rawInput); const state = this.state(agent);
      if (parsed.action === 'list') return { kind: 'success', text: 'MCP 服务列表\n' + (this.servers().map(s => `${state.selected.includes(s.id) ? '✓' : '○'} ${s.id} · ${s.name}${s.enabled ? '' : '（已停用）'}`).join('\n') || '尚未配置 MCP，请打开“连接器”添加。') };
      const ids = nextSelection(state.selected, parsed);
      const chosen = await this.choose(agent, ids, signal);
      return { kind: 'success', text: chosen.length ? `已选择 MCP：${chosen.map(id => this.row(id).name).join('、')}` : '已清空本会话的 MCP 选择。' };
    } catch (error) { return { kind: 'error', text: safeFailure(error).message }; }
  }); }
  async restore(agent, signal) {
    if (this.states.has(agent)) return;
    const desired = replaySelection(agent.session, this.servers()); this.state(agent);
    if (!desired.length) return;
    try { await this.choose(agent, desired, signal, true); }
    catch (error) { this.state(agent).error = safeFailure(error).message; }
  }
  selection(agent) { const state = this.state(agent); return { sessionId: agent.id, selected: [...state.selected], running: agent.status !== 'idle', error: state.error }; }
  async detach(agent) { const state = this.states.get(agent); this.states.delete(agent); if (state) await Promise.allSettled([...state.mounts.values()].map(m => m.dispose())); }
  async reconcile() {
    for (const state of this.states.values()) for (const [id, mount] of [...state.mounts]) {
      const row = this.servers().find(s => s.id === id);
      if (!row || !row.enabled || (row.transport === 'stdio' && !this.config.developerMode) || mount.signature !== connectionSignature(row)) { await this.revoke(id); this.blocked.delete(id); }
    }
  }
  guard(exec) {
    const state = this.states.get(exec.agent);
    for (const row of this.servers()) {
      const owns = exec.name.startsWith(prefixOf(row.id)) || (['list_mcp_resources', 'list_mcp_resource_templates', 'read_mcp_resource'].includes(exec.name) && exec.arguments?.server === `orld_${row.id}`);
      if (owns && (!row.enabled || this.blocked.has(row.id) || !state?.selected.includes(row.id))) return '此 MCP 尚未在本会话中启用。';
    }
  }
  async close() {
    this.closed = true; for (const job of this.pending) job.controller.abort();
    await this.chain; await Promise.allSettled([...this.states.keys()].map(a => this.detach(a)));
  }
}
