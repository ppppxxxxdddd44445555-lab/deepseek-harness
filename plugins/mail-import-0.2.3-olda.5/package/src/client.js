window.__ModuleLoader__.load({ id: "@olda/dsh-mail", factory(require) { const module = { exports: {} }; const exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.jsx
var entry_exports = {};
__export(entry_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);
var import_react3 = __toESM(require("react"), 1);

// src/shared/runtime.mjs
var PLUGIN_VERSION = "0.2.3";
var PROTOCOL_VERSION = 2;
var RPC_NAMESPACE = "olda-mail-v020";

__MAIL_PRESENTATION__

// src/client/App.jsx
var import_react2 = __toESM(require("react"), 1);

// src/client/style.css
var style_default = __MAIL_STYLES__;

// src/client/RuleEditor.jsx
var import_react = __toESM(require("react"), 1);

// src/shared/smartfolders.mjs
function blankRule() {
  return { senderInc: [], senderExc: [], subInc: [], subExc: [], toInc: [], att: "any" };
}

// src/client/RuleEditor.jsx
var FIELD_DEFS = {
  sender: { labelKey: "发件人", ops: [["inc", "包含"], ["exc", "不包含"]], kw: true },
  sub: { labelKey: "主题", ops: [["inc", "包含"], ["exc", "不包含"]], kw: true },
  to: { labelKey: "收件人", ops: [["inc", "包含"]], kw: true },
  att: { labelKey: "附件", ops: [["yes", "有附件"], ["no", "无附件"]], kw: false }
};
function ruleToRows(rule) {
  const r = rule || blankRule();
  const rows = [];
  (r.senderInc || []).forEach((k) => rows.push({ f: "sender", op: "inc", kw: k }));
  (r.senderExc || []).forEach((k) => rows.push({ f: "sender", op: "exc", kw: k }));
  (r.subInc || []).forEach((k) => rows.push({ f: "sub", op: "inc", kw: k }));
  (r.subExc || []).forEach((k) => rows.push({ f: "sub", op: "exc", kw: k }));
  (r.toInc || []).forEach((k) => rows.push({ f: "to", op: "inc", kw: k }));
  if (r.att && r.att !== "any") rows.push({ f: "att", op: r.att, kw: "" });
  if (!rows.length) rows.push({ f: "sender", op: "inc", kw: "" });
  return rows;
}
function rowsToRule(rows) {
  const r = blankRule();
  for (const row of rows) {
    if (row.f === "att") {
      r.att = row.op === "no" ? "no" : "yes";
      continue;
    }
    const kw = String(row.kw || "").trim();
    if (!kw) continue;
    const key = row.f === "sender" ? row.op === "inc" ? "senderInc" : "senderExc" : row.f === "sub" ? row.op === "inc" ? "subInc" : "subExc" : "toInc";
    r[key].push(kw);
  }
  return r;
}
function RuleEditor({ api, t, accountId, folder, onClose, onSaved }) {
  const [name, setName] = (0, import_react.useState)(folder ? folder.name : "");
  const [rows, setRows] = (0, import_react.useState)(() => ruleToRows(folder && folder.rule));
  const [preview, setPreview] = (0, import_react.useState)(null);
  const [err, setErr] = (0, import_react.useState)("");
  const [saving, setSaving] = (0, import_react.useState)(false);
  const seq = (0, import_react.useRef)(0);
  const rule = (0, import_react.useMemo)(() => rowsToRule(rows), [rows]);
  (0, import_react.useEffect)(() => {
    const id = ++seq.current;
    setPreview(-1);
    const timer = setTimeout(async () => {
      try {
        const res = await api.call("folders", { op: "preview", accountId, rule });
        if (seq.current === id) setPreview(res.hits);
      } catch {
        if (seq.current === id) setPreview(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [api, accountId, rule]);
  const setRow = (i, patch) => setRows((rs) => rs.map((r, j) => j === i ? { ...r, ...patch } : r));
  const removeRow = (i) => setRows((rs) => rs.filter((_, j) => j !== i));
  const addRow = () => setRows((rs) => [...rs, { f: "sender", op: "inc", kw: "" }]);
  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setErr(t("请填写栏名称"));
      return;
    }
    setSaving(true);
    setErr("");
    try {
      const res = await api.call("folders", {
        op: "save",
        accountId,
        folderId: folder ? folder.id : void 0,
        name: trimmed,
        rule
      });
      onSaved(res.hits);
    } catch (e) {
      setErr(e.message || String(e));
      setSaving(false);
    }
  };
  return h(MailPrimitives.Modal, { open: true, onClose, title: folder ? t("编辑分类栏规则") : t("新建分类栏"), headless: true, className: "omail om-native-dialog" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "om-dialog" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "om-ch" }, /* @__PURE__ */ import_react.default.createElement("b", null, folder ? t("编辑分类栏规则") : t("新建分类栏")), /* @__PURE__ */ import_react.default.createElement("div", { style: { flex: 1 } }), /* @__PURE__ */ import_react.default.createElement("button", { className: "om-icon-btn", onClick: onClose }, mailIcon("close"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "om-cb" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "om-dfrow" }, /* @__PURE__ */ import_react.default.createElement("label", null, t("栏名称")), /* @__PURE__ */ import_react.default.createElement("input", { value: name, onChange: (e) => setName(e.target.value), placeholder: t("如：亚马逊邮件 / 账单与发票") })), /* @__PURE__ */ import_react.default.createElement("div", { className: "om-rule-tip" }, t("条件（一行一个；行与行之间是「且」，同一条件可拆多行实现「或」）")), /* @__PURE__ */ import_react.default.createElement("div", { className: "om-rule-rows" }, rows.map((row, i) => {
    const fd = FIELD_DEFS[row.f];
    return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, { key: i }, /* @__PURE__ */ import_react.default.createElement("div", { className: "om-rule-row" }, /* @__PURE__ */ import_react.default.createElement("select", { value: row.f, onChange: (e) => {
      const f = e.target.value;
      setRow(i, { f, op: FIELD_DEFS[f].ops[0][0], kw: "" });
    } }, Object.entries(FIELD_DEFS).map(([k, v]) => /* @__PURE__ */ import_react.default.createElement("option", { key: k, value: k }, t(v.labelKey)))), /* @__PURE__ */ import_react.default.createElement("select", { className: "op", value: row.op, onChange: (e) => setRow(i, { op: e.target.value }) }, fd.ops.map(([v, lk]) => /* @__PURE__ */ import_react.default.createElement("option", { key: v, value: v }, t(lk)))), fd.kw ? /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        className: "kw",
        value: row.kw,
        placeholder: t("关键词"),
        onChange: (e) => setRow(i, { kw: e.target.value })
      }
    ) : /* @__PURE__ */ import_react.default.createElement("span", { style: { flex: 1 } }), /* @__PURE__ */ import_react.default.createElement("button", { className: "rm", title: t("删除该条件"), onClick: () => removeRow(i) }, mailIcon("close"))), i < rows.length - 1 && /* @__PURE__ */ import_react.default.createElement("div", { className: "om-rule-and" }, t("且")));
  })), /* @__PURE__ */ import_react.default.createElement("button", { className: "om-btn", style: { alignSelf: "flex-start" }, onClick: addRow }, mailIcon("plus"), " ", t("添加条件行")), err && /* @__PURE__ */ import_react.default.createElement("div", { className: "om-verify-line om-err" }, err)), /* @__PURE__ */ import_react.default.createElement("div", { className: "om-cf2" }, /* @__PURE__ */ import_react.default.createElement("button", { className: "om-btn", onClick: onClose }, t("取消")), /* @__PURE__ */ import_react.default.createElement("span", { className: "om-hint" }, preview === -1 ? t("统计中…") : preview === null ? "" : `${t("当前规则命中该账号")} ${preview} ${t("封缓存邮件")}`), /* @__PURE__ */ import_react.default.createElement("div", { style: { flex: 1 } }), /* @__PURE__ */ import_react.default.createElement("button", { className: "om-btn om-primary", disabled: saving, onClick: save }, saving ? t("保存中…") : t("保存并重新归类")))));
}

// src/shared/providers.mjs
var PROVIDERS = Object.freeze({
  "qq.com": { brand: "Q", color: "#c96f4a", imapHost: "imap.qq.com", imapPort: 993, smtpHost: "smtp.qq.com", smtpPort: 587, secure: true },
  "foxmail.com": { brand: "Q", color: "#c96f4a", imapHost: "imap.qq.com", imapPort: 993, smtpHost: "smtp.qq.com", smtpPort: 587, secure: true },
  "163.com": { brand: "易", color: "#b8523f", imapHost: "imap.163.com", imapPort: 993, smtpHost: "smtp.163.com", smtpPort: 465, secure: true },
  "126.com": { brand: "易", color: "#b8523f", imapHost: "imap.126.com", imapPort: 993, smtpHost: "smtp.126.com", smtpPort: 465, secure: true },
  "yeah.net": { brand: "易", color: "#b8523f", imapHost: "imap.yeah.net", imapPort: 993, smtpHost: "smtp.yeah.net", smtpPort: 465, secure: true },
  "sina.com": { brand: "浪", color: "#c0392b", imapHost: "imap.sina.com", imapPort: 993, smtpHost: "smtp.sina.com", smtpPort: 465, secure: true },
  "sina.cn": { brand: "浪", color: "#c0392b", imapHost: "imap.sina.com", imapPort: 993, smtpHost: "smtp.sina.com", smtpPort: 465, secure: true },
  "sohu.com": { brand: "狐", color: "#b8862e", imapHost: "imap.sohu.com", imapPort: 993, smtpHost: "smtp.sohu.com", smtpPort: 465, secure: true },
  "gmail.com": { brand: "G", color: "#5b7fa6", imapHost: "imap.gmail.com", imapPort: 993, smtpHost: "smtp.gmail.com", smtpPort: 465, secure: true, oauth: "google" },
  "outlook.com": { brand: "O", color: "#4a6fa5", imapHost: "outlook.office365.com", imapPort: 993, smtpHost: "smtp.office365.com", smtpPort: 587, secure: false, oauth: "microsoft" },
  "hotmail.com": { brand: "O", color: "#4a6fa5", imapHost: "outlook.office365.com", imapPort: 993, smtpHost: "smtp.office365.com", smtpPort: 587, secure: false, oauth: "microsoft" },
  "live.com": { brand: "O", color: "#4a6fa5", imapHost: "outlook.office365.com", imapPort: 993, smtpHost: "smtp.office365.com", smtpPort: 587, secure: false, oauth: "microsoft" },
  "msn.com": { brand: "O", color: "#4a6fa5", imapHost: "outlook.office365.com", imapPort: 993, smtpHost: "smtp.office365.com", smtpPort: 587, secure: false, oauth: "microsoft" },
  "icloud.com": { brand: "☁", color: "#7a8a99", imapHost: "imap.mail.me.com", imapPort: 993, smtpHost: "smtp.mail.me.com", smtpPort: 587, secure: false },
  "me.com": { brand: "☁", color: "#7a8a99", imapHost: "imap.mail.me.com", imapPort: 993, smtpHost: "smtp.mail.me.com", smtpPort: 587, secure: false },
  "exmail.qq.com": { brand: "企", color: "#3f7fbf", imapHost: "imap.exmail.qq.com", imapPort: 993, smtpHost: "smtp.exmail.qq.com", smtpPort: 465, secure: true },
  "aliyun.com": { brand: "阿", color: "#d2691e", imapHost: "imap.aliyun.com", imapPort: 993, smtpHost: "smtp.aliyun.com", smtpPort: 465, secure: true }
});
function domainOf(email) {
  return String(email || "").split("@")[1]?.toLowerCase() || "";
}
function providerOf(email) {
  const domain = domainOf(email);
  const p = PROVIDERS[domain];
  return p ? { domain, ...p } : null;
}
function oauthProviderOf(email) {
  return providerOf(email)?.oauth || "";
}
function brandOf(email) {
  return providerOf(email) || { brand: mailIcon("mail"), color: "#9b8f7d" };
}

// src/client/App.jsx
function fmtList(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const p = (n) => String(n).padStart(2, "0");
  const now = /* @__PURE__ */ new Date();
  return d.getFullYear() === now.getFullYear() ? `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}` : `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function fmtFull(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fmtSize(n) {
  if (!n) return "";
  if (n > 1048576) return (n / 1048576).toFixed(1) + " MB";
  if (n > 1024) return Math.round(n / 1024) + " KB";
  return n + " B";
}
var ST_CLASS = { ok: "ok", syncing: "syncing", error: "error", inactive: "inactive", idle: "ok" };
function MailPage({ api, t }) {
  const [snap, setSnap] = (0, import_react2.useState)(null);
  const [listData, setListData] = (0, import_react2.useState)({ items: [], total: 0, page: 1, pages: 1 });
  const [detail, setDetail] = (0, import_react2.useState)(null);
  const [sel, setSel] = (0, import_react2.useState)({ kind: "all", folder: "inbox" });
  const [queryInput, setQueryInput] = (0, import_react2.useState)("");
  const [query, setQuery] = (0, import_react2.useState)("");
  const [fUnread, setFUnread] = (0, import_react2.useState)(false);
  const [fStar, setFStar] = (0, import_react2.useState)(false);
  const [fAtt, setFAtt] = (0, import_react2.useState)(false);
  const [page, setPage] = (0, import_react2.useState)(1);
  const [checked, setChecked] = (0, import_react2.useState)(/* @__PURE__ */ new Set());
  const [expanded, setExpanded] = (0, import_react2.useState)({});
  const [mobileAccounts, setMobileAccounts] = (0, import_react2.useState)(false);
  const [leftCollapsed, setLeftCollapsed] = (0, import_react2.useState)(false);
  const [leaveCompose, setLeaveCompose] = (0, import_react2.useState)(null);
  const [composing, setComposing] = (0, import_react2.useState)(null);
  const [dialog, setDialog] = (0, import_react2.useState)(null);
  const [menu, setMenu] = (0, import_react2.useState)(null);
  const [syncing, setSyncing] = (0, import_react2.useState)(false);
  const [alertOff, setAlertOff] = (0, import_react2.useState)(false);
  const [downloading, setDownloading] = (0, import_react2.useState)(null);
  const dlAbort = (0, import_react2.useRef)(null);
  const [toastMsg, setToastMsg] = (0, import_react2.useState)("");
  const toastTimer = (0, import_react2.useRef)(null);
  const toast = (0, import_react2.useCallback)((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3e3);
  }, []);
  (0, import_react2.useEffect)(() => {
    const timer = setTimeout(() => {
      setQuery(queryInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [queryInput]);
  const selParams = (0, import_react2.useCallback)((s) => {
    if (s.kind === "all") return { folder: s.folder };
    if (s.kind === "acct") return { accountId: s.acct, folder: s.folder };
    if (s.kind === "smart") return s.sf ? { accountId: s.acct, smartFolderId: s.sf } : { smartFolderName: s.sfName };
    return {};
  }, []);
  const refresh = (0, import_react2.useCallback)(async (silent) => {
    try {
      setSnap(await api.call("read", { ackNew: true }));
    } catch (e) {
      if (!silent) toast(e.message);
    }
  }, [api, toast]);
  const loadList = (0, import_react2.useCallback)(async (silent) => {
    try {
      setListData(await api.call("list", {
        ...selParams(sel),
        query,
        unreadOnly: fUnread,
        starOnly: fStar,
        hasAttachment: fAtt,
        page
      }));
    } catch (e) {
      if (!silent) toast(e.message);
    }
  }, [api, sel, query, fUnread, fStar, fAtt, page, selParams, toast]);
  (0, import_react2.useEffect)(() => {
    refresh();
  }, [refresh]);
  (0, import_react2.useEffect)(() => {
    loadList();
  }, [loadList]);
  (0, import_react2.useEffect)(() => {
    const timer = setInterval(() => {
      refresh(true);
      loadList(true);
    }, 3e3);
    return () => clearInterval(timer);
  }, [refresh, loadList]);
  const autoPicked = (0, import_react2.useRef)(false);
  (0, import_react2.useEffect)(() => {
    if (autoPicked.current || composing || !listData.items.length) return;
    autoPicked.current = true;
    const first = listData.items.find((m) => !m.seen) || listData.items[0];
    if (first) openMail(first);
  }, [listData, composing]);
  function runAfterCompose(action) {
    if (composing?.sending) return;
    if (composing && (composing.to.trim() || composing.sub.trim() || composing.body.trim() || composing.atts.length)) {
      setLeaveCompose({ run: action });
      return;
    }
    action();
  }
  const select = (s) => runAfterCompose(() => {
    setMobileAccounts(false);
    setSel(s);
    setPage(1);
    setDetail(null);
    setChecked(/* @__PURE__ */ new Set());
    setComposing(null);
  });
  const selEq = (a, b) => a.kind === b.kind && a.acct === b.acct && a.folder === b.folder && a.sf === b.sf && a.sfName === b.sfName;
  async function openMail(item) {
    try {
      const full = await api.call("get", { key: item.key });
      setDetail(full);
      setComposing(null);
      if (!full.seen) {
        await api.call("mark", { key: item.key, seen: true });
        refresh(true);
        loadList(true);
      }
    } catch (e) {
      toast(e.message);
    }
  }
  async function toggleRead(rec) {
    try {
      await api.call("mark", { key: rec.key, seen: !rec.seen });
      refresh(true);
      loadList(true);
      toast(t(rec.seen ? "已标记为未读" : "已标记为已读"));
    } catch (e) {
      toast(e.message);
    }
  }
  async function toggleStar(rec) {
    try {
      await api.call("mark", { key: rec.key, star: !rec.star });
      refresh(true);
      loadList(true);
    } catch (e) {
      toast(e.message);
    }
  }
  async function doSync(accountId) {
    setSyncing(true);
    try {
      await api.call("sync", accountId ? { accountId } : {});
      await refresh(true);
      await loadList(true);
      toast(t("同步完成"));
    } catch (e) {
      toast(e.message);
    } finally {
      setSyncing(false);
    }
  }
  function groupByAccount(keys) {
    const groups = /* @__PURE__ */ new Map();
    for (const key of keys) {
      const m = listData.items.find((x) => x.key === key) || (detail?.key === key ? detail : null);
      if (!m) continue;
      if (!groups.has(m.accountId)) groups.set(m.accountId, []);
      groups.get(m.accountId).push(key);
    }
    return groups;
  }
  async function batchMark(seen) {
    try {
      for (const key of checked) await api.call("mark", { key, seen });
      setChecked(/* @__PURE__ */ new Set());
      refresh(true);
      loadList(true);
      toast(t(seen ? "已标记为已读" : "已标记为未读"));
    } catch (e) {
      toast(e.message);
    }
  }
  async function batchStar() {
    try {
      for (const key of checked) await api.call("mark", { key, star: true });
      setChecked(/* @__PURE__ */ new Set());
      refresh(true);
      loadList(true);
    } catch (e) {
      toast(e.message);
    }
  }
  async function batchMove(target) {
    try {
      let n = 0;
      for (const [accountId, keys] of groupByAccount([...checked])) {
        const res = await api.call(target === "trash" ? "trash" : "move", { accountId, keys, ...target === "trash" ? {} : { target } });
        n += res.moved || 0;
      }
      setChecked(/* @__PURE__ */ new Set());
      setDetail(null);
      refresh(true);
      loadList(true);
      toast(target === "trash" ? `${t("已移入已删除文件夹")}：${n} ${t("封")}` : `${t("已移动")}：${n} ${t("封")}`);
    } catch (e) {
      toast(e.message);
      refresh(true);
      loadList(true);
    }
  }
  async function trashOne(rec) {
    try {
      await api.call("trash", { accountId: rec.accountId, keys: [rec.key] });
      setDetail(null);
      refresh(true);
      loadList(true);
      toast(t("已移入已删除文件夹"));
    } catch (e) {
      toast(e.message);
    }
  }
  async function downloadAtt(att) {
    if (downloading) return;
    const ctrl = new AbortController();
    dlAbort.current = ctrl;
    setDownloading({ part: att.part, name: att.name, size: att.size });
    try {
      const res = await api.call("attachment", { accountId: detail.accountId, key: detail.key, part: att.part }, ctrl.signal);
      toast(`${t("附件已下载")}：${res.path}`);
    } catch (e) {
      if (e.name !== "AbortError") toast(`${t("下载失败")}：${e.message}`);
    } finally {
      setDownloading(null);
      dlAbort.current = null;
    }
  }
  function startCompose(mode) {
    runAfterCompose(() => {
    const okAccounts = (snap?.accounts || []).filter((a) => a.status !== "inactive");
    if (!okAccounts.length) {
      toast(t("还没有邮箱账号"));
      return;
    }
    const c = { mode, from: preferredComposeAccount(okAccounts, sel.acct), to: "", sub: "", body: "", atts: [], attInput: "", sending: false, error: "" };
    if ((mode === "reply" || mode === "fwd") && detail) {
      const own = okAccounts.find((a) => a.id === detail.accountId);
      if (own) c.from = own.id;
      c.to = mode === "reply" ? detail.fromAddress : "";
      c.sub = (mode === "reply" ? "Re: " : "Fwd: ") + detail.subject.replace(/^Re: /, "");
      c.body = `

--- ${t("原始邮件")} ---
${detail.fromName} <${detail.fromAddress}>：
${(detail.text || "").slice(0, 2e3)}`;
    }
    setComposing(c);
    });
  }
  async function doSend() {
    const c = composing;
    if (!c.to.trim() || !c.sub.trim()) {
      setComposing({ ...c, error: t("请填写收件人和主题") });
      return;
    }
    setComposing({ ...c, sending: true, error: "" });
    try {
      await api.call("send", { accountId: c.from, to: c.to, subject: c.sub, text: c.body, attachments: c.atts });
      setComposing(null);
      select({ kind: "all", folder: "sent" });
      toast(t("已通过 SMTP 发送，并写入本地发件箱缓存"));
    } catch (e) {
      setComposing((cur) => cur ? { ...cur, sending: false, error: `${t("发送失败")}：${e.message}` } : cur);
    }
  }
  function openMenu(e, items) {
    e.stopPropagation();
    setMenu({ x: Math.min(e.clientX, window.innerWidth - 220), y: Math.min(e.clientY, window.innerHeight - items.length * 40 - 20), items });
  }
  const accounts = snap?.accounts || [];
  const stats = snap?.stats || {};
  const pending = snap?.pendingBindings || [];
  const errCount = accounts.filter((a) => a.status === "error").length;
  const totalUnread = accounts.reduce((n, a) => n + (stats[a.id]?.inboxUnread || 0), 0);
  const totalSent = accounts.reduce((n, a) => n + (stats[a.id]?.sentTotal || 0), 0);
  return /* @__PURE__ */ import_react2.default.createElement("div", { className: "omail", "data-reader-open": !!(detail || composing), "data-accounts-open": mobileAccounts }, /* @__PURE__ */ import_react2.default.createElement("style", null, style_default), h(MailHeader, { t, syncing, lastSyncAt: snap?.lastSyncAt, hasAccounts: accounts.length > 0,
    onAdd: () => setDialog({ type: "account" }), onSync: () => doSync(),
    onAccounts: () => setMobileAccounts(!mobileAccounts), accountsOpen: mobileAccounts,
    readerOpen: !!(detail || composing), onBack: () => runAfterCompose(() => { setDetail(null); setComposing(null); }) }), errCount > 0 && !alertOff && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-alertbar" }, /* @__PURE__ */ import_react2.default.createElement("span", null, mailIcon("warning")), /* @__PURE__ */ import_react2.default.createElement("span", null, errCount, " ", t("个邮箱收件异常")), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-act", onClick: () => {
    const g = accounts.find((a) => a.status === "error");
    if (g) {
      select({ kind: "acct", acct: g.id, folder: "inbox" });
      toast(`⚠ ${g.name}：${g.error}`);
    }
  } }, t("去处理")), /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", className: "om-alert-dismiss om-act", onClick: () => setAlertOff(true) }, t("知道了"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-main" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-left" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-sec-head" }, t("常用文件夹")), /* @__PURE__ */ import_react2.default.createElement(
    NavItem,
    {
      icon: mailIcon("inbox"),
      name: t("全部收件箱"),
      active: selEq(sel, { kind: "all", folder: "inbox" }),
      extra: totalUnread ? /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-badge" }, totalUnread) : null,
      onClick: () => select({ kind: "all", folder: "inbox" })
    }
  ), /* @__PURE__ */ import_react2.default.createElement(
    NavItem,
    {
      icon: mailIcon("send"),
      name: t("全部发件箱"),
      active: selEq(sel, { kind: "all", folder: "sent" }),
      extra: /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-cnt" }, totalSent),
      onClick: () => select({ kind: "all", folder: "sent" })
    }
  ), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-sec-head" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: `om-arrow ${leftCollapsed ? "om-coll" : ""}`, onClick: () => setLeftCollapsed(!leftCollapsed) }, mailIcon("down")), /* @__PURE__ */ import_react2.default.createElement("span", null, t("邮箱账号")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-menu-btn", style: { marginLeft: "auto" }, title: t("添加账号"), onClick: () => setDialog({ type: "account" }) }, mailIcon("plus")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-menu-btn", style: { marginLeft: 0 }, onClick: (e) => openMenu(e, [
    { icon: "⟳", label: t("同步全部账号"), fn: () => doSync() }
  ]) }, mailIcon("more"))), !leftCollapsed && pending.length > 0 && /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-sec-head", style: { paddingTop: 6 } }, t("待完善账号")), pending.map((b) => /* @__PURE__ */ import_react2.default.createElement("div", { key: b.email, className: "om-pend-row", onClick: () => setDialog({ type: "account", prefill: { email: b.email, name: b.storeName || b.email } }) }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fi" }, mailIcon("mail")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-meta" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-name" }, b.storeName || b.email), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-addr" }, b.email, " · ", t("来源"), " ", b.source)), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-act" }, t("去补全"))))), !leftCollapsed && h(MailAccountTree, { accounts, stats, expanded, sel, t,
    onToggle: id => setExpanded(current => ({ ...current, [id]: !(current[id] === true) })),
    onSelect: select, onMenu: (event, account) => openMenu(event, [
      { icon: mailIcon("refresh"), label: t("立即同步"), fn: () => doSync(account.id) },
      { icon: mailIcon("folder"), label: t("分类栏管理"), fn: () => setDialog({ type: "folders", accountId: account.id }) },
      { icon: mailIcon("edit"), label: t("编辑账号"), fn: () => setDialog({ type: "account", account }) },
      { icon: mailIcon("trash"), label: t("删除账号"), danger: true, fn: () => setDialog({ type: "confirm", kind: "account", account }) }
    ]),
    onFolderMenu: (event, account, folder) => openMenu(event, [
      { icon: mailIcon("edit"), label: t("编辑规则"), fn: () => setDialog({ type: "rule", accountId: account.id, folder }) },
      { icon: mailIcon("trash"), label: t("删除该栏"), danger: true, fn: () => setDialog({ type: "confirm", kind: "folder", accountId: account.id, folder }) }
    ])
  }), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-left-foot" }, t("邮件全文仅缓存在本机存储域"), /* @__PURE__ */ import_react2.default.createElement("br", null), t("删除只进已删除文件夹，不做彻底删除"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-mid" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-mid-tools" }, h("h2", { className: "om-list-title" }, selectionTitle(sel, accounts, t)), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-search-row" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-search-box" }, /* @__PURE__ */ import_react2.default.createElement("span", null, mailIcon("search")), /* @__PURE__ */ import_react2.default.createElement("input", { value: queryInput, onChange: (e) => setQueryInput(e.target.value), placeholder: t("搜索邮件"), "aria-label": t("搜索邮件") })), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-primary", disabled: !accounts.some(account => account.status !== "inactive"), onClick: () => startCompose("new") }, mailIcon("edit"), " ", t("写邮件"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-filter-row" }, h("button", { className: `om-chip ${!fUnread && !fStar && !fAtt ? "on" : ""}`, "aria-pressed": !fUnread && !fStar && !fAtt, onClick: () => { setFUnread(false); setFStar(false); setFAtt(false); setPage(1); } }, t("全部")), /* @__PURE__ */ import_react2.default.createElement("button", { className: `om-chip ${fUnread ? "on" : ""}`, onClick: () => {
    setFUnread(!fUnread);
    setPage(1);
  } }, t("只看未读")), /* @__PURE__ */ import_react2.default.createElement("button", { className: `om-chip ${fStar ? "on" : ""}`, onClick: () => {
    setFStar(!fStar);
    setPage(1);
  } }, t("已加星标")), /* @__PURE__ */ import_react2.default.createElement("button", { className: `om-chip ${fAtt ? "on" : ""}`, onClick: () => {
    setFAtt(!fAtt);
    setPage(1);
  } }, t("有附件")), /* @__PURE__ */ import_react2.default.createElement("span", { style: { width: "100%" } }), smartChips()), query && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-search-title" }, t("搜索"), "：", query, " · ", listData.total, " ", t("封"), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-act", onClick: () => setQueryInput("") }, t("清除")))), checked.size > 0 && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-batchbar" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("已选"), " ", checked.size, " ", t("封")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: () => batchMark(true) }, "✓ ", t("标记已读")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: batchStar }, mailIcon("star"), " ", t("加星标")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: (e) => openMenu(e, [
    { icon: mailIcon("inbox"), label: t("收件箱"), fn: () => batchMove("inbox") },
    { icon: mailIcon("send"), label: t("发件箱"), fn: () => batchMove("sent") },
    { icon: mailIcon("trash"), label: t("已删除"), danger: true, fn: () => batchMove("trash") }
  ]) }, t("移动到…")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-danger", onClick: () => setDialog({ type: "confirm", kind: "trash", count: checked.size }) }, mailIcon("trash"), " ", t("删除")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: () => setChecked(/* @__PURE__ */ new Set()) }, t("取消"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-mail-list" }, !accounts.length && snap && h("div", { className: "om-empty" }, mailIcon("inbox", 28), h("p", null, t("还没有邮箱账号")), h("small", null, t("从右上角添加 Outlook 或 Gmail 邮箱"))), accounts.length > 0 && !listData.items.length && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-empty" }, mailIcon("inbox"), /* @__PURE__ */ import_react2.default.createElement("br", null), t("没有符合条件的邮件"), /* @__PURE__ */ import_react2.default.createElement("br", null), /* @__PURE__ */ import_react2.default.createElement("small", null, t("试试清除搜索或筛选条件"))), listData.items.map((m) => {
    const a = accounts.find((x) => x.id === m.accountId);
    const tagNames = (m.smartFolders || []).map((fid) => {
      const fa = accounts.find((x) => x.id === m.accountId);
      return fa?.folders?.find((f) => f.id === fid)?.name;
    }).filter(Boolean);
    return /* @__PURE__ */ import_react2.default.createElement(
      "div",
      {
        key: m.key,
        className: `om-mitem ${m.seen ? "om-read" : "om-unread"} ${detail?.key === m.key ? "selected" : ""}`, role: "button", tabIndex: 0, "aria-label": m.subject, onKeyDown: event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); runAfterCompose(() => openMail(m)); } },
        onClick: () => runAfterCompose(() => openMail(m))
      },
      /* @__PURE__ */ import_react2.default.createElement(
        "input",
        {
          type: "checkbox",
          className: "om-ck",
          checked: checked.has(m.key),
          title: t("批量操作"),
          onClick: (e) => e.stopPropagation(),
          onChange: (e) => {
            const s = new Set(checked);
            e.target.checked ? s.add(m.key) : s.delete(m.key);
            setChecked(s);
          }
        }
      ),
      /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-body" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-r1" }, !m.seen && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-udot" }), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-from" }, m.fromName || m.fromAddress), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-date" }, fmtList(m.date))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-r2" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-sub" }, m.subject), m.star && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-star" }, mailIcon("star")), m.hasAttachment && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-att-ic" }, mailIcon("attachment"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-snippet" }, m.snippet), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-flags" }, tagNames.map((n) => /* @__PURE__ */ import_react2.default.createElement("span", { key: n, className: "om-mtag" }, mailIcon("folder"), " ", n)), a && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-acct-chip", title: a.email }, accountIdentity(a))))
    );
  })), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-pager" }, /* @__PURE__ */ import_react2.default.createElement("button", { disabled: page <= 1, onClick: () => setPage(page - 1) }, "‹ ", t("上一页")), /* @__PURE__ */ import_react2.default.createElement("span", null, listData.page, " / ", listData.pages, " · ", t("共"), " ", listData.total, " ", t("封")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: page >= listData.pages, onClick: () => setPage(page + 1) }, t("下一页"), " ›"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-right" }, composing ? renderCompose() : detail ? renderReader() : /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-reader-empty" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-big" }, mailIcon("mail")), /* @__PURE__ */ import_react2.default.createElement("div", null, t("选择一封邮件开始阅读")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-sub-note" }, t("本地缓存读取 · 删除只进已删除文件夹"))))), leaveCompose && h(MailPrimitives.Modal, { open: true, title: t("放弃未发送的邮件？"), closeLabel: t("关闭"), onClose: () => setLeaveCompose(null),
    className: "omail om-native-dialog", footer: h("div", { className: "om-cf2" },
      h("button", { type: "button", className: "om-btn", onClick: () => setLeaveCompose(null) }, t("继续编辑")),
      h("button", { type: "button", className: "om-btn om-danger", onClick: () => { const action = leaveCompose.run; setLeaveCompose(null); setComposing(null); action(); } }, t("放弃邮件"))) },
    t("未发送的内容将丢失")), dialog?.type === "account" && /* @__PURE__ */ import_react2.default.createElement(
    AccountDialog,
    {
      api,
      t,
      account: dialog.account,
      prefill: dialog.prefill,
      onClose: () => setDialog(null),
      onSaved: (status, result) => {
        setDialog(null);
        refresh();
        toast(status === "pending" ? `${t("账号已保存，但邮箱连接失败，请打开账号查看详情")}${result?.error ? `：${result.error}` : ""}` : status === "added" ? t("账号已添加（自带默认分类栏模板），开始首次同步") : status === "oauth" ? t("授权成功，账号已添加，开始首次同步") : t("账号已更新"));
      }
    }
  ), dialog?.type === "folders" && /* @__PURE__ */ import_react2.default.createElement(
    FolderManager,
    {
      t,
      snap,
      accountId: dialog.accountId,
      onClose: () => setDialog(null),
      onEdit: (f) => setDialog({ type: "rule", accountId: dialog.accountId, folder: f }),
      onNew: () => setDialog({ type: "rule", accountId: dialog.accountId, folder: null }),
      onDelete: (f) => setDialog({ type: "confirm", kind: "folder", accountId: dialog.accountId, folder: f })
    }
  ), dialog?.type === "rule" && /* @__PURE__ */ import_react2.default.createElement(
    RuleEditor,
    {
      api,
      t,
      accountId: dialog.accountId,
      folder: dialog.folder,
      onClose: () => setDialog(null),
      onSaved: (hits) => {
        setDialog(null);
        refresh(true);
        toast(`${t("已保存并重新归类")}：${t("命中")} ${hits} ${t("封")}`);
      }
    }
  ), dialog?.type === "confirm" && /* @__PURE__ */ import_react2.default.createElement(ConfirmDialog, { t, dialog, onClose: () => setDialog(null), onOk: async () => {
    try {
      if (dialog.kind === "account") {
        await api.call("accounts", { op: "delete", id: dialog.account.id });
        toast(t("已删除账号并清除本地缓存"));
      } else if (dialog.kind === "folder") {
        await api.call("folders", { op: "delete", accountId: dialog.accountId, folderId: dialog.folder.id });
        toast(t("已删除分类栏"));
      } else if (dialog.kind === "trash") {
        await batchMove("trash");
      } else if (dialog.kind === "trash-one") {
        await trashOne(dialog.rec);
      }
    } catch (e) {
      toast(e.message);
    }
    setDialog(null);
    refresh(true);
    loadList(true);
  } }), menu && h(MailActionMenu, { menu, onClose: () => setMenu(null) }), /* @__PURE__ */ import_react2.default.createElement("div", { className: `om-toast ${toastMsg ? "show" : ""}` }, toastMsg));
  function smartChips() {
    let entries = [];
    if (sel.kind === "acct") {
      const a = accounts.find((x) => x.id === sel.acct);
      entries = (a?.folders || []).map((f) => ({ key: f.id, name: f.name, sel: { kind: "smart", acct: a.id, sf: f.id } }));
    } else {
      const seen = /* @__PURE__ */ new Set();
      for (const a of accounts) for (const f of a.folders || []) {
        if (!seen.has(f.name)) {
          seen.add(f.name);
          entries.push({ key: f.name, name: f.name, sel: { kind: "smart", acct: "all", sfName: f.name } });
        }
      }
    }
    return entries.map((en2) => {
      const on = selEq(sel, en2.sel);
      return /* @__PURE__ */ import_react2.default.createElement(
        "button",
        {
          key: en2.key,
          className: `om-chip om-smart ${on ? "on" : ""}`,
          onClick: () => select(on ? { kind: "all", folder: "inbox" } : en2.sel)
        },
        mailIcon("folder"), " ",
        en2.name
      );
    });
  }
  function renderReader() {
    const m = detail;
    const a = accounts.find((x) => x.id === m.accountId);
    const shown = (m.attachments || []).slice(0, 100);
    return /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-reader-head" }, /* @__PURE__ */ import_react2.default.createElement("h2", null, m.subject), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-rh-row" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-avatar", style: { background: brandOf(a?.email || m.fromAddress).color } }, (m.fromName || m.fromAddress || "?")[0]), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-who" }, /* @__PURE__ */ import_react2.default.createElement("b", null, m.fromName || m.fromAddress), " ", /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-addr2" }, "<", m.fromAddress, ">"), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-to" }, t("发给"), " ", m.to, a ? h("div", { className: "om-source-account" }, t("所属邮箱"), "：", accountIdentity(a), h("span", null, a.email)) : null)), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-time" }, fmtFull(m.date)))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-reader-actions" }, /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: () => startCompose("reply") }, mailIcon("reply"), " ", t("回复")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: () => startCompose("fwd") }, mailIcon("forward"), " ", t("转发")), /* @__PURE__ */ import_react2.default.createElement("button", { className: `om-btn ${m.seen ? "on" : ""}`, onClick: () => {
      toggleRead(m);
      setDetail({ ...m, seen: !m.seen });
    } }, m.seen ? t("标记未读") : t("标记已读")), /* @__PURE__ */ import_react2.default.createElement("button", { className: `om-btn ${m.star ? "on" : ""}`, onClick: () => {
      toggleStar(m);
      setDetail({ ...m, star: !m.star });
    } }, h(import_react2.default.Fragment, null, mailIcon("star"), " ", t(m.star ? "取消星标" : "加星标"))), /* @__PURE__ */ import_react2.default.createElement("div", { style: { flex: 1 } }), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-danger", onClick: () => setDialog({ type: "confirm", kind: "trash-one", rec: m }) }, mailIcon("trash"), " ", t("删除"))), shown.length > 0 && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-att-zone" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-az-t" }, mailIcon("attachment"), " ", m.attachments.length, " ", t("个附件")), shown.map((att, i) => {
      const dl = downloading?.part === att.part;
      return /* @__PURE__ */ import_react2.default.createElement("span", { key: i, className: `om-att-item ${dl ? "om-dling" : ""}`, onClick: () => !dl && downloadAtt(att) }, mailIcon("file"), " ", att.name, /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-sz" }, fmtSize(att.size)), dl && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-act", onClick: (e) => {
        e.stopPropagation();
        dlAbort.current?.abort();
      } }, t("取消")), !dl && att.size > 20 * 1048576 && /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-sz" }, t("大文件")));
    }), downloading && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-att-note" }, "⟳ ", t("正在下载"), " ", downloading.name, "（", fmtSize(downloading.size), "）…"), m.attachments.length > 100 && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-att-note" }, "… ", t("共"), " ", m.attachments.length, " ", t("个附件"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-reader-body" }, (m.text || "").split("\n").map((line, i) => /* @__PURE__ */ import_react2.default.createElement("p", { key: i }, line || " "))));
  }
  function renderCompose() {
    const c = composing;
    const okAccounts = accounts.filter((x) => x.status !== "inactive");
    const fromAcct = okAccounts.find((x) => x.id === c.from);
    const title = c.mode === "reply" ? t("回复邮件") : c.mode === "fwd" ? t("转发邮件") : t("写邮件");
    return /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-reader-head", style: { paddingBottom: 14 } }, /* @__PURE__ */ import_react2.default.createElement("h2", null, title)), c.error && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-compose-err" }, c.error), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-compose" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-frow" }, /* @__PURE__ */ import_react2.default.createElement("label", null, t("发件账号")), /* @__PURE__ */ import_react2.default.createElement("select", { value: c.from, onChange: (e) => setComposing({ ...c, from: e.target.value }) }, okAccounts.map((a) => /* @__PURE__ */ import_react2.default.createElement("option", { key: a.id, value: a.id }, a.name, " <", a.email, ">")))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-frow" }, /* @__PURE__ */ import_react2.default.createElement("label", null, t("收件人")), /* @__PURE__ */ import_react2.default.createElement("input", { value: c.to, placeholder: "name@example.com", onChange: (e) => setComposing({ ...c, to: e.target.value }) })), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-frow" }, /* @__PURE__ */ import_react2.default.createElement("label", null, t("主题")), /* @__PURE__ */ import_react2.default.createElement("input", { value: c.sub, placeholder: t("请输入主题"), onChange: (e) => setComposing({ ...c, sub: e.target.value }) })), /* @__PURE__ */ import_react2.default.createElement("textarea", { value: c.body, placeholder: "…", onChange: (e) => setComposing({ ...c, body: e.target.value }) }), fromAcct?.signature && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-sig-preview" }, "-- ", /* @__PURE__ */ import_react2.default.createElement("br", null), fromAcct.signature), c.atts.length > 0 && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-frow", style: { flexWrap: "wrap", gap: 6 } }, /* @__PURE__ */ import_react2.default.createElement("label", null, t("附件")), c.atts.map((att, i) => /* @__PURE__ */ import_react2.default.createElement("span", { key: i, className: "om-c-att" }, mailIcon("file"), " ", att.name || att.path, /* @__PURE__ */ import_react2.default.createElement("b", { onClick: () => setComposing({ ...c, atts: c.atts.filter((_, j) => j !== i) }) }, mailIcon("close"))))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-frow" }, /* @__PURE__ */ import_react2.default.createElement("label", null, t("附件")), /* @__PURE__ */ import_react2.default.createElement(
      "input",
      {
        value: c.attInput,
        placeholder: t("粘贴本机文件绝对路径后回车添加（总量 ≤25MB）"),
        onChange: (e) => setComposing({ ...c, attInput: e.target.value }),
        onKeyDown: (e) => {
          if (e.key === "Enter" && c.attInput.trim()) {
            const p = c.attInput.trim();
            setComposing({ ...c, atts: [...c.atts, { path: p, name: p.split(/[\\/]/).pop() }], attInput: "" });
          }
        }
      }
    )), /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-cf" }, /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-primary", disabled: c.sending, onClick: doSend }, c.sending ? `⟳ ${t("发送中…")}` : `➤ ${t("发送")}`), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: () => runAfterCompose(() => setComposing(null)) }, t("取消")), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-hint" }, t("SMTP 发送 · 成功写入本地发件箱 · 失败保留已填内容并提示错误")))));
  }
}
function Dialog({ narrow, width, title, extra, onClose, children, footer, closeLabel }) {
  return h(MailPrimitives.Modal, { open: true, onClose, title: typeof title === "string" ? title : "", headless: true,
    className: "omail om-native-dialog" + (narrow ? " om-native-narrow" : "") }, h("div", { className: "om-dialog", style: { maxWidth: width || (narrow ? 440 : 620) } },
    h("div", { className: "om-ch" }, h("b", null, title), extra, h("div", { className: "om-sp" }),
    h("button", { type: "button", className: "om-icon-btn", "aria-label": closeLabel, onClick: onClose }, mailIcon("close"))),
    children, footer && h("div", { className: "om-cf2" }, footer)));
}
function NavItem({ icon, name, active, extra, onClick }) {
  return /* @__PURE__ */ import_react2.default.createElement("div", { className: `om-nav-item ${active ? "active" : ""}`, role: "button", tabIndex: 0, "aria-current": active ? "page" : undefined, onKeyDown: event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } }, onClick }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fi" }, icon), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fname" }, name), extra);
}
function ChildItem({ icon, name, active, badge, cnt, smart, onClick, onMenu }) {
  return /* @__PURE__ */ import_react2.default.createElement("div", { className: `om-child ${active ? "active" : ""} ${smart ? "smart" : ""}`, role: "button", tabIndex: 0, onKeyDown: event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } }, onClick }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fi" }, icon), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fname" }, name), badge ? /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-badge" }, badge) : cnt !== void 0 ? /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-cnt" }, cnt) : null, onMenu && /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-row-menu", onClick: onMenu }, mailIcon("more")));
}
function AccountDialog({ api, t, account, prefill, onClose, onSaved }) {
  const editing = !!account;
  const isOAuthAcct = account?.authType === "oauth2";
  const initialProvider = providerOf(account?.email || prefill?.email);
  const [email, setEmail] = (0, import_react2.useState)(account?.email || prefill?.email || "");
  const [name, setName] = (0, import_react2.useState)(account?.name || prefill?.name || "");
  const [imapHost, setImapHost] = (0, import_react2.useState)(account?.imapHost || initialProvider?.imapHost || "");
  const [imapPort, setImapPort] = (0, import_react2.useState)(account?.imapPort || initialProvider?.imapPort || 993);
  const [smtpHost, setSmtpHost] = (0, import_react2.useState)(account?.smtpHost || initialProvider?.smtpHost || "");
  const [smtpPort, setSmtpPort] = (0, import_react2.useState)(account?.smtpPort || initialProvider?.smtpPort || 465);
  const [secret, setSecret] = (0, import_react2.useState)("");
  const [useEnv, setUseEnv] = (0, import_react2.useState)(!!account?.useEnv);
  const [secretEnv, setSecretEnv] = (0, import_react2.useState)(account?.secretEnv || "");
  const [signature, setSignature] = (0, import_react2.useState)(account?.signature || "");
  const [writeSeenBack, setWriteSeenBack] = (0, import_react2.useState)(!!account?.writeSeenBack);
  const [allowAgent, setAllowAgent] = (0, import_react2.useState)(account ? account.allowAgentAccess !== false : true);
  const [proxy, setProxy] = (0, import_react2.useState)(account?.proxy || "");
  const [connectionMode, setConnectionMode] = (0, import_react2.useState)(account ? account.connectionMode || (account.proxy ? "proxy" : "direct") : "auto");
  const [manual, setManual] = (0, import_react2.useState)(false);
  const [verifying, setVerifying] = (0, import_react2.useState)(false);
  const [authorizing, setAuthorizing] = (0, import_react2.useState)(false);
  const [cancelling, setCancelling] = (0, import_react2.useState)(false);
  const [stages, setStages] = (0, import_react2.useState)(account?.stages || []);
  const [error, setError] = (0, import_react2.useState)(account?.error || "");
  const active = (0, import_react2.useRef)(null);
  const mounted = (0, import_react2.useRef)(true);
  (0, import_react2.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const operation = active.current;
      if (operation) {
        operation.cancelled = true;
        operation.controller.abort();
        if (operation.authorizing) api.call("accounts", { op: "cancel-oauth" }).catch(() => {
        });
      }
    };
  }, [api]);
  const oauthProvider = editing ? "" : manual ? "" : oauthProviderOf(email);
  function onEmailChange(v) {
    setEmail(v);
    const prov = providerOf(v);
    if (prov && !editing) {
      setImapHost(prov.imapHost);
      setImapPort(prov.imapPort);
      setSmtpHost(prov.smtpHost);
      setSmtpPort(prov.smtpPort);
    }
  }
  function validate(needsSecret = true) {
    if (!email.includes("@")) {
      setError(t("请填写正确的邮箱地址"));
      return;
    }
    if (connectionMode === "proxy") {
      try {
        const url = new URL(proxy);
        if (!["http:", "https:", "socks5:", "socks5h:"].includes(url.protocol) || !url.hostname) throw new Error();
      } catch {
        setError(t("请填写有效的 HTTP 或 SOCKS5 代理地址"));
        return;
      }
    }
    if (needsSecret && !isOAuthAcct) {
      if (useEnv && !secretEnv.trim()) {
        setError(t("请填写环境变量名"));
        return;
      }
      if (!useEnv && !secret && !editing) {
        setError(t("请填写授权码"));
        return;
      }
    }
    return true;
  }
  function payload() {
    return {
      name: name || email,
      email,
      imapHost,
      imapPort: Number(imapPort),
      smtpHost,
      smtpPort: Number(smtpPort),
      signature,
      writeSeenBack,
      allowAgentAccess: allowAgent,
      connectionMode,
      ...editing || connectionMode === "proxy" ? { proxy } : {},
      ...!isOAuthAcct ? useEnv ? { secretEnv } : { secretEnv: "", ...secret ? { secret } : {} } : {}
    };
  }
  function showError(e) {
    const help = {
      "ETIMEDOUT": "连接超时，请检查网络、代理和服务器端口",
      "ECONNREFUSED": "连接被拒绝，请检查服务器端口或代理是否运行",
      "pac-unsupported": "系统仅配置了自动代理脚本，请选择指定代理并填写地址",
      "oauth-config": "请检查插件中的客户端 ID 配置",
      "oauth-timeout": "登录等待超时，请重新授权",
      "oauth-port": "本地授权端口被占用，请关闭其他授权窗口后重试",
      "oauth-refresh": "授权已失效，请重新授权"
    }[e.code];
    setError(help ? `${t(help)}${e.message ? `：${e.message}` : ""}` : e.message);
    if (e.details?.stages) setStages(e.details.stages);
    else if (e.details?.stage || e.stage) setStages([{ stage: e.details?.stage || e.stage, ok: false, error: e.message }]);
  }
  async function run(action, authorization = false) {
    if (active.current) return;
    const operation = { controller: new AbortController(), authorizing: authorization, cancelled: false };
    active.current = operation;
    setVerifying(true);
    setAuthorizing(authorization);
    setStages([]);
    setError("");
    operation.done = (async () => {
      try {
        await action(operation.controller.signal, operation);
      } catch (e) {
        if (!operation.cancelled && mounted.current) showError(e);
      } finally {
        if (active.current === operation) active.current = null;
        if (mounted.current) {
          setVerifying(false);
          setAuthorizing(false);
        }
      }
    })();
    await operation.done;
  }
  function saved(result, kind, operation) {
    if (!mounted.current || operation.cancelled) return;
    active.current = null;
    onSaved(result.status === "error" || result.status === "inactive" ? "pending" : kind, result);
  }
  async function save() {
    if (!validate(!oauthProvider)) return;
    await run(async (signal, operation) => {
      const result = await api.call("accounts", {
        ...payload(),
        op: editing ? "update" : "add",
        ...editing ? { id: account.id, verify: true } : {},
        ...oauthProvider ? { provider: oauthProvider } : {}
      }, signal);
      saved(result, editing ? "updated" : oauthProvider ? "oauth" : "added", operation);
    }, !!oauthProvider);
  }
  async function testConnection() {
    if (!validate()) return;
    await run(async (signal) => {
      const result = await api.call("accounts", { ...payload(), op: "verify", ...editing ? { id: account.id } : {} }, signal);
      if (!mounted.current) return;
      setStages(result.stages || []);
      if (!result.ok) setError(result.error || t("连接失败，请查看各项结果"));
    });
  }
  async function reauth() {
    if (!validate(false)) return;
    await run(async (signal, operation) => {
      const result = await api.call("accounts", { ...payload(), op: "reauth", id: account.id }, signal);
      saved(result, "updated", operation);
    }, true);
  }
  async function close() {
    if (cancelling) return;
    const operation = active.current;
    if (!operation) {
      onClose();
      return;
    }
    setCancelling(true);
    try {
      operation.cancelled = true;
      if (operation.authorizing) await api.call("accounts", { op: "cancel-oauth" });
      operation.controller.abort();
      await operation.done;
      if (mounted.current) onClose();
    } catch (e) {
      if (mounted.current) {
        operation.cancelled = false;
        setError(`${t("无法取消授权，请重试")}：${e.message}`);
      }
    } finally {
      if (mounted.current) setCancelling(false);
    }
  }
  const stageNames = { authorization: "邮箱授权", network: "网络连接", browser: "打开登录页面", callback: "接收登录结果", token: "获取授权", credentials: "验证授权", imap: "接收邮件", smtp: "发送邮件" };
  return import_react2.default.createElement(
    Dialog,
    { closeLabel: t("关闭"),
      narrow: true,
      title: editing ? t("编辑账号") : t("添加邮箱账号"),
      onClose: close,
      footer: import_react2.default.createElement(import_react2.default.Fragment, null, import_react2.default.createElement("button", { className: "om-btn om-primary", disabled: verifying, onClick: save }, verifying ? `⟳ ${t("处理中…")}` : oauthProvider ? h(import_react2.default.Fragment, null, mailIcon("shield"), " ", t("授权并添加")) : t("验证并保存")), import_react2.default.createElement("button", { className: "om-btn", disabled: verifying || !!oauthProvider, onClick: testConnection }, t("测试连接")), import_react2.default.createElement("button", { className: "om-btn", disabled: cancelling, onClick: close }, t(cancelling ? "正在取消…" : "取消")))
    },
    import_react2.default.createElement("div", { className: "om-cb" }, import_react2.default.createElement("fieldset", { disabled: verifying || cancelling, style: { border: 0, padding: 0, margin: 0, minWidth: 0, display: "flex", flexDirection: "column", gap: 10, pointerEvents: verifying || cancelling ? "none" : void 0 } }, import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("邮箱地址")), import_react2.default.createElement("input", { value: email, placeholder: "name@outlook.com", "aria-label": t("邮箱地址"), disabled: editing, onChange: (e) => onEmailChange(e.target.value) })), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("显示名")), import_react2.default.createElement("input", { value: name, onChange: (e) => setName(e.target.value) })), oauthProvider && import_react2.default.createElement(import_react2.default.Fragment, null, import_react2.default.createElement("div", { className: "om-sec-note" }, mailIcon("shield"), " ", oauthProvider === "google" ? t("将通过 Google 账号授权，无需填写服务器信息与授权码") : t("将通过 Microsoft 账号授权，无需填写服务器信息与授权码"), prefill && import_react2.default.createElement(import_react2.default.Fragment, null, import_react2.default.createElement("br", null), t("已按店铺绑定通知预填，授权一步即完成"))), import_react2.default.createElement("div", null, import_react2.default.createElement("span", { className: "om-adv-toggle", onClick: () => setManual(true) }, "▸ ", t("手动配置服务器")))), !oauthProvider && import_react2.default.createElement(import_react2.default.Fragment, null, import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, "IMAP"), import_react2.default.createElement("div", { className: "om-pair" }, import_react2.default.createElement("input", { value: imapHost, onChange: (e) => setImapHost(e.target.value) }), import_react2.default.createElement("input", { className: "om-port", value: imapPort, onChange: (e) => setImapPort(e.target.value) }))), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, "SMTP"), import_react2.default.createElement("div", { className: "om-pair" }, import_react2.default.createElement("input", { value: smtpHost, onChange: (e) => setSmtpHost(e.target.value) }), import_react2.default.createElement("input", { className: "om-port", value: smtpPort, onChange: (e) => setSmtpPort(e.target.value) }))), isOAuthAcct ? import_react2.default.createElement("div", { className: "om-sec-note" }, mailIcon("shield"), " ", t("OAuth 授权账号，无需授权码"), import_react2.default.createElement("br", null), import_react2.default.createElement("button", { className: "om-btn", style: { marginTop: 6 }, disabled: verifying, onClick: reauth }, "↻ ", t("重新授权"))) : import_react2.default.createElement(import_react2.default.Fragment, null, !useEnv && import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("授权码")), import_react2.default.createElement("input", { type: "password", value: secret, placeholder: t("邮箱授权码（非登录密码）"), onChange: (e) => setSecret(e.target.value) })), import_react2.default.createElement("div", null, import_react2.default.createElement("span", { className: "om-adv-toggle", onClick: () => setUseEnv(!useEnv) }, useEnv ? "▾" : "▸", " ", t("进阶：改用环境变量（secretEnv）"))), useEnv && import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("环境变量")), import_react2.default.createElement("input", { value: secretEnv, placeholder: "MAIL_QQ_TOKEN", onChange: (e) => setSecretEnv(e.target.value) }))), !editing && !oauthProviderOf(email) && providerOf(email) && import_react2.default.createElement("div", { className: "om-hint" }, "✓ ", t("已识别邮箱服务商，自动填入服务器")), manual && oauthProviderOf(email) && import_react2.default.createElement("div", null, import_react2.default.createElement("span", { className: "om-adv-toggle", onClick: () => setManual(false) }, "▸ ", t("返回 OAuth 授权模式")))), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("连接方式")), import_react2.default.createElement("select", { name: "connectionMode", value: connectionMode, onChange: (e) => setConnectionMode(e.target.value) }, import_react2.default.createElement("option", { value: "auto" }, t("自动")), import_react2.default.createElement("option", { value: "direct" }, t("直连")), import_react2.default.createElement("option", { value: "proxy" }, t("指定代理")))), connectionMode === "proxy" && import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("代理地址")), import_react2.default.createElement("input", { name: "proxy", value: proxy, placeholder: "http://127.0.0.1:7897", onChange: (e) => setProxy(e.target.value) })), import_react2.default.createElement("div", { className: "om-hint" }, t(connectionMode === "auto" ? "自动模式：QQ 直连；Google 和 Outlook 跟随系统代理" : connectionMode === "direct" ? "插件直接连接邮件服务器" : "支持 HTTP、HTTPS 和 SOCKS5 代理")), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("签名档")), import_react2.default.createElement("textarea", { rows: 2, value: signature, placeholder: t("写信/回复时自动追加在正文末尾"), onChange: (e) => setSignature(e.target.value) })), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("已读回写")), import_react2.default.createElement("div", { className: `om-switch ${writeSeenBack ? "on" : ""}`, onClick: () => setWriteSeenBack(!writeSeenBack) }), import_react2.default.createElement("span", { className: "om-hint" }, t("开启后标记已读/星标回写服务器（默认关）"))), import_react2.default.createElement("div", { className: "om-dfrow" }, import_react2.default.createElement("label", null, t("允许 agent 访问")), import_react2.default.createElement("div", { className: `om-switch ${allowAgent ? "on" : ""}`, onClick: () => setAllowAgent(!allowAgent) }), import_react2.default.createElement("span", { className: "om-hint" }, t("关闭后 agent 工具完全看不到该账号（默认开）")))), oauthProvider && import_react2.default.createElement("div", { className: "om-hint" }, t("先授权后可测试连接")), verifying && import_react2.default.createElement("div", { className: "om-verify-line" }, "⟳ ", authorizing ? t("正在等待浏览器完成授权…") : t("正在以 IMAP / SMTP 试连验证…")), stages.length > 0 && import_react2.default.createElement("div", { role: "status", "aria-live": "polite" }, stages.map((stage, i) => import_react2.default.createElement("div", { key: `${stage.stage}-${i}`, className: `om-verify-line ${stage.ok ? "" : "om-err"}` }, stage.ok ? "✓" : mailIcon("close"), " ", t(stageNames[stage.stage] || "网络连接"), " · ", t(stage.ok ? "通过" : "未通过"), stage.host && ` · ${stage.host}${stage.port ? `:${stage.port}` : ""}`, (stage.connectionMode || stage.mode) && ` · ${t((stage.connectionMode || stage.mode) === "proxy" ? "代理连接" : "直连")}`, stage.error && ` · ${stage.error}`))), error && import_react2.default.createElement("div", { className: "om-verify-line om-err" }, mailIcon("close"), " ", error), !oauthProvider && import_react2.default.createElement("div", { className: "om-sec-note" }, mailIcon("shield"), " ", t("保存前试连验证；授权码加密后写入本地存储域，密钥由本机派生，密文拷到其他电脑无法解开")))
  );
}
function FolderManager({ t, snap, accountId, onClose, onEdit, onNew, onDelete }) {
  const a = (snap?.accounts || []).find((x) => x.id === accountId);
  const st = snap?.stats?.[accountId]?.folders || {};
  if (!a) return null;
  return /* @__PURE__ */ import_react2.default.createElement(
    Dialog,
    { closeLabel: t("关闭"),
      narrow: true,
      title: `${t("分类栏管理")} · ${a.name}`,
      extra: /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-p2" }, t("按账号独立")),
      onClose,
      footer: /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-primary", onClick: onNew }, mailIcon("plus"), " ", t("新建分类栏"))
    },
    /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-cb" }, !(a.folders || []).length && /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-empty" }, t("该账号还没有分类栏")), (a.folders || []).map((f) => {
      const s = st[f.id] || { hits: 0, unread: 0 };
      return /* @__PURE__ */ import_react2.default.createElement("div", { key: f.id, className: "om-fd-row" }, /* @__PURE__ */ import_react2.default.createElement("span", { style: { color: "var(--om-accent)" } }, mailIcon("folder")), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fn" }, f.name), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-fh" }, t("命中"), " ", s.hits, " ", t("封"), " · ", t("未读"), " ", s.unread), /* @__PURE__ */ import_react2.default.createElement("span", { className: "om-acts" }, /* @__PURE__ */ import_react2.default.createElement("button", { onClick: () => onEdit(f) }, t("编辑规则")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "del", onClick: () => onDelete(f) }, t("删除"))));
    }))
  );
}
function ConfirmDialog({ t, dialog, onClose, onOk }) {
  const text = dialog.kind === "account" ? /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, t("确定删除账号"), " ", /* @__PURE__ */ import_react2.default.createElement("b", null, dialog.account.name), "（", dialog.account.email, "）？", /* @__PURE__ */ import_react2.default.createElement("br", null), /* @__PURE__ */ import_react2.default.createElement("small", null, t("将同时清除该账号的本地邮件缓存、分类栏规则与加密授权码，不影响服务器上的邮件"))) : dialog.kind === "trash" ? /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, t("确定删除所选"), " ", /* @__PURE__ */ import_react2.default.createElement("b", null, dialog.count), " ", t("封邮件"), "？", /* @__PURE__ */ import_react2.default.createElement("br", null), /* @__PURE__ */ import_react2.default.createElement("small", null, t("邮件将移入「已删除」文件夹，不会彻底删除"))) : dialog.kind === "trash-one" ? /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, t("确定删除该邮件"), "？", /* @__PURE__ */ import_react2.default.createElement("br", null), /* @__PURE__ */ import_react2.default.createElement("small", null, t("邮件将移入「已删除」文件夹，不会彻底删除"))) : /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, t("确定删除分类栏"), " ", /* @__PURE__ */ import_react2.default.createElement("b", null, dialog.folder.name), "？", /* @__PURE__ */ import_react2.default.createElement("br", null), /* @__PURE__ */ import_react2.default.createElement("small", null, t("仅删除规则与归栏标签，邮件本身不受影响")));
  return /* @__PURE__ */ import_react2.default.createElement(
    Dialog,
    { closeLabel: t("关闭"),
      narrow: true,
      width: 400,
      onClose,
      footer: /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn om-danger", onClick: onOk }, t("确认")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "om-btn", onClick: onClose }, t("取消")))
    },
    /* @__PURE__ */ import_react2.default.createElement("div", { className: "om-cb", style: { paddingTop: 20 } }, /* @__PURE__ */ import_react2.default.createElement("p", { className: "om-confirm-text" }, text))
  );
}

// src/client/rpc-client.mjs
var methods = /* @__PURE__ */ new Set(["read", "list", "get", "search", "sync", "send", "mark", "move", "trash", "attachment", "accounts", "folders"]);
function createApi(connection, namespace = RPC_NAMESPACE) {
  return {
    async call(method, payload = {}, signal) {
      if (!methods.has(method)) throw Error("不支持此接口");
      const result = await connection.rpc.call("/api", namespace + "/" + method, payload, signal);
      if (method === "read" && result?.ok && result.value?.runtime?.protocol !== PROTOCOL_VERSION) {
        throw Object.assign(Error("邮件插件前后端协议不一致，请在插件管理中重新加载插件"), { code: "plugin-version-mismatch" });
      }
      if (result?.ok !== true) {
        const e = new Error(result?.error?.message || "请求失败");
        e.code = result?.error?.code || "invalid-response";
        e.details = result?.error?.details || {};
        throw e;
      }
      return result.value;
    }
  };
}

// src/client/locale.mjs
var zh = Object.freeze({
  ...mailDictionaries.zh,
  "连接方式": "连接方式",
  "自动": "自动",
  "直连": "直连",
  "指定代理": "指定代理",
  "代理地址": "代理地址",
  "测试连接": "测试连接",
  "先授权后可测试连接": "先授权后可测试连接",
  "自动模式：QQ 直连；Google 和 Outlook 跟随系统代理": "自动模式：QQ 直连；Google 和 Outlook 跟随系统代理",
  "插件直接连接邮件服务器": "插件直接连接邮件服务器",
  "支持 HTTP、HTTPS 和 SOCKS5 代理": "支持 HTTP、HTTPS 和 SOCKS5 代理",
  "请填写有效的 HTTP 或 SOCKS5 代理地址": "请填写有效的 HTTP 或 SOCKS5 代理地址",
  "账号已保存，但邮箱连接失败，请打开账号查看详情": "账号已保存，但邮箱连接失败，请打开账号查看详情",
  "正在取消…": "正在取消…",
  "无法取消授权，请重试": "无法取消授权，请重试",
  "连接失败，请查看各项结果": "连接失败，请查看各项结果",
  "连接超时，请检查网络、代理和服务器端口": "连接超时，请检查网络、代理和服务器端口",
  "连接被拒绝，请检查服务器端口或代理是否运行": "连接被拒绝，请检查服务器端口或代理是否运行",
  "系统仅配置了自动代理脚本，请选择指定代理并填写地址": "系统仅配置了自动代理脚本，请选择指定代理并填写地址",
  "请检查插件中的客户端 ID 配置": "请检查插件中的客户端 ID 配置",
  "登录等待超时，请重新授权": "登录等待超时，请重新授权",
  "本地授权端口被占用，请关闭其他授权窗口后重试": "本地授权端口被占用，请关闭其他授权窗口后重试",
  "授权已失效，请重新授权": "授权已失效，请重新授权",
  "网络连接": "网络连接",
  "邮箱授权": "邮箱授权",
  "打开登录页面": "打开登录页面",
  "接收登录结果": "接收登录结果",
  "获取授权": "获取授权",
  "验证授权": "验证授权",
  "接收邮件": "接收邮件",
  "发送邮件": "发送邮件",
  "代理连接": "代理连接",
  "通过": "通过",
  "未通过": "未通过",
  "title": "OLDA 邮件",
  "上次同步": "上次同步",
  "立即同步": "立即同步",
  "个邮箱收件异常": "个邮箱收件异常",
  "去处理": "去处理",
  "知道了": "知道了",
  "常用文件夹": "常用文件夹",
  "所有收件箱": "所有收件箱",
  "所有发件箱": "所有发件箱",
  "邮箱列表": "邮箱列表",
  "添加账号": "添加账号",
  "同步全部账号": "同步全部账号",
  "收件箱": "收件箱",
  "发件箱": "发件箱",
  "分类栏管理": "分类栏管理",
  "编辑账号": "编辑账号",
  "删除账号": "删除账号",
  "邮件全文仅缓存在本机存储域": "邮件全文仅缓存在本机存储域",
  "已读 / 星标均为本地状态，不回写服务器": "已读 / 星标均为本地状态，不回写服务器",
  "正常": "正常",
  "同步中": "同步中",
  "同步失败": "同步失败",
  "未激活": "未激活",
  "搜索本地邮件缓存（主题/发件人/正文）…": "搜索本地邮件缓存（主题/发件人/正文）…",
  "写信": "写信",
  "只看未读": "只看未读",
  "已加星标": "已加星标",
  "有附件": "有附件",
  "上一页": "上一页",
  "下一页": "下一页",
  "共": "共",
  "封": "封",
  "没有符合条件的邮件": "没有符合条件的邮件",
  "试试清除搜索或筛选条件": "试试清除搜索或筛选条件",
  "还没有邮箱账号": "还没有邮箱账号",
  "添加 QQ / 163 / Outlook 等常用邮箱，邮件全文只缓存在本机": "添加 QQ / 163 / Outlook 等常用邮箱，邮件全文只缓存在本机",
  "选择一封邮件开始阅读": "选择一封邮件开始阅读",
  '本地缓存读取 · 插件对服务器只有"读"和"发信"两个动作': '本地缓存读取 · 插件对服务器只有"读"和"发信"两个动作',
  "回复": "回复",
  "转发": "转发",
  "标记未读": "标记未读",
  "标记已读": "标记已读",
  "加星标": "加星标",
  "取消星标": "取消星标",
  "删除": "删除",
  "二期": "二期",
  "二期提供": "二期提供",
  "个附件（一期仅元信息，下载二期提供）": "个附件（一期仅元信息，下载二期提供）",
  "发给": "发给",
  "来源": "来源",
  "写邮件": "写邮件",
  "回复邮件": "回复邮件",
  "转发邮件": "转发邮件",
  "发件账号": "发件账号",
  "收件人": "收件人",
  "主题": "主题",
  "正文": "正文",
  "请输入主题": "请输入主题",
  "发送": "发送",
  "发送中…": "发送中…",
  "取消": "取消",
  "SMTP 发送 · 成功写入本地发件箱 · 失败保留已填内容并提示错误": "SMTP 发送 · 成功写入本地发件箱 · 失败保留已填内容并提示错误",
  "请填写收件人和主题": "请填写收件人和主题",
  "已通过 SMTP 发送，并写入本地发件箱缓存": "已通过 SMTP 发送，并写入本地发件箱缓存",
  "发送失败": "发送失败",
  "添加邮箱账号": "添加邮箱账号",
  "邮箱地址": "邮箱地址",
  "显示名": "显示名",
  "授权码": "授权码",
  "邮箱授权码（非登录密码）": "邮箱授权码（非登录密码）",
  "进阶：改用环境变量（secretEnv）": "进阶：改用环境变量（secretEnv）",
  "环境变量": "环境变量",
  "代理（可选）": "代理（可选）",
  "留空 = 直连；如 socks5://127.0.0.1:7890": "留空 = 直连；如 socks5://127.0.0.1:7890",
  "签名档": "签名档",
  "已读回写": "已读回写",
  "开启后标记已读/星标回写服务器（默认关）": "开启后标记已读/星标回写服务器（默认关）",
  "验证并保存": "验证并保存",
  "正在以 IMAP / SMTP 试连验证…": "正在以 IMAP / SMTP 试连验证…",
  "验证通过，授权码已加密保存（AES-256-GCM，机器绑定密钥）": "验证通过，授权码已加密保存（AES-256-GCM，机器绑定密钥）",
  "保存前试连验证；授权码加密后写入本地存储域，密钥由本机派生，密文拷到其他电脑无法解开": "保存前试连验证；授权码加密后写入本地存储域，密钥由本机派生，密文拷到其他电脑无法解开",
  "已识别邮箱服务商，自动填入服务器": "已识别邮箱服务商，自动填入服务器",
  "账号已更新": "账号已更新",
  "账号已添加（自带默认分类栏模板），开始首次同步": "账号已添加（自带默认分类栏模板），开始首次同步",
  "使用 Google 登录": "使用 Google 登录",
  "使用 Microsoft 登录": "使用 Microsoft 登录",
  "二期：OAuth2 一键授权": "二期：OAuth2 一键授权",
  "新建分类栏": "新建分类栏",
  "从已有邮件创建栏": "从已有邮件创建栏",
  "编辑规则": "编辑规则",
  "删除该栏": "删除该栏",
  "命中": "命中",
  "未读": "未读",
  "该账号还没有分类栏": "该账号还没有分类栏",
  "编辑分类栏规则": "编辑分类栏规则",
  "栏名称": "栏名称",
  '条件（一行一个；行与行之间是"且"，关键词数组内是"或"）': '条件（一行一个；行与行之间是"且"，关键词数组内是"或"）',
  "添加条件行": "添加条件行",
  "发件人": "发件人",
  "包含": "包含",
  "不包含": "不包含",
  "附件": "附件",
  "关键词": "关键词",
  "保存并重新归类": "保存并重新归类",
  "保存后对该账号已缓存邮件立即重新归类；分类栏是只读虚拟视图，不移动服务器邮件": "保存后对该账号已缓存邮件立即重新归类；分类栏是只读虚拟视图，不移动服务器邮件",
  "当前规则命中该账号": "当前规则命中该账号",
  "封缓存邮件": "封缓存邮件",
  "已保存并重新归类": "已保存并重新归类",
  "已删除分类栏": "已删除分类栏",
  "确认": "确认",
  "确定删除分类栏": "确定删除分类栏",
  "仅删除规则与归栏标签，邮件本身不受影响": "仅删除规则与归栏标签，邮件本身不受影响",
  "确定删除账号": "确定删除账号",
  "将同时清除该账号的本地邮件缓存、分类栏规则与加密授权码，不影响服务器上的邮件": "将同时清除该账号的本地邮件缓存、分类栏规则与加密授权码，不影响服务器上的邮件",
  "已删除账号并清除本地缓存": "已删除账号并清除本地缓存",
  "同步完成": "同步完成",
  "已标记为已读（仅本地缓存）": "已标记为已读（仅本地缓存）",
  "已标记为未读（仅本地缓存）": "已标记为未读（仅本地缓存）",
  "已选": "已选",
  "移动到…": "移动到…",
  "删除 / 移动邮件为二期能力": "删除 / 移动邮件为二期能力",
  "已定位到异常账号": "已定位到异常账号",
  "该账号未激活": "该账号未激活",
  "批量操作": "批量操作",
  "加载中…": "加载中…",
  /* ---- v0.2.0 新增 ---- */
  "按账号独立": "按账号独立",
  "待完善账号": "待完善账号",
  "去补全": "去补全",
  "删除只进已删除文件夹，不做彻底删除": "删除只进已删除文件夹，不做彻底删除",
  "本地缓存读取 · 删除只进已删除文件夹": "本地缓存读取 · 删除只进已删除文件夹",
  "已移入已删除文件夹": "已移入已删除文件夹",
  "已移动": "已移动",
  "已删除": "已删除",
  "搜索": "搜索",
  "清除": "清除",
  "个附件": "个附件",
  "正在下载": "正在下载",
  "下载失败": "下载失败",
  "附件已下载": "附件已下载",
  "大文件": "大文件",
  "原始邮件": "原始邮件",
  "处理中…": "处理中…",
  "授权并添加": "授权并添加",
  "将通过 Google 账号授权，无需填写服务器信息与授权码": "将通过 Google 账号授权，无需填写服务器信息与授权码",
  "将通过 Microsoft 账号授权，无需填写服务器信息与授权码": "将通过 Microsoft 账号授权，无需填写服务器信息与授权码",
  "已按店铺绑定通知预填，授权一步即完成": "已按店铺绑定通知预填，授权一步即完成",
  "手动配置服务器": "手动配置服务器",
  "返回 OAuth 授权模式": "返回 OAuth 授权模式",
  "OAuth 授权账号，无需授权码": "OAuth 授权账号，无需授权码",
  "重新授权": "重新授权",
  "请填写正确的邮箱地址": "请填写正确的邮箱地址",
  "请填写环境变量名": "请填写环境变量名",
  "请填写授权码": "请填写授权码",
  "写信/回复时自动追加在正文末尾": "写信/回复时自动追加在正文末尾",
  "允许 agent 访问": "允许 agent 访问",
  "关闭后 agent 工具完全看不到该账号（默认开）": "关闭后 agent 工具完全看不到该账号（默认开）",
  "授权成功，账号已添加，开始首次同步": "授权成功，账号已添加，开始首次同步",
  "正在等待浏览器完成授权…": "正在等待浏览器完成授权…",
  "粘贴本机文件绝对路径后回车添加（总量 ≤25MB）": "粘贴本机文件绝对路径后回车添加（总量 ≤25MB）",
  "确定删除所选": "确定删除所选",
  "封邮件": "封邮件",
  "邮件将移入「已删除」文件夹，不会彻底删除": "邮件将移入「已删除」文件夹，不会彻底删除",
  "确定删除该邮件": "确定删除该邮件",
  "已标记为已读": "已标记为已读",
  "已标记为未读": "已标记为未读"
});
var en = Object.freeze({
  ...mailDictionaries.en,
  "连接方式": "Connection",
  "自动": "Automatic",
  "直连": "Direct",
  "指定代理": "Custom proxy",
  "代理地址": "Proxy URL",
  "测试连接": "Test connection",
  "先授权后可测试连接": "Authorize first, then test the connection",
  "自动模式：QQ 直连；Google 和 Outlook 跟随系统代理": "Automatic: QQ connects directly; Google and Outlook follow the system proxy",
  "插件直接连接邮件服务器": "The plugin connects directly to the mail server",
  "支持 HTTP、HTTPS 和 SOCKS5 代理": "Supports HTTP, HTTPS and SOCKS5 proxies",
  "请填写有效的 HTTP 或 SOCKS5 代理地址": "Enter a valid HTTP or SOCKS5 proxy URL",
  "账号已保存，但邮箱连接失败，请打开账号查看详情": "Account saved, but mail connection failed. Open the account for details",
  "正在取消…": "Cancelling…",
  "无法取消授权，请重试": "Could not cancel authorization; please retry",
  "连接失败，请查看各项结果": "Connection failed; review the results below",
  "连接超时，请检查网络、代理和服务器端口": "Connection timed out; check the network, proxy and server port",
  "连接被拒绝，请检查服务器端口或代理是否运行": "Connection refused; check the server port and whether the proxy is running",
  "系统仅配置了自动代理脚本，请选择指定代理并填写地址": "Only an automatic proxy script is configured; select a custom proxy and enter its URL",
  "请检查插件中的客户端 ID 配置": "Check the client ID in the plugin configuration",
  "登录等待超时，请重新授权": "Sign-in timed out; authorize again",
  "本地授权端口被占用，请关闭其他授权窗口后重试": "The local authorization port is in use; close other authorization windows and retry",
  "授权已失效，请重新授权": "Authorization expired; authorize again",
  "网络连接": "Network connection",
  "邮箱授权": "Mail authorization",
  "打开登录页面": "Open sign-in page",
  "接收登录结果": "Receive sign-in result",
  "获取授权": "Get authorization",
  "验证授权": "Check credentials",
  "接收邮件": "Receive mail",
  "发送邮件": "Send mail",
  "代理连接": "Via proxy",
  "通过": "Passed",
  "未通过": "Failed",
  "title": "OLDA Mail",
  "上次同步": "Last sync",
  "立即同步": "Sync now",
  "个邮箱收件异常": "account(s) failed to sync",
  "去处理": "Handle",
  "知道了": "Dismiss",
  "常用文件夹": "Common folders",
  "所有收件箱": "All inboxes",
  "所有发件箱": "All sent",
  "邮箱列表": "Accounts",
  "添加账号": "Add account",
  "同步全部账号": "Sync all",
  "收件箱": "Inbox",
  "发件箱": "Sent",
  "分类栏管理": "Smart folders",
  "编辑账号": "Edit account",
  "删除账号": "Delete account",
  "邮件全文仅缓存在本机存储域": "Full messages are cached only on this machine",
  "已读 / 星标均为本地状态，不回写服务器": "Read/star states are local only, never written back",
  "正常": "OK",
  "同步中": "Syncing",
  "同步失败": "Sync failed",
  "未激活": "Inactive",
  "搜索本地邮件缓存（主题/发件人/正文）…": "Search local mail cache…",
  "写信": "Compose",
  "只看未读": "Unread",
  "已加星标": "Starred",
  "有附件": "Has attachment",
  "上一页": "Prev",
  "下一页": "Next",
  "共": "Total",
  "封": "",
  "没有符合条件的邮件": "No matching messages",
  "试试清除搜索或筛选条件": "Try clearing search or filters",
  "还没有邮箱账号": "No mail accounts yet",
  "添加 QQ / 163 / Outlook 等常用邮箱，邮件全文只缓存在本机": "Add QQ / 163 / Outlook etc.; messages are cached only on this machine",
  "选择一封邮件开始阅读": "Select a message to read",
  '本地缓存读取 · 插件对服务器只有"读"和"发信"两个动作': "Read from local cache · the plugin only reads from and sends to the server",
  "回复": "Reply",
  "转发": "Forward",
  "标记未读": "Mark unread",
  "标记已读": "Mark read",
  "加星标": "Star",
  "取消星标": "Unstar",
  "删除": "Delete",
  "二期": "Phase 2",
  "二期提供": "Coming in phase 2",
  "个附件（一期仅元信息，下载二期提供）": "attachment(s) (metadata only in phase 1)",
  "发给": "To",
  "来源": "From account",
  "写邮件": "New message",
  "回复邮件": "Reply",
  "转发邮件": "Forward",
  "发件账号": "From",
  "收件人": "To",
  "主题": "Subject",
  "正文": "Body",
  "请输入主题": "Subject",
  "发送": "Send",
  "发送中…": "Sending…",
  "取消": "Cancel",
  "SMTP 发送 · 成功写入本地发件箱 · 失败保留已填内容并提示错误": "Sent via SMTP · saved to local sent cache · content kept on failure",
  "请填写收件人和主题": "Recipient and subject are required",
  "已通过 SMTP 发送，并写入本地发件箱缓存": "Sent via SMTP and cached in local sent folder",
  "发送失败": "Send failed",
  "添加邮箱账号": "Add mail account",
  "邮箱地址": "Email address",
  "显示名": "Display name",
  "授权码": "Auth code",
  "邮箱授权码（非登录密码）": "Mailbox auth code (not login password)",
  "进阶：改用环境变量（secretEnv）": "Advanced: use environment variable (secretEnv)",
  "环境变量": "Env variable",
  "代理（可选）": "Proxy (optional)",
  "留空 = 直连；如 socks5://127.0.0.1:7890": "Empty = direct; e.g. socks5://127.0.0.1:7890",
  "签名档": "Signature",
  "已读回写": "Write-back read",
  "开启后标记已读/星标回写服务器（默认关）": "When on, read/star marks write back to server (default off)",
  "验证并保存": "Verify & save",
  "正在以 IMAP / SMTP 试连验证…": "Verifying via IMAP / SMTP…",
  "验证通过，授权码已加密保存（AES-256-GCM，机器绑定密钥）": "Verified. Auth code encrypted (AES-256-GCM, machine-bound key)",
  "保存前试连验证；授权码加密后写入本地存储域，密钥由本机派生，密文拷到其他电脑无法解开": "Verified before save; auth code encrypted locally with a machine-derived key",
  "已识别邮箱服务商，自动填入服务器": "Provider recognized, servers filled",
  "账号已更新": "Account updated",
  "账号已添加（自带默认分类栏模板），开始首次同步": "Account added (with default smart folder template), first sync started",
  "使用 Google 登录": "Sign in with Google",
  "使用 Microsoft 登录": "Sign in with Microsoft",
  "二期：OAuth2 一键授权": "Phase 2: one-click OAuth2",
  "新建分类栏": "New smart folder",
  "从已有邮件创建栏": "Create from message",
  "编辑规则": "Edit rule",
  "删除该栏": "Delete folder",
  "命中": "hits",
  "未读": "unread",
  "该账号还没有分类栏": "No smart folders for this account",
  "编辑分类栏规则": "Edit smart folder rule",
  "栏名称": "Folder name",
  '条件（一行一个；行与行之间是"且"，关键词数组内是"或"）': "Conditions (one per row; rows are ANDed, keywords ORed)",
  "添加条件行": "Add condition",
  "发件人": "Sender",
  "包含": "contains",
  "不包含": "excludes",
  "附件": "Attachment",
  "关键词": "Keywords",
  "保存并重新归类": "Save & re-tag",
  "保存后对该账号已缓存邮件立即重新归类；分类栏是只读虚拟视图，不移动服务器邮件": "Cached messages are re-tagged immediately on save; smart folders are read-only views",
  "当前规则命中该账号": "Rule currently matches",
  "封缓存邮件": "cached messages",
  "已保存并重新归类": "Saved and re-tagged",
  "已删除分类栏": "Smart folder deleted",
  "确认": "Confirm",
  "确定删除分类栏": "Delete smart folder",
  "仅删除规则与归栏标签，邮件本身不受影响": "Only the rule and tags are removed; messages are untouched",
  "确定删除账号": "Delete account",
  "将同时清除该账号的本地邮件缓存、分类栏规则与加密授权码，不影响服务器上的邮件": "Local cache, rules and encrypted secret are removed; server mail is untouched",
  "已删除账号并清除本地缓存": "Account deleted and local cache cleared",
  "同步完成": "Sync finished",
  "已标记为已读（仅本地缓存）": "Marked read (local cache only)",
  "已标记为未读（仅本地缓存）": "Marked unread (local cache only)",
  "已选": "Selected",
  "移动到…": "Move to…",
  "删除 / 移动邮件为二期能力": "Delete/move is a phase-2 capability",
  "已定位到异常账号": "Located the failing account",
  "该账号未激活": "Account inactive",
  "批量操作": "Batch actions",
  "加载中…": "Loading…",
  /* ---- v0.2.0 additions ---- */
  "按账号独立": "Per account",
  "待完善账号": "Accounts to complete",
  "去补全": "Complete",
  "删除只进已删除文件夹，不做彻底删除": "Delete moves to Trash only, never permanent",
  "本地缓存读取 · 删除只进已删除文件夹": "Read from local cache · delete moves to Trash only",
  "已移入已删除文件夹": "Moved to Trash",
  "已移动": "Moved",
  "已删除": "Trash",
  "搜索": "Search",
  "清除": "Clear",
  "个附件": "attachment(s)",
  "正在下载": "Downloading",
  "下载失败": "Download failed",
  "附件已下载": "Attachment saved",
  "大文件": "Large file",
  "原始邮件": "Original message",
  "处理中…": "Working…",
  "授权并添加": "Authorize & add",
  "将通过 Google 账号授权，无需填写服务器信息与授权码": "Authorize with your Google account; no server settings or auth code needed",
  "将通过 Microsoft 账号授权，无需填写服务器信息与授权码": "Authorize with your Microsoft account; no server settings or auth code needed",
  "已按店铺绑定通知预填，授权一步即完成": "Prefilled from the store binding notice; one authorization to finish",
  "手动配置服务器": "Configure servers manually",
  "返回 OAuth 授权模式": "Back to OAuth mode",
  "OAuth 授权账号，无需授权码": "OAuth-authorized account, no auth code needed",
  "重新授权": "Re-authorize",
  "请填写正确的邮箱地址": "Please enter a valid email address",
  "请填写环境变量名": "Please enter the env variable name",
  "请填写授权码": "Please enter the auth code",
  "写信/回复时自动追加在正文末尾": "Appended automatically when composing or replying",
  "允许 agent 访问": "Allow agent access",
  "关闭后 agent 工具完全看不到该账号（默认开）": "When off, agent tools cannot see this account at all (default on)",
  "授权成功，账号已添加，开始首次同步": "Authorized. Account added, first sync started",
  "正在等待浏览器完成授权…": "Waiting for authorization in the browser…",
  "粘贴本机文件绝对路径后回车添加（总量 ≤25MB）": "Paste an absolute file path and press Enter (total ≤25MB)",
  "确定删除所选": "Delete the selected",
  "封邮件": "message(s)",
  "邮件将移入「已删除」文件夹，不会彻底删除": "Messages go to the Trash folder; never permanently deleted",
  "确定删除该邮件": "Delete this message",
  "已标记为已读": "Marked as read",
  "已标记为未读": "Marked as unread"
});
var localeDictionaries = Object.freeze({ zh, en });
function createTranslator(bound) {
  return (label, params) => {
    if (typeof label !== "string") return label;
    const translated = bound(label);
    let text = typeof translated === "string" && translated !== label ? translated : zh[label] || label;
    if (params) for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
    return text;
  };
}
function localeFace(service) {
  return { subscribe: (listener) => service.subscribe(listener), getSnapshot: () => service.getSnapshot() };
}

// src/client/entry.jsx
var inject = ["slots", "locale", "connection", "layout"];
function apply(ctx) {
  const namespace = "olda.mail";
  const panel = "olda-mail";
  ctx.effect(() => ctx.locale.register(namespace, localeDictionaries), "OLDA-mail: locale");
  const bound = ctx.locale.bind(namespace);
  const t = createTranslator(bound);
  const face = localeFace(ctx.locale);
  const api = createApi(ctx.connection, RPC_NAMESPACE);
  function Main() {
    import_react3.default.useSyncExternalStore(face.subscribe, face.getSnapshot, face.getSnapshot);
    return /* @__PURE__ */ import_react3.default.createElement(MailPage, { api, t });
  }
  function Icon({ size = 20 }) {
    const [count, setCount] = (0, import_react3.useState)(0);
    (0, import_react3.useEffect)(() => {
      let stop = false;
      const tick = async () => {
        try {
          const snap = await api.call("read");
          if (!stop) setCount(snap.newSinceAck || 0);
        } catch {
        }
      };
      tick();
      const timer = setInterval(tick, 15e3);
      return () => {
        stop = true;
        clearInterval(timer);
      };
    }, []);
    return /* @__PURE__ */ import_react3.default.createElement("span", { style: { position: "relative", display: "inline-flex" } }, /* @__PURE__ */ import_react3.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" }, /* @__PURE__ */ import_react3.default.createElement("rect", { x: "3", y: "5", width: "18", height: "14", rx: "2.5" }), /* @__PURE__ */ import_react3.default.createElement("path", { d: "m3.5 7 8.5 6.5L20.5 7" })), count > 0 && /* @__PURE__ */ import_react3.default.createElement("span", { style: {
      position: "absolute",
      top: -6,
      right: -8,
      minWidth: 14,
      height: 14,
      padding: "0 3px",
      borderRadius: 7,
      background: "#c96f4a",
      color: "#fff",
      fontSize: 9,
      fontWeight: 700,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      lineHeight: 1
    } }, count > 99 ? "99+" : count));
  }
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", id: panel, key: panel, locale: namespace }, Main));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: panel, order: 41, locale: namespace, label: () => bound("title") }, Icon));
}
return module.exports; }});
