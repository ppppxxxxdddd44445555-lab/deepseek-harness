// src/host/tools.mjs
import { defineTool } from "@deepseek-ai/dsh-tools";
var MAIL_SEND = "mail_send_email";
var MAIL_MOVE = "mail_move_emails";
var MAIL_TRASH = "mail_trash_emails";
const MAIL_MARK = "mail_mark_email";
const CONFIRM_TOOLS = new Set([MAIL_SEND, MAIL_MOVE, MAIL_TRASH, MAIL_MARK]);
export function registerTools(ctx, service) {
  const jsonText = (value) => [{ type: "text", text: JSON.stringify(value, null, 2) }];
  const AGENT = { agent: true };
  const tools = [
    defineTool({
      name: "mail_list_accounts",
      description: "列出本机 DSH 邮件插件绑定的真实邮箱账号与健康状态（正常/同步中/同步失败/未激活）及未读数。",
      parameters: {},
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(_args, exec) {
        const snap = await service.dispatch("read", {}, exec.signal, AGENT);
        return {
          accounts: snap.accounts.map((a) => ({
            id: a.id,
            name: a.name,
            email: a.email,
            status: a.status,
            error: a.error,
            lastSyncAt: a.lastSyncAt,
            inboxUnread: snap.stats[a.id]?.inboxUnread ?? 0,
            folders: (a.folders || []).map((f) => ({ id: f.id, name: f.name, hits: snap.stats[a.id]?.folders?.[f.id]?.hits ?? 0 }))
          }))
        };
      }
    }),
    defineTool({
      name: "mail_list_emails",
      description: "按账号 / 文件夹 / 分类栏 / 未读过滤列出本机 DSH 邮件插件缓存的邮件（分页，按日期倒序）。",
      parameters: {
        accountId: { type: "string", description: "账号 id（来自 mail_list_accounts）；省略为全部账号" },
        folder: { type: "string", enum: ["inbox", "sent", "trash"], description: "inbox、sent 或 trash" },
        smartFolderId: { type: "string", description: "分类栏 id（需同时给 accountId）" },
        unreadOnly: { type: "boolean", description: "只看未读" },
        page: { type: "number" },
        pageSize: { type: "number" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(args, exec) {
        const data = await service.dispatch("list", {
          accountId: args.accountId,
          folder: args.folder,
          smartFolderId: args.smartFolderId,
          unreadOnly: args.unreadOnly,
          page: args.page,
          pageSize: args.pageSize
        }, exec.signal, AGENT);
        return { total: data.total, page: data.page, pages: data.pages, items: data.items.map(({ text, ...rest }) => rest) };
      }
    }),
    defineTool({
      name: "mail_read_email",
      description: "只读查询本地缓存中的完整邮件及附件清单，默认不标记已读、不回写服务器。key 来自 mail_list_emails / mail_search_emails。显式 markSeen:true 是修改，必须先确认。",
      parameters: {
        key: { type: "string", required: true, description: "邮件记录 key" },
        markSeen: { type: "boolean", description: "默认 false，保持未读状态；显式 true 需用户确认，账号开启回写时会同步服务器" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => [{ type: "text", text: `邮箱账号 id：${v.accountId}
邮件 key：${v.key}
主题：${v.subject}
发件人：${v.fromName} <${v.fromAddress}>
收件人：${v.to}
日期：${v.date}
附件：${(v.attachments || []).map((t) => `${t.name} (${t.size})`).join("、") || "无"}

${v.text}` }] },
      async execute(args, exec) {
        const rec = await service.dispatch("get", { key: args.key }, exec.signal, AGENT);
        if (args.markSeen === true && !rec.seen) {
          await service.dispatch("mark", { key: args.key, seen: true }, exec.signal, AGENT);
        }
        return rec;
      }
    }),
    defineTool({
      name: "mail_search_emails",
      description: "全文关键词搜索本机 DSH 邮件插件的本地邮件缓存（主题/发件人/收件人/正文，不区分大小写，按日期倒序，默认前 50 条）。",
      parameters: {
        query: { type: "string", required: true, description: "搜索关键词" },
        accountId: { type: "string" },
        limit: { type: "number", description: "返回条数上限，默认 50" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(args, exec) {
        const data = await service.dispatch("search", { query: args.query, accountId: args.accountId, limit: args.limit }, exec.signal, AGENT);
        return { total: data.total, items: data.items.map(({ text, ...rest }) => rest) };
      }
    }),
    defineTool({
      name: MAIL_MARK,
      description: "修改单封邮件的已读或星标状态。无论是否回写服务器，每次执行都需要用户确认。",
      parameters: {
        key: { type: "string", required: true, description: "邮件记录 key" },
        seen: { type: "boolean", description: "true 标记已读，false 标记未读" },
        star: { type: "boolean", description: "true 加星，false 取消星标" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_args, value) => jsonText(value) },
      async execute(args, exec) {
        if (typeof args.seen !== "boolean" && typeof args.star !== "boolean") throw Object.assign(new Error("请指定已读或星标修改"), { code: "invalid-mark" });
        return service.dispatch("mark", { key: args.key, seen: args.seen, star: args.star }, exec.signal, AGENT);
      }
    }),
    defineTool({
      name: MAIL_SEND,
      description: "通过本机 DSH 邮件插件绑定的真实邮箱发送邮件（SMTP，可带附件）。此操作真实发出邮件，执行前会请求用户人工确认。",
      parameters: {
        accountId: { type: "string", required: true, description: "发件账号 id（来自 mail_list_accounts）" },
        to: { type: "string", required: true, description: "收件人，多个用逗号分隔" },
        subject: { type: "string", required: true },
        text: { type: "string", required: true, description: "纯文本正文（账号签名档自动追加）" },
        attachments: { type: "array", description: "附件：本机文件绝对路径数组，总量上限 25MB" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(args, exec) {
        const attachments = Array.isArray(args.attachments) ? args.attachments.map((p) => ({ path: String(p) })) : [];
        return service.dispatch("send", { accountId: args.accountId, to: args.to, subject: args.subject, text: args.text, attachments }, exec.signal, AGENT);
      }
    }),
    defineTool({
      name: MAIL_MOVE,
      description: "把邮件移动到其他文件夹（inbox / sent / trash；trash 等同删除，只进已删除文件夹，不做彻底删除）。执行前会请求用户人工确认。",
      parameters: {
        accountId: { type: "string", required: true },
        keys: { type: "array", required: true, description: "邮件记录 key 数组" },
        target: { type: "string", enum: ["inbox", "sent", "trash"], required: true, description: "inbox | sent | trash" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(args, exec) {
        const keys = Array.isArray(args.keys) ? args.keys.map(String) : [];
        return service.dispatch("move", { accountId: args.accountId, keys, target: args.target }, exec.signal, AGENT);
      }
    }),
    defineTool({
      name: MAIL_TRASH,
      description: "把邮件移入已删除文件夹（只进 Trash，绝不彻底删除）。执行前会请求用户人工确认。",
      parameters: {
        accountId: { type: "string", required: true },
        keys: { type: "array", required: true, description: "邮件记录 key 数组" }
      },
      output: { schema: { type: "object", additionalProperties: true }, render: (_a3, v) => jsonText(v) },
      async execute(args, exec) {
        const keys = Array.isArray(args.keys) ? args.keys.map(String) : [];
        return service.dispatch("trash", { accountId: args.accountId, keys }, exec.signal, AGENT);
      }
    })
  ];
  return ctx.effect(function* () {
    const approved = new WeakSet();
    const lifetime = new AbortController();
    const active = new Set();
    const modifies = exec => CONFIRM_TOOLS.has(exec.name) || exec.name === "mail_read_email" && exec.arguments.markSeen === true;
    for (const tool of tools) yield ctx.tools.register(tool);
    // The monotonic guard also blocks a pre-execute listener that skips this approval owner.
    yield ctx.tools.guard(exec => modifies(exec) && !approved.delete(exec) ? "Mail changes require approval for this execution." : undefined);
    yield ctx.on("tools/pre-execute", async (exec, next) => {
      const downstream = await next();
      if (downstream.kind !== "allow" || !modifies(exec)) return downstream;
      if (lifetime.signal.aborted || exec.signal.aborted) return { kind: "cancel" };
      const approval = ctx.get("approval");
      if (!approval || !exec.agent) return { kind: "deny", reason: "Mail changes need an available approval channel; nothing was changed." };
      const done = Promise.withResolvers();
      active.add(done.promise);
      try {
        const signal = AbortSignal.any([exec.signal, lifetime.signal]);
        const summary = await describeMailChange(service, exec.name, exec.arguments, signal);
        signal.throwIfAborted();
        const outcome = await approval.request({ agent: exec.agent, toolName: exec.name, callId: exec.callId,
          reason: "This call changes mail and requires one approval.", displayReason: summary, signal });
        if (signal.aborted || outcome === "cancelled") return { kind: "cancel" };
        if (outcome !== "allowed-once") return { kind: "deny", reason: "Mail change was not approved; nothing was changed." };
        approved.add(exec);
        return downstream;
      } finally {
        active.delete(done.promise);
        done.resolve();
      }
    }, { prepend: true });
    yield async () => { lifetime.abort(); await Promise.allSettled([...active]); };
  });
}

/** Resolve visible account and message identities before asking about a specific write.
 * @param {object} service - Mail service with Agent access checks.
 * @param {string} name - Registered mail tool name.
 * @param {object} args - Validated tool arguments.
 * @param {AbortSignal} signal - Caller and plugin lifetime signal.
 * @returns {Promise<object>} English and Chinese approval text.
 */
export async function describeMailChange(service, name, args, signal) {
  const agent = { agent: true };
  const snapshot = await service.dispatch("read", {}, signal, agent);
  let accountId = args.accountId;
  const records = [];
  if (name === MAIL_MARK || name === "mail_read_email") {
    const record = await service.dispatch("get", { key: args.key }, signal, agent);
    records.push(record); accountId = record.accountId;
  } else if (name === MAIL_MOVE || name === MAIL_TRASH) {
    if (!Array.isArray(args.keys) || !args.keys.length) throw Object.assign(new Error("未选择邮件"), { code: "invalid" });
    for (const key of args.keys) {
      const record = await service.dispatch("get", { key }, signal, agent);
      if (record.accountId !== accountId) throw Object.assign(new Error("邮件不属于指定邮箱"), { code: "account-mismatch" });
      records.push(record);
    }
  }
  const account = snapshot.accounts.find(value => value.id === accountId);
  if (!account) throw Object.assign(new Error("账号不存在或不允许 Agent 访问"), { code: "no-account" });
  const identity = account.name + " <" + account.email + "> (" + account.id + ")";
  const messageLines = records.map(record => "• " + record.subject + " | " + record.fromAddress + " | " + record.key).join("\n");
  let en, zh;
  if (name === MAIL_SEND) {
    const attachments = (args.attachments || []).join("\n") || "—";
    const body = args.text + (account.signature ? "\n\n-- \n" + account.signature : "");
    en = "Send email\nFrom: " + identity + "\nTo: " + args.to + "\nSubject: " + args.subject + "\nBody:\n" + body + "\nAttachments:\n" + attachments;
    zh = "确认发送邮件\n发件邮箱：" + identity + "\n收件人：" + args.to + "\n主题：" + args.subject + "\n完整正文（含签名）：\n" + body + "\n附件：\n" + attachments;
  } else if (name === MAIL_MOVE || name === MAIL_TRASH) {
    const target = name === MAIL_TRASH ? "trash" : args.target;
    en = "Move " + records.length + " message(s)\nAccount: " + identity + "\nDestination: " + target + "\n" + messageLines + "\nNo permanent deletion.";
    zh = "确认移动邮件\n邮箱：" + identity + "\n数量：" + records.length + "\n目标文件夹：" + target + "\n" + messageLines + "\n只移动，不会彻底删除。";
  } else {
    const changes = name === "mail_read_email" ? { seen: true } : { ...(typeof args.seen === "boolean" ? { seen: args.seen } : {}), ...(typeof args.star === "boolean" ? { star: args.star } : {}) };
    if (!Object.keys(changes).length) throw Object.assign(new Error("请指定已读或星标修改"), { code: "invalid-mark" });
    en = "Change mail flags\nAccount: " + identity + "\n" + messageLines + "\nChanges: " + JSON.stringify(changes) + "\nServer write-back: " + Boolean(account.writeSeenBack);
    const flagText = [typeof changes.seen === "boolean" ? changes.seen ? "标记已读" : "标记未读" : "", typeof changes.star === "boolean" ? changes.star ? "加星" : "取消星标" : ""].filter(Boolean).join("、");
    zh = "确认修改邮件状态\n邮箱：" + identity + "\n" + messageLines + "\n修改：" + flagText + "\n" + (account.writeSeenBack ? "该账号已启用状态回写，会尝试同步到服务器。" : "仅修改本地缓存状态。");
  }
  return { en, zh };
}
