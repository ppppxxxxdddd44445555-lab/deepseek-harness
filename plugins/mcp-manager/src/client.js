window.__ModuleLoader__.load({id:"@orld/dsh-mcp-manager",factory(require){const module={exports:{}};const exports=module.exports;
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

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react6 = __toESM(require("react"), 1);

// src/client/locales.js
var zh = {
  commandResult: "MCP \u547D\u4EE4\u7ED3\u679C",
  title: "\u8FDE\u63A5\u5668",
  subtitle: "\u5C06 MCP \u670D\u52A1\u63A5\u5165\u4F60\u7684\u5DE5\u4F5C\u6D41",
  add: "\u6DFB\u52A0 MCP",
  search: "\u641C\u7D22\u540D\u79F0\u6216\u670D\u52A1 ID\u2026",
  refresh: "\u5237\u65B0",
  total: "\u6211\u7684 MCP",
  enabled: "\u5DF2\u542F\u7528",
  disabled: "\u5DF2\u505C\u7528",
  empty: "\u8FD8\u6CA1\u6709\u8FDE\u63A5\u5668",
  emptyHint: "\u6DFB\u52A0\u4E00\u4E2A MCP \u670D\u52A1\uFF0C\u7136\u540E\u5728\u4F1A\u8BDD\u4E2D\u7528 /mcp \u9009\u62E9\u5B83\u3002",
  noResults: "\u6CA1\u6709\u5339\u914D\u7684\u670D\u52A1",
  statusHint: "\u542F\u7528\u8868\u793A\u53EF\u4F9B\u9009\u62E9\uFF1B\u53EA\u6709\u5F53\u524D\u4F1A\u8BDD\u9009\u4E2D\u7684\u670D\u52A1\u624D\u4F1A\u63A5\u5165 Agent\u3002",
  test: "\u6D4B\u8BD5\u8FDE\u63A5",
  cancelTest: "\u53D6\u6D88\u6D4B\u8BD5",
  testing: "\u6B63\u5728\u8FDE\u63A5\u4E0E\u53D1\u73B0\u5DE5\u5177\u2026",
  untested: "\u5C1A\u672A\u6D4B\u8BD5",
  testOK: "\u6700\u8FD1\u6D4B\u8BD5\u6210\u529F",
  testError: "\u6700\u8FD1\u6D4B\u8BD5\u5931\u8D25",
  testHint: "\u663E\u793A\u672C\u6B21\u542F\u52A8\u540E\u7684\u6700\u8FD1\u6D4B\u8BD5\u7ED3\u679C\uFF0C\u4E0D\u4EE3\u8868\u6301\u7EED\u5728\u7EBF\u72B6\u6001\u3002",
  tools: "\u5DE5\u5177",
  details: "\u67E5\u770B\u5DE5\u5177",
  edit: "\u7F16\u8F91",
  remove: "\u5220\u9664",
  deleteTitle: "\u5220\u9664 MCP \u670D\u52A1",
  deleteHint: "\u5220\u9664\u540E\u4F1A\u64A4\u9500\u6240\u6709\u4F1A\u8BDD\u4E2D\u5BF9\u8BE5\u670D\u52A1\u7684\u9009\u62E9\uFF0C\u5E76\u79FB\u9664\u5B83\u7684\u5DF2\u4FDD\u5B58\u51ED\u8BC1\u3002",
  cancel: "\u53D6\u6D88",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  close: "\u5173\u95ED",
  save: "\u4FDD\u5B58",
  saving: "\u6B63\u5728\u4FDD\u5B58\u2026",
  name: "\u663E\u793A\u540D\u79F0",
  id: "\u670D\u52A1 ID",
  idHint: "\u5C0F\u5199\u5B57\u6BCD\u5F00\u5934\uFF0C\u6700\u591A 24 \u4F4D\uFF1B\u521B\u5EFA\u540E\u4FDD\u6301\u4E0D\u53D8\u3002",
  transport: "\u8FDE\u63A5\u65B9\u5F0F",
  http: "\u8FDC\u7A0B \xB7 Streamable HTTP",
  stdio: "\u672C\u5730 \xB7 stdio",
  url: "MCP \u5730\u5740",
  command: "\u7A0B\u5E8F\u8DEF\u5F84",
  args: "\u542F\u52A8\u53C2\u6570\uFF08JSON \u6570\u7EC4\uFF09",
  cwd: "\u5DE5\u4F5C\u76EE\u5F55\uFF08\u53EF\u7559\u7A7A\uFF09",
  stdioHint: "\u7A0B\u5E8F\u5FC5\u987B\u5DF2\u5B89\u88C5\u3002\u53C2\u6570\u76F4\u63A5\u4F20\u9012\uFF0C\u4E0D\u7ECF\u8FC7 Shell\uFF1B\u654F\u611F\u53C2\u6570\u8BF7\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\u4F20\u5165\u3002",
  credentials: "\u8BA4\u8BC1\u4E0E\u73AF\u5883\u914D\u7F6E",
  configured: "\u51ED\u8BC1\u5DF2\u8BBE\u7F6E\uFF0C\u4FDD\u5B58\u65F6\u4E0D\u4F1A\u56DE\u663E\u539F\u503C\u3002",
  noneConfigured: "\u672A\u4FDD\u5B58\u51ED\u8BC1",
  keep: "\u4FDD\u7559\u73B0\u6709\u51ED\u8BC1",
  replace: "\u66FF\u6362\u5168\u90E8\u51ED\u8BC1",
  clear: "\u6E05\u7A7A\u51ED\u8BC1",
  token: "Bearer Token\uFF08\u53EF\u9009\uFF09",
  headers: "\u5176\u4ED6\u8BF7\u6C42\u5934\uFF08JSON \u5BF9\u8C61\uFF09",
  env: "\u73AF\u5883\u53D8\u91CF\uFF08JSON \u5BF9\u8C61\uFF09",
  secretHint: "仅保存到 OLDA AI 凭证服务。填写的请求头或环境变量会替换原有整组值。",
  enabledHint: "\u4FDD\u5B58\u540E\u5141\u8BB8\u5728\u4F1A\u8BDD\u4E2D\u9009\u62E9",
  pickTitle: "\u9009\u62E9\u672C\u4F1A\u8BDD\u7684 MCP",
  pickHint: "\u9009\u62E9\u540E\uFF0CAgent \u53EF\u4EE5\u4F7F\u7528\u8FD9\u4E9B\u670D\u52A1\u63D0\u4F9B\u7684\u5DE5\u5177\u3002",
  pickEmpty: "\u6682\u65E0\u5DF2\u542F\u7528\u7684 MCP\uFF0C\u8BF7\u5230\u201C\u8FDE\u63A5\u5668\u201D\u6DFB\u52A0\u6216\u542F\u7528\u3002",
  apply: "\u5E94\u7528\u9009\u62E9",
  applying: "\u6B63\u5728\u63A5\u5165\u2026",
  clearSelection: "\u6E05\u7A7A\u9009\u62E9",
  selectAll: "\u9009\u62E9\u5168\u90E8\u53EF\u7528\u670D\u52A1",
  selected: "\u5DF2\u9009\u62E9",
  noneSelected: "\u672A\u9009\u62E9 MCP",
  pick: "\u9009\u62E9 MCP",
  busy: "\u4EFB\u52A1\u6B63\u5728\u6267\u884C\uFF0C\u8BF7\u7ED3\u675F\u6216\u505C\u6B62\u540E\u518D\u5207\u6362 MCP\u3002",
  manage: "\u7BA1\u7406\u8FDE\u63A5\u5668",
  loading: "\u6B63\u5728\u52A0\u8F7D\u2026",
  failed: "\u65E0\u6CD5\u8FDE\u63A5\u63D2\u4EF6\uFF0C\u8BF7\u786E\u8BA4 Host \u63D2\u4EF6\u5DF2\u542F\u7528\u3002",
  parseError: "\u8BF7\u8F93\u5165\u6709\u6548\u7684 JSON\u3002",
  advancedHint: "\u672C\u5730 stdio \u9700\u8981\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5F00\u542F developerMode\u3002",
  reloadHint: "\u66F4\u6539\u8FDE\u63A5\u5730\u5740\u3001\u8BA4\u8BC1\u6216\u542F\u7528\u72B6\u6001\u540E\uFF0C\u9700\u8981\u5728\u4F1A\u8BDD\u4E2D\u91CD\u65B0\u9009\u62E9\u8BE5\u670D\u52A1\u3002"
};
var en = {
  commandResult: "MCP command result",
  title: "Connectors",
  subtitle: "Connect MCP services to your workflow",
  add: "Add MCP",
  search: "Search name or service ID\u2026",
  refresh: "Refresh",
  total: "My MCPs",
  enabled: "Enabled",
  disabled: "Disabled",
  empty: "No connectors yet",
  emptyHint: "Add an MCP service, then select it in a conversation using /mcp.",
  noResults: "No matching services",
  statusHint: "Enabled services are available for selection. Only selected services are connected to the conversation Agent.",
  test: "Test connection",
  cancelTest: "Cancel test",
  testing: "Connecting and discovering tools\u2026",
  untested: "Not tested",
  testOK: "Last test passed",
  testError: "Last test failed",
  testHint: "Results are from this app launch, not a continuous health check.",
  tools: "tools",
  details: "Tools",
  edit: "Edit",
  remove: "Delete",
  deleteTitle: "Delete MCP service",
  deleteHint: "This removes the service from every conversation and deletes its stored credentials.",
  cancel: "Cancel",
  confirmDelete: "Delete service",
  close: "Close",
  save: "Save",
  saving: "Saving\u2026",
  name: "Display name",
  id: "Service ID",
  idHint: "Start with a lowercase letter; up to 24 characters. Cannot be changed after creation.",
  transport: "Transport",
  http: "Remote \xB7 Streamable HTTP",
  stdio: "Local \xB7 stdio",
  url: "MCP URL",
  command: "Executable path",
  args: "Arguments (JSON array)",
  cwd: "Working directory (optional)",
  stdioHint: "The executable must already be installed. Arguments are passed without a shell; use environment variables for secrets.",
  credentials: "Authentication and environment",
  configured: "Credentials are stored. Existing values are never returned.",
  noneConfigured: "No stored credentials",
  keep: "Keep credentials",
  replace: "Replace all credentials",
  clear: "Clear credentials",
  token: "Bearer token (optional)",
  headers: "Other headers (JSON object)",
  env: "Environment variables (JSON object)",
  secretHint: "Stored in the OLDA AI credential service. Supplied values replace the complete header or environment map.",
  enabledHint: "Available for conversation selection after saving",
  pickTitle: "MCPs for this conversation",
  pickHint: "The Agent can use the tools of the services selected here.",
  pickEmpty: "No enabled MCP services. Add or enable one in Connectors.",
  apply: "Apply selection",
  applying: "Connecting\u2026",
  clearSelection: "Clear selection",
  selectAll: "Select all available",
  selected: "selected",
  noneSelected: "No MCP selected",
  pick: "Select MCP",
  busy: "A task is running. Finish or stop it before changing MCPs.",
  manage: "Manage connectors",
  loading: "Loading\u2026",
  failed: "Cannot reach the plugin. Check that its Host component is enabled.",
  parseError: "Enter valid JSON.",
  advancedHint: "Enable developerMode in the plugin settings to configure local stdio services.",
  reloadHint: "After changing connection details, credentials, or enabled state, select the service again in the conversation."
};

// src/client/feature-locales.js
var featureZh = {
  installed: "\u5DF2\u5B89\u88C5",
  recommended: "\u63A8\u8350",
  importJson: "\u5BFC\u5165 JSON",
  browse: "\u6D4F\u89C8\u63A8\u8350",
  recommendedHint: "\u9009\u62E9\u4E00\u4E2A\u8FDE\u63A5\u5668\uFF0C\u4E86\u89E3\u7528\u9014\u6216\u5FEB\u901F\u914D\u7F6E\u3002",
  recommendedSearch: "\u641C\u7D22\u63A8\u8350\u540D\u79F0\u6216\u7528\u9014\u2026",
  pending: "\u5F85\u63A5\u5165",
  connected: "\u5DF2\u6DFB\u52A0",
  configure: "\u914D\u7F6E",
  connect: "\u8FDE\u63A5",
  pendingHint: "\u63A5\u53E3\u8865\u9F50\u540E\u5F00\u653E\u8FDE\u63A5\u3002\u4F60\u73B0\u5728\u53EF\u4EE5\u67E5\u770B\u4ECB\u7ECD\u548C\u4F7F\u7528\u793A\u4F8B\u3002",
  examples: "\u8BD5\u8BD5\u8FD9\u6837\u7528",
  requirements: "\u8FDE\u63A5\u524D\u51C6\u5907",
  relatedLinks: "\u76F8\u5173\u94FE\u63A5",
  copy: "\u590D\u5236\u793A\u4F8B",
  copied: "\u5DF2\u590D\u5236",
  copyFailed: "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u9009\u62E9\u6587\u5B57\u624B\u52A8\u590D\u5236\u3002",
  about: "\u67E5\u770B\u4ECB\u7ECD",
  viewInstalled: "\u67E5\u770B\u5DF2\u5B89\u88C5",
  manageService: "\u7BA1\u7406",
  saveAndTest: "\u4FDD\u5B58\u5E76\u6D4B\u8BD5",
  connectSuccess: "\u5DF2\u6DFB\u52A0\uFF0C\u8FDE\u63A5\u6D4B\u8BD5\u6210\u529F",
  connectSaved: "\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF0C\u8FDE\u63A5\u6D4B\u8BD5\u5931\u8D25\u3002\u4FEE\u6539\u914D\u7F6E\u540E\u53EF\u4EE5\u91CD\u8BD5\u3002",
  retryTest: "\u91CD\u8BD5\u6D4B\u8BD5",
  editSaved: "\u7F16\u8F91\u5DF2\u4FDD\u5B58\u914D\u7F6E",
  useHint: "\u5728\u4F1A\u8BDD\u4E2D\u6253\u5F00 MCP \u5165\u53E3\uFF0C\u9009\u62E9\u6B64\u670D\u52A1\u540E\u5373\u53EF\u4F7F\u7528\u3002",
  importIntro: "\u7C98\u8D34\u670D\u52A1\u63D0\u4F9B\u7684 JSON\uFF0C\u6216\u9009\u62E9\u914D\u7F6E\u6587\u4EF6\u3002\u652F\u6301 mcpServers\u3001servers \u548C\u5355\u4E2A\u670D\u52A1\u914D\u7F6E\u3002",
  jsonConfig: "JSON \u914D\u7F6E",
  chooseFile: "\u9009\u62E9 JSON \u6587\u4EF6",
  fileTooLarge: "\u6587\u4EF6\u8FC7\u5927\uFF0C\u8BF7\u53EA\u5BFC\u5165 MCP \u914D\u7F6E\u90E8\u5206\u3002",
  fileFailed: "\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u6216\u76F4\u63A5\u7C98\u8D34 JSON\u3002",
  showHttp: "\u586B\u5165 HTTP \u793A\u4F8B",
  showStdio: "\u586B\u5165 stdio \u793A\u4F8B",
  validate: "\u6821\u9A8C\u5E76\u9884\u89C8",
  validating: "\u6B63\u5728\u6821\u9A8C\u2026",
  preview: "\u786E\u8BA4\u5BFC\u5165\u5185\u5BB9",
  importCount: "\u4E2A\u53EF\u5BFC\u5165\u670D\u52A1",
  secretCount: "\u9879\u51ED\u8BC1\u5DF2\u906E\u7F69",
  duplicate: "ID \u5DF2\u5B58\u5728",
  importAction: "\u5BFC\u5165\u65B9\u5F0F",
  skip: "\u8DF3\u8FC7",
  createNew: "\u6DFB\u52A0\u65B0\u670D\u52A1",
  saveAs: "\u53E6\u5B58\u4E3A",
  replaceService: "\u66FF\u6362\u5DF2\u6709\u670D\u52A1",
  replaceWarning: "\u66FF\u6362\u4F1A\u8986\u76D6\u8BE5\u670D\u52A1\u7684\u8FDE\u63A5\u914D\u7F6E\u548C\u6574\u7EC4\u51ED\u8BC1\uFF0C\u5E76\u64A4\u9500\u539F\u4F1A\u8BDD\u4E2D\u7684\u8FDE\u63A5\u3002",
  backEdit: "\u8FD4\u56DE\u4FEE\u6539",
  confirmImport: "\u786E\u8BA4\u5BFC\u5165",
  importing: "\u6B63\u5728\u5BFC\u5165\u2026",
  importResults: "\u5BFC\u5165\u7ED3\u679C",
  imported: "\u5DF2\u5BFC\u5165",
  skipped: "\u5DF2\u8DF3\u8FC7",
  failedItem: "\u5931\u8D25",
  importResultsHint: "\u5BFC\u5165\u53EA\u4FDD\u5B58\u914D\u7F6E\u3002\u8BF7\u5728\u5DF2\u5B89\u88C5\u4E2D\u6D4B\u8BD5\u8FDE\u63A5\uFF0C\u5E76\u5728\u4F1A\u8BDD\u4E2D\u9009\u62E9\u670D\u52A1\u3002",
  noImportable: "\u6CA1\u6709\u53EF\u5BFC\u5165\u7684\u670D\u52A1\uFF0C\u8BF7\u8FD4\u56DE\u4FEE\u6539 JSON\u3002",
  emptyInstalledHint: "\u5BFC\u5165\u4E00\u4EFD MCP \u914D\u7F6E\uFF0C\u6216\u4ECE\u63A8\u8350\u4E2D\u5FEB\u901F\u8FDE\u63A5\u3002",
  helpImport: "JSON \u5BFC\u5165\u5E2E\u52A9",
  clearSearch: "\u6E05\u7A7A\u641C\u7D22",
  recommendedLoading: "\u6B63\u5728\u52A0\u8F7D\u63A8\u8350\u2026",
  configSaved: "\u914D\u7F6E\u5DF2\u4FDD\u5B58",
  changedHint: "\u539F\u914D\u7F6E\u5DF2\u4FDD\u5B58\uFF1B\u7F16\u8F91\u65F6\u4E0D\u4F1A\u56DE\u663E\u51ED\u8BC1\u3002"
};
var featureEn = {
  installed: "Installed",
  recommended: "Recommended",
  importJson: "Import JSON",
  browse: "Browse recommendations",
  recommendedHint: "Explore a connector or configure it directly.",
  recommendedSearch: "Search recommendations\u2026",
  pending: "Coming soon",
  connected: "Added",
  configure: "Configure",
  connect: "Connect",
  pendingHint: "Connection will be available when integration is ready. Browse the introduction and examples.",
  examples: "Try these prompts",
  requirements: "Before connecting",
  relatedLinks: "Related links",
  copy: "Copy example",
  copied: "Copied",
  copyFailed: "Copy failed. Select and copy the text manually.",
  about: "About",
  viewInstalled: "View installed",
  manageService: "Manage",
  saveAndTest: "Save and test",
  connectSuccess: "Added and connection test passed",
  connectSaved: "Saved, but the connection test failed. Edit the saved configuration to retry.",
  retryTest: "Retry test",
  editSaved: "Edit saved configuration",
  useHint: "Select this service in your conversation\u2019s MCP menu to use it.",
  importIntro: "Paste the JSON supplied by the service or select a file. Supports mcpServers, servers, and a single service.",
  jsonConfig: "JSON configuration",
  chooseFile: "Select JSON file",
  fileTooLarge: "File too large. Import only the MCP configuration.",
  fileFailed: "Could not read this file. Try again or paste the JSON.",
  showHttp: "Use HTTP example",
  showStdio: "Use stdio example",
  validate: "Validate and preview",
  validating: "Validating\u2026",
  preview: "Review import",
  importCount: "importable services",
  secretCount: "masked credential entries",
  duplicate: "Existing ID",
  importAction: "Import action",
  skip: "Skip",
  createNew: "Add new service",
  saveAs: "Save as new",
  replaceService: "Replace existing service",
  replaceWarning: "Replacement overwrites connection settings and credentials and revokes the existing conversation connections.",
  backEdit: "Edit JSON",
  confirmImport: "Import selected",
  importing: "Importing\u2026",
  importResults: "Import results",
  imported: "Imported",
  skipped: "Skipped",
  failedItem: "Failed",
  importResultsHint: "Import saves configuration. Test the connection in Installed, then select it in a conversation.",
  noImportable: "No services can be imported. Edit the JSON and try again.",
  emptyInstalledHint: "Import MCP configuration or choose a recommended connector.",
  helpImport: "JSON import help",
  clearSearch: "Clear search",
  recommendedLoading: "Loading recommendations\u2026",
  configSaved: "Configuration saved",
  changedHint: "The configuration is saved. Existing credentials are never returned."
};

// src/client/ui.jsx
var import_react = __toESM(require("react"), 1);
function Plug({ size = 22 }) {
  return import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", "aria-hidden": "true" }, import_react.default.createElement("path", { d: "M8 3v5m8-5v5M6 8h12v4a6 6 0 0 1-12 0zm6 10v3" }));
}
function ErrorMessage({ error }) {
  return error ? import_react.default.createElement("div", { className: "om-error", role: "alert" }, error) : null;
}
function Button({ children, primary, ...props }) {
  return import_react.default.createElement("button", { type: "button", className: `om-btn${primary ? " om-primary" : ""}`, ...props }, children);
}
function Modal({ title, close, children, t, wide = false }) {
  const ref = (0, import_react.useRef)(null);
  (0, import_react.useLayoutEffect)(() => {
    const before = document.activeElement;
    ref.current?.focus();
    return () => before?.isConnected && before.focus?.();
  }, []);
  (0, import_react.useLayoutEffect)(() => {
    if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus();
  });
  function keyboard(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
    if (e.key !== "Tab") return;
    const focusable = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled):not([hidden]),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter((el) => el.getClientRects().length);
    const first = focusable[0], last = focusable.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  }
  return import_react.default.createElement("div", { className: "om om-backdrop" }, import_react.default.createElement("section", { className: `om-modal${wide ? " om-modal-wide" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": title, tabIndex: -1, ref, onKeyDown: keyboard }, import_react.default.createElement("header", null, import_react.default.createElement("div", { className: "om-mark" }, import_react.default.createElement(Plug, null)), import_react.default.createElement("h2", null, title), import_react.default.createElement("button", { type: "button", className: "om-close", "aria-label": t("close"), onClick: close }, "\xD7")), children));
}
function Editor({ original, developerMode, api, close, changed, t }) {
  const [form, setForm] = (0, import_react.useState)(original ? { ...original, args: JSON.stringify(original.args ?? []) } : { id: "", name: "", enabled: true, transport: "streamable-http", url: "", command: "", cwd: "", args: "[]" });
  const [mode, setMode] = (0, import_react.useState)(original ? "keep" : "replace");
  const [token, setToken] = (0, import_react.useState)("");
  const [secret, setSecret] = (0, import_react.useState)("{}");
  const [busy, setBusy] = (0, import_react.useState)(false), [error, setError] = (0, import_react.useState)("");
  const field = (key) => ({ value: form[key] ?? "", onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  async function save(e) {
    e.preventDefault();
    setError("");
    let payload;
    try {
      payload = { create: !original, expectedVersion: original?.version, server: { ...form, args: form.transport === "stdio" ? JSON.parse(form.args) : [] } };
      if (mode === "replace") {
        payload.secrets = JSON.parse(secret);
        if (!payload.secrets || typeof payload.secrets !== "object" || Array.isArray(payload.secrets)) throw Error();
        if (token && form.transport !== "stdio") {
          for (const k of Object.keys(payload.secrets)) if (k.toLowerCase() === "authorization") delete payload.secrets[k];
          payload.secrets.Authorization = `Bearer ${token}`;
        }
      } else if (mode === "clear") payload.clearSecrets = true;
    } catch {
      setError(t("parseError"));
      return;
    }
    setBusy(true);
    try {
      await api("save", payload);
      setToken("");
      setSecret("{}");
      changed();
      close();
    } catch (e2) {
      setError(e2.message);
    } finally {
      setBusy(false);
    }
  }
  return import_react.default.createElement(Modal, { title: t(original ? "edit" : "add"), close: () => !busy && close(), t }, import_react.default.createElement("form", { onSubmit: save }, import_react.default.createElement("div", { className: "om-modal-body om-form" }, import_react.default.createElement(ErrorMessage, { error }), import_react.default.createElement("div", { className: "om-columns" }, import_react.default.createElement("label", null, t("name"), import_react.default.createElement("input", { autoComplete: "off", required: true, maxLength: 100, ...field("name") })), import_react.default.createElement("label", null, t("id"), import_react.default.createElement("input", { autoComplete: "off", required: true, pattern: "[a-z][a-z0-9_\\-]{0,23}", disabled: !!original, ...field("id") }))), import_react.default.createElement("p", { className: "om-help" }, t("idHint")), import_react.default.createElement("label", null, t("transport"), import_react.default.createElement("select", { ...field("transport"), onChange: (e) => {
    setForm({ ...form, transport: e.target.value });
    setMode("replace");
    setToken("");
    setSecret("{}");
  } }, import_react.default.createElement("option", { value: "streamable-http" }, t("http")), (developerMode || form.transport === "stdio") && import_react.default.createElement("option", { value: "stdio" }, t("stdio")))), form.transport === "streamable-http" ? import_react.default.createElement("label", null, t("url"), import_react.default.createElement("input", { type: "url", required: true, placeholder: "https://example.com/mcp", autoComplete: "off", ...field("url") })) : import_react.default.createElement(import_react.default.Fragment, null, import_react.default.createElement("label", null, t("command"), import_react.default.createElement("input", { required: true, autoComplete: "off", placeholder: "C:\\\\path\\\\to\\\\node.exe", ...field("command") })), import_react.default.createElement("label", null, t("args"), import_react.default.createElement("textarea", { spellCheck: false, ...field("args") })), import_react.default.createElement("label", null, t("cwd"), import_react.default.createElement("input", { autoComplete: "off", ...field("cwd") })), import_react.default.createElement("p", { className: "om-help" }, t("stdioHint"))), import_react.default.createElement("fieldset", null, import_react.default.createElement("legend", null, t("credentials")), import_react.default.createElement("p", { className: "om-help" }, t(original?.hasCredentials ? "configured" : "noneConfigured")), original && import_react.default.createElement("div", { className: "om-radios" }, ["keep", "replace", "clear"].map((value) => import_react.default.createElement("label", { key: value }, import_react.default.createElement("input", { type: "radio", name: "credential-mode", checked: mode === value, onChange: () => setMode(value) }), t(value)))), mode === "replace" && import_react.default.createElement(import_react.default.Fragment, null, form.transport !== "stdio" && import_react.default.createElement("label", null, t("token"), import_react.default.createElement("input", { type: "password", autoComplete: "new-password", value: token, onChange: (e) => setToken(e.target.value) })), import_react.default.createElement("label", null, t(form.transport === "stdio" ? "env" : "headers"), import_react.default.createElement("textarea", { autoComplete: "off", spellCheck: false, value: secret, onChange: (e) => setSecret(e.target.value) })), import_react.default.createElement("p", { className: "om-help" }, t("secretHint")))), import_react.default.createElement("label", { className: "om-check" }, import_react.default.createElement("input", { type: "checkbox", checked: form.enabled, onChange: (e) => setForm({ ...form, enabled: e.target.checked }) }), t("enabledHint")), import_react.default.createElement("p", { className: "om-help" }, t("reloadHint"))), import_react.default.createElement("footer", null, import_react.default.createElement(Button, { disabled: busy, onClick: close }, t("cancel")), import_react.default.createElement("button", { className: "om-btn om-primary", type: "submit", disabled: busy }, t(busy ? "saving" : "save")))));
}
function Connector({ row, api, refresh, t, edit, remove }) {
  const [expanded, setExpanded] = (0, import_react.useState)(false), [busy, setBusy] = (0, import_react.useState)(false), [error, setError] = (0, import_react.useState)("");
  const abortRef = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => () => abortRef.current?.abort(), []);
  async function test() {
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setError("");
    try {
      await api("test", { id: row.id }, controller.signal);
    } catch (e) {
      if (!controller.signal.aborted) setError(e.message);
    } finally {
      abortRef.current = null;
      setBusy(false);
      refresh();
    }
  }
  async function toggle() {
    setError("");
    try {
      await api("enabled", { id: row.id, enabled: !row.enabled });
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }
  return import_react.default.createElement("article", { className: "om-card" }, import_react.default.createElement("div", { className: "om-row" }, import_react.default.createElement("div", { className: "om-avatar" }, row.name.slice(0, 1).toUpperCase()), import_react.default.createElement("div", { className: "om-grow" }, import_react.default.createElement("h3", null, row.name), import_react.default.createElement("div", { className: "om-muted" }, import_react.default.createElement("code", null, row.id), import_react.default.createElement("span", null, " \xB7 ", row.transport === "stdio" ? "stdio" : "HTTP"))), import_react.default.createElement("span", { className: `om-tag ${row.enabled ? "om-green" : ""}` }, t(row.enabled ? "enabled" : "disabled")), import_react.default.createElement("button", { className: "om-switch", type: "button", role: "switch", "aria-checked": row.enabled, "aria-label": `${row.name} ${t("enabled")}`, onClick: toggle }, import_react.default.createElement("span", null))), import_react.default.createElement("div", { className: "om-status" }, import_react.default.createElement("span", { className: `om-dot ${row.lastTest?.status === "success" ? "ok" : row.lastTest?.status === "error" ? "bad" : ""}` }), busy ? t("testing") : row.lastTest ? t(row.lastTest.status === "success" ? "testOK" : "testError") : t("untested"), row.lastTest && import_react.default.createElement("span", { className: "om-muted" }, new Date(row.lastTest.at).toLocaleTimeString(), " \xB7 ", row.lastTest.tools.length, " ", t("tools"))), import_react.default.createElement(ErrorMessage, { error: error || (row.lastTest?.status === "error" ? row.lastTest.message : "") }), import_react.default.createElement("div", { className: "om-actions" }, import_react.default.createElement(Button, { onClick: busy ? () => abortRef.current?.abort() : test }, t(busy ? "cancelTest" : "test")), import_react.default.createElement(Button, { onClick: () => setExpanded(!expanded) }, t("details"), " ", expanded ? "\u2303" : "\u2304"), import_react.default.createElement("span", { className: "om-grow" }), import_react.default.createElement(Button, { disabled: busy, onClick: edit }, t("edit")), import_react.default.createElement(Button, { disabled: busy, onClick: remove }, t("remove"))), expanded && import_react.default.createElement("div", { className: "om-tools" }, !row.lastTest?.tools.length ? import_react.default.createElement("p", { className: "om-muted" }, t("test"), " \xB7 ", t("tools")) : row.lastTest.tools.map((tool) => import_react.default.createElement("details", { key: tool.name }, import_react.default.createElement("summary", null, tool.name), import_react.default.createElement("p", null, tool.description), import_react.default.createElement("pre", null, JSON.stringify(tool.parameters, null, 2))))));
}

// src/client/picker.jsx
var import_react2 = __toESM(require("react"), 1);
function Picker({ sessionId, api, t, close, manage, changed }) {
  const [data, setData] = (0, import_react2.useState)(null), [selected, setSelected] = (0, import_react2.useState)([]), [search, setSearch] = (0, import_react2.useState)(""), [error, setError] = (0, import_react2.useState)(""), [busy, setBusy] = (0, import_react2.useState)(false);
  const controller = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    const abort = new AbortController();
    controller.current = abort;
    Promise.all([api("catalog", {}, abort.signal), api("selection", { sessionId }, abort.signal)]).then(([catalog, state]) => {
      if (!abort.signal.aborted) {
        setData({ ...catalog, ...state });
        setSelected(state.selected);
        setError(state.error ?? "");
      }
    }).catch((e) => {
      if (!abort.signal.aborted) setError(e.message);
    });
    return () => abort.abort();
  }, [sessionId]);
  async function applySelection() {
    setBusy(true);
    setError("");
    try {
      await api("select", { sessionId, ids: selected }, controller.current.signal);
      changed();
      close();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const rows = data?.servers.filter((s) => s.enabled && `${s.name} ${s.id}`.toLowerCase().includes(search.toLowerCase())) ?? [];
  return import_react2.default.createElement(Modal, { title: t("pickTitle"), close: () => !busy && close(), t }, import_react2.default.createElement("div", { className: "om-modal-body" }, import_react2.default.createElement("p", { className: "om-muted" }, t("pickHint")), import_react2.default.createElement(ErrorMessage, { error }), data?.running && import_react2.default.createElement(ErrorMessage, { error: t("busy") }), import_react2.default.createElement("input", { type: "search", className: "om-search", "aria-label": t("search"), placeholder: t("search"), value: search, onChange: (e) => setSearch(e.target.value) }), !data && !error && import_react2.default.createElement("p", null, t("loading")), data && !rows.length && import_react2.default.createElement("p", { className: "om-muted" }, t(search ? "noResults" : "pickEmpty")), import_react2.default.createElement("div", { className: "om-picks" }, rows.map((row) => import_react2.default.createElement("label", { className: `om-pick ${selected.includes(row.id) ? "checked" : ""}`, key: row.id }, import_react2.default.createElement("input", { type: "checkbox", disabled: busy || data.running, checked: selected.includes(row.id), onChange: (e) => setSelected(e.target.checked ? [...selected, row.id] : selected.filter((x) => x !== row.id)) }), import_react2.default.createElement("div", { className: "om-grow" }, import_react2.default.createElement("strong", null, row.name), import_react2.default.createElement("small", null, row.id, " \xB7 ", row.lastTest?.tools.length ?? "\u2014", " ", t("tools"))), import_react2.default.createElement(Plug, { size: 18 })))), import_react2.default.createElement("div", { className: "om-actions" }, import_react2.default.createElement(Button, { disabled: busy || !data || data.running, onClick: () => setSelected([]) }, t("clearSelection")), import_react2.default.createElement("span", { className: "om-grow" }), import_react2.default.createElement("span", { className: "om-muted" }, selected.length, " ", t("selected")))), import_react2.default.createElement("footer", null, import_react2.default.createElement(Button, { disabled: busy, onClick: () => {
    close();
    manage();
  } }, t("manage")), import_react2.default.createElement("span", { className: "om-grow" }), import_react2.default.createElement(Button, { disabled: busy, onClick: close }, t("cancel")), import_react2.default.createElement(Button, { primary: true, disabled: busy || !data || data.running, onClick: applySelection }, t(busy ? "applying" : "apply"))));
}

// src/client/panel.jsx
var import_react5 = __toESM(require("react"), 1);

// src/client/import-dialog.jsx
var import_react3 = __toESM(require("react"), 1);
var samples = {
  http: { mcpServers: { "my-service": { url: "https://example.com/mcp", headers: { Authorization: "Bearer YOUR_API_KEY" } } } },
  stdio: { mcpServers: { "local-service": { command: "node", args: ["C:/path/to/server.js"], env: { API_KEY: "YOUR_API_KEY" } } } }
};
function ImportDialog({ api, close, changed, viewInstalled, developerMode, t }) {
  const [json, setJson] = (0, import_react3.useState)("");
  const [entries, setEntries] = (0, import_react3.useState)(null);
  const [choices, setChoices] = (0, import_react3.useState)({});
  const [results, setResults] = (0, import_react3.useState)(null);
  const [busy, setBusy] = (0, import_react3.useState)(false);
  const [error, setError] = (0, import_react3.useState)("");
  const fileRef = (0, import_react3.useRef)(null);
  const patchChoice = (key, patch) => setChoices((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  const editable = () => {
    setEntries(null);
    setResults(null);
    setError("");
  };
  async function loadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > 3e5) {
      setError(t("fileTooLarge"));
      return;
    }
    try {
      setJson(await file.text());
      editable();
    } catch {
      setError(t("fileFailed"));
    }
  }
  async function preview() {
    setBusy(true);
    setError("");
    try {
      const data = await api("preview-import", { json });
      setEntries(data.entries);
      setChoices(Object.fromEntries(data.entries.map((row) => [row.key, {
        key: row.key,
        action: row.error || row.duplicate ? "skip" : "new",
        id: row.server?.id,
        name: row.server?.name,
        expectedVersion: row.expectedVersion
      }])));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function importSelected() {
    setBusy(true);
    setError("");
    try {
      const data = await api("import", { json, choices: Object.values(choices) });
      setResults(data.results);
      await changed();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const count = entries?.filter((row) => !row.error && choices[row.key]?.action !== "skip").length ?? 0;
  return /* @__PURE__ */ import_react3.default.createElement(Modal, { title: t(results ? "importResults" : entries ? "preview" : "importJson"), close: () => !busy && close(), t }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-modal-body om-import" }, /* @__PURE__ */ import_react3.default.createElement(ErrorMessage, { error }), !entries && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-muted" }, t("importIntro")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-import-samples" }, /* @__PURE__ */ import_react3.default.createElement(Button, { onClick: () => {
    setJson(JSON.stringify(samples.http, null, 2));
    setError("");
  } }, t("showHttp")), /* @__PURE__ */ import_react3.default.createElement(Button, { onClick: () => {
    setJson(JSON.stringify(samples.stdio, null, 2));
    setError("");
  } }, t("showStdio")), /* @__PURE__ */ import_react3.default.createElement(Button, { onClick: () => fileRef.current.click() }, t("chooseFile")), /* @__PURE__ */ import_react3.default.createElement("input", { ref: fileRef, type: "file", accept: ".json,application/json", onChange: loadFile, hidden: true })), /* @__PURE__ */ import_react3.default.createElement("label", { className: "om-json-label" }, t("jsonConfig"), /* @__PURE__ */ import_react3.default.createElement("textarea", { "aria-label": t("jsonConfig"), autoComplete: "off", spellCheck: false, value: json, onChange: (e) => setJson(e.target.value), placeholder: '{\n  "mcpServers": {\n    "my-service": { "url": "https://\u2026/mcp" }\n  }\n}' })), /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-help" }, t("secretHint")), !developerMode && /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-help" }, t("advancedHint"))), entries && !results && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-muted" }, count, " ", t("importCount"), " \xB7 ", entries.reduce((n, row) => n + (row.secretCount ?? 0), 0), " ", t("secretCount")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-import-entries" }, entries.map((row) => {
    const choice = choices[row.key];
    return /* @__PURE__ */ import_react3.default.createElement("article", { key: row.key, className: `om-import-entry${row.error ? " om-entry-error" : ""}` }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-row" }, /* @__PURE__ */ import_react3.default.createElement("input", { type: "checkbox", "aria-label": row.server?.name ?? row.key, disabled: !!row.error || busy, checked: !row.error && choice.action !== "skip", onChange: (e) => patchChoice(row.key, { action: e.target.checked ? "new" : "skip" }) }), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "om-grow" }, row.server?.name ?? row.key), /* @__PURE__ */ import_react3.default.createElement("span", { className: "om-tag" }, row.server?.transport === "stdio" ? "stdio" : row.server ? "HTTP" : t("failedItem"))), row.error ? /* @__PURE__ */ import_react3.default.createElement(ErrorMessage, { error: row.error }) : /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-help" }, row.secretCount, " ", t("secretCount"), row.duplicate && ` \xB7 ${t("duplicate")}`), /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-form om-columns" }, /* @__PURE__ */ import_react3.default.createElement("label", null, t("name"), /* @__PURE__ */ import_react3.default.createElement("input", { value: choice.name, disabled: busy || choice.action === "skip", maxLength: 100, onChange: (e) => patchChoice(row.key, { name: e.target.value }) })), /* @__PURE__ */ import_react3.default.createElement("label", null, t("id"), /* @__PURE__ */ import_react3.default.createElement("input", { value: choice.id, disabled: busy || choice.action === "skip" || choice.action === "replace", maxLength: 24, onChange: (e) => patchChoice(row.key, { id: e.target.value }) }))), /* @__PURE__ */ import_react3.default.createElement("label", { className: "om-action-label" }, t("importAction"), /* @__PURE__ */ import_react3.default.createElement("select", { "aria-label": t("importAction"), value: choice.action, disabled: busy, onChange: (e) => patchChoice(row.key, { action: e.target.value, id: row.server.id }) }, /* @__PURE__ */ import_react3.default.createElement("option", { value: "skip" }, t("skip")), /* @__PURE__ */ import_react3.default.createElement("option", { value: "new" }, t(row.duplicate ? "saveAs" : "createNew")), row.duplicate && /* @__PURE__ */ import_react3.default.createElement("option", { value: "replace" }, t("replaceService")))), choice.action === "replace" && /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-replace-note" }, t("replaceWarning"))));
  })), !count && /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-help" }, t("noImportable"))), results && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-result-summary" }, /* @__PURE__ */ import_react3.default.createElement("span", null, results.filter((r) => r.status === "imported").length, " ", t("imported")), /* @__PURE__ */ import_react3.default.createElement("span", null, results.filter((r) => r.status === "error").length, " ", t("failedItem")), /* @__PURE__ */ import_react3.default.createElement("span", null, results.filter((r) => r.status === "skipped").length, " ", t("skipped"))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-import-entries" }, results.map((row) => /* @__PURE__ */ import_react3.default.createElement("article", { className: "om-import-entry", key: row.key }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "om-row" }, /* @__PURE__ */ import_react3.default.createElement("strong", { className: "om-grow" }, row.name ?? row.key), /* @__PURE__ */ import_react3.default.createElement("span", { className: `om-tag${row.status === "imported" ? " om-green" : ""}` }, t(row.status === "error" ? "failedItem" : row.status))), /* @__PURE__ */ import_react3.default.createElement(ErrorMessage, { error: row.message })))), /* @__PURE__ */ import_react3.default.createElement("p", { className: "om-help" }, t("importResultsHint")))), /* @__PURE__ */ import_react3.default.createElement("footer", null, /* @__PURE__ */ import_react3.default.createElement(Button, { disabled: busy, onClick: entries ? editable : close }, t(entries ? "backEdit" : "cancel")), results ? /* @__PURE__ */ import_react3.default.createElement(Button, { primary: true, disabled: busy, onClick: () => {
    close();
    viewInstalled();
  } }, t("viewInstalled")) : entries ? /* @__PURE__ */ import_react3.default.createElement(Button, { primary: true, disabled: busy || !count, onClick: importSelected }, t(busy ? "importing" : "confirmImport")) : /* @__PURE__ */ import_react3.default.createElement(Button, { primary: true, disabled: busy || !json.trim(), onClick: preview }, t(busy ? "validating" : "validate"))));
}

// src/client/recommendation-ui.jsx
var import_react4 = __toESM(require("react"), 1);
function ServiceIcon({ item, large = false }) {
  const paths = {
    book: /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("path", { d: "M4 5h7c2 0 3 1 3 3v14c0-2-1-3-3-3H4zM24 5h-7c-2 0-3 1-3 3v14c0-2 1-3 3-3h7z" }), /* @__PURE__ */ import_react4.default.createElement("path", { d: "M7 10h3M18 10h3M7 14h3M18 14h3" })),
    globe: /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("circle", { cx: "14", cy: "14", r: "10" }), /* @__PURE__ */ import_react4.default.createElement("path", { d: "M4 14h20M14 4c6 6 6 14 0 20M14 4c-6 6-6 14 0 20" })),
    layers: /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("path", { d: "m14 3 11 6-11 6L3 9zM4 14l10 6 10-6M4 19l10 6 10-6" }))
  };
  return /* @__PURE__ */ import_react4.default.createElement("span", { className: `om-service-icon om-icon-${item.color ?? "mint"}${large ? " om-icon-large" : ""}`, "aria-hidden": "true" }, /* @__PURE__ */ import_react4.default.createElement("svg", { width: large ? 44 : 30, height: large ? 44 : 30, viewBox: "0 0 28 28", fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round" }, paths[item.icon] ?? paths.book));
}
function RecommendationCard({ item, installed, details, configure, manage, t }) {
  return /* @__PURE__ */ import_react4.default.createElement("article", { className: "om-recommendation" }, /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "om-recommendation-main", onClick: details, "aria-label": `${t("about")} ${item.name}` }, /* @__PURE__ */ import_react4.default.createElement(ServiceIcon, { item }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "om-recommendation-copy" }, /* @__PURE__ */ import_react4.default.createElement("h3", null, item.name), /* @__PURE__ */ import_react4.default.createElement("span", { className: "om-muted" }, item.summary))), /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "om-recommendation-plus", "aria-label": `${t(installed ? "manageService" : "configure")} ${item.name}`, disabled: !installed && item.status !== "ready", title: item.status === "ready" ? t(installed ? "manageService" : "configure") : t("pendingHint"), onClick: installed ? manage : configure }, installed ? "\u2713" : "+"), /* @__PURE__ */ import_react4.default.createElement("span", { className: `om-recommendation-state${installed ? " om-state-added" : ""}` }, t(installed ? "connected" : item.status === "ready" ? "connect" : "pending")));
}
function RecommendationDetail({ item, installed, close, connect, manage, t }) {
  const [copied, setCopied] = (0, import_react4.useState)(-1);
  const [error, setError] = (0, import_react4.useState)("");
  async function copy(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setError("");
    } catch {
      setError(t("copyFailed"));
    }
  }
  return /* @__PURE__ */ import_react4.default.createElement(Modal, { title: `${t("connect")} ${item.name}`, close, t, wide: true }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-modal-body om-detail" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-detail-logos" }, /* @__PURE__ */ import_react4.default.createElement(ServiceIcon, { item, large: true }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "om-detail-bridge" }, "\u2022\u2022\u2022"), /* @__PURE__ */ import_react4.default.createElement("span", { className: "om-app-icon" }, /* @__PURE__ */ import_react4.default.createElement(Plug, { size: 38 }))), /* @__PURE__ */ import_react4.default.createElement("h3", { className: "om-detail-title" }, item.name), /* @__PURE__ */ import_react4.default.createElement("p", { className: "om-detail-description" }, item.description), /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-detail-connect" }, /* @__PURE__ */ import_react4.default.createElement(Button, { primary: true, disabled: !installed && item.status !== "ready", onClick: installed ? manage : connect }, t(installed ? "manageService" : item.status === "ready" ? "connect" : "pending"))), item.status !== "ready" && /* @__PURE__ */ import_react4.default.createElement("p", { className: "om-help om-centered" }, t("pendingHint")), /* @__PURE__ */ import_react4.default.createElement("section", { className: "om-detail-section" }, /* @__PURE__ */ import_react4.default.createElement("h3", null, t("requirements")), /* @__PURE__ */ import_react4.default.createElement("ul", null, item.requirements.map((text) => /* @__PURE__ */ import_react4.default.createElement("li", { key: text }, text)))), /* @__PURE__ */ import_react4.default.createElement("section", { className: "om-detail-section" }, /* @__PURE__ */ import_react4.default.createElement("h3", null, t("examples")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-examples" }, item.examples.map((text, index) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-example", key: text }, /* @__PURE__ */ import_react4.default.createElement("span", null, "\u201C", text, "\u201D"), /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", "aria-label": `${t("copy")} ${index + 1}`, onClick: () => copy(text, index) }, copied === index ? t("copied") : /* @__PURE__ */ import_react4.default.createElement("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6" }, /* @__PURE__ */ import_react4.default.createElement("rect", { x: "8", y: "8", width: "12", height: "12", rx: "3" }), /* @__PURE__ */ import_react4.default.createElement("path", { d: "M15 4H7a3 3 0 0 0-3 3v8" })))))), /* @__PURE__ */ import_react4.default.createElement(ErrorMessage, { error })), !!item.links.length && /* @__PURE__ */ import_react4.default.createElement("section", { className: "om-detail-section" }, /* @__PURE__ */ import_react4.default.createElement("h3", null, t("relatedLinks")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-links" }, item.links.map((link) => /* @__PURE__ */ import_react4.default.createElement("a", { key: link.url, href: link.url, target: "_blank", rel: "noopener noreferrer" }, link.label, /* @__PURE__ */ import_react4.default.createElement("svg", { width: "14", height: "14", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }, /* @__PURE__ */ import_react4.default.createElement("path", { d: "M11 3h6v6M17 3l-9 9M8 4H4v12h12v-4" }))))))));
}
function QuickConnect({ item, api, close, changed, viewInstalled, editSaved, t }) {
  const [values, setValues] = (0, import_react4.useState)({});
  const [busy, setBusy] = (0, import_react4.useState)(false);
  const [savedId, setSavedId] = (0, import_react4.useState)(null);
  const [success, setSuccess] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)("");
  const abort = (0, import_react4.useRef)(null);
  (0, import_react4.useEffect)(() => () => abort.current?.abort(), []);
  async function testConnection(id) {
    const controller = new AbortController();
    abort.current = controller;
    try {
      await api("test", { id }, controller.signal);
      setSuccess(true);
    } catch (e) {
      if (!controller.signal.aborted) setError(e.message);
    } finally {
      abort.current = null;
      await changed();
    }
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("recommend", { id: item.id, values });
      setSavedId(item.serverId);
      setValues({});
      await testConnection(item.serverId);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function retry() {
    setBusy(true);
    setError("");
    await testConnection(savedId);
    setBusy(false);
  }
  return /* @__PURE__ */ import_react4.default.createElement(Modal, { title: `${t("configure")} ${item.name}`, close: () => !busy && close(), t }, /* @__PURE__ */ import_react4.default.createElement("form", { onSubmit: save }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-modal-body om-form" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-quick-head" }, /* @__PURE__ */ import_react4.default.createElement(ServiceIcon, { item }), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("strong", null, item.name), /* @__PURE__ */ import_react4.default.createElement("p", { className: "om-help" }, item.summary))), /* @__PURE__ */ import_react4.default.createElement(ErrorMessage, { error }), savedId ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "om-connect-result", role: "status" }, /* @__PURE__ */ import_react4.default.createElement("strong", null, t(success ? "connectSuccess" : busy ? "testing" : "connectSaved")), /* @__PURE__ */ import_react4.default.createElement("p", { className: "om-muted" }, t("useHint"))) : item.fields.map((field) => /* @__PURE__ */ import_react4.default.createElement("label", { key: field.key }, field.label, /* @__PURE__ */ import_react4.default.createElement("input", { type: field.type, required: field.required, autoComplete: field.type === "password" ? "new-password" : "off", placeholder: field.placeholder, value: values[field.key] ?? "", onChange: (e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value })), maxLength: field.type === "password" ? 16384 : 4096 }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "om-help" }, field.help)))), /* @__PURE__ */ import_react4.default.createElement("footer", null, /* @__PURE__ */ import_react4.default.createElement(Button, { disabled: busy, onClick: close }, t(savedId ? "close" : "cancel")), savedId ? /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, !success && /* @__PURE__ */ import_react4.default.createElement(Button, { disabled: busy, onClick: () => editSaved(savedId) }, t("editSaved")), !success && /* @__PURE__ */ import_react4.default.createElement(Button, { disabled: busy, onClick: retry }, t(busy ? "testing" : "retryTest")), /* @__PURE__ */ import_react4.default.createElement(Button, { primary: true, disabled: busy, onClick: () => viewInstalled(savedId) }, t("viewInstalled"))) : /* @__PURE__ */ import_react4.default.createElement("button", { className: "om-btn om-primary", type: "submit", disabled: busy }, t(busy ? "testing" : "saveAndTest")))));
}

// src/client/panel.jsx
function Panel({ api, t }) {
  const [data, setData] = (0, import_react5.useState)(null);
  const [tab, setTab] = (0, import_react5.useState)("installed");
  const [searches, setSearches] = (0, import_react5.useState)({ installed: "", recommended: "" });
  const [error, setError] = (0, import_react5.useState)("");
  const [dialog, setDialog] = (0, import_react5.useState)(null);
  const [deleting, setDeleting] = (0, import_react5.useState)(false);
  const [refreshing, setRefreshing] = (0, import_react5.useState)(false);
  const controller = (0, import_react5.useRef)(null);
  const mounted = (0, import_react5.useRef)(true);
  async function refresh() {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setRefreshing(true);
    try {
      const value = await api("catalog", {}, abort.signal);
      if (mounted.current && !abort.signal.aborted) {
        setData(value);
        setError("");
      }
      return value;
    } catch (e) {
      if (mounted.current && !abort.signal.aborted) setError(e.message);
    } finally {
      if (mounted.current && !abort.signal.aborted) setRefreshing(false);
    }
  }
  (0, import_react5.useEffect)(() => {
    mounted.current = true;
    void refresh();
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);
  const close = () => setDialog(null);
  const setSearch = (value) => setSearches((prev) => ({ ...prev, [tab]: value }));
  const viewInstalled = (id) => {
    close();
    setTab("installed");
    setSearches((prev) => ({ ...prev, installed: id ?? "" }));
  };
  async function editSaved(id) {
    const next = await refresh();
    const row = next?.servers.find((s) => s.id === id);
    if (row) setDialog({ type: "edit", row });
    else viewInstalled(id);
  }
  async function deleteRow() {
    setDeleting(true);
    setError("");
    try {
      await api("remove", { id: dialog.row.id });
      close();
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(false);
    }
  }
  const search = searches[tab];
  const installed = data?.servers ?? [];
  const rows = installed.filter((s) => `${s.name} ${s.id}`.toLowerCase().includes(search.trim().toLowerCase()));
  const recommendations = (data?.recommendations ?? []).filter((item) => `${item.name} ${item.summary} ${item.description}`.toLowerCase().includes(search.trim().toLowerCase()));
  const matching = (item) => installed.find((s) => s.id === item.serverId);
  return /* @__PURE__ */ import_react5.default.createElement("main", { className: "om om-page" }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-page-head" }, /* @__PURE__ */ import_react5.default.createElement("div", null, /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-eyebrow" }, "OLDA · MCP"), /* @__PURE__ */ import_react5.default.createElement("h1", null, t("title")), /* @__PURE__ */ import_react5.default.createElement("p", { className: "om-muted" }, t("subtitle"))), /* @__PURE__ */ import_react5.default.createElement(Button, { primary: true, onClick: () => setDialog({ type: "import" }) }, /* @__PURE__ */ import_react5.default.createElement("span", { "aria-hidden": "true" }, "\uFF0B"), t("importJson"))), /* @__PURE__ */ import_react5.default.createElement("nav", { className: "om-tabs", role: "tablist", "aria-label": t("title") }, ["installed", "recommended"].map((name) => /* @__PURE__ */ import_react5.default.createElement("button", { key: name, type: "button", role: "tab", id: `om-tab-${name}`, "aria-controls": `om-panel-${name}`, "aria-selected": tab === name, tabIndex: tab === name ? 0 : -1, onClick: () => setTab(name), onKeyDown: (e) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      const next = ["Home", "ArrowLeft"].includes(e.key) ? "installed" : "recommended";
      setTab(next);
      document.getElementById(`om-tab-${next}`)?.focus();
    }
  } }, t(name), name === "installed" && /* @__PURE__ */ import_react5.default.createElement("span", null, installed.length)))), /* @__PURE__ */ import_react5.default.createElement(ErrorMessage, { error }), /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-toolbar" }, /* @__PURE__ */ import_react5.default.createElement("input", { type: "search", "aria-label": t(tab === "installed" ? "search" : "recommendedSearch"), placeholder: t(tab === "installed" ? "search" : "recommendedSearch"), value: search, onChange: (e) => setSearch(e.target.value) }), /* @__PURE__ */ import_react5.default.createElement(Button, { onClick: refresh, disabled: refreshing }, t("refresh"))), /* @__PURE__ */ import_react5.default.createElement("section", { role: "tabpanel", id: `om-panel-${tab}`, "aria-labelledby": `om-tab-${tab}` }, tab === "installed" ? /* @__PURE__ */ import_react5.default.createElement(import_react5.default.Fragment, null, /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-count" }, /* @__PURE__ */ import_react5.default.createElement("strong", null, t("total"), " ", /* @__PURE__ */ import_react5.default.createElement("span", null, installed.length)), /* @__PURE__ */ import_react5.default.createElement("span", { className: "om-muted" }, installed.filter((s) => s.enabled).length, " ", t("enabled"))), /* @__PURE__ */ import_react5.default.createElement("p", { className: "om-help" }, t("statusHint")), !data && !error ? /* @__PURE__ */ import_react5.default.createElement("p", { className: "om-muted" }, t("loading")) : rows.length ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-list" }, rows.map((row) => /* @__PURE__ */ import_react5.default.createElement(Connector, { key: row.id, row, api, refresh, t, edit: () => setDialog({ type: "edit", row }), remove: () => setDialog({ type: "delete", row }) }))) : /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-empty" }, /* @__PURE__ */ import_react5.default.createElement(Plug, { size: 38 }), /* @__PURE__ */ import_react5.default.createElement("h2", null, t(search ? "noResults" : "empty")), /* @__PURE__ */ import_react5.default.createElement("p", null, t(search ? "search" : "emptyInstalledHint")), /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-empty-actions" }, search ? /* @__PURE__ */ import_react5.default.createElement(Button, { onClick: () => setSearch("") }, t("clearSearch")) : /* @__PURE__ */ import_react5.default.createElement(import_react5.default.Fragment, null, /* @__PURE__ */ import_react5.default.createElement(Button, { primary: true, onClick: () => setDialog({ type: "import" }) }, t("importJson")), /* @__PURE__ */ import_react5.default.createElement(Button, { onClick: () => setTab("recommended") }, t("browse"))))), /* @__PURE__ */ import_react5.default.createElement("p", { className: "om-help om-footnote" }, t("testHint"), /* @__PURE__ */ import_react5.default.createElement("br", null), !data?.developerMode && t("advancedHint"))) : /* @__PURE__ */ import_react5.default.createElement(import_react5.default.Fragment, null, /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-recommended-heading" }, /* @__PURE__ */ import_react5.default.createElement("h2", null, t("recommended")), /* @__PURE__ */ import_react5.default.createElement("p", { className: "om-muted" }, t("recommendedHint"))), !data && !error ? /* @__PURE__ */ import_react5.default.createElement("p", null, t("recommendedLoading")) : recommendations.length ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-recommendation-grid" }, recommendations.map((item) => /* @__PURE__ */ import_react5.default.createElement(RecommendationCard, { key: item.id, item, installed: matching(item), t, details: () => setDialog({ type: "detail", item }), configure: () => setDialog({ type: "quick", item }), manage: () => viewInstalled(item.serverId) }))) : /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-empty" }, /* @__PURE__ */ import_react5.default.createElement("h2", null, t("noResults")), search && /* @__PURE__ */ import_react5.default.createElement(Button, { onClick: () => setSearch("") }, t("clearSearch"))))), dialog?.type === "import" && /* @__PURE__ */ import_react5.default.createElement(ImportDialog, { api, t, developerMode: data?.developerMode, close, changed: refresh, viewInstalled }), dialog?.type === "detail" && /* @__PURE__ */ import_react5.default.createElement(RecommendationDetail, { item: dialog.item, t, installed: matching(dialog.item), close, connect: () => setDialog({ type: "quick", item: dialog.item }), manage: () => viewInstalled(dialog.item.serverId) }), dialog?.type === "quick" && /* @__PURE__ */ import_react5.default.createElement(QuickConnect, { item: dialog.item, api, t, close, changed: refresh, viewInstalled, editSaved }), dialog?.type === "edit" && /* @__PURE__ */ import_react5.default.createElement(Editor, { key: dialog.row.id, original: dialog.row, developerMode: data?.developerMode, api, t, close, changed: refresh }), dialog?.type === "delete" && /* @__PURE__ */ import_react5.default.createElement(Modal, { title: t("deleteTitle"), close: () => !deleting && close(), t }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "om-modal-body" }, /* @__PURE__ */ import_react5.default.createElement("h3", null, dialog.row.name), /* @__PURE__ */ import_react5.default.createElement("p", null, t("deleteHint")), /* @__PURE__ */ import_react5.default.createElement(ErrorMessage, { error })), /* @__PURE__ */ import_react5.default.createElement("footer", null, /* @__PURE__ */ import_react5.default.createElement(Button, { disabled: deleting, onClick: close }, t("cancel")), /* @__PURE__ */ import_react5.default.createElement(Button, { primary: true, disabled: deleting, onClick: deleteRow }, t("confirmDelete")))));
}

// src/client/styles.css
var styles_default = '.om{--om-bg:var(--dsw-alias-bg-base,#fff);--om-layer:var(--dsw-alias-bg-layer-1,#fff);--om-soft:var(--dsw-alias-bg-module-platform,#f4f4f5);--om-border:var(--dsw-alias-border-l2,#ddd);--om-text:var(--dsw-alias-label-primary,#222);--om-muted:var(--dsw-alias-label-secondary,#777);--om-accent:#b9603d;color:var(--om-text);font:14px/1.6 inherit;box-sizing:border-box}.om *{box-sizing:border-box}.om-page{width:100%;height:100%;overflow-y:auto;background:var(--om-bg);padding:56px max(28px,calc((100% - 920px)/2)) 48px}.om-page-head{display:flex;gap:24px;justify-content:space-between;align-items:center;margin-bottom:30px}.om h1{font-size:30px;letter-spacing:-.6px;margin:8px 0}.om h2{font-size:19px;margin:0;font-weight:600}.om h3{margin:0;font-size:15px;font-weight:600}.om p{margin:8px 0 16px}.om-eyebrow{font-size:11px;letter-spacing:2.5px;color:var(--om-accent);font-weight:700}.om-muted,.om-help{color:var(--om-muted)}.om-help{font-size:12px}.om-btn{display:inline-flex;justify-content:center;align-items:center;gap:6px;padding:8px 14px;border:1px solid var(--om-border);border-radius:9px;background:var(--om-layer);color:var(--om-text);font:inherit;cursor:pointer;white-space:nowrap}.om-btn:hover{background:var(--om-soft)}.om-btn:disabled{opacity:.45;cursor:default}.om-primary{background:var(--om-accent);border-color:var(--om-accent);color:#fff}.om-primary:hover{background:#a75334}.om input:not([type=checkbox]):not([type=radio]),.om textarea,.om select{width:100%;padding:10px 12px;border:1px solid var(--om-border);border-radius:8px;color:var(--om-text);background:var(--om-soft);font:inherit;line-height:1.5}.om textarea{min-height:85px;resize:vertical;font-family:ui-monospace,monospace;font-size:12px}.om input:focus,.om textarea:focus,.om select:focus,.om button:focus-visible{outline:2px solid var(--om-accent);outline-offset:2px}.om input:disabled{opacity:.5}.om input[type=checkbox],.om input[type=radio]{accent-color:var(--om-accent)}.om-toolbar{display:flex;gap:12px;margin-bottom:25px}.om-count{display:flex;justify-content:space-between;align-items:center}.om-count strong span{font-size:12px;background:var(--om-soft);padding:2px 7px;border-radius:6px;margin-left:7px}.om-list{display:flex;flex-direction:column;gap:14px}.om-card{border:1px solid var(--om-border);border-radius:14px;padding:20px 22px;background:var(--om-layer)}.om-row{display:flex;gap:13px;align-items:center}.om-avatar{background:color-mix(in srgb,var(--om-accent) 15%,var(--om-layer));color:var(--om-accent);display:grid;place-items:center;width:43px;height:43px;border-radius:11px;font-size:20px;font-weight:600;flex-shrink:0}.om-grow{flex:1;min-width:0}.om-tag{font-size:11px;background:var(--om-soft);color:var(--om-muted);padding:3px 9px;border-radius:6px}.om-green{color:#25835b;background:color-mix(in srgb,#31b377 12%,var(--om-layer))}.om-switch{border:0;cursor:pointer;width:36px;height:21px;border-radius:12px;background:var(--om-muted);padding:3px;flex-shrink:0}.om-switch span{display:block;background:#fff;width:15px;height:15px;border-radius:50%;transition:transform .12s}.om-switch[aria-checked=true]{background:#28a56a}.om-switch[aria-checked=true] span{transform:translateX(15px)}.om-status{font-size:12px;display:flex;align-items:center;gap:8px;margin:18px 0 12px;flex-wrap:wrap}.om-dot{width:6px;height:6px;border-radius:50%;background:var(--om-muted)}.om-dot.ok{background:#28a56a}.om-dot.bad{background:#db674e}.om-actions{display:flex;align-items:center;gap:8px}.om-actions .om-btn{padding:5px 10px;font-size:12px}.om-tools{border-top:1px solid var(--om-border);margin-top:15px;padding-top:8px}.om-tools details{padding:8px 0;overflow-wrap:anywhere}.om-tools summary{cursor:pointer;font:12px ui-monospace,monospace}.om pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border-radius:8px;background:var(--om-soft);font-size:12px}.om-empty{padding:65px 25px;text-align:center;border:1px dashed var(--om-border);border-radius:14px;color:var(--om-muted);margin-top:20px}.om-empty svg{margin-bottom:20px;color:var(--om-accent)}.om-empty h2{color:var(--om-text)}.om-footnote{margin-top:24px!important}.om-error{color:#c25944;background:color-mix(in srgb,#c25944 9%,var(--om-bg));border:1px solid color-mix(in srgb,#c25944 22%,transparent);border-radius:8px;padding:10px 13px;margin:10px 0;font-size:13px;overflow-wrap:anywhere}.om-backdrop{position:fixed;inset:0;z-index:1500;pointer-events:auto;background:rgba(0,0,0,.42);display:flex;align-items:center;justify-content:center;padding:28px}.om-modal{width:580px;max-width:100%;max-height:90vh;overflow:auto;outline:none;background:var(--om-layer);border:1px solid var(--om-border);border-radius:16px;box-shadow:0 18px 70px #0004}.om-modal header{display:flex;align-items:center;gap:12px;padding:22px 24px;border-bottom:1px solid var(--om-border)}.om-mark{color:var(--om-accent);display:grid;place-items:center;width:38px;height:38px;background:var(--om-soft);border-radius:10px}.om-close{margin-left:auto;background:var(--om-soft);border:0;border-radius:8px;width:30px;height:30px;color:var(--om-muted);font-size:22px;cursor:pointer}.om-modal-body{padding:22px 24px}.om-modal footer{display:flex;gap:10px;justify-content:flex-end;align-items:center;padding:18px 24px;border-top:1px solid var(--om-border)}.om-form label{display:flex;flex-direction:column;gap:7px;margin-bottom:14px;font-size:13px}.om-columns{display:grid;grid-template-columns:1fr 1fr;gap:14px}.om-form fieldset{padding:14px;border:1px solid var(--om-border);border-radius:10px;margin:15px 0}.om-form legend{color:var(--om-muted);padding:0 7px;font-size:12px}.om-form .om-check,.om-radios label{flex-direction:row;align-items:center;gap:8px}.om-radios{display:flex;flex-wrap:wrap;gap:14px}.om-radios label{font-size:12px}.om-picks{display:flex;flex-direction:column;gap:8px;margin:16px 0;max-height:310px;overflow-y:auto}.om-pick{display:flex;align-items:center;gap:13px;border:1px solid var(--om-border);padding:14px;border-radius:9px;cursor:pointer}.om-pick.checked{border-color:var(--om-accent);background:color-mix(in srgb,var(--om-accent) 6%,var(--om-layer))}.om-pick small{display:block;color:var(--om-muted);font-size:11px;margin-top:3px}.om-pick svg{color:var(--om-muted)}.om-dock{padding:4px 8px}.om-dock button{display:flex;align-items:center;gap:7px;background:var(--om-soft);border:1px solid var(--om-border);border-radius:8px;color:var(--om-muted);padding:4px 9px;font-size:11px;cursor:pointer}@media(max-width:650px){.om-page{padding:28px 18px}.om-page-head{align-items:flex-start}.om-columns{grid-template-columns:1fr}.om-tag{display:none}.om-modal-body,.om-modal footer{padding:16px}.om-backdrop{padding:12px}.om-card{padding:16px}.om-modal footer{flex-wrap:wrap}}\r\n.om{font-family:system-ui,"Segoe UI","Microsoft YaHei",sans-serif;font-size:14px;line-height:1.6}\r\n';

// src/client/features.css
var features_default = ".om{--om-accent:var(--dsw-alias-brand-primary,#eb9875);--om-accent-text:var(--dsw-alias-label-on-brand,#171a1e)}\n.om-page{padding:52px clamp(24px,4.3vw,64px) 48px}\n.om-page-head{margin-bottom:16px}.om-page-head>div{min-width:0}\n.om h1{font-size:32px;line-height:1.25;margin:9px 0 12px;font-weight:700}\n.om-page-head p{margin-bottom:0;font-size:15px}\n.om-primary{color:var(--om-accent-text);font-weight:600}\n.om-primary:hover{background:color-mix(in srgb,var(--om-accent) 88%,var(--om-text))}\n.om-tabs{display:flex;gap:28px;border-bottom:1px solid var(--om-border);margin:24px 0}\n.om-tabs button{font:inherit;font-weight:600;display:flex;align-items:center;gap:9px;background:none;border:0;border-bottom:2px solid transparent;padding:10px 1px 13px;color:var(--om-muted);cursor:pointer;margin-bottom:-1px}\n.om-tabs button[aria-selected=true]{color:var(--om-text);border-color:var(--om-accent)}\n.om-tabs button span{background:var(--om-soft);padding:0 7px;border-radius:5px;font-size:11px;line-height:21px}\n.om-tabs button[aria-selected=true] span{color:var(--om-accent)}\n.om-empty-actions{display:flex;justify-content:center;gap:10px;margin-top:24px;flex-wrap:wrap}\n.om-recommended-heading{margin:28px 0 20px}.om-recommended-heading p{margin:5px 0 0;font-size:13px}\n.om-recommendation-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}\n.om-recommendation{position:relative;background:var(--om-layer);border:1px solid var(--om-border);border-radius:18px;min-height:142px;overflow:hidden}\n.om-recommendation:hover{border-color:color-mix(in srgb,var(--om-accent) 48%,var(--om-border))}\n.om-recommendation-main{display:flex;align-items:flex-start;gap:15px;width:100%;min-height:142px;padding:26px 48px 34px 22px;text-align:left;background:transparent;border:0;font:inherit;color:inherit;cursor:pointer}\n.om-recommendation-main:focus-visible{outline-offset:-3px}\n.om-service-icon{width:54px;height:54px;border-radius:14px;display:grid;place-items:center;flex-shrink:0;color:#fff}\n.om-icon-mint{background:#139d82}.om-icon-blue{background:#3573e9}.om-icon-amber{background:#be8650}\n.om-recommendation-copy{display:block;min-width:0;margin-top:1px}\n.om-recommendation-copy h3{font-size:16px;margin:0 0 7px;line-height:1.35}\n.om-recommendation-copy>.om-muted{display:block;font-size:12px;line-height:1.7;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.om-recommendation-plus{position:absolute;right:17px;top:20px;width:29px;height:29px;border:0;border-radius:8px;background:var(--om-soft);color:var(--om-text);font:22px/1 system-ui;cursor:pointer}\n.om-recommendation-plus:hover:not(:disabled){background:var(--om-accent);color:var(--om-accent-text)}\n.om-recommendation-plus:disabled{opacity:.38;cursor:default}\n.om-recommendation-state{position:absolute;left:91px;bottom:16px;pointer-events:none;color:var(--om-muted);font-size:10px;line-height:16px}\n.om-state-added{color:var(--om-accent)}\n.om-modal-wide{width:720px}.om-modal{max-height:min(90vh,920px)}\n.om-detail{padding:30px 30px 34px}.om-detail-logos{display:flex;align-items:center;justify-content:center;gap:24px;margin:3px 0 22px}\n.om-icon-large,.om-app-icon{width:76px;height:76px;border-radius:22px}\n.om-app-icon{display:grid;place-items:center;background:var(--om-soft);color:var(--om-accent)}\n.om-detail-bridge{font-size:22px;letter-spacing:6px;color:var(--om-muted)}\n.om h3.om-detail-title{font-size:25px;text-align:center;font-weight:700;margin-bottom:16px;line-height:1.4}\n.om-detail-description{font-size:14px;text-align:center;line-height:1.9;color:var(--om-muted);margin-bottom:20px!important}\n.om-detail-connect{text-align:center;margin:24px 0 28px}.om-detail-connect .om-btn{padding:8px 28px}\n.om-detail-section{margin-top:26px}.om-detail-section h3{font-size:15px;margin-bottom:13px}\n.om-detail-section ul{padding-left:20px;color:var(--om-muted);font-size:13px;line-height:1.9}\n.om-examples{display:flex;flex-direction:column;gap:10px}\n.om-example{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;background:var(--om-soft);border-radius:13px;font-size:13px;line-height:1.7}\n.om-example>span{min-width:0;overflow-wrap:anywhere}\n.om-example button{display:flex;justify-content:center;align-items:center;min-width:25px;min-height:25px;padding:3px;border:0;border-radius:4px;background:transparent;color:var(--om-muted);cursor:pointer;flex-shrink:0;font-size:11px}\n.om-example button:hover{color:var(--om-accent)}\n.om-links{display:flex;flex-wrap:wrap;gap:12px}.om-links a{color:var(--om-accent);text-decoration:none;display:flex;gap:7px;align-items:center;font-size:13px}.om-links a:hover{text-decoration:underline}.om a:focus-visible{outline:2px solid var(--om-accent);outline-offset:3px}\n.om-centered{text-align:center}.om-quick-head{display:flex;gap:15px;align-items:center;margin-bottom:24px}.om-quick-head p{margin:3px 0 0}\n.om-connect-result{padding:20px 0}.om-connect-result strong{font-size:17px}\n.om-import-samples{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0 16px}.om-import-samples .om-btn{font-size:12px;padding:6px 9px}\n.om-json-label{display:flex;flex-direction:column;gap:8px;font-size:13px}.om-json-label textarea{min-height:270px;line-height:1.8;tab-size:2;font-size:12px}\n.om-import-entries{display:flex;flex-direction:column;gap:12px}.om-import-entry{border:1px solid var(--om-border);padding:16px;border-radius:12px;min-width:0}.om-import-entry>.om-row strong{overflow-wrap:anywhere}\n.om-import-entry>.om-form{margin-top:14px}.om-import-entry>.om-form label{margin-bottom:9px}\n.om-import-entry>.om-row input[type=checkbox]{width:15px;height:15px}\n.om-action-label{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;color:var(--om-muted)}.om-action-label select{width:auto;max-width:65%;padding:6px 10px}\n.om-replace-note{padding:9px 12px;background:var(--om-soft);border-left:2px solid var(--om-accent);font-size:12px;color:var(--om-muted);margin:12px 0 0!important}\n.om-result-summary{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;margin:3px 0 20px}.om-result-summary span:first-child{color:var(--om-accent)}\n@media(max-width:1100px){.om-recommendation-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:650px){.om-page{padding:26px 18px}.om-page-head{gap:15px}.om h1{font-size:27px}.om-page-head p{font-size:13px}.om-page-head>.om-btn{padding:8px 11px;font-size:12px}.om-recommendation-grid{grid-template-columns:1fr}.om-recommendation-main{min-height:130px}.om-recommendation{min-height:130px}.om-detail{padding:24px 18px}.om-detail-title{font-size:22px}.om-modal{max-height:92vh}.om-tabs{margin:18px 0}.om-import-entry{padding:13px}.om-actions{flex-wrap:wrap}.om-detail-section{margin-top:22px}.om-example{padding:12px 14px}}\n@media(prefers-reduced-motion:reduce){.om *{transition:none!important}}\n";

// src/client/index.jsx
Object.assign(zh, featureZh);
Object.assign(en, featureEn);
var NS = "orldMcp";
var PANEL = "orld-mcp-manager";
var inject = ["slots", "locale", "connection", "commandUi", "layout"];
function apply(ctx) {
  const t = ctx.locale.bind(NS);
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "orld-mcp: locale");
  const pending = /* @__PURE__ */ new Set();
  const listeners = /* @__PURE__ */ new Set();
  let current = null;
  let notice = null;
  let closed = false;
  const notify = () => listeners.forEach((fn) => fn());
  const api = async (method, payload = {}, signal) => {
    const controller = new AbortController();
    pending.add(controller);
    const relay = () => controller.abort();
    signal?.addEventListener("abort", relay, { once: true });
    if (signal?.aborted || closed) controller.abort();
    try {
      const response = await ctx.connection.rpc.call("/api", `orld-mcp/${method}`, payload, controller.signal);
      if (!response.ok) throw new Error(response.error.message);
      return response.value;
    } finally {
      pending.delete(controller);
      signal?.removeEventListener("abort", relay);
    }
  };
  const open = (sessionId) => {
    if (sessionId) {
      notice = null;
      current = sessionId;
      notify();
    }
  };
  const close = () => {
    current = null;
    notice = null;
    notify();
  };
  function Styles() {
    return import_react6.default.createElement("style", null, styles_default + "\n" + features_default);
  }
  function Overlay() {
    const [, redraw] = (0, import_react6.useState)(0);
    (0, import_react6.useEffect)(() => {
      const fn = () => redraw((n) => n + 1);
      listeners.add(fn);
      return () => listeners.delete(fn);
    }, []);
    return import_react6.default.createElement(import_react6.default.Fragment, null, import_react6.default.createElement(Styles, null), current && import_react6.default.createElement(Picker, { key: current, sessionId: current, api, t, close, changed: notify, manage: () => ctx.layout.selectPanel(PANEL) }), " ", notice && import_react6.default.createElement(Modal, { title: t("commandResult"), close, t }, import_react6.default.createElement("div", { className: "om-modal-body" }, notice.kind === "error" ? import_react6.default.createElement(ErrorMessage, { error: notice.text }) : import_react6.default.createElement("pre", null, notice.text)), import_react6.default.createElement("footer", null, import_react6.default.createElement(Button, { primary: true, onClick: close }, t("close")))));
  }
  function Main(props) {
    return import_react6.default.createElement(Panel, { ...props, api, t: props.t ?? t });
  }
  function Dock({ sessionId }) {
    const [state, setState] = (0, import_react6.useState)(null);
    (0, import_react6.useEffect)(() => {
      if (!sessionId) return;
      let stopped = false;
      let controller;
      const update = () => {
        controller?.abort();
        controller = new AbortController();
        api("selection", { sessionId }, controller.signal).then((value) => {
          if (!stopped) setState(value);
        }).catch(() => {
        });
      };
      update();
      listeners.add(update);
      const interval = setInterval(update, 5e3);
      return () => {
        stopped = true;
        controller?.abort();
        clearInterval(interval);
        listeners.delete(update);
      };
    }, [sessionId]);
    return sessionId ? import_react6.default.createElement("div", { className: "om om-dock" }, import_react6.default.createElement("button", { type: "button", onClick: () => open(sessionId), title: t("pick") }, import_react6.default.createElement(Plug, { size: 15 }), import_react6.default.createElement("span", null, state?.selected.length ? `MCP \xB7 ${state.selected.length} ${t("selected")}` : t("noneSelected")), import_react6.default.createElement("span", null, "\u2304"))) : null;
  }
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", id: PANEL, key: PANEL, locale: NS }, Main));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL, order: 30, label: () => t("title") }, Plug));
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: PANEL, order: 30, locale: NS }, Overlay));
  ctx.slots.inject("conversation.input.left", () => ctx.slots.register({ name: "conversation.input.left", id: PANEL, order: 30, locale: NS, inject: (sessionId) => ({ sessionId }) }, Dock));
  ctx.effect(() => ctx.commandUi.decorate({ name: "mcp", available: (session) => !!session.sessionId, ui: { kind: "action", run: (session) => open(session.sessionId) } }), "orld-mcp: slash decoration");
  ctx.on("command/executed", (_sessionId, name, result) => {
    if (name !== "mcp") return;
    if (result.kind === "error" || result.text?.startsWith("MCP \u670D\u52A1\u5217\u8868\n")) {
      current = null;
      notice = result;
    }
    notify();
  });
  ctx.effect(() => () => {
    closed = true;
    for (const controller of pending) controller.abort();
    listeners.clear();
    current = null;
    notice = null;
  }, "orld-mcp: client cleanup");
}

return module.exports;}});
