window.__ModuleLoader__.load({id:"@local/dsh-amazon-ads-workbench",factory(require){
var module={exports:{}};var exports=module.exports;
"use strict";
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

// plugins/amazon-ads-workbench/ui/entry.jsx
var entry_exports = {};
__export(entry_exports, {
  App: () => App,
  default: () => entry_default
});
module.exports = __toCommonJS(entry_exports);
var import_react4 = __toESM(require("react"), 1);

// plugins/amazon-ads-workbench/ui/style.css
var style_default = `.ads-wb{--ads-bg:var(--dsw-alias-bg-base);--ads-fg:var(--dsw-alias-label-primary);--ads-muted:var(--dsw-alias-label-secondary);--ads-line:var(--dsw-alias-border-l3);--ads-blue:var(--dsw-alias-state-business-primary);--ads-green:var(--dsw-alias-state-success-primary);--ads-amber:var(--dsw-alias-state-warn-primary);--ads-surface:color-mix(in srgb,var(--ads-fg) 3%,var(--ads-bg));--ads-soft:color-mix(in srgb,var(--ads-blue) 8%,var(--ads-bg));font-family:var(--dsw-font-family,system-ui),"Microsoft YaHei",sans-serif;font-size:13px;line-height:1.5;color:var(--ads-fg);background:var(--ads-bg);height:100%;min-height:0;display:flex;flex-direction:column;isolation:isolate;padding-top:var(--dsh-frame-top-clearance,0px)}
.ads-wb *{box-sizing:border-box}.ads-wb button:where(:not(.ads-ai-native-model button)),.ads-wb input,.ads-wb select,.ads-wb textarea{font:inherit;color:inherit}
.ads-wb button:where(:not(.ads-ai-native-model button)){cursor:pointer;border:1px solid var(--ads-line);border-radius:6px;background:var(--ads-bg);padding:7px 11px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.ads-wb button:where(:not(.ads-ai-native-model button)):hover{background:var(--ads-surface)}.ads-wb button:where(:not(.ads-ai-native-model button)):disabled{opacity:.45;cursor:not-allowed}
.ads-wb :is(button,input,select,textarea):where(:not(.ads-ai-native-model *)):focus-visible{outline:2px solid var(--ads-blue);outline-offset:2px}
.ads-wb input,.ads-wb select,.ads-wb textarea{border:1px solid var(--ads-line);background:var(--ads-bg);border-radius:6px;padding:7px 9px;min-width:0}
.ads-wb .ads-primary{background:var(--ads-blue);border-color:var(--ads-blue);color:var(--dsw-alias-label-primary-inverted)}.ads-wb .ads-primary:hover{filter:brightness(.94)}
.ads-wb .ads-quiet{border:0;background:transparent;padding:5px;color:var(--ads-blue)}.ads-icon{width:17px;height:17px;flex-shrink:0}.ads-wb h1{font-size:23px;letter-spacing:-.4px;margin:0;line-height:1.4}.ads-wb h2{font-size:15px;font-weight:650;margin:0}.ads-wb p{margin:8px 0}.ads-muted{color:var(--ads-muted)}.ads-small{font-size:11px}
.ads-top{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:17px 22px 14px;border-bottom:1px solid var(--ads-line)}
.ads-brand{display:flex;align-items:center;gap:11px;min-width:0}.ads-brand-mark{width:32px;height:32px;border-radius:8px;color:var(--ads-blue);background:var(--ads-soft);display:grid;place-items:center}.ads-brand-mark .ads-icon{width:22px;height:22px}.ads-headline{display:flex;gap:10px;align-items:center}.ads-headline strong{font-size:17px}.ads-crumb{font-size:11px;color:var(--ads-muted);margin-top:2px}
.ads-tools,.ads-row,.ads-panel-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ads-tools{justify-content:flex-end}.ads-ai-toggle{color:var(--ads-blue)!important;background:var(--ads-soft)!important}.ads-ai-toggle[aria-expanded=true]{border-color:var(--ads-blue)}
.ads-tag{display:inline-flex;gap:4px;align-items:center;font-size:11px;white-space:nowrap;border-radius:4px;padding:3px 7px;background:var(--ads-surface);color:var(--ads-muted)}.ads-tag[data-tone=blue]{background:var(--ads-soft);color:var(--ads-blue)}.ads-tag[data-tone=green]{background:color-mix(in srgb,var(--ads-green) 9%,var(--ads-bg));color:var(--ads-green)}.ads-tag[data-tone=amber]{background:color-mix(in srgb,var(--ads-amber) 10%,var(--ads-bg));color:var(--ads-amber)}
.ads-nav{display:flex;gap:22px;padding:0 22px;border-bottom:1px solid var(--ads-line);overflow-x:auto;flex-shrink:0}.ads-nav button{border:0;border-radius:0;padding:12px 0;border-bottom:2px solid transparent;color:var(--ads-muted);background:none}.ads-nav button[aria-current=page]{color:var(--ads-blue);border-bottom-color:var(--ads-blue);font-weight:600}
.ads-work{display:flex;flex:1;min-height:0;position:relative}.ads-tree{flex-shrink:0;min-width:230px;max-width:390px;border-right:1px solid var(--ads-line);display:flex;flex-direction:column;background:var(--ads-bg)}
.ads-tree-header{padding:16px 14px 10px;display:flex;align-items:center;justify-content:space-between}.ads-tree-tools{padding:0 14px 10px}.ads-tree-tools input{width:100%;font-size:12px}.ads-tree-controls{display:flex;justify-content:space-between;margin-top:8px}.ads-tree-controls button{font-size:11px}.ads-tree-scroll{overflow:auto;flex:1;padding:6px 12px 20px}.ads-tree-list{list-style:none;padding:0;margin:0}.ads-tree-list .ads-tree-list{margin-left:11px;border-left:1px solid var(--ads-line);padding-left:7px}
.ads-tree-node{display:flex;align-items:flex-start;gap:3px;border-radius:4px;margin:2px 0;position:relative}.ads-tree-node[data-selected=true]{background:var(--ads-soft)}.ads-tree-node:before{content:'';position:absolute;left:-7px;top:17px;width:7px;border-top:1px solid var(--ads-line)}
.ads-tree-list[data-root=true]>.ads-tree-item>.ads-tree-node:before{display:none}
.ads-tree-node .ads-expand{width:19px;height:25px;border:0;padding:0;background:none;flex-shrink:0;font-size:14px;line-height:1;margin-top:3px}.ads-tree-node .ads-tree-link{border:0;background:transparent;padding:6px 2px;text-align:left;justify-content:flex-start;align-items:flex-start;white-space:normal;line-height:1.55;min-width:0;border-radius:0;flex:1;gap:5px;font-size:12px}
.ads-tree-link[data-kind=type]{font-weight:600}.ads-tree-label{overflow-wrap:anywhere}.ads-tree-count{font-size:11px;color:var(--ads-muted);margin-left:3px;white-space:nowrap}.ads-type{border:1px solid currentColor;border-radius:50%;width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;font-size:9px;line-height:1;flex-shrink:0;color:var(--ads-blue);margin-top:1px}.ads-type[data-type=SB]{color:var(--ads-green)}.ads-type[data-type=SD]{color:var(--ads-amber)}
.ads-state-icon{width:16px;flex-shrink:0;text-align:center;color:var(--ads-green);font-size:16px;line-height:19px}.ads-state-icon[data-status=paused]{color:var(--ads-amber)}.ads-state-icon[data-status=archived]{color:var(--ads-muted)}
.ads-tree-tail{padding:10px 14px;border-top:1px solid var(--ads-line);font-size:11px;color:var(--ads-muted)}.ads-tree-separator{width:4px;cursor:col-resize;touch-action:none;flex-shrink:0;z-index:2}.ads-tree-separator:hover{background:var(--ads-soft)}
.ads-main{flex:1;min-width:0;overflow:auto;background:var(--ads-surface);padding:20px 22px 32px}.ads-page-head{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:14px}.ads-scope{display:flex;gap:7px;align-items:center;flex-wrap:wrap;color:var(--ads-muted);font-size:11px;margin-top:5px}
.ads-metrics{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:16px 0;background:var(--ads-bg);border:1px solid var(--ads-line);border-radius:7px;margin-bottom:16px}.ads-metric{padding:0 16px;border-right:1px solid var(--ads-line);min-width:0}.ads-metric:last-child{border:0}.ads-metric label{font-size:11px;color:var(--ads-muted);display:block}.ads-metric strong{display:block;font-size:22px;font-weight:650;letter-spacing:-.3px;font-variant-numeric:tabular-nums;margin-top:7px;white-space:nowrap}.ads-metric small{color:var(--ads-muted);font-size:10px}
.ads-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.ads-panel{background:var(--ads-bg);border:1px solid var(--ads-line);border-radius:7px;min-width:0;padding:16px;margin-bottom:0}.ads-panel-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}.ads-panel-actions button{font-size:11px}.ads-panel-head .ads-row{flex-wrap:nowrap}
.ads-chart{width:100%;height:220px;display:block}.ads-chart text{font-family:inherit;fill:var(--ads-muted);font-size:10px}.ads-chart-grid{stroke:var(--ads-line);stroke-width:.7}.ads-chart-a{fill:var(--ads-blue);stroke:var(--ads-blue)}.ads-chart-b{fill:var(--ads-green);stroke:var(--ads-green)}.ads-chart-c{fill:var(--ads-amber);stroke:var(--ads-amber)}.ads-chart-bars{opacity:.8}.ads-chart-hit{fill:transparent;cursor:pointer}.ads-chart-hover{fill:var(--ads-soft)}.ads-chart-tooltip{font-size:11px;color:var(--ads-muted);min-height:18px;margin-top:-7px}.ads-legend{display:flex;gap:12px;color:var(--ads-muted);font-size:10px}.ads-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ads-blue);margin-right:4px}.ads-legend i[data-tone=green]{background:var(--ads-green)}
.ads-info{border:1px solid var(--ads-line);border-left:3px solid var(--ads-blue);background:var(--ads-bg);padding:9px 12px;border-radius:5px;font-size:11px;margin:14px 0}.ads-warning{border-left-color:var(--ads-amber);color:var(--ads-amber)}
.ads-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.ads-toolbar input{width:230px;max-width:100%}.ads-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:13px}.ads-tabs button{font-size:12px}.ads-tabs button[aria-pressed=true]{background:var(--ads-soft);color:var(--ads-blue);border-color:var(--ads-blue)}
.ads-table-wrap{overflow:auto}.ads-wb table{width:100%;border-collapse:collapse;font-size:12px;white-space:nowrap}.ads-wb th{background:var(--ads-surface);color:var(--ads-muted);font-size:11px;font-weight:500;text-align:left;padding:10px 9px}.ads-wb td{padding:11px 9px;border-bottom:1px solid var(--ads-line);vertical-align:middle}.ads-wb td.ads-num,.ads-wb th.ads-num{text-align:right;font-variant-numeric:tabular-nums}.ads-wb tbody tr:hover{background:var(--ads-surface)}.ads-wb tr[data-selected=true]{background:var(--ads-soft)}.ads-cell-name{color:var(--ads-blue);max-width:270px;overflow:hidden;text-overflow:ellipsis}.ads-cell-sub{font-size:10px;color:var(--ads-muted);margin-top:2px}
.ads-wb input[type=checkbox]{accent-color:var(--ads-blue);width:14px;height:14px}.ads-bulk{border:1px solid var(--ads-line);background:var(--ads-soft);padding:8px 11px;display:flex;gap:8px;align-items:center;font-size:12px;margin-bottom:12px;border-radius:5px}.ads-bulk button{font-size:11px}.ads-pagination{display:flex;align-items:center;justify-content:space-between;margin-top:14px;font-size:11px;color:var(--ads-muted)}.ads-empty{text-align:center;padding:48px 15px;color:var(--ads-muted);font-size:12px}
.ads-origin{font-size:10px}.ads-log-detail{margin:12px 0}.ads-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ads-detail-label{font-size:11px;color:var(--ads-muted);margin-bottom:3px}.ads-evidence{border:1px solid var(--ads-line);padding:12px;border-radius:6px;margin:9px 0;background:var(--ads-surface)}.ads-evidence code{font-size:10px;overflow-wrap:anywhere}.ads-detail-list{display:grid;grid-template-columns:90px 1fr;gap:8px;font-size:12px;margin:12px 0}
.ads-wb dialog{color:var(--ads-fg);background:var(--ads-bg);border:1px solid var(--ads-line);border-radius:9px;max-width:720px;width:calc(100% - 48px);padding:22px;max-height:85vh;overflow:auto}.ads-wb dialog::backdrop{background:var(--dsw-alias-bg-mask-drop)}.ads-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}.ads-modal-foot{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--ads-line);margin-top:18px;padding-top:14px}.ads-field{display:grid;gap:6px;margin:12px 0}.ads-field span{font-size:11px;color:var(--ads-muted)}
.ads-ai{width:365px;flex-shrink:0;border-left:1px solid var(--ads-line);background:var(--ads-bg);display:flex;flex-direction:column;min-height:0}.ads-ai-head{display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid var(--ads-line)}.ads-ai-context{padding:11px 16px;border-bottom:1px solid var(--ads-line)}.ads-ai-context .ads-row{gap:5px;margin-top:7px}.ads-ai-content{flex:1;overflow:auto;padding:16px}.ads-ai-welcome{margin-bottom:18px}.ads-ai-welcome .ads-brand-mark{margin-bottom:12px}.ads-ai-suggestion{display:flex!important;width:100%;justify-content:space-between!important;white-space:normal!important;text-align:left;margin-top:8px;padding:10px!important;font-size:12px!important}.ads-ai-message{margin:14px 0;padding:12px;border:1px solid var(--ads-line);border-radius:7px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.8}.ads-ai-message[data-role=user]{background:var(--ads-soft);border-color:transparent}.ads-ai-message small{color:var(--ads-muted);display:block;margin-bottom:5px;font-size:10px}.ads-ai-footer{padding:12px 14px;border-top:1px solid var(--ads-line)}.ads-ai-footer textarea{width:100%;resize:vertical;min-height:78px;max-height:160px;font-size:12px}.ads-ai-send{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:7px}.ads-ai-send small{font-size:10px;color:var(--ads-muted)}
.ads-budget-amount{font-size:26px;font-weight:650;margin:7px 0 12px;font-variant-numeric:tabular-nums}.ads-progress{height:9px;border-radius:8px;background:var(--ads-surface);overflow:hidden;margin-bottom:12px}.ads-progress span{display:block;height:100%;background:var(--ads-blue);border-radius:8px}.ads-budget-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-top:14px}.ads-budget-grid b{display:block;font-size:17px;margin-top:3px}.ads-distribution{display:flex;align-items:center;gap:28px;min-height:225px;justify-content:center}.ads-ring{width:175px;height:175px;flex-shrink:0}.ads-distribution dl{margin:0;font-size:12px;min-width:145px}.ads-distribution dt{margin-top:10px}.ads-distribution dd{margin:4px 0 0;font-weight:600}.ads-funnel{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px}.ads-funnel-step{height:54px;min-width:100px;background:var(--ads-soft);color:var(--ads-blue);display:flex;gap:12px;align-items:center;justify-content:center;border-radius:5px}.ads-funnel-step:nth-child(2){background:color-mix(in srgb,var(--ads-green) 9%,var(--ads-bg));color:var(--ads-green)}.ads-funnel-step:nth-child(3){background:color-mix(in srgb,var(--ads-amber) 10%,var(--ads-bg));color:var(--ads-amber)}.ads-funnel-step b{font-size:19px}
.ads-heatmap{display:grid;grid-template-columns:40px repeat(12,1fr);gap:3px;font-size:10px;text-align:center;min-width:520px}.ads-heat-cell{height:26px;display:grid;place-items:center;background:color-mix(in srgb,var(--ads-blue) var(--heat),var(--ads-bg));border-radius:2px;color:var(--ads-fg);font-size:9px}.ads-heat-wrap{overflow:auto;padding:7px 0}.ads-inline-bar{width:95px;background:var(--ads-surface);height:5px;margin-top:4px}.ads-inline-bar i{display:block;background:var(--ads-blue);height:5px}.ads-connection{padding:35px;max-width:840px;margin:12px auto}.ads-connection li{margin-top:10px}.ads-toast{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);padding:10px 16px;background:var(--ads-bg);color:var(--ads-fg);border:1px solid var(--ads-line);border-radius:8px;z-index:4;box-shadow:0 6px 20px color-mix(in srgb,var(--ads-fg) 12%,transparent)}
@media(max-width:1400px){.ads-top{align-items:flex-start}.ads-tools{gap:5px}.ads-tools select{max-width:170px}.ads-metric{padding:0 10px}.ads-metric strong{font-size:19px}.ads-main{padding:18px 15px}.ads-ai{width:330px}.ads-nav{gap:18px}.ads-grid{gap:12px}}
@media(max-width:1050px){.ads-ai{position:absolute;right:0;top:0;bottom:0;width:min(390px,92%);z-index:6;box-shadow:-10px 0 30px color-mix(in srgb,var(--ads-fg) 10%,transparent)}.ads-grid{grid-template-columns:1fr}.ads-metrics{grid-template-columns:repeat(3,1fr);row-gap:15px}.ads-metric:nth-child(3){border:0}.ads-top{flex-wrap:wrap}.ads-tools{justify-content:flex-start}.ads-nav{gap:19px}}
@media(max-width:720px){.ads-tree{position:absolute;left:0;top:0;bottom:0;z-index:5;width:min(330px,90%)!important;box-shadow:8px 0 24px color-mix(in srgb,var(--ads-fg) 8%,transparent)}.ads-tree-separator{display:none}.ads-tools{gap:4px}.ads-tools select{max-width:130px}.ads-main{padding:14px 10px}.ads-metric strong{font-size:17px}.ads-page-head{align-items:flex-start}.ads-nav{padding:0 14px}.ads-top{padding:12px 14px}.ads-headline strong{font-size:15px}.ads-distribution{gap:10px}.ads-ai{width:min(365px,95%)}}
@media(prefers-reduced-motion:reduce){.ads-wb *{scroll-behavior:auto!important;transition:none!important}}
.ads-state-icon{height:16px;line-height:14px;font-size:11px;border:1px solid currentColor;border-radius:50%;margin-top:1px}.ads-state-icon[data-status=archived]{border:0;font-size:15px;border-radius:3px}
.ads-tree-node[data-selected=true] .ads-tree-link:hover{background:transparent}

/* Export workspace: report directory, task editor and persistent download action. */
.ads-download-center{max-width:1560px;margin:0 auto;container-type:inline-size}.ads-export-studio{--ads-editor-bg:color-mix(in srgb,var(--ads-fg) 1.5%,var(--ads-bg));display:flex;flex-direction:column;gap:16px;min-width:0}.ads-studio-overview{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:12px;color:var(--ads-muted);padding:0 2px}.ads-studio-overview>div{display:flex;align-items:center;gap:9px}.ads-studio-overview>div>span:not(.ads-tag){font-weight:600;color:var(--ads-fg)}.ads-studio-overview>span{display:flex;align-items:center;flex-wrap:wrap;gap:9px}.ads-studio-context-divider{height:12px;width:1px;background:var(--ads-line)}
.ads-studio-layout{display:grid;grid-template-columns:210px minmax(0,1fr);border:1px solid var(--ads-line);border-radius:10px;background:var(--ads-editor-bg);min-width:0;align-items:start;overflow:clip}.ads-studio-library{background:var(--ads-surface);border-right:1px solid var(--ads-line);align-self:stretch;min-width:0}.ads-studio-library>summary{height:61px;padding:0 17px;display:flex;justify-content:space-between;align-items:center;list-style:none;cursor:pointer;border-bottom:1px solid var(--ads-line)}.ads-studio-library>summary::-webkit-details-marker{display:none}.ads-studio-library>summary>div{display:flex;align-items:center;gap:9px;font-weight:600}.ads-studio-library>summary small{font-size:11px;font-weight:400;color:var(--ads-muted);padding:1px 6px;border:1px solid var(--ads-line);border-radius:4px}.ads-studio-library-caret{color:var(--ads-muted)}.ads-studio-library:not([open]) .ads-studio-library-caret{transform:rotate(-90deg)}.ads-studio-select-all{padding:14px 17px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}.ads-studio-select-all small{color:var(--ads-muted);font-size:11px}.ads-studio-report-list{padding:0 8px 14px;max-height:575px;overflow:auto;scrollbar-width:thin}.ads-studio-report-group>h3{font-size:11px;color:var(--ads-muted);font-weight:500;line-height:1.5;margin:15px 9px 7px}.ads-studio-report{display:flex;align-items:center;gap:9px;padding:0 9px;min-height:49px;border-radius:5px;border-left:2px solid transparent}.ads-studio-report[data-active=true]{background:var(--ads-soft);border-left-color:var(--ads-blue)}.ads-studio-report[data-active=true] .ads-studio-report-name>span{color:var(--ads-blue)}.ads-studio-report>input{flex-shrink:0}.ads-wb .ads-studio-report-name{border:0;background:transparent;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;padding:8px 0;flex:1;min-width:0;white-space:normal;text-align:left}.ads-studio-report-name>span{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ads-studio-report-name>small{font-size:10px;color:var(--ads-muted);font-variant-numeric:tabular-nums}.ads-studio-report:not([data-active=true]):hover{background:var(--ads-surface)}
.ads-studio-editor{min-width:0}.ads-studio-editor-head{padding:20px 24px 16px;display:flex;justify-content:space-between;align-items:center;gap:14px}.ads-studio-editor-head>div{display:flex;align-items:center;gap:12px}.ads-studio-sheet-icon{display:grid;place-items:center;border:1px solid var(--ads-line);border-radius:7px;width:38px;height:42px;background:var(--ads-bg);color:var(--ads-blue);flex-shrink:0}.ads-export-studio .ads-studio-editor-head h2{font-size:17px;font-weight:600;line-height:1.45}.ads-studio-editor-head p{font-size:11px;color:var(--ads-muted);margin:4px 0 0}.ads-studio-ready{display:flex;align-items:center;gap:6px;color:var(--ads-muted);font-size:11px;white-space:nowrap}.ads-studio-ready i{height:5px;width:5px;border-radius:50%;background:var(--ads-green)}
.ads-studio-step-tabs{display:flex;gap:24px;padding:0 24px;border-bottom:1px solid var(--ads-line);overflow:auto}.ads-wb .ads-studio-step-tabs>button{border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;padding:13px 0;color:var(--ads-muted);gap:7px;font-size:12px;flex-shrink:0}.ads-studio-step-tabs>button>span{border:1px solid var(--ads-line);border-radius:50%;width:19px;height:19px;font-size:10px;display:grid;place-items:center;line-height:1}.ads-wb .ads-studio-step-tabs>button[aria-selected=true]{color:var(--ads-blue);border-bottom-color:var(--ads-blue);font-weight:600}.ads-studio-step-tabs>button[aria-selected=true]>span{background:var(--ads-soft);border-color:var(--ads-blue)}.ads-studio-pane[hidden]{display:none}.ads-studio-pane>.ads-panel{border:0;border-radius:0;background:transparent;box-shadow:none;padding:21px 24px 24px;margin:0}.ads-studio-pane>.ads-panel>.ads-panel-head{margin-bottom:17px}.ads-export-studio .ads-panel-head h2{font-size:13px;font-weight:600}.ads-export-studio .ads-small{font-size:11px;line-height:1.75}
.ads-export-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}.ads-export-fields .ads-field{margin:0}.ads-export-fields .ads-field>span{font-size:11px;color:var(--ads-muted)}.ads-export-fields input,.ads-export-fields select{width:100%;min-width:0;min-height:37px;font-size:12px;background:var(--ads-bg)}.ads-export-types{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:18px 0;font-size:12px}.ads-export-types>span{font-size:11px;color:var(--ads-muted)}.ads-export-types>small{font-size:10px;color:var(--ads-muted)}.ads-studio-entity-filter{border:1px solid var(--ads-line);border-radius:6px;margin:0 0 14px}.ads-studio-entity-filter>summary{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 13px;cursor:pointer;font-size:12px}.ads-studio-entity-filter>summary>span::before{content:'+';display:inline-block;width:19px;color:var(--ads-muted)}.ads-studio-entity-filter[open]>summary>span::before{content:'\u2212'}.ads-studio-entity-filter>summary>small{font-size:10px;color:var(--ads-muted)}.ads-export-scope-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 12px 4px}.ads-export-selector{border:0;border-top:1px solid var(--ads-line);border-radius:0;padding:12px 0;margin:0 0 12px;min-width:0}.ads-export-selector legend{padding:0 8px 0 0;font-size:11px;color:var(--ads-muted)}.ads-export-selector>input{width:100%;font-size:12px;margin-bottom:10px}.ads-export-selector>div:not(.ads-export-field-checks){display:grid;gap:8px;max-height:160px;overflow:auto}.ads-export-selector .ads-row{align-items:flex-start;white-space:normal;font-size:12px}.ads-export-selector input[type=checkbox]{flex-shrink:0;margin-top:3px}
.ads-export-buttons{margin-top:16px;flex-wrap:wrap}.ads-export-buttons>button{font-size:11px}.ads-export-column-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,.85fr);gap:22px;margin-top:24px}.ads-export-field-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}.ads-export-column-layout h3{font-size:12px;font-weight:500;color:var(--ads-muted);margin:0 0 12px}.ads-export-column-order{margin:0;padding:0;list-style-position:inside;max-height:420px;overflow:auto;scrollbar-width:thin;border:1px solid var(--ads-line);border-radius:6px;background:var(--ads-bg);counter-reset:export-columns}.ads-export-column-order li{display:flex;align-items:center;gap:3px;border-bottom:1px solid var(--ads-line);padding:7px 9px;counter-increment:export-columns}.ads-export-column-order li:last-child{border-bottom:0}.ads-export-column-order li::before{content:counter(export-columns,decimal-leading-zero);font-size:10px;min-width:22px;color:var(--ads-muted);font-variant-numeric:tabular-nums}.ads-export-column-order li>span{flex:1;min-width:0;overflow-wrap:anywhere;font-size:11px}.ads-export-column-order button{min-height:24px;padding:1px 6px;border:0;background:transparent;color:var(--ads-muted);font-size:11px}.ads-export-preview{max-height:420px;border:1px solid var(--ads-line);border-radius:6px;margin-top:14px}.ads-export-preview table{font-size:11px}.ads-export-preview thead th{position:sticky;top:0;z-index:1;background:var(--ads-bg)}.ads-export-filenames{display:grid;gap:7px;margin:18px 0 12px;max-height:140px;overflow:auto}.ads-export-filenames code{white-space:normal;overflow-wrap:anywhere;font-size:11px;color:var(--ads-muted);border-left:2px solid var(--ads-line);padding-left:10px}
.ads-studio-download-dock{position:sticky;bottom:-19px;z-index:3;margin:0 -1px;padding:15px 18px;display:flex;align-items:center;justify-content:space-between;gap:16px;background:var(--ads-bg);border:1px solid var(--ads-line);border-radius:9px;box-shadow:0 -8px 16px color-mix(in srgb,var(--ads-bg) 65%,transparent)}.ads-studio-task-summary{display:flex;align-items:center;gap:12px;min-width:0}.ads-studio-download-mark{width:37px;height:37px;flex-shrink:0;border:1px solid var(--ads-line);border-radius:6px;display:grid;place-items:center;color:var(--ads-blue)}.ads-studio-task-summary strong{display:flex;align-items:center;gap:14px;font-size:13px;font-weight:600}.ads-studio-task-summary strong>span{font-size:11px;color:var(--ads-muted);font-weight:400}.ads-studio-task-summary small{display:block;font-size:10px;color:var(--ads-muted);margin-top:3px}.ads-studio-dock-actions{display:flex;gap:9px;align-items:center}.ads-studio-dock-actions button{min-height:37px;font-size:12px;padding:8px 16px}.ads-studio-dock-actions .ads-primary{min-width:128px}
@container(min-width:1180px){.ads-studio-pane[id$=scope] .ads-export-fields{grid-template-columns:repeat(4,minmax(0,1fr))}}
@container(max-width:860px){.ads-studio-layout{grid-template-columns:185px minmax(0,1fr)}.ads-studio-editor-head{padding:17px 18px}.ads-studio-step-tabs{padding:0 18px;gap:19px}.ads-studio-pane>.ads-panel{padding:18px}.ads-export-column-layout{grid-template-columns:1fr}.ads-export-column-order{max-height:235px}.ads-export-field-checks{grid-template-columns:repeat(2,minmax(0,1fr))}.ads-studio-ready{display:none}}
@container(max-width:640px){.ads-studio-layout{grid-template-columns:1fr}.ads-studio-library{border-right:0;border-bottom:1px solid var(--ads-line)}.ads-studio-library>summary{height:44px}.ads-studio-report-list{max-height:180px;display:grid;grid-template-columns:1fr 1fr;gap:12px}.ads-studio-select-all{padding:10px 17px 0}.ads-studio-report-group>h3{margin-top:10px}.ads-studio-overview{align-items:flex-start}.ads-studio-overview>span{font-size:11px;justify-content:flex-end}.ads-studio-pane>.ads-panel{padding:17px}.ads-export-scope-grid{grid-template-columns:1fr}.ads-studio-download-dock{bottom:-15px;padding:12px;gap:10px;flex-wrap:wrap}.ads-studio-dock-actions{margin-left:auto}.ads-studio-dock-actions button{padding:7px 11px}.ads-studio-dock-actions .ads-primary{min-width:100px}}
@container(max-width:390px){.ads-export-fields,.ads-export-field-checks,.ads-studio-report-list{grid-template-columns:1fr}.ads-studio-overview>span{display:none}.ads-studio-task-summary small{font-size:9px}.ads-studio-step-tabs{gap:15px;padding:0 12px}.ads-studio-step-tabs>button{font-size:11px}.ads-studio-dock-actions{width:100%;justify-content:flex-end}.ads-studio-editor-head{padding:15px 14px}}

.ads-ai-temporary-note{font-size:11px;color:var(--ads-muted);margin:0!important}

.ads-ai-native-model{min-width:0;flex:1}.ads-ai-footer-scope{display:block;color:var(--ads-muted);font-size:10px;margin-top:7px}.ads-ai-send>.ads-primary{flex-shrink:0}
`;

// plugins/amazon-ads-workbench/ui/downloads.jsx
var import_react2 = __toESM(require("react"), 1);

// plugins/amazon-ads-workbench/node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i = 0; i < 31; ++i) {
    b[i] = start += 1 << eb[i - 1];
  }
  var r = new i32(b[30]);
  for (var i = 1; i < 30; ++i) {
    for (var j = b[i]; j < b[i + 1]; ++j) {
      r[j] = j - b[i] << 5 | i;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i = 0;
  var l = new u16(mb);
  for (; i < s; ++i) {
    if (cd[i])
      ++l[cd[i] - 1];
  }
  var le = new u16(mb);
  for (i = 1; i < mb; ++i) {
    le[i] = le[i - 1] + l[i - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i = 0; i < s; ++i) {
      if (cd[i]) {
        var sv = i << 4 | cd[i];
        var r_1 = mb - cd[i];
        var v = le[cd[i] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i = 0; i < s; ++i) {
      if (cd[i]) {
        co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
  var t = [];
  for (var i = 0; i < d.length; ++i) {
    if (d[i])
      t.push({ s: i, f: d[i] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (!s)
    return { t: et, l: 0 };
  if (s == 1) {
    var v = new u8(t[0].s + 1);
    v[t[0].s] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i2].f ? i0++ : i2++];
    r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i = 1; i < s; ++i) {
    if (t2[i].s > maxSym)
      maxSym = t2[i].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i < s; ++i) {
      var i2_1 = t2[i].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i;
    }
    for (; i >= 0 && dt; --i) {
      var i2_3 = t2[i].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
};
var ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = function(v) {
    cl[cli++] = v;
  };
  for (var i = 1; i <= s; ++i) {
    if (c[i] == cln && i != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
};
var clen = function(cf, cl) {
  var l = 0;
  for (var i = 0; i < cl.length; ++i)
    l += cf[i] * cl[i];
  return l;
};
var wfblk = function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s & 255;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i = 0; i < s; ++i)
    out[o + i + 4] = dat[i];
  return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i = 0; i < lclt.length; ++i)
    ++lcfreq[lclt[i] & 31];
  for (var i = 0; i < lcdt.length; ++i)
    ++lcfreq[lcdt[i] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i = 0; i < nlcc; ++i)
      wbits(out, p + 3 * i, lct[clim[i]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i = 0; i < clct.length; ++i) {
        var len = clct[i] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i = 0; i < li; ++i) {
    var sym = syms[i];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
};
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z || dat.length;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = function(i2) {
      return (dat[i2] ^ dat[i2 + 1] << bs1_1 ^ dat[i2 + 2] << bs2_1) & msk_1;
    };
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i = st.i || 0, li = 0, wi = st.w || 0, bs = 0;
    for (; i + 2 < s; ++i) {
      var hv = hsh(i);
      var imod = i & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i) {
        var rem = s - i;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
          li = lc_1 = eb = 0, bs = i;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i + l] == dat[i + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i];
          ++lf[dat[i]];
        }
      }
    }
    for (i = Math.max(i, wi); i < s; ++i) {
      syms[li++] = dat[i];
      ++lf[dat[i]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i, st.w = wi;
    }
  } else {
    for (var i = st.w || 0; i < s + lst; i += 65535) {
      var e = i + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
};
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i = 0; i < 256; ++i) {
    var c = i, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i] = c;
  }
  return t;
})();
var crc = function() {
  var c = -1;
  return {
    p: function(d) {
      var cr = c;
      for (var i = 0; i < d.length; ++i)
        cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
};
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
var fltn = function(d, p, t, o) {
  for (var k in d) {
    var val = d[k], n = p + k, op = o;
    if (Array.isArray(val))
      op = mrg(o, val[1]), val = val[0];
    if (val instanceof u8)
      t[n] = [val, op];
    else {
      t[n += "/"] = [new u8(0), op];
      fltn(val, n, t, o);
    }
  }
};
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i = 0; i < str.length; ++i)
      ar_1[i] = str.charCodeAt(i);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i = 0; i < l; ++i) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + (c & 1023 << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
var exfl = function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      if (l > 65535)
        err(9);
      le += l + 4;
    }
  }
  return le;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, ex = f.extra, col = co && co.length;
  var exl = exfl(ex);
  wbytes(d, b, ce != null ? 33639248 : 67324752), b += 4;
  if (ce != null)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c != -1) {
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c < 0 ? -c - 2 : c);
    wbytes(d, b + 8, f.size);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exl), b += 16;
  if (ce != null) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  if (exl) {
    for (var k in ex) {
      var exf = ex[k], l = exf.length;
      wbytes(d, b, +k);
      wbytes(d, b + 2, l);
      d.set(exf, b + 4), b += 4 + l;
    }
  }
  if (col)
    d.set(co, b), b += col;
  return b;
};
var wzf = function(o, b, c, d, e) {
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
};
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = {};
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m && m.length;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    o += 30 + s + exl + l;
    tot += 76 + 2 * (s + exl) + (ms || 0) + l;
  }
  var out = new u8(tot + 22), oe = o, cdl = tot - o;
  for (var i = 0; i < files.length; ++i) {
    var f = files[i];
    wzh(out, f.o, f, f.f, f.u, f.c.length);
    var badd = 30 + f.f.length + exfl(f.extra);
    out.set(f.c, f.o + badd);
    wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m), o += 16 + badd + (f.m ? f.m.length : 0);
  }
  wzf(out, o, files.length, cdl, oe);
  return out;
}

// plugins/amazon-ads-workbench/core/index.mjs
var TYPES = ["SP", "SB", "SD"];
var STATUSES = ["enabled", "paused", "archived"];
var ratio = (a, b, percent2 = false) => a === null || b === null || b === 0 ? null : a / b * (percent2 ? 100 : 1);
var numeric = (value) => typeof value === "number" && Number.isFinite(value);
function rowsForRange(data, scope = {}, view = "campaigns", range) {
  if (view === "products") {
    const groups2 = /* @__PURE__ */ new Map();
    for (const row of rowsForRange(data, scope, "ads", range)) {
      const key = [row.storeId, row.sku || row.id, row.asin || "-"].join("/");
      if (!groups2.has(key)) groups2.set(key, []);
      groups2.get(key).push(row);
    }
    return [...groups2].map(([id, ads]) => {
      const first = ads[0], consistent = (key) => ads.every((row) => row[key] === first[key]) ? first[key] : null;
      return {
        id,
        name: first.name,
        storeId: first.storeId,
        sku: first.sku,
        asin: first.asin,
        sourceAds: ads.map((row) => row.id),
        adType: [...new Set(ads.map((row) => row.adType))].join(" / "),
        available: consistent("available"),
        dailyUnits: consistent("dailyUnits"),
        breakEvenAcos: consistent("breakEvenAcos"),
        status: ads.some((row) => row.status === "enabled") ? "enabled" : ads.every((row) => row.status === "archived") ? "archived" : ads.some((row) => row.status === "paused") ? "paused" : void 0,
        ...aggregateMetrics(ads, { currency: first.currency || "USD" })
      };
    });
  }
  const rows = selectRows(data, scope, view);
  if (!range || !data.performance || view === "negatives" || view === "logs") return rows;
  return rows.map((row) => {
    const facts = data.performance.filter((fact) => fact.view === view && fact.entityId === row.id && fact.storeId === row.storeId && fact.date >= range.start && fact.date <= range.end);
    return { ...row, ...aggregateMetrics(facts, { currency: row.currency || "USD" }) };
  });
}
function aggregateMetrics(rows, { currency = rows[0]?.currency || "USD", rates = {} } = {}) {
  const factors = rows.map((row) => {
    const source = row.currency || currency;
    if (source === currency) return 1;
    if (!numeric(rates[source]) || rates[source] <= 0 || !numeric(rates[currency]) || rates[currency] <= 0)
      throw new Error("A valid exchange rate is required for " + source + " to " + currency);
    return rates[source] / rates[currency];
  });
  const sum = (key, money2 = false) => rows.length && rows.every((row) => numeric(row[key])) ? rows.reduce((total, row, index) => total + row[key] * (money2 ? factors[index] : 1), 0) : null;
  const spend = sum("spend", true), sales = sum("sales", true), totalSales = sum("totalSales", true);
  const clicks = sum("clicks"), impressions = sum("impressions"), orders = sum("orders");
  return {
    currency,
    spend,
    sales,
    totalSales,
    clicks,
    impressions,
    orders,
    acos: ratio(spend, sales, true),
    roas: ratio(sales, spend),
    tacos: ratio(spend, totalSales, true),
    cpc: ratio(spend, clicks),
    ctr: ratio(clicks, impressions, true),
    cvr: ratio(orders, clicks, true),
    cpa: ratio(spend, orders)
  };
}
function selectRows(data, scope = {}, view = "campaigns") {
  let rows = data[view] || [];
  if (scope.storeId && scope.storeId !== "all") rows = rows.filter((row) => row.storeId === scope.storeId);
  if (scope.adType) rows = rows.filter((row) => (row.adType || (data.campaigns || []).find((campaign) => campaign.storeId === row.storeId && campaign.id === row.campaignId)?.adType) === scope.adType);
  if (scope.campaignId) rows = rows.filter((row) => (view === "campaigns" ? row.id : row.campaignId) === scope.campaignId);
  if (scope.adGroupId) rows = rows.filter((row) => (view === "adGroups" ? row.id : row.adGroupId) === scope.adGroupId);
  if (view === "negatives" && scope.campaignId && !scope.adGroupId) rows = rows.filter((row) => !row.adGroupId);
  if (scope.campaignStatus) {
    const ids = new Set((data.campaigns || []).filter((row) => row.status === scope.campaignStatus).map((row) => row.storeId + "/" + row.id));
    rows = rows.filter((row) => ids.has(row.storeId + "/" + (view === "campaigns" ? row.id : row.campaignId)));
  }
  if (scope.adGroupStatus) {
    const ids = new Set((data.adGroups || []).filter((row) => row.status === scope.adGroupStatus).map((row) => row.storeId + "/" + row.id));
    rows = rows.filter((row) => ids.has(row.storeId + "/" + (view === "adGroups" ? row.id : row.adGroupId)));
  }
  return rows;
}
function buildTree(data, scope = {}) {
  const labels = { SP: "\u5546\u54C1\u63A8\u5E7F", SB: "\u54C1\u724C\u63A8\u5E7F", SD: "\u5C55\u793A\u578B\u63A8\u5E7F" };
  const leaf = (view, scoped) => ({
    key: [scoped.storeId, scoped.adType, scoped.campaignId, scoped.adGroupId || "-", view].join("/"),
    kind: "leaf",
    view,
    name: view,
    scope: scoped,
    count: ["ads", "keywords", "targets", "negatives"].includes(view) ? selectRows(data, scoped, view).length : null,
    children: []
  });
  const makeTypes = (scoped) => TYPES.map((adType) => {
    const typed = { ...scoped, adType };
    return {
      key: scoped.storeId + "/" + adType,
      kind: "type",
      adType,
      name: labels[adType],
      scope: typed,
      count: selectRows(data, typed, "campaigns").length,
      view: "campaigns",
      children: STATUSES.map((status) => {
        const selected = selectRows(data, { ...typed, campaignStatus: status }, "campaigns");
        return {
          key: scoped.storeId + "/" + adType + "/status/" + status,
          kind: "campaignStatus",
          name: "campaigns",
          status,
          count: selected.length,
          view: "campaigns",
          scope: { ...typed, campaignStatus: status },
          children: selected.map((campaign) => {
            const cs = { ...typed, campaignId: campaign.id };
            return {
              key: scoped.storeId + "/" + adType + "/" + campaign.id,
              kind: "campaign",
              name: campaign.name,
              targetingType: campaign.targetingType,
              status: campaign.status,
              scope: cs,
              view: "adGroups",
              children: [
                ...STATUSES.map((groupStatus) => {
                  const groups2 = selectRows(data, { ...cs, adGroupStatus: groupStatus }, "adGroups");
                  return {
                    key: scoped.storeId + "/" + adType + "/" + campaign.id + "/groups/" + groupStatus,
                    kind: "groupStatus",
                    name: "adGroups",
                    status: groupStatus,
                    count: groups2.length,
                    scope: { ...cs, adGroupStatus: groupStatus },
                    view: "adGroups",
                    children: groups2.map((group) => {
                      const gs = { ...cs, adGroupId: group.id };
                      const targetingView = group.targetingType === "keyword" ? "keywords" : "targets";
                      return {
                        key: scoped.storeId + "/" + adType + "/" + campaign.id + "/" + group.id,
                        kind: "adGroup",
                        name: group.name,
                        targetingType: group.targetingType,
                        scope: gs,
                        view: targetingView,
                        children: ["ads", targetingView, "negatives", "searchTerms", "logs"].map((view) => leaf(view, gs))
                      };
                    })
                  };
                }),
                ...["negatives", "searchTerms", "placements", "logs"].map((view) => leaf(view, cs))
              ]
            };
          })
        };
      })
    };
  });
  if (scope.storeId && scope.storeId !== "all") return makeTypes({ storeId: scope.storeId });
  return (data.stores || []).map((store) => ({
    key: store.id,
    kind: "store",
    name: store.name,
    scope: { storeId: store.id },
    view: "campaigns",
    children: makeTypes({ storeId: store.id })
  }));
}
var canonicalValue = (value) => {
  if (typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value.trim())) return Number(value);
  return value;
};
var sameIdentity = (a, b) => ["storeId", "adType", "entityId", "field"].every((key) => a[key] === b[key]);
var sameChange = (a, b) => sameIdentity(a, b) && a.before !== void 0 && b.before !== void 0 && a.before !== null && b.before !== null && a.after !== void 0 && b.after !== void 0 && JSON.stringify(canonicalValue(a.before)) === JSON.stringify(canonicalValue(b.before)) && JSON.stringify(canonicalValue(a.after)) === JSON.stringify(canonicalValue(b.after));
function mergeLogs(records, { windowMs = 12e4 } = {}) {
  const seen = /* @__PURE__ */ new Map(), unique = [], conflicted = /* @__PURE__ */ new Set();
  for (const record of records) {
    const eventId = record.sourceEventId || record.id;
    const key = eventId ? [record.source, record.storeId, record.adType, eventId].join("/") : null;
    if (key && seen.has(key)) {
      const previous = seen.get(key);
      if (JSON.stringify(previous) === JSON.stringify(record)) continue;
      conflicted.add(previous);
      conflicted.add(record);
    }
    if (key) seen.set(key, record);
    unique.push(record);
  }
  const local = unique.filter((row) => row.source === "dsh"), platform = unique.filter((row) => row.source !== "dsh");
  const consumed = /* @__PURE__ */ new Set(), pairs = /* @__PURE__ */ new Map();
  for (const a of local) {
    if (!a.correlationId || a.status !== "success") continue;
    const candidates2 = platform.filter((b) => a.correlationId === b.correlationId && a.storeId === b.storeId && a.adType === b.adType);
    if (candidates2.length === 1 && local.filter((b) => b.correlationId === a.correlationId && b.storeId === a.storeId && b.adType === a.adType).length === 1) {
      const b = candidates2[0];
      if (sameChange(a, b) && !conflicted.has(a) && !conflicted.has(b)) {
        pairs.set(a, { b, status: "confirmed" });
        consumed.add(b);
      } else {
        conflicted.add(a);
        conflicted.add(b);
      }
    }
  }
  const eligible = (a, b) => a.status === "success" && !conflicted.has(a) && !conflicted.has(b) && sameChange(a, b) && Math.abs(Date.parse(a.occurredAt) - Date.parse(b.occurredAt)) <= windowMs;
  const candidates = /* @__PURE__ */ new Map();
  for (const a of local.filter((row) => !pairs.has(row))) candidates.set(a, platform.filter((b) => !consumed.has(b) && eligible(a, b)));
  const review = /* @__PURE__ */ new Set();
  for (const [a, matches] of candidates) {
    if (matches.length === 0) continue;
    const b = matches[0], otherLocals = [...candidates].filter(([, values]) => values.includes(b));
    if (matches.length === 1 && otherLocals.length === 1) {
      pairs.set(a, { b, status: "inferred" });
      consumed.add(b);
    } else {
      review.add(a);
      matches.forEach((row) => review.add(row));
      otherLocals.forEach(([row]) => review.add(row));
    }
  }
  const output = unique.filter((row) => !consumed.has(row)).map((row) => {
    const match = pairs.get(row);
    return {
      ...row,
      origin: row.source === "dsh" ? "DSH" : row.origin || "external_unknown",
      actor: row.actor || null,
      evidence: match ? [row, match.b] : [row],
      linkStatus: conflicted.has(row) ? "conflict" : match?.status || (review.has(row) ? "review" : "unmatched"),
      sources: match ? [row.source, match.b.source] : [row.source]
    };
  });
  return output.sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
}

// plugins/amazon-ads-workbench/core/downloads.mjs
function buildDownloadReports(data, { scope, range, currency }) {
  const view = scope.adGroupId ? "adGroups" : "campaigns";
  const campaigns = rowsForRange(data, scope, view, range);
  const ids = new Set(campaigns.map((row) => row.storeId + "/" + row.id));
  const facts = (data.performance || []).filter((row) => row.view === view && ids.has(row.storeId + "/" + row.entityId) && (!range || row.date >= range.start && row.date <= range.end));
  const aggregate = (rows) => aggregateMetrics(rows, { currency, rates: data.rates });
  const daily = [...new Set(facts.map((row) => row.date))].sort().map((date) => ({ date, ...aggregate(facts.filter((row) => row.date === date)) }));
  const metrics = aggregate(campaigns);
  const moneyFields = (rows) => rows.map((row) => ({ ...row, ...aggregate([row]) }));
  const types = ["SP", "SB", "SD"].map((adType) => ({ adType, ...aggregate(campaigns.filter((row) => row.adType === adType)) }));
  const monthly = scope.storeId === "us" && !scope.adType && !scope.campaignId && !scope.adGroupId && data.monthlyBudget != null ? [{ currency: "USD", month: data.range.end.slice(0, 7), monthlyBudget: data.monthlyBudget, monthlySpend: data.monthlySpend, monthlyProjection: data.monthlyProjection }] : [];
  return [
    { id: "sales", rows: daily.map(({ date, currency: currency2, spend, sales, acos, roas }) => ({ date, currency: currency2, spend, sales, acos, roas })) },
    { id: "traffic", rows: daily.map(({ date, currency: currency2, impressions, clicks, ctr, cpc }) => ({ date, currency: currency2, impressions, clicks, ctr, cpc })) },
    { id: "types", rows: campaigns.length ? types : [] },
    { id: "placements", rows: moneyFields(rowsForRange(data, scope, "placements", range)) },
    { id: "funnel", rows: campaigns.length ? [{ currency, impressions: metrics.impressions, clicks: metrics.clicks, orders: metrics.orders, ctr: metrics.ctr, cvr: metrics.cvr, cpc: metrics.cpc }] : [] },
    { id: "budget", rows: monthly },
    { id: "campaigns", rows: moneyFields([...campaigns].sort((a, b) => b.sales - a.sales)) },
    { id: "searchTerms", rows: moneyFields(rowsForRange(data, scope, "searchTerms", range).sort((a, b) => b.spend - a.spend)) }
  ];
}

// plugins/amazon-ads-workbench/core/export-config.mjs
var reportLabels = { sales: "\u82B1\u8D39\u4E0E\u9500\u552E\u8868\u73B0", traffic: "\u66DD\u5149\u4E0E\u70B9\u51FB", types: "\u5E7F\u544A\u7C7B\u578B\u5206\u5E03", placements: "\u5E7F\u544A\u4F4D\u8868\u73B0", funnel: "\u8F6C\u5316\u6F0F\u6597", budget: "\u672C\u6708\u9884\u7B97\u8FDB\u5EA6", campaigns: "\u5E7F\u544A\u6D3B\u52A8", adGroups: "\u5E7F\u544A\u7EC4", ads: "\u63A8\u5E7F\u5546\u54C1", keywords: "\u5173\u952E\u8BCD", targets: "\u5546\u54C1\u6295\u653E", negatives: "\u5426\u5B9A\u6295\u653E", searchTerms: "\u641C\u7D22\u8BCD", logs: "\u64CD\u4F5C\u65E5\u5FD7" };
var fields = {
  source: ["\u6570\u636E\u6765\u6E90", "\u8BC6\u522B\u4FE1\u606F"],
  storeName: ["\u5E97\u94FA", "\u8BC6\u522B\u4FE1\u606F"],
  currency: ["\u5E01\u79CD", "\u8BC6\u522B\u4FE1\u606F"],
  originalCurrency: ["\u539F\u5E01\u79CD", "\u8BC6\u522B\u4FE1\u606F"],
  exchangeRate: ["\u6362\u7B97\u6C47\u7387", "\u8BC6\u522B\u4FE1\u606F"],
  id: ["\u8BB0\u5F55ID", "\u8BC6\u522B\u4FE1\u606F"],
  campaignName: ["\u5E7F\u544A\u6D3B\u52A8", "\u8BC6\u522B\u4FE1\u606F"],
  adGroupName: ["\u5E7F\u544A\u7EC4", "\u8BC6\u522B\u4FE1\u606F"],
  name: ["\u540D\u79F0", "\u8BC6\u522B\u4FE1\u606F"],
  text: ["\u5173\u952E\u8BCD\u6216\u641C\u7D22\u8BCD", "\u8BC6\u522B\u4FE1\u606F"],
  asin: ["ASIN", "\u8BC6\u522B\u4FE1\u606F"],
  sku: ["SKU", "\u8BC6\u522B\u4FE1\u606F"],
  adType: ["\u5E7F\u544A\u7C7B\u578B", "\u8BC6\u522B\u4FE1\u606F"],
  matchType: ["\u5339\u914D\u65B9\u5F0F", "\u8BC6\u522B\u4FE1\u606F"],
  date: ["\u65E5\u671F", "\u65F6\u95F4\u4FE1\u606F"],
  rangeStart: ["\u7EDF\u8BA1\u5F00\u59CB\u65E5\u671F", "\u65F6\u95F4\u4FE1\u606F"],
  rangeEnd: ["\u7EDF\u8BA1\u7ED3\u675F\u65E5\u671F", "\u65F6\u95F4\u4FE1\u606F"],
  month: ["\u9884\u7B97\u6708\u4EFD", "\u65F6\u95F4\u4FE1\u606F"],
  occurredAt: ["\u53D8\u66F4\u65F6\u95F4 (UTC)", "\u65F6\u95F4\u4FE1\u606F"],
  rateDate: ["\u6C47\u7387\u65E5\u671F", "\u65F6\u95F4\u4FE1\u606F"],
  status: ["\u72B6\u6001", "\u6295\u653E\u8BBE\u7F6E"],
  budget: ["\u65E5\u9884\u7B97", "\u6295\u653E\u8BBE\u7F6E"],
  bid: ["\u7ADE\u4EF7", "\u6295\u653E\u8BBE\u7F6E"],
  strategy: ["\u7ADE\u4EF7\u7B56\u7565", "\u6295\u653E\u8BBE\u7F6E"],
  adjustment: ["\u7ADE\u4EF7\u8C03\u6574 (%)", "\u6295\u653E\u8BBE\u7F6E"],
  impressions: ["\u66DD\u5149\u91CF", "\u6548\u679C\u6307\u6807"],
  clicks: ["\u70B9\u51FB\u91CF", "\u6548\u679C\u6307\u6807"],
  spend: ["\u5E7F\u544A\u82B1\u8D39", "\u6548\u679C\u6307\u6807"],
  sales: ["\u5E7F\u544A\u9500\u552E\u989D", "\u6548\u679C\u6307\u6807"],
  orders: ["\u5E7F\u544A\u8BA2\u5355", "\u6548\u679C\u6307\u6807"],
  ctr: ["CTR (%)", "\u6548\u679C\u6307\u6807"],
  cpc: ["CPC", "\u6548\u679C\u6307\u6807"],
  acos: ["ACOS (%)", "\u6548\u679C\u6307\u6807"],
  roas: ["ROAS", "\u6548\u679C\u6307\u6807"],
  cvr: ["CVR (%)", "\u6548\u679C\u6307\u6807"],
  monthlyBudget: ["\u6708\u5EA6\u9884\u7B97", "\u6295\u653E\u8BBE\u7F6E"],
  monthlySpend: ["\u6708\u5EA6\u5DF2\u82B1\u8D39", "\u6548\u679C\u6307\u6807"],
  monthlyProjection: ["\u9884\u8BA1\u6708\u672B\u82B1\u8D39", "\u6548\u679C\u6307\u6807"],
  actor: ["\u53D1\u8D77\u4EBA", "\u65E5\u5FD7\u4FE1\u606F"],
  origin: ["\u53D1\u8D77\u5E73\u53F0", "\u65E5\u5FD7\u4FE1\u606F"],
  field: ["\u4FEE\u6539\u5B57\u6BB5", "\u65E5\u5FD7\u4FE1\u606F"],
  before: ["\u4FEE\u6539\u524D", "\u65E5\u5FD7\u4FE1\u606F"],
  after: ["\u4FEE\u6539\u540E", "\u65E5\u5FD7\u4FE1\u606F"],
  method: ["\u6267\u884C\u65B9\u5F0F", "\u65E5\u5FD7\u4FE1\u606F"],
  error: ["\u9519\u8BEF\u4FE1\u606F", "\u65E5\u5FD7\u4FE1\u606F"]
};
var metricKeys = ["impressions", "clicks", "spend", "sales", "orders", "ctr", "cpc", "acos", "roas", "cvr"];
var layouts = {
  sales: ["date", "spend", "sales", "acos", "roas"],
  traffic: ["date", "impressions", "clicks", "ctr", "cpc"],
  types: ["adType", ...metricKeys],
  funnel: metricKeys,
  budget: ["month", "monthlyBudget", "monthlySpend", "monthlyProjection"],
  campaigns: ["id", "name", "adType", "status", "budget", "strategy", ...metricKeys],
  adGroups: ["id", "name", "campaignName", "status", "bid", ...metricKeys],
  ads: ["id", "name", "campaignName", "adGroupName", "sku", "asin", "status", ...metricKeys],
  keywords: ["id", "text", "campaignName", "adGroupName", "matchType", "status", "bid", ...metricKeys],
  targets: ["id", "text", "asin", "campaignName", "adGroupName", "status", "bid", ...metricKeys],
  negatives: ["id", "text", "campaignName", "adGroupName", "matchType", "status"],
  searchTerms: ["id", "text", "campaignName", "adGroupName", "matchType", ...metricKeys],
  placements: ["id", "name", "campaignName", "adjustment", ...metricKeys],
  logs: ["id", "occurredAt", "campaignName", "adGroupName", "field", "before", "after", "origin", "actor", "method", "status", "error"]
};
function columnDefinitions(reportId) {
  return [.../* @__PURE__ */ new Set(["source", "storeName", "currency", ...reportId === "budget" ? [] : ["rangeStart", "rangeEnd"], ...layouts[reportId] || [], "originalCurrency", "exchangeRate", "rateDate"])].map((key) => ({ key, label: fields[key][0], group: fields[key][1] }));
}
var keyOf = (row) => row.storeId + "/" + row.id;
var validDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = /* @__PURE__ */ new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
var moneyKeys = ["budget", "bid", "monthlyBudget", "monthlySpend", "monthlyProjection"];
function configuredReports(data, options) {
  const { scope = {}, range, currency = "USD", campaignKeys = [], groupKeys = [], adTypes = [], aggregation = "day", currencyMode = "convert", recordMode = "all", context, sample = true } = options;
  if (!range || !validDate(range.start) || !validDate(range.end) || range.start > range.end) throw new Error("INVALID_RANGE");
  if (!["day", "week", "month", "period"].includes(aggregation)) throw new Error("INVALID_AGGREGATION");
  if (recordMode !== "all" && !context) throw new Error("NO_CONTEXT");
  const campaignAllowed = (row) => (!scope.storeId || scope.storeId === "all" || row.storeId === scope.storeId) && (!scope.adType || row.adType === scope.adType) && (!adTypes.length || adTypes.includes(row.adType)) && (!scope.campaignId || row.id === scope.campaignId) && (!campaignKeys.length || campaignKeys.includes(keyOf(row)));
  const campaigns = data.campaigns.filter(campaignAllowed);
  const campaignSet = new Set(campaigns.map(keyOf));
  const groups2 = data.adGroups.filter((row) => campaignSet.has(row.storeId + "/" + row.campaignId) && (!scope.adGroupId || row.id === scope.adGroupId) && (!groupKeys.length || groupKeys.includes(keyOf(row))));
  const groupFilter = Boolean(scope.adGroupId || groupKeys.length);
  const groupSet = new Set(groups2.map(keyOf));
  const filtered = { ...data, campaigns: groupFilter ? campaigns.filter((row) => groups2.some((group) => group.storeId === row.storeId && group.campaignId === row.id)) : campaigns, adGroups: groups2 };
  for (const view of ["ads", "keywords", "targets", "negatives", "searchTerms", "placements", "logs"]) {
    filtered[view] = (data[view] || []).filter((row) => campaignSet.has(row.storeId + "/" + row.campaignId) && (!groupFilter || groupSet.has(row.storeId + "/" + row.adGroupId)));
  }
  if (groupFilter) {
    const facts = data.performance.filter((row) => row.view === "adGroups" && groupSet.has(row.storeId + "/" + row.entityId));
    const replacement = /* @__PURE__ */ new Map();
    for (const fact of facts) {
      const group = groups2.find((row) => row.storeId === fact.storeId && row.id === fact.entityId);
      const key = [fact.storeId, group.campaignId, fact.date].join("/");
      if (!replacement.has(key)) replacement.set(key, []);
      replacement.get(key).push(fact);
    }
    filtered.performance = [...data.performance.filter((row) => row.view !== "campaigns"), ...[...replacement.values()].map((rows) => ({ view: "campaigns", entityId: groups2.find((group) => group.storeId === rows[0].storeId && group.id === rows[0].entityId).campaignId, storeId: rows[0].storeId, date: rows[0].date, ...aggregateMetrics(rows) }))];
  }
  const stores = data.stores.filter((store) => filtered.campaigns.some((row) => row.storeId === store.id));
  const partitions = currencyMode === "separate" ? [...new Set(stores.map((store) => store.currency))] : [currency];
  const combined = /* @__PURE__ */ new Map();
  for (const targetCurrency of partitions) {
    const localScope = { storeId: scope.storeId || "all" };
    let local = filtered;
    if (currencyMode === "separate") {
      const storeSet = new Set(stores.filter((store) => store.currency === targetCurrency).map((store) => store.id));
      local = { ...filtered };
      for (const key of ["campaigns", "adGroups", "ads", "keywords", "targets", "negatives", "searchTerms", "placements", "logs", "performance"]) local[key] = filtered[key].filter((row) => storeSet.has(row.storeId));
    }
    const sourceCurrencies = [...new Set(local.campaigns.map((row) => row.currency))];
    let reports = buildDownloadReports(local, { scope: localScope, range, currency: targetCurrency });
    for (const id of ["adGroups", "ads", "keywords", "targets", "negatives", "logs"]) reports.push({ id, rows: rowsForRange(local, localScope, id, range) });
    if (scope.adType || scope.campaignId || scope.adGroupId || campaignKeys.length || groupKeys.length || adTypes.length) reports.find((row) => row.id === "budget").rows = [];
    reports = reports.map((report) => ({ ...report, rows: (report.id === "logs" && context?.view === "logs" && recordMode !== "all" ? context.rows.filter((row) => local.campaigns.some((campaign) => campaign.storeId === row.storeId && campaign.id === row.campaignId)) : report.rows).filter((row) => report.id !== "logs" || row.occurredAt.slice(0, 10) >= range.start && row.occurredAt.slice(0, 10) <= range.end) }));
    const dailySpend = new Map(reports.find((report) => report.id === "sales").rows.map((row) => [row.date, row.spend]));
    for (const report of reports) {
      if (["sales", "traffic"].includes(report.id) && aggregation !== "day") {
        const buckets = /* @__PURE__ */ new Map();
        for (const row of report.rows) {
          let date = row.date;
          if (aggregation === "period") date = range.start + " ~ " + range.end;
          if (aggregation === "month") date = date.slice(0, 7);
          if (aggregation === "week") {
            const d = /* @__PURE__ */ new Date(date + "T00:00:00Z");
            d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
            date = d.toISOString().slice(0, 10);
          }
          if (!buckets.has(date)) buckets.set(date, []);
          buckets.get(date).push(report.id === "traffic" ? { ...row, spend: dailySpend.get(row.date) } : row);
        }
        report.rows = [...buckets].map(([date, rows]) => ({ date, ...aggregateMetrics(rows, { currency: targetCurrency }) }));
      }
      report.rows = report.rows.map((row) => {
        const nativeCurrency = data.stores.find((store2) => store2.id === row.storeId)?.currency || (sourceCurrencies.length === 1 ? sourceCurrencies[0] : row.currency) || targetCurrency;
        const factor = nativeCurrency === targetCurrency ? 1 : data.rates[nativeCurrency] / data.rates[targetCurrency];
        const changed = { ...row };
        const keepNative = report.id === "budget" || report.id === "logs";
        if (!keepNative) {
          if (!["sales", "traffic", "types", "funnel", "campaigns", "searchTerms", "placements"].includes(report.id) && report.id !== "negatives") Object.assign(changed, aggregateMetrics([row], { currency: targetCurrency, rates: data.rates }));
          for (const key of moneyKeys) if (typeof row[key] === "number") changed[key] = row[key] * factor;
        }
        const store = data.stores.find((store2) => store2.id === row.storeId);
        const campaign = data.campaigns.find((item) => item.storeId === row.storeId && item.id === row.campaignId);
        const group = data.adGroups.find((item) => item.storeId === row.storeId && item.id === row.adGroupId);
        return {
          ...changed,
          source: sample ? "\u793A\u4F8B\u6570\u636E" : "\u5E7F\u544A\u6570\u636E",
          storeName: store?.name || (scope.storeId === "all" ? "\u5168\u90E8\u5E97\u94FA" : data.stores.find((store2) => store2.id === scope.storeId)?.name),
          campaignName: campaign?.name,
          adGroupName: group?.name,
          currency: keepNative ? nativeCurrency : targetCurrency,
          originalCurrency: !row.storeId && sourceCurrencies.length > 1 ? sourceCurrencies.join(" / ") : nativeCurrency,
          exchangeRate: !row.storeId && sourceCurrencies.length > 1 ? null : keepNative ? 1 : factor,
          rateDate: data.rateDate,
          rangeStart: report.id === "budget" ? void 0 : range.start,
          rangeEnd: report.id === "budget" ? void 0 : range.end
        };
      });
      if (recordMode !== "all") {
        if (report.id !== context.view) continue;
        const allowed = new Set(recordMode === "selected" ? context.selectedKeys : context.rows.map(keyOf));
        report.rows = report.rows.filter((row) => allowed.has(keyOf(row)));
      }
      if (!combined.has(report.id)) combined.set(report.id, { id: report.id, rows: [] });
      combined.get(report.id).rows.push(...report.rows);
    }
  }
  return [...combined.values()];
}
function selectedColumns(reportId, value) {
  const supported = columnDefinitions(reportId).map((field) => field.key);
  const chosen = Array.isArray(value) ? [...new Set(value)].filter((key) => supported.includes(key)) : supported;
  if (!chosen.includes("source")) chosen.unshift("source");
  if (!chosen.includes("currency")) chosen.push("currency");
  return chosen;
}
function exportValue(value, key) {
  if (typeof value !== "number") return value;
  if (!Number.isFinite(value)) return null;
  const digits = ["impressions", "clicks", "orders"].includes(key) ? 0 : ["exchangeRate", "before", "after"].includes(key) ? 6 : key === "bid" ? 4 : 2;
  return Number(value.toFixed(digits));
}
function encodeReport(report, columns, { language = "zh", fields: definitions = columnDefinitions(report.id) } = {}) {
  if (!columns.length) throw new Error("NO_COLUMNS");
  const cell = (value) => {
    const raw = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return '"' + (typeof value === "string" && /^\s*[=+\-@]/.test(raw) ? "'" + raw : raw).replaceAll('"', '""') + '"';
  };
  const headings = columns.map((key) => language === "en" ? key : definitions.find((field) => field.key === key)?.label || key);
  return "\uFEFF" + [headings.map(cell).join(","), ...report.rows.map((row) => columns.map((key) => cell(exportValue(row[key], key))).join(","))].join("\r\n") + "\r\n";
}
function exportFilePlan(reports, { range, sample = true, currencyMode = "convert" } = {}) {
  const files = [];
  for (const report of reports.filter((report2) => report2.rows.length)) {
    const groups2 = currencyMode === "separate" ? [...new Set(report.rows.map((row) => row.currency))] : [null];
    for (const currency of groups2) {
      const rows = report.rows.filter((row) => !currency || row.currency === currency);
      const month = report.id === "budget" ? rows[0].month : [range?.start, range?.end].filter(Boolean).join("_");
      const name = ["dsh", sample ? "sample" : "ads", report.id, currency, month].filter(Boolean).join("-") + ".csv";
      files.push({ name, report: { ...report, rows } });
    }
  }
  return files;
}
function createExportFiles(reports, { columns = {}, language = "zh", range, sample = true, currencyMode = "convert" } = {}) {
  const files = Object.fromEntries(exportFilePlan(reports, { range, sample, currencyMode }).map(({ name, report }) => [
    name,
    strToU8(encodeReport(report, columns[report.id] || columnDefinitions(report.id).map((field) => field.key), { language }))
  ]));
  const names = Object.keys(files);
  if (!names.length) throw new Error("NO_REPORTS");
  return names.length === 1 ? { bytes: files[names[0]], extension: "csv", filename: names[0], files: names } : { bytes: zipSync(files), extension: "zip", filename: ["dsh", sample ? "sample" : "ads", "reports", range?.start, range?.end].filter(Boolean).join("-") + ".zip", files: names };
}
function sanitizeTemplate(value) {
  if (!value || typeof value !== "object") throw new Error("INVALID_TEMPLATE");
  const columns = {};
  for (const id of Object.keys(reportLabels)) if (Array.isArray(value.columns?.[id])) columns[id] = selectedColumns(id, value.columns[id]);
  return { columns, language: value.language === "en" ? "en" : "zh", reports: Array.isArray(value.reports) ? value.reports.filter((id) => id in reportLabels) : [] };
}

// plugins/amazon-ads-workbench/ui/components.jsx
var import_react = __toESM(require("react"), 1);

// plugins/amazon-ads-workbench/ui/locale.js
var phrases = {
  "\u6240\u9009\u6A21\u578B\u6216\u63A8\u7406\u7B49\u7EA7\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9": "Selected model or reasoning effort is unavailable. Choose again.",
  "\u6A21\u578B\u5217\u8868\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5": "Model list could not be loaded. Try again.",
  "\u63A8\u7406\u7B49\u7EA7\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5": "Reasoning options could not be loaded. Try again.",
  "\u5BBF\u4E3B\u9ED8\u8BA4\u6A21\u578B": "Host default model",
  "\u6A21\u578B\u9ED8\u8BA4": "Model default",
  "\u6A21\u578B\u4E0E\u63A8\u7406\u7B49\u7EA7": "Model and reasoning effort",
  "\u52A0\u8F7D\u6A21\u578B\u4E2D": "Loading models",
  "\u9884\u89C8\u672A\u63A5\u5165\u6A21\u578B": "Models are not connected in preview",
  "\u4E34\u65F6\u4FA7\u804A\u6A21\u578B\u8BBE\u7F6E": "Temporary chat model settings",
  "\u4EC5\u672C\u6B21\u4E34\u65F6\u5BF9\u8BDD": "For this temporary chat only",
  "\u5237\u65B0\u6A21\u578B\u5217\u8868": "Refresh models",
  "\u4E34\u65F6\u4FA7\u804A\u6A21\u578B": "Temporary chat model",
  "\u4F7F\u7528\u5BBF\u4E3B\u9ED8\u8BA4": "Use host default",
  "\u63A8\u7406\u7B49\u7EA7": "Reasoning effort",
  "\u4E34\u65F6\u63A8\u7406\u7B49\u7EA7": "Temporary reasoning effort",
  "\u8BE5\u6A21\u578B\u4E0D\u652F\u6301\u63A8\u7406\u7B49\u7EA7": "No selectable reasoning effort",
  "\u5173\u95ED\u540E\u6062\u590D\u5BBF\u4E3B\u9ED8\u8BA4\uFF0C\u4E0D\u4FEE\u6539\u5168\u5C40\u8BBE\u7F6E": "Closing restores the host default. Global settings stay unchanged.",
  "\u90E8\u5206\u63D0\u4F9B\u65B9\u7684\u6A21\u578B\u5217\u8868\u6682\u4E0D\u53EF\u7528\uFF0C\u53EF\u5237\u65B0\u91CD\u8BD5": "Some providers are temporarily unavailable. Refresh to try again.",
  "\u6682\u65E0\u5DF2\u52A0\u8F7D\u6A21\u578B\uFF0C\u8BF7\u5148\u5728\u5BBF\u4E3B\u8BBE\u7F6E\u4E2D\u914D\u7F6E": "No loaded models. Configure a provider in host settings first.",
  "\u6A21\u578B": "Model",
  "\u4E34\u65F6\u5BF9\u8BDD \xB7 \u5173\u95ED\u540E\u6E05\u7A7A\uFF0C\u4E0D\u52A0\u5165\u4F1A\u8BDD\u8BB0\u5F55": "Temporary chat \xB7 cleared on close, not added to history",
  "\u4E34\u65F6\u8BB0\u5F55\u5DF2\u6E05\u7A7A\uFF0C\u53D6\u6D88\u8BF7\u6C42\u672A\u9001\u8FBE\uFF0C\u540E\u53F0\u5C06\u5728\u8D85\u65F6\u540E\u505C\u6B62": "Local chat cleared. Cancellation could not be delivered; the request will stop at its timeout.",
  "\u56DE\u7B54\u5DF2\u8FBE\u5230\u957F\u5EA6\u9650\u5236\uFF0C\u53EF\u7EE7\u7EED\u8FFD\u95EE": "Response limit reached. You can ask a follow-up.",
  "\u4E34\u65F6\u5BF9\u8BDD\u5185\u5BB9\u8F83\u957F\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB": "This temporary chat is too long. Start a new chat.",
  "\u4E34\u65F6\u5BF9\u8BDD\u5DF2\u8D85\u65F6\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB": "Temporary chat expired. Start a new chat.",
  "AI\u54CD\u5E94\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u6216\u68C0\u67E5\u9ED8\u8BA4\u6A21\u578B\u8BBE\u7F6E": "AI response failed. Retry or check the default model settings.",
  "\u62A5\u8868\u5BFC\u51FA": "Report export",
  "\u62A5\u8868\u76EE\u5F55": "Report library",
  "\u6982\u89C8\u62A5\u8868": "Overview reports",
  "\u6295\u653E\u660E\u7EC6": "Delivery details",
  "\u53D8\u66F4\u8BB0\u5F55": "Changes",
  "\u72EC\u7ACB\u914D\u7F6E\u6BCF\u4EFD\u62A5\u8868\u7684\u5B57\u6BB5\u4E0E\u987A\u5E8F": "Configure columns and order for each report.",
  "\u8303\u56F4\u8BBE\u7F6E": "Scope",
  "\u8868\u5934\u914D\u7F6E": "Columns",
  "\u6570\u636E\u9884\u89C8": "Preview",
  "\u5BFC\u51FA\u914D\u7F6E": "Export configuration",
  "\u6307\u5B9A\u5E7F\u544A\u6D3B\u52A8\u4E0E\u5E7F\u544A\u7EC4": "Choose campaigns and ad groups",
  "\u4E2A\u6D3B\u52A8": "campaigns",
  "\u4E2A\u5E7F\u544A\u7EC4": "ad groups",
  "\u5168\u90E8\u6D3B\u52A8": "All campaigns",
  "\u5168\u90E8\u5E7F\u544A\u7EC4": "All ad groups",
  "\u67E5\u770B\u9884\u89C8": "View preview",
  "\u6BCF\u4EFD\u62A5\u8868\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u5185\u5BB9\u5B57\u6BB5": "Select at least one content field in each report.",
  "\u91D1\u989D\u5355\u4F4D\u89C1\u5E01\u79CD\u5217\uFF1B\u6708\u5EA6\u8BA1\u5212\u548C\u65E5\u5FD7\u53D8\u66F4\u91D1\u989D\u4FDD\u7559\u539F\u5E01\u3002": "Amount units are in the currency column. Monthly plans and logged changes retain their original currencies.",
  "\u5148\u9009\u8303\u56F4\u4E0E\u62A5\u8868\uFF0C\u518D\u914D\u7F6E\u8868\u5934\uFF0C\u9884\u89C8\u540E\u4E0B\u8F7D\u3002\u591A\u4EFDCSV\u81EA\u52A8\u6253\u5305ZIP\u3002": "Choose scope and reports, configure columns, then preview and download. Multiple CSV files are packed into a ZIP.",
  "\u4E0B\u8F7D\u8303\u56F4": "Export scope",
  "\u4E0B\u8F7D\u5E97\u94FA": "Export store",
  "\u65E5\u671F\u8303\u56F4": "Date range",
  "\u4E0B\u8F7D\u65E5\u671F\u8303\u56F4": "Export date range",
  "\u6CBF\u7528\u5F53\u524D\u65E5\u671F": "Use current dates",
  "\u6700\u8FD114\u5929": "Last 14 days",
  "\u6700\u8FD130\u5929": "Last 30 days",
  "\u81EA\u5B9A\u4E49\u65E5\u671F": "Custom dates",
  "\u5F00\u59CB\u65E5\u671F": "Start date",
  "\u7ED3\u675F\u65E5\u671F": "End date",
  "\u4E0B\u8F7D\u5F00\u59CB\u65E5\u671F": "Export start date",
  "\u4E0B\u8F7D\u7ED3\u675F\u65E5\u671F": "Export end date",
  "\u8BB0\u5F55\u8303\u56F4": "Records",
  "\u6307\u5B9A\u8303\u56F4\u5168\u90E8\u8BB0\u5F55\uFF08\u542B\u5206\u9875\u5916\uFF09": "All matching records, including other pages",
  "\u8FDB\u5165\u4E0B\u8F7D\u4E2D\u5FC3\u524D\u7684\u7B5B\u9009\u7ED3\u679C": "Previous table: filtered records",
  "\u8FDB\u5165\u4E0B\u8F7D\u4E2D\u5FC3\u524D\u9009\u4E2D\u7684\u8BB0\u5F55": "Previous table: selected records",
  "\u8D8B\u52BF\u6C47\u603B\u65B9\u5F0F": "Trend grouping",
  "\u6309\u65E5": "Daily",
  "\u6309\u5468\uFF08\u5468\u4E00\u5F00\u59CB\uFF09": "Weekly (Monday start)",
  "\u6309\u6708": "Monthly",
  "\u6574\u4E2A\u671F\u95F4": "Full period",
  "\u5E01\u79CD\u5904\u7406": "Currency handling",
  "\u7EDF\u4E00\u6362\u7B97": "Convert to one currency",
  "\u6309\u539F\u5E01\u79CD\u5206\u5F00\u6587\u4EF6": "Separate files by original currency",
  "\u76EE\u6807\u5E01\u79CD": "Target currency",
  "\u4E0D\u52FE\u9009\u8868\u793A\u5168\u90E8": "None selected means all",
  "\u5E7F\u544A\u6D3B\u52A8\u591A\u9009": "Select campaigns",
  "\u5E7F\u544A\u7EC4\u591A\u9009": "Select ad groups",
  "\u641C\u7D22\u540D\u79F0": "Search names",
  "\u5168\u90E8": "All",
  "\u5DF2\u52A0\u8F7D\u6570\u636E\u671F\u95F4": "Loaded reporting period",
  "\u4EC5\u5BFC\u51FA\u5DF2\u52A0\u8F7D\u6570\u636E": "Only loaded data is exported",
  "\u6708\u5EA6\u9884\u7B97\u6309\u6708\u5EA6\u8BA1\u5212\u5BFC\u51FA\uFF0C\u65E5\u5FD7\u6309UTC\u53D8\u66F4\u65F6\u95F4\u7B5B\u9009\uFF1B\u8D8B\u52BF\u6C47\u603B\u65B9\u5F0F\u4EC5\u7528\u4E8E\u8D8B\u52BF\u62A5\u8868\u3002": "Budget uses the monthly store plan; logs use UTC event dates. Grouping applies to trend reports only.",
  "\u6765\u6E90\u8868\u683C": "Source table",
  "\u4EC5\u5BFC\u51FA\u6765\u6E90\u8868\u683C\u5BF9\u5E94\u62A5\u8868": "Only the report matching the source table is exported",
  "\u8BF7\u5148\u5728\u8868\u683C\u4E2D\u7B5B\u9009\u6216\u9009\u62E9\u8BB0\u5F55": "Filter or select rows in a table first",
  "\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5F00\u59CB\u548C\u7ED3\u675F\u65E5\u671F": "Choose valid start and end dates",
  "\u914D\u7F6E\u8868\u5934": "Configure columns",
  "\u5BFC\u51FA\u8868\u5934": "Export columns",
  "\u5F53\u524D\u914D\u7F6E\u62A5\u8868": "Report to configure",
  "\u8868\u5934\u8BED\u8A00": "Header language",
  "\u4E2D\u6587\u8868\u5934": "Chinese headers",
  "\u82F1\u6587\u5B57\u6BB5\u540D": "English field names",
  "\u5E38\u7528\u8868\u5934\u6A21\u677F": "Column templates",
  "\u6A21\u677F\u540D\u79F0": "Template name",
  "\u9009\u62E9\u6A21\u677F": "Choose template",
  "\u4FDD\u5B58\u6A21\u677F": "Save template",
  "\u6A21\u677F\u5DF2\u4FDD\u5B58": "Template saved",
  "\u6062\u590D\u9ED8\u8BA4\u8868\u5934": "Reset columns",
  "\u6E05\u9664\u53EF\u9009\u8868\u5934": "Clear optional columns",
  "\u8BC6\u522B\u4FE1\u606F": "Identity",
  "\u65F6\u95F4\u4FE1\u606F": "Time",
  "\u6295\u653E\u8BBE\u7F6E": "Delivery settings",
  "\u6548\u679C\u6307\u6807": "Performance",
  "\u65E5\u5FD7\u4FE1\u606F": "Change details",
  "\u5BFC\u51FA\u5B57\u6BB5": "Export field",
  "\u5DF2\u9009\u8868\u5934\u987A\u5E8F": "Selected column order",
  "\u9884\u89C8\u4E0E\u4E0B\u8F7D": "Preview and download",
  "\u524D10\u884C\u9884\u89C8": "First 10 rows",
  "\u5217": "columns",
  "\u4EFD\u62A5\u8868": "reports",
  "\u591A\u6587\u4EF6\u81EA\u52A8\u6253\u5305ZIP": "Multiple files are packed into ZIP",
  "\u5DF2\u751F\u6210\u4E0B\u8F7D\u6587\u4EF6": "Download file generated",
  "\u6587\u4EF6\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8303\u56F4\u548C\u8868\u5934\u540E\u91CD\u8BD5": "File generation failed. Check scope and columns and try again.",
  "\u65E0\u6CD5\u8BFB\u53D6\u6A21\u677F\uFF0C\u53EF\u7EE7\u7EED\u914D\u7F6E\u5E76\u4E0B\u8F7D": "Templates could not be read. You can still configure and download.",
  "\u6A21\u677F\u4FDD\u5B58\u5931\u8D25\uFF0C\u5F53\u524D\u914D\u7F6E\u4ECD\u53EF\u4E0B\u8F7D": "Template could not be saved. Current settings can still be downloaded.",
  "\u6570\u636E\u6765\u6E90": "Data source",
  "\u539F\u5E01\u79CD": "Original currency",
  "\u6362\u7B97\u6C47\u7387": "Conversion rate",
  "\u8BB0\u5F55ID": "Record ID",
  "\u7EDF\u8BA1\u5F00\u59CB\u65E5\u671F": "Reporting start date",
  "\u7EDF\u8BA1\u7ED3\u675F\u65E5\u671F": "Reporting end date",
  "\u9884\u7B97\u6708\u4EFD": "Budget month",
  "\u53D8\u66F4\u65F6\u95F4 (UTC)": "Change time (UTC)",
  "\u6C47\u7387\u65E5\u671F": "Exchange-rate date",
  "CTR (%)": "CTR (%)",
  "ACOS (%)": "ACOS (%)",
  "CVR (%)": "CVR (%)",
  "\u7ADE\u4EF7\u8C03\u6574 (%)": "Bid adjustment (%)",
  "\u5173\u952E\u8BCD\u6216\u641C\u7D22\u8BCD": "Keyword or search term",
  "\u6708\u5EA6\u5DF2\u82B1\u8D39": "Month-to-date spend",
  "\u9884\u8BA1\u6708\u672B\u82B1\u8D39": "Projected month-end spend",
  "\u4FEE\u6539\u524D": "Before",
  "\u4FEE\u6539\u540E": "After",
  "\u9519\u8BEF\u4FE1\u606F": "Error details",
  "\u4E0B\u8F7D\u4E2D\u5FC3": "Download center",
  "\u53EF\u4E0B\u8F7D\u62A5\u8868": "Available reports",
  "\u9009\u62E9\u5168\u90E8\u62A5\u8868": "Select all reports",
  "\u5168\u9009": "Select all",
  "\u5DF2\u9009\u62E9": "Selected",
  "\u4E0B\u8F7D\u6240\u9009": "Download selected",
  "\u4E0B\u8F7D": "Download",
  "\u6682\u65E0\u53EF\u4E0B\u8F7D\u6570\u636E": "No data available for download",
  "\u5DF2\u751F\u6210CSV\u6587\u4EF6": "CSV file generated",
  "\u6309\u65E5\u6C47\u603B": "Daily totals",
  "\u5BFC\u51FA\u5F53\u524D\u8303\u56F4\u7684\u5168\u90E8\u8BB0\u5F55": "All records in the current scope",
  "\u6309\u5F53\u524D\u5E7F\u544A\u8303\u56F4\u6C47\u603B": "Totals for the current ad scope",
  "\u6309\u5E97\u94FA\u6708\u5EA6\u8BA1\u5212\u5BFC\u51FA\uFF0C\u4E0D\u53D7\u9876\u90E8\u65E5\u671F\u8303\u56F4\u5F71\u54CD": "Monthly store plan; independent of the date filter",
  "\u9009\u62E9\u9700\u8981\u7684\u62A5\u8868\uFF0C\u6309\u5F53\u524D\u5E97\u94FA\u3001\u5E7F\u544A\u8303\u56F4\u548C\u65F6\u95F4\u4E0B\u8F7D\u3002\u591A\u4E2A\u62A5\u8868\u5408\u5E76\u4E3A\u4E00\u4E2ACSV\uFF0C\u4EE5report\u5217\u533A\u5206\u3002": "Choose reports for the current store, ad scope and dates. Selected reports share one CSV, identified by the report column.",
  "\u4E9A\u9A6C\u900A\u5E7F\u544A\u5DE5\u4F5C\u53F0": "Amazon Ads Workbench",
  "\u5E97\u94FA\u7EA7\u7ECF\u8425\u603B\u89C8": "Store performance overview",
  "\u70B9\u51FB\u8282\u70B9\u67E5\u770B\u6570\u636E\uFF0C\u52A0\u51CF\u53F7\u5C55\u5F00\u4E0B\u7EA7": "Select a name to view data; expand with + / \u2212",
  "\u6570\u636E\u6765\u81EA\u865A\u6784\u6837\u4F8B\uFF0C\u53EF\u4F53\u9A8C\u4EA4\u4E92": "Fictional sample data with interactive workflows",
  "\u8FDE\u63A5\u5931\u8D25\uFF0C\u70B9\u51FB\u5237\u65B0\u91CD\u8BD5": "Connection failed; refresh to retry",
  "\u9884\u7B97": "Budget",
  "\u9884\u7B97\u8303\u56F4": "Budget scope",
  "\u6210\u4EA4": "Orders",
  "\u62A5\u544A\u65F6\u533A": "Report timezone",
  "\u5355\u72EC\u4FDD\u7559\u539F\u59CB\u8BC1\u636E": "Original evidence retained",
  "\u65E5\u5FD7\u65F6\u95F4\u8303\u56F4": "History time range",
  "\u5168\u90E8\u65F6\u95F4": "All time",
  "\u62A5\u544A\u671F\u95F4": "Report period",
  "\u6A21\u62DF\u72B6\u6001\u8C03\u6574": "Simulated state change",
  "\u751F\u6210\u4FEE\u6539\u9884\u89C8": "Generate preview",
  "\u66F4\u65B0": "Update",
  "\u9884\u7B97\u6765\u6E90\u4E3A\u5E97\u94FA\u6708\u5EA6\u8BA1\u5212": "Budget from store monthly plan",
  "\u8303\u56F4\u6682\u65E0\u9884\u7B97\u8BA1\u5212": "No budget plan for this scope",
  "\u53D1\u9001\u5F53\u524D\u9009\u4E2D\u6570\u636E": "Send selected rows",
  "\u6570\u636E\u4E0D\u8DB3\uFF0C\u7EE7\u7EED\u89C2\u5BDF": "Insufficient data; keep monitoring",
  "\u6309ACOS\u6392\u5E8F": "Sort by ACOS",
  "\u6309\u82B1\u8D39\u6392\u5E8F": "Sort by spend",
  "\u672C\u5730\u9884\u89C8": "Local preview",
  "\u793A\u4F8B\u7B56\u7565": "Sample strategy",
  "\u624B\u52A8\u786E\u8BA4\u540E\u6267\u884C": "Requires user confirmation",
  "\u67E5\u770B\u7B56\u7565\u8BF4\u660E": "View strategy details",
  "\u7B56\u7565\u8BF4\u660E": "Strategy details",
  "\u5206\u65F6\u7B56\u7565\u9700\u771F\u5B9E\u6570\u636E\u4E0E\u6267\u884C\u5668\u63A5\u5165": "Dayparting requires live data and an execution adapter",
  "\u9AD8": "High",
  "\u4F4E": "Low",
  "\u505C\u6B62": "Stop",
  "\u9519\u8BEF": "Error",
  "AI\u4F1A\u8BDD\u521B\u5EFA\u5931\u8D25": "Could not create AI session",
  "AI\u54CD\u5E94\u5931\u8D25": "AI response failed",
  "\u5148\u57FA\u4E8E\u5F53\u524D\u6570\u636E\u5206\u6790\u95EE\u9898": "Analyze a question using the current data",
  "\u4FDD\u7559\u5F53\u524D\u7B5B\u9009\u4E0E\u9009\u62E9": "Current filters and selections are kept",
  "\u8FDE\u63A5\u72B6\u6001": "Connection status",
  "\u672A\u6388\u6743": "Not authorized",
  "\u62A5\u544A\u540C\u6B65": "Report sync",
  "\u672A\u540C\u6B65": "Not synced",
  "\u5386\u53F2\u65E5\u5FD7\u80FD\u529B": "History capability",
  "\u9700\u9A8C\u8BC1\u63A5\u53E3\u8986\u76D6\u8303\u56F4\u4E0E\u8EAB\u4EFD\u5B57\u6BB5": "API coverage and actor fields need verification",
  "\u6837\u4F8B\u6A21\u5F0F\u53EF\u5173\u95ED": "Sample mode can be disabled",
  "\u5728\u63D2\u4EF6\u914D\u7F6E\u4E2D\u5C06mode\u8BBE\u4E3Aempty": "Set mode to empty in plugin configuration",
  "ACOS\u6309\u603B\u82B1\u8D39\u9664\u4EE5\u603B\u9500\u552E\u989D\u8BA1\u7B97": "ACOS is total spend divided by total ad sales",
  "\u6CA1\u6709\u5206\u6BCD\u6216\u7F3A\u5931\u6570\u636E\u65F6\u663E\u793A\u6A2A\u6760": "A dash means missing data or a zero denominator",
  "\u54C1\u724C\u63A8\u5E7F\u4E0E\u5C55\u793A\u578B\u63A8\u5E7F\u6309\u5404\u81EA\u53EF\u7528\u5BF9\u8C61\u5C55\u793A": "Brand and Display ads show their supported objects",
  "\u62D6\u52A8\u8C03\u6574\u7ED3\u6784\u6811\u5BBD\u5EA6": "Drag to resize the hierarchy",
  "\u9009\u62E9\u5168\u90E8\u8BB0\u5F55": "Select all rows",
  "\u5E93\u5B58\u5929\u6570": "Days of stock",
  "\u5173\u952E\u8BCD\u4E0E\u5546\u54C1\u6295\u653E": "Keywords & product targets",
  "\u76EE\u6807\u65F6\u533A": "Schedule timezone",
  "\u7B56\u7565\u4EC5\u4F9B\u53C2\u8003\uFF0C\u5C1A\u672A\u6267\u884C": "Illustrative strategy; not executed",
  "\u53D1\u9001\u5931\u8D25\uFF0C\u53EF\u91CD\u8BD5": "Send failed; retry",
  "\u540C\u6B65\u5F53\u524D\u8303\u56F4": "Sync current scope",
  "\u5DF2\u5E26\u5165\u8303\u56F4": "Context included",
  "\u5DF2\u9009\u6570\u636E": "Selected rows",
  "\u4EC5\u67E5\u8BE2\u4E0E\u751F\u6210\u8349\u6848\uFF0C\u786E\u8BA4\u540E\u6A21\u62DF": "Read and draft only; confirmation runs a simulation",
  "\u62A5\u8868\u4E0E\u5E93\u5B58\u4E3A\u793A\u4F8B\u53E3\u5F84": "Reports and inventory are sample definitions",
  "\u4EC5\u663E\u793A\u6709\u5E7F\u544A\u6570\u636E\u7684\u5546\u54C1": "Only products with ad data are shown",
  "\u5E7F\u544A\u5F52\u56E0\u9500\u552E": "Ad-attributed sales",
  "\u53D8\u66F4\u65F6\u95F4\u6309UTC\u663E\u793A": "Change timestamps shown in UTC",
  "\u4E9A\u9A6C\u900A\u5E7F\u544A": "Amazon Ads",
  "\u5E7F\u544A\u5DE5\u4F5C\u53F0": "Ads workbench",
  "\u5168\u5C40\u770B\u677F": "Dashboard",
  "\u5E7F\u544A\u6D3B\u52A8": "Campaigns",
  "\u5E7F\u544A\u7EC4": "Ad groups",
  "\u6295\u653E\u7BA1\u7406": "Targeting",
  "\u63A8\u5E7F\u5546\u54C1": "Advertised products",
  "\u5E7F\u544A": "Ads",
  "\u5173\u952E\u8BCD": "Keywords",
  "\u5546\u54C1\u6295\u653E": "Product targets",
  "\u5426\u5B9A\u6295\u653E": "Negative targets",
  "\u641C\u7D22\u8BCD": "Search terms",
  "\u5E7F\u544A\u4F4D": "Placements",
  "\u64CD\u4F5C\u65E5\u5FD7": "Change history",
  "\u5546\u54C1\u8BCA\u65AD": "Product diagnosis",
  "\u9884\u7B97\u4E0E\u7B56\u7565": "Budget & strategy",
  "\u6388\u6743\u4E0E\u540C\u6B65": "Connection & sync",
  "\u793A\u4F8B\u6570\u636E": "Sample data",
  "\u5C1A\u672A\u63A5\u5165": "Not connected",
  "\u5168\u90E8\u5E97\u94FA": "All stores",
  "\u5E97\u94FA": "Store",
  "\u6700\u8FD17\u5929": "Last 7 days",
  "\u6700\u8FD13\u5929": "Last 3 days",
  "\u65F6\u95F4\u8303\u56F4": "Date range",
  "\u6C47\u603B\u5E01\u79CD": "Report currency",
  "\u6309\u5E97\u94FA\u65F6\u533A": "Store timezone",
  "\u5E7F\u544A\u7ED3\u6784": "Ad hierarchy",
  "\u641C\u7D22\u6D3B\u52A8\u3001\u5E7F\u544A\u7EC4\u3001SKU": "Search campaign, group or SKU",
  "\u5C55\u5F00\u5168\u90E8": "Expand all",
  "\u6536\u8D77\u5168\u90E8": "Collapse all",
  "\u5237\u65B0\u7ED3\u6784": "Refresh hierarchy",
  "\u5237\u65B0": "Refresh",
  "\u6536\u8D77\u7ED3\u6784\u6811": "Collapse hierarchy",
  "\u5C55\u5F00\u7ED3\u6784\u6811": "Open hierarchy",
  "\u5F53\u524D\u8303\u56F4": "Current scope",
  "\u8FD4\u56DE\u5168\u5C40": "Reset scope",
  "\u5546\u54C1\u63A8\u5E7F": "Sponsored Products",
  "\u54C1\u724C\u63A8\u5E7F": "Sponsored Brands",
  "\u5C55\u793A\u578B\u63A8\u5E7F": "Sponsored Display",
  "\u5E7F\u544A\u7EC4\u5408": "Portfolios",
  "\u6295\u653E\u4E2D": "Enabled",
  "\u5DF2\u6682\u505C": "Paused",
  "\u5DF2\u5F52\u6863": "Archived",
  "\u624B\u52A8": "Manual",
  "\u81EA\u52A8": "Auto",
  "\u8BCD": "Keyword",
  "\u54C1": "Product",
  "\u5E7F\u544A\u82B1\u8D39": "Spend",
  "\u5E7F\u544A\u9500\u552E\u989D": "Ad sales",
  "\u5E7F\u544A\u8BA2\u5355": "Ad orders",
  "\u66DD\u5149": "Impressions",
  "\u70B9\u51FB": "Clicks",
  "\u603B\u9500\u552E\u989D": "Total sales",
  "\u8BA2\u5355": "Orders",
  "\u8F83\u524D\u671F": "Compared with prior period",
  "\u67E5\u770B\u660E\u7EC6": "View details",
  "\u5BFC\u51FA": "Export",
  "\u95EEAI": "Ask AI",
  "\u8D8B\u52BF": "Trend",
  "\u82B1\u8D39\u4E0E\u9500\u552E\u8868\u73B0": "Spend & sales",
  "\u66DD\u5149\u4E0E\u70B9\u51FB": "Impressions & clicks",
  "\u8F6C\u5316\u6548\u7387": "Conversion efficiency",
  "\u5E7F\u544A\u7C7B\u578B\u5206\u5E03": "Ad type distribution",
  "\u5E7F\u544A\u4F4D\u8868\u73B0": "Placement performance",
  "\u8F6C\u5316\u6F0F\u6597": "Conversion funnel",
  "\u5E7F\u544A\u8BA2\u5355\u91CF": "Ad orders",
  "\u6D3B\u52A8\u6392\u884C\u699C": "Top campaigns",
  "\u5546\u54C1\u6392\u884C\u699C": "Top products",
  "\u641C\u7D22\u8BCD\u6392\u884C\u699C": "Top search terms",
  "\u67E5\u770B\u5168\u90E8": "View all",
  "\u672C\u6708\u9884\u7B97\u8FDB\u5EA6": "Monthly budget pacing",
  "\u5DF2\u82B1\u8D39": "Spent",
  "\u6708\u5EA6\u9884\u7B97": "Budget",
  "\u9884\u8BA1\u6708\u672B": "Projected spend",
  "\u8FDB\u5EA6\u6B63\u5E38": "On pace",
  "\u6570\u636E\u53E3\u5F84": "Data definitions",
  "\u793A\u4F8B\u6C47\u7387": "Sample exchange rate",
  "\u5168\u90E8\u5E7F\u544A": "All ads",
  "\u540D\u79F0": "Name",
  "\u7C7B\u578B": "Type",
  "\u72B6\u6001": "Status",
  "\u65E5\u9884\u7B97": "Daily budget",
  "\u82B1\u8D39": "Spend",
  "\u9500\u552E\u989D": "Sales",
  "\u64CD\u4F5C": "Action",
  "\u67E5\u770B": "View",
  "\u7F16\u8F91": "Edit",
  "\u641C\u7D22\u540D\u79F0\u3001\u5173\u952E\u8BCD\u3001ASIN": "Search name, term or ASIN",
  "\u5168\u90E8\u72B6\u6001": "All states",
  "\u6295\u653E\u65B9\u5F0F": "Targeting",
  "\u7ADE\u4EF7": "Bid",
  "\u5339\u914D\u65B9\u5F0F": "Match type",
  "\u7CBE\u51C6": "Exact",
  "\u8BCD\u7EC4": "Phrase",
  "\u5E7F\u6CDB": "Broad",
  "\u5426\u5B9A\u7CBE\u51C6": "Negative exact",
  "\u5426\u5B9A\u8BCD\u7EC4": "Negative phrase",
  "\u5EFA\u8BAE": "Suggestion",
  "\u6536\u5272\u7CBE\u51C6": "Harvest exact",
  "\u8BC4\u4F30\u964D\u4EF7": "Review bid",
  "\u8BC4\u4F30\u5426\u5B9A": "Review negative",
  "\u7EE7\u7EED\u89C2\u5BDF": "Monitor",
  "\u65E0\u8F6C\u5316\u9AD8\u82B1\u8D39": "Spend without orders",
  "\u9AD8\u6548\u8BCD\u5F85\u6536\u5272": "Harvest candidates",
  "\u5168\u90E8\u641C\u7D22\u8BCD": "All search terms",
  "\u9009\u4E2D": "Selected",
  "\u9879": "items",
  "\u8C03\u6574\u9884\u7B97": "Adjust budget",
  "\u6682\u505C": "Pause",
  "\u5F00\u542F": "Enable",
  "\u6E05\u9664\u9009\u62E9": "Clear selection",
  "\u65E0\u5339\u914D\u6570\u636E": "No matching data",
  "\u5207\u6362\u8303\u56F4\u6216\u6E05\u9664\u7B5B\u9009": "Change scope or clear filters",
  "\u6761\u8BB0\u5F55": "records",
  "\u5408\u5E76\u89C6\u56FE": "Merged view",
  "\u539F\u59CB\u8BB0\u5F55": "Source records",
  "\u539F\u59CB\u8BC1\u636E": "Source evidence",
  "\u65F6\u95F4": "Time",
  "\u5BF9\u8C61": "Entity",
  "\u4FEE\u6539\u5B57\u6BB5": "Field",
  "\u4FEE\u6539\u524D\u540E": "Before / after",
  "\u53D1\u8D77\u5E73\u53F0": "Origin",
  "\u53D1\u8D77\u4EBA": "Initiator",
  "\u6267\u884C\u65B9\u5F0F": "Execution",
  "\u7ED3\u679C": "Result",
  "\u5173\u8054\u72B6\u6001": "Correlation",
  "\u672C\u5730\u64CD\u4F5C": "Local operation",
  "\u4E9A\u9A6C\u900A\u540E\u53F0": "Amazon console",
  "\u5916\u90E8\u6765\u6E90\u672A\u786E\u8BA4": "External origin unknown",
  "\u5E73\u53F0\u672A\u63D0\u4F9B": "Not supplied",
  "\u5DF2\u786E\u8BA4": "Confirmed",
  "\u63A8\u5B9A\u5173\u8054": "Inferred",
  "\u5F85\u6838\u5BF9": "Needs review",
  "\u5B58\u5728\u51B2\u7A81": "Conflict",
  "\u672A\u5173\u8054": "Unmatched",
  "\u6210\u529F": "Succeeded",
  "\u5931\u8D25": "Failed",
  "\u89C4\u5219": "Rule",
  "AI\u8F85\u52A9": "AI-assisted",
  "\u672A\u77E5": "Unknown",
  "\u5168\u90E8\u5E73\u53F0": "All origins",
  "\u5168\u90E8\u64CD\u4F5C\u4EBA": "All initiators",
  "\u8BB0\u5F55\u6765\u6E90": "Evidence source",
  "DSH\u6D41\u6C34": "DSH operation",
  "\u4E9A\u9A6C\u900A\u5386\u53F2": "Amazon history",
  "\u793A\u4F8B\u56DE\u6D41": "Simulated evidence",
  "\u5173\u8054\u4F9D\u636E": "Correlation evidence",
  "\u5171\u540C\u6807\u8BC6\u4E0E\u5B57\u6BB5\u4E00\u81F4": "Shared identity and matching values",
  "\u552F\u4E00\u5019\u9009\u4E0E\u5B57\u6BB5\u65F6\u95F4\u4E00\u81F4": "Unique candidate with matching values and time",
  "\u672A\u5F3A\u5236\u5408\u5E76": "Not forcibly merged",
  "\u64CD\u4F5C\u8BE6\u60C5": "Change details",
  "\u5173\u95ED": "Close",
  "\u53D6\u6D88": "Cancel",
  "\u9884\u7B97\u8C03\u6574\u9884\u89C8": "Budget change preview",
  "\u5F53\u524D\u503C": "Current value",
  "\u62DF\u4FEE\u6539\u503C": "Proposed value",
  "\u4FEE\u6539\u539F\u56E0": "Reason",
  "\u4EC5\u4FEE\u6539\u793A\u4F8B\u6570\u636E": "Changes sample data only",
  "\u786E\u8BA4\u6A21\u62DF\u4FEE\u6539": "Confirm simulation",
  "\u6A21\u62DF\u4FEE\u6539\u5B8C\u6210": "Simulation completed",
  "\u67E5\u770B\u64CD\u4F5C\u65E5\u5FD7": "Open change history",
  "\u6D3B\u52A8\u5DF2\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u9884\u89C8": "Campaign changed; generate a new preview",
  "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5": "Operation failed; try again",
  "\u8BF7\u8F93\u5165\u6709\u6548\u9884\u7B97": "Enter a valid budget",
  "\u5E7F\u544A\u52A9\u7406": "Ads assistant",
  "\u5F53\u524D\u6B63\u5728\u5206\u6790": "Current context",
  "\u5E26\u5165\u5F53\u524D\u8303\u56F4": "Use current scope",
  "\u91CD\u65B0\u5F00\u59CB\u5BF9\u8BDD": "New conversation",
  "\u8BF7\u8F93\u5165\u95EE\u9898": "Enter a question",
  "\u9700\u8981\u66F4\u65B0DSH\u6E90\u7801\u7248\u4EE5\u4F7F\u7528\u539F\u88C5\u6A21\u578B\u83DC\u5355": "Update the DSH source build to use its native model menu",
  "\u53D1\u9001": "Send",
  "\u6B63\u5728\u5206\u6790": "Analyzing",
  "\u6F14\u793A\u5206\u6790\uFF0C\u672A\u8C03\u7528\u6A21\u578B": "Demo analysis; no model call",
  "\u6253\u5F00DSH\u5BF9\u8BDD": "Open DSH conversation",
  "\u6570\u636E\u8303\u56F4\u5DF2\u66F4\u65B0": "Scope updated",
  "\u4E3A\u4EC0\u4E48ACOS\u53D8\u5316": "Why did ACOS change?",
  "\u6700\u8FD1\u8C01\u4FEE\u6539\u4E86\u9884\u7B97": "Who changed the budget?",
  "\u68C0\u67E5\u9AD8\u82B1\u8D39\u65E0\u8BA2\u5355\u641C\u7D22\u8BCD": "Check terms with spend but no orders",
  "\u672A\u8FDE\u63A5\u4E9A\u9A6C\u900A\u5E7F\u544A\u8D26\u6237": "Amazon Ads account not connected",
  "\u5E7F\u544A\u9700\u8981\u72EC\u7ACB\u6388\u6743": "Amazon Ads requires separate authorization",
  "\u771F\u5B9E\u63A5\u53E3\u63A5\u5165\u524D\u4FDD\u6301\u672A\u8FDE\u63A5\u72B6\u6001": "Remains unconnected until the live adapter is available",
  "\u672C\u9875\u4EC5\u6F14\u793A\u7ED3\u6784\u4E0E\u64CD\u4F5C\u6D41\u7A0B": "This page demonstrates structure and workflows",
  "\u9ED8\u8BA4\u6536\u8D77\uFF0C\u70B9\u51FB\u56FE\u6807\u5C55\u5F00": "Collapsed by default; click to open",
  "\u53EF\u552E\u5E93\u5B58": "Available inventory",
  "\u53EF\u552E\u5929\u6570": "Days of stock",
  "\u76C8\u4E8F\u5E73\u8861ACOS": "Break-even ACOS",
  "\u5E93\u5B58\u504F\u4F4E": "Low inventory",
  "\u9884\u7B97\u76D1\u63A7": "Budget monitor",
  "\u5206\u65F6\u7B56\u7565": "Dayparting",
  "\u6BCF\u5468\u65F6\u6BB5\u8868\u73B0": "Weekly conversion heatmap",
  "\u8BA2\u5355\u8F6C\u5316\u7387": "Order conversion rate",
  "\u5468\u4E00": "Mon",
  "\u5468\u4E8C": "Tue",
  "\u5468\u4E09": "Wed",
  "\u5468\u56DB": "Thu",
  "\u5468\u4E94": "Fri",
  "\u5468\u516D": "Sat",
  "\u5468\u65E5": "Sun",
  "\u665A\u9AD8\u5CF0\u7ADE\u4EF7\u589E\u5F3A": "Evening bid boost",
  "\u51CC\u6668\u964D\u4F4E\u7ADE\u4EF7": "Overnight bid reduction",
  "\u7B56\u7565\u540D\u79F0": "Strategy name",
  "\u6267\u884C\u65F6\u6BB5": "Schedule",
  "\u8C03\u6574\u5E45\u5EA6": "Adjustment",
  "\u9884\u89C8\u7B56\u7565": "Preview strategy",
  "\u793A\u4F8B\u7B56\u7565\u5C1A\u672A\u6267\u884C": "Sample strategy is not executing",
  "\u6B63\u5728\u52A0\u8F7D": "Loading",
  "\u793A\u4F8B\u8986\u76D6\u65E5\u671F": "Sample coverage",
  "\u6A21\u5757\u8BBE\u7F6E": "Dashboard modules",
  "\u663E\u793A\u6A21\u5757": "Visible modules",
  "\u4E0A\u79FB": "Move up",
  "\u4E0B\u79FB": "Move down",
  "\u5173\u952E\u8BCD\u6295\u653E\u7EC4": "Keyword ad group",
  "\u6682\u65E0\u5E7F\u544A\u7EC4\u5408": "No portfolios",
  "\u5173\u8054\u5E7F\u544A": "Related ads",
  "\u6309\u4FEE\u6539\u65F6\u95F4\u7B5B\u9009": "Filter by event time",
  "\u6240\u6709\u793A\u4F8B\u6765\u6E90": "All sample sources"
};
var dictionaries = { zh: Object.fromEntries(Object.keys(phrases).map((key) => [key, key])), en: phrases };
var viewLabels = {
  dashboard: "\u5168\u5C40\u770B\u677F",
  campaigns: "\u5E7F\u544A\u6D3B\u52A8",
  adGroups: "\u5E7F\u544A\u7EC4",
  ads: "\u5E7F\u544A",
  keywords: "\u5173\u952E\u8BCD",
  targets: "\u5546\u54C1\u6295\u653E",
  negatives: "\u5426\u5B9A\u6295\u653E",
  searchTerms: "\u641C\u7D22\u8BCD",
  placements: "\u5E7F\u544A\u4F4D",
  logs: "\u64CD\u4F5C\u65E5\u5FD7",
  products: "\u5546\u54C1\u8BCA\u65AD",
  strategy: "\u9884\u7B97\u4E0E\u7B56\u7565",
  connection: "\u6388\u6743\u4E0E\u540C\u6B65",
  downloads: "\u4E0B\u8F7D\u4E2D\u5FC3"
};
var statusLabels = { enabled: "\u6295\u653E\u4E2D", paused: "\u5DF2\u6682\u505C", archived: "\u5DF2\u5F52\u6863", success: "\u6210\u529F", failed: "\u5931\u8D25" };
var linkLabels = { confirmed: "\u5DF2\u786E\u8BA4", inferred: "\u63A8\u5B9A\u5173\u8054", review: "\u5F85\u6838\u5BF9", conflict: "\u5B58\u5728\u51B2\u7A81", unmatched: "\u672A\u5173\u8054" };

// plugins/amazon-ads-workbench/ui/components.jsx
var number = (value) => value == null || !Number.isFinite(value) ? "\u2014" : new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
var money = (value, currency = "USD") => value == null || !Number.isFinite(value) ? "\u2014" : new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
var percent = (value) => value == null || !Number.isFinite(value) ? "\u2014" : value.toFixed(2) + "%";
var decimal = (value) => value == null || !Number.isFinite(value) ? "\u2014" : value.toFixed(2);
function Icon({ name = "chart" }) {
  const paths = {
    chart: "M4 19V9m6 10V5m6 14v-7m4 10H2",
    tree: "M4 3v16h4m-4-8h4m4-6h8v4h-8zm0 10h8v4h-8z",
    ai: "m12 2 2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6Z M20 2v4m-2-2h4",
    refresh: "M20 8a8 8 0 1 0 0 8m0-12v5h-5",
    close: "m5 5 14 14M19 5 5 19",
    settings: "M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6M9 15v6",
    down: "m6 9 6 6 6-6",
    arrow: "M4 12h15m-6-6 6 6-6 6",
    export: "M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6",
    check: "m5 12 4 4 10-10",
    history: "M4 3v6h6M4 9a8 8 0 1 1 1 9m7-12v6l4 2"
  };
  return /* @__PURE__ */ import_react.default.createElement("svg", { className: "ads-icon", width: "17", height: "17", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: paths[name] || paths.chart }));
}
function Tag({ children, tone = "blue" }) {
  return /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-tag", "data-tone": tone }, children);
}
function State({ status, t }) {
  return /* @__PURE__ */ import_react.default.createElement(Tag, { tone: status === "enabled" || status === "success" ? "green" : status === "failed" ? "amber" : "muted" }, t(statusLabels[status] || "\u672A\u77E5"));
}
function Panel({ title, children, actions }) {
  return /* @__PURE__ */ import_react.default.createElement("section", { className: "ads-panel" }, /* @__PURE__ */ import_react.default.createElement("header", { className: "ads-panel-head" }, /* @__PURE__ */ import_react.default.createElement("h2", null, title), actions && /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-panel-actions" }, actions)), children);
}
function Modal({ title, onClose, children, footer, t }) {
  const ref = (0, import_react.useRef)();
  (0, import_react.useEffect)(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return /* @__PURE__ */ import_react.default.createElement("dialog", { ref, onCancel: (e) => {
    e.preventDefault();
    onClose();
  }, onClick: (e) => {
    if (e.target === ref.current && (e.clientX < ref.current.getBoundingClientRect().left || e.clientX > ref.current.getBoundingClientRect().right)) onClose();
  } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-modal-head" }, /* @__PURE__ */ import_react.default.createElement("h2", null, title), /* @__PURE__ */ import_react.default.createElement("button", { className: "ads-quiet", "aria-label": t("\u5173\u95ED"), onClick: onClose }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "close" }))), children, footer && /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-modal-foot" }, footer));
}
function Tree({ nodes, selectedKey, onSelect, open, setOpen, search, lookupText = () => "", t }) {
  const query = search.trim().toLowerCase();
  const nodeLabel = (node) => node.kind === "leaf" || node.kind === "campaignStatus" || node.kind === "groupStatus" ? t(viewLabels[node.name] || node.name) : node.kind === "type" ? t(node.name) : node.name;
  const ownMatch = (node) => nodeLabel(node).toLowerCase().includes(query) || lookupText(node).toLowerCase().includes(query);
  const matches = (node) => !query || ownMatch(node) || node.children.some(matches);
  const branch = (list, root = false, inheritedMatch = false) => /* @__PURE__ */ import_react.default.createElement("ul", { className: "ads-tree-list", "data-root": root }, list.filter((node) => inheritedMatch || matches(node)).map((node) => {
    const expanded = query ? inheritedMatch || ownMatch(node) || node.children.some(matches) || open.has(node.key) : open.has(node.key);
    return /* @__PURE__ */ import_react.default.createElement("li", { key: node.key, className: "ads-tree-item" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-tree-node", "data-selected": selectedKey === node.key }, node.children.length > 0 ? /* @__PURE__ */ import_react.default.createElement("button", { className: "ads-expand", "aria-label": (expanded ? t("\u6536\u8D77\u5168\u90E8") : t("\u5C55\u5F00\u5168\u90E8")) + " " + nodeLabel(node), "aria-expanded": expanded, onClick: () => setOpen((old) => {
      const next = new Set(old);
      next.has(node.key) ? next.delete(node.key) : next.add(node.key);
      return next;
    }) }, expanded ? "\u229F" : "\u229E") : /* @__PURE__ */ import_react.default.createElement("span", { style: { width: 19, flexShrink: 0 } }), /* @__PURE__ */ import_react.default.createElement("button", { className: "ads-tree-link", "data-kind": node.kind, "data-node-key": node.key, "aria-current": selectedKey === node.key ? "page" : void 0, onClick: () => onSelect(node) }, (node.kind === "type" || node.kind === "campaignStatus") && /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-type", "data-type": node.scope.adType }, node.scope.adType), (node.kind === "campaignStatus" || node.kind === "groupStatus") && /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-state-icon", "data-status": node.status, "aria-label": t(statusLabels[node.status]) }, node.status === "enabled" ? "\u2713" : node.status === "paused" ? "\u2161" : "\u25A4"), /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-tree-label" }, node.kind === "campaign" && /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-muted" }, "[", t(node.targetingType === "auto" ? "\u81EA\u52A8" : "\u624B\u52A8"), "] "), node.kind === "adGroup" && /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-muted" }, "[", t(node.targetingType === "keyword" ? "\u8BCD" : "\u54C1"), "] "), nodeLabel(node), node.count != null && /* @__PURE__ */ import_react.default.createElement("span", { className: "ads-tree-count" }, "(", node.count, ")")))), expanded && node.children.length > 0 && branch(node.children, false, Boolean(query && (inheritedMatch || ownMatch(node)))));
  }));
  return branch(nodes, true);
}
function Trend({ rows, fields: fields2, labels, format = number, t }) {
  const [hover, setHover] = (0, import_react.useState)(null), w = 620, h = 220, left = 55, right = 14, top = 15, bottom = 33;
  const plotW = w - left - right, plotH = h - top - bottom;
  const maxima = fields2.map((key) => Math.max(1, ...rows.map((row) => row[key] || 0)) * 1.12);
  const x = (index) => left + plotW * (index + 0.5) / Math.max(1, rows.length);
  const y = (value, series) => top + plotH * (1 - value / maxima[series]);
  return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-legend" }, labels.map((label, index) => /* @__PURE__ */ import_react.default.createElement("span", { key: label }, /* @__PURE__ */ import_react.default.createElement("i", { "data-tone": index ? "green" : "blue" }), label))), /* @__PURE__ */ import_react.default.createElement("svg", { className: "ads-chart", viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": labels.join(" / ") }, [0, 1, 2, 3].map((index) => /* @__PURE__ */ import_react.default.createElement("g", { key: index }, /* @__PURE__ */ import_react.default.createElement("line", { x1: left, x2: w - right, y1: top + plotH * index / 3, y2: top + plotH * index / 3, className: "ads-chart-grid" }), /* @__PURE__ */ import_react.default.createElement("text", { x: left - 8, y: top + plotH * index / 3 + 3, textAnchor: "end" }, format(maxima[0] * (1 - index / 3))), /* @__PURE__ */ import_react.default.createElement("text", { x: w - 2, y: top + plotH * index / 3 + 3, textAnchor: "end", style: { fontSize: 8 } }, number(maxima[1] * (1 - index / 3))))), rows.map((row, index) => /* @__PURE__ */ import_react.default.createElement("g", { key: row.date }, /* @__PURE__ */ import_react.default.createElement("rect", { className: "ads-chart-a ads-chart-bars", x: x(index) - plotW / rows.length * 0.18, y: y(row[fields2[0]] || 0, 0), width: plotW / rows.length * 0.36, height: top + plotH - y(row[fields2[0]] || 0, 0), rx: "2" }), /* @__PURE__ */ import_react.default.createElement("text", { x: x(index), y: h - 10, textAnchor: "middle" }, row.date.slice(5)))), /* @__PURE__ */ import_react.default.createElement("path", { className: "ads-chart-b", fill: "none", style: { fill: "none" }, strokeWidth: "2", d: rows.map((row, index) => `${index ? "L" : "M"}${x(index)},${y(row[fields2[1]] || 0, 1)}`).join(" ") }), rows.map((row, index) => /* @__PURE__ */ import_react.default.createElement("g", { key: index }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: x(index), cy: y(row[fields2[1]] || 0, 1), r: "3", className: "ads-chart-b" }), /* @__PURE__ */ import_react.default.createElement("rect", { className: "ads-chart-hit", x: left + plotW * index / rows.length, y: top, width: plotW / rows.length, height: plotH, onMouseEnter: () => setHover(index), onMouseLeave: () => setHover(null) })))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-chart-tooltip" }, hover != null && rows[hover] ? rows[hover].date + " \xB7 " + labels.map((label, index) => label + " " + (index ? number(rows[hover][fields2[index]]) : format(rows[hover][fields2[index]]))).join(" \xB7 ") : " "));
}
function Metrics({ metrics, t, currency }) {
  const specs = [
    [t("\u5E7F\u544A\u82B1\u8D39"), money(metrics.spend, currency)],
    [t("\u5E7F\u544A\u9500\u552E\u989D"), money(metrics.sales, currency)],
    ["ACOS", percent(metrics.acos)],
    ["ROAS", decimal(metrics.roas)],
    [t("\u5E7F\u544A\u8BA2\u5355"), number(metrics.orders)],
    ["TACOS", percent(metrics.tacos)]
  ];
  return /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-metrics" }, specs.map(([label, value]) => /* @__PURE__ */ import_react.default.createElement("div", { className: "ads-metric", key: label }, /* @__PURE__ */ import_react.default.createElement("label", null, label), /* @__PURE__ */ import_react.default.createElement("strong", null, value), /* @__PURE__ */ import_react.default.createElement("small", null, label === "TACOS" ? t("\u5E7F\u544A\u82B1\u8D39") + " / " + t("\u603B\u9500\u552E\u989D") : t("\u62A5\u544A\u671F\u95F4")))));
}

// plugins/amazon-ads-workbench/ui/downloads.jsx
var TEMPLATE_KEY = "dsh-amazon-ads-export-templates-v1";
var groups = ["\u8BC6\u522B\u4FE1\u606F", "\u65F6\u95F4\u4FE1\u606F", "\u6295\u653E\u8BBE\u7F6E", "\u6548\u679C\u6307\u6807", "\u65E5\u5FD7\u4FE1\u606F"];
var keyOf2 = (row) => row.storeId + "/" + row.id;
function Downloads({ data, scope, range, currency, demo, t, notify, context }) {
  const [stage, setStage] = (0, import_react2.useState)("scope");
  const [storeId, setStoreId] = (0, import_react2.useState)(scope.storeId || "all");
  const [adTypes, setAdTypes] = (0, import_react2.useState)(scope.adType ? [scope.adType] : []);
  const [campaignKeys, setCampaignKeys] = (0, import_react2.useState)(scope.campaignId ? [scope.storeId + "/" + scope.campaignId] : []);
  const [groupKeys, setGroupKeys] = (0, import_react2.useState)(scope.adGroupId ? [scope.storeId + "/" + scope.adGroupId] : []);
  const [dates, setDates] = (0, import_react2.useState)(range), [datePreset, setDatePreset] = (0, import_react2.useState)("current");
  const [aggregation, setAggregation] = (0, import_react2.useState)("day"), [currencyMode, setCurrencyMode] = (0, import_react2.useState)("convert");
  const [targetCurrency, setTargetCurrency] = (0, import_react2.useState)(currency), [recordMode, setRecordMode] = (0, import_react2.useState)("all");
  const [selection, setSelection] = (0, import_react2.useState)(["sales"]), [activeId, setActiveId] = (0, import_react2.useState)("sales");
  const [columns, setColumns] = (0, import_react2.useState)({}), [language, setLanguage] = (0, import_react2.useState)("zh");
  const [campaignSearch, setCampaignSearch] = (0, import_react2.useState)(""), [groupSearch, setGroupSearch] = (0, import_react2.useState)("");
  const [templateName, setTemplateName] = (0, import_react2.useState)(""), [templates, setTemplates] = (0, import_react2.useState)({}), [chosenTemplate, setChosenTemplate] = (0, import_react2.useState)("");
  const [storageError, setStorageError] = (0, import_react2.useState)(""), [downloadError, setDownloadError] = (0, import_react2.useState)("");
  (0, import_react2.useEffect)(() => {
    try {
      const raw = localStorage.getItem(TEMPLATE_KEY);
      if (raw) {
        const loaded = JSON.parse(raw);
        if (loaded && typeof loaded === "object" && !Array.isArray(loaded)) setTemplates(Object.fromEntries(Object.entries(loaded).map(([name, value]) => [name, sanitizeTemplate(value)])));
      }
    } catch (error) {
      setStorageError(t("\u65E0\u6CD5\u8BFB\u53D6\u6A21\u677F\uFF0C\u53EF\u7EE7\u7EED\u914D\u7F6E\u5E76\u4E0B\u8F7D"));
    }
  }, []);
  (0, import_react2.useEffect)(() => {
    setStoreId(scope.storeId || "all");
    setDates(range);
    setDatePreset("current");
    setTargetCurrency(currency);
    setAdTypes(scope.adType ? [scope.adType] : []);
    setCampaignKeys(scope.campaignId ? [scope.storeId + "/" + scope.campaignId] : []);
    setGroupKeys(scope.adGroupId ? [scope.storeId + "/" + scope.adGroupId] : []);
  }, [scope.storeId, scope.adType, scope.campaignId, scope.adGroupId, range.start, range.end, currency]);
  const { reports, rangeError } = (0, import_react2.useMemo)(() => {
    try {
      return { reports: configuredReports(data, { scope: { storeId }, range: dates, currency: targetCurrency, campaignKeys, groupKeys, adTypes, aggregation, currencyMode, recordMode, context, sample: demo }), rangeError: "" };
    } catch (error) {
      return { reports: [], rangeError: t(error.message === "NO_CONTEXT" ? "\u8BF7\u5148\u5728\u8868\u683C\u4E2D\u7B5B\u9009\u6216\u9009\u62E9\u8BB0\u5F55" : "\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5F00\u59CB\u548C\u7ED3\u675F\u65E5\u671F") };
    }
  }, [data, storeId, dates, targetCurrency, campaignKeys, groupKeys, adTypes, aggregation, currencyMode, recordMode, context, demo]);
  const available = reports.filter((report) => report.rows.length);
  const chosen = available.filter((report) => selection.includes(report.id));
  const active = reports.find((report) => report.id === activeId) || chosen[0] || available[0];
  const definitions = columnDefinitions(active?.id || activeId);
  const ordered = selectedColumns(active?.id || activeId, columns[active?.id || activeId]);
  const campaigns = data.campaigns.filter((row) => (storeId === "all" || row.storeId === storeId) && (!adTypes.length || adTypes.includes(row.adType)));
  const adGroups = data.adGroups.filter((row) => campaigns.some((campaign) => campaign.storeId === row.storeId && campaign.id === row.campaignId) && (!campaignKeys.length || campaignKeys.includes(row.storeId + "/" + row.campaignId)));
  const toggle = (list, value, checked) => checked ? [.../* @__PURE__ */ new Set([...list, value])] : list.filter((item) => item !== value);
  const setActiveColumns = (next) => setColumns((previous) => ({ ...previous, [active?.id || activeId]: next }));
  const changePreset = (value) => {
    setDatePreset(value);
    if (value === "custom") return;
    if (value === "current") {
      setDates(range);
      return;
    }
    const end = /* @__PURE__ */ new Date(data.range.end + "T00:00:00Z");
    end.setUTCDate(end.getUTCDate() - Number(value) + 1);
    setDates({ start: end.toISOString().slice(0, 10), end: data.range.end });
  };
  const saveTemplate = () => {
    const name = templateName.trim();
    if (!name) return;
    const next = { ...templates, [name]: sanitizeTemplate({ columns, language, reports: selection }) };
    try {
      localStorage.setItem(TEMPLATE_KEY, JSON.stringify(next));
      setTemplates(next);
      setChosenTemplate(name);
      setStorageError("");
      notify(t("\u6A21\u677F\u5DF2\u4FDD\u5B58"));
    } catch (error) {
      setStorageError(t("\u6A21\u677F\u4FDD\u5B58\u5931\u8D25\uFF0C\u5F53\u524D\u914D\u7F6E\u4ECD\u53EF\u4E0B\u8F7D"));
    }
  };
  const download = () => {
    try {
      setDownloadError("");
      const result = createExportFiles(chosen, { columns: Object.fromEntries(chosen.map((report) => [report.id, selectedColumns(report.id, columns[report.id])])), language, range: dates, sample: demo, currencyMode });
      const blob = new Blob([result.bytes], { type: result.extension === "zip" ? "application/zip" : "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob), anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 6e4);
      notify(t("\u5DF2\u751F\u6210\u4E0B\u8F7D\u6587\u4EF6"));
    } catch (error) {
      setDownloadError(t("\u6587\u4EF6\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8303\u56F4\u548C\u8868\u5934\u540E\u91CD\u8BD5"));
    }
  };
  const previewFile = exportFilePlan(chosen, { range: dates, sample: demo, currencyMode }).map((file) => file.name);
  const missingColumns = chosen.some((report) => selectedColumns(report.id, columns[report.id]).every((key) => ["source", "currency"].includes(key)));
  const totals = chosen.reduce((sum, report) => sum + report.rows.length, 0);
  const categoryRows = [
    ["\u6982\u89C8\u62A5\u8868", ["sales", "traffic", "types", "funnel", "budget"]],
    ["\u6295\u653E\u660E\u7EC6", ["campaigns", "adGroups", "ads", "keywords", "targets", "negatives", "searchTerms", "placements"]],
    ["\u53D8\u66F4\u8BB0\u5F55", ["logs"]]
  ];
  const steps = [["scope", "\u8303\u56F4\u8BBE\u7F6E"], ["columns", "\u8868\u5934\u914D\u7F6E"], ["preview", "\u6570\u636E\u9884\u89C8"]];
  const storeName = data.stores.find((store) => store.id === storeId)?.name || t("\u5168\u90E8\u5E97\u94FA");
  return /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-download-center ads-export-studio" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-overview" }, /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement(Icon, { name: "export" }), /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u62A5\u8868\u5BFC\u51FA")), demo && /* @__PURE__ */ import_react2.default.createElement(Tag, null, t("\u793A\u4F8B\u6570\u636E"))), /* @__PURE__ */ import_react2.default.createElement("span", null, storeName, /* @__PURE__ */ import_react2.default.createElement("span", { className: "ads-studio-context-divider" }), currencyMode === "separate" ? t("\u6309\u539F\u5E01\u79CD\u5206\u5F00\u6587\u4EF6") : targetCurrency)), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-layout" }, /* @__PURE__ */ import_react2.default.createElement("details", { className: "ads-studio-library", open: true }, /* @__PURE__ */ import_react2.default.createElement("summary", null, /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u62A5\u8868\u76EE\u5F55")), /* @__PURE__ */ import_react2.default.createElement("small", null, reports.length)), /* @__PURE__ */ import_react2.default.createElement("span", { className: "ads-studio-library-caret" }, "\u2304")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-library-body" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-select-all" }, /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-row" }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", "aria-label": t("\u9009\u62E9\u5168\u90E8\u62A5\u8868"), checked: available.length > 0 && chosen.length === available.length, ref: (node) => {
    if (node) node.indeterminate = chosen.length > 0 && chosen.length < available.length;
  }, onChange: (e) => setSelection(e.target.checked ? available.map((report) => report.id) : []) }), t("\u5168\u9009")), /* @__PURE__ */ import_react2.default.createElement("small", null, t("\u5DF2\u9009\u62E9"), " ", chosen.length)), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-report-list" }, categoryRows.map(([category, ids]) => /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-report-group", key: category }, /* @__PURE__ */ import_react2.default.createElement("h3", null, t(category)), ids.map((id) => reports.find((report) => report.id === id)).filter(Boolean).map((report) => /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-report", key: report.id, "data-active": active?.id === report.id, "data-selected": selection.includes(report.id) && report.rows.length > 0 }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", "aria-label": t(reportLabels[report.id]), checked: report.rows.length > 0 && selection.includes(report.id), disabled: !report.rows.length, onChange: (e) => {
    setSelection(toggle(selection, report.id, e.target.checked));
    if (e.target.checked) setActiveId(report.id);
  } }), /* @__PURE__ */ import_react2.default.createElement("button", { className: "ads-studio-report-name", "aria-label": t("\u914D\u7F6E\u8868\u5934") + " " + t(reportLabels[report.id]), title: t(reportLabels[report.id]), "aria-pressed": active?.id === report.id, onClick: () => {
    setActiveId(report.id);
    setStage("columns");
  } }, /* @__PURE__ */ import_react2.default.createElement("span", null, t(reportLabels[report.id])), /* @__PURE__ */ import_react2.default.createElement("small", null, report.rows.length, " ", t("\u6761\u8BB0\u5F55")))))))))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-editor" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-editor-head" }, /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("span", { className: "ads-studio-sheet-icon" }, /* @__PURE__ */ import_react2.default.createElement(Icon, { name: "chart" })), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("h2", null, t(reportLabels[active?.id] || "\u4E0B\u8F7D\u8303\u56F4")), /* @__PURE__ */ import_react2.default.createElement("p", null, t("\u72EC\u7ACB\u914D\u7F6E\u6BCF\u4EFD\u62A5\u8868\u7684\u5B57\u6BB5\u4E0E\u987A\u5E8F")))), /* @__PURE__ */ import_react2.default.createElement("span", { className: "ads-studio-ready" }, /* @__PURE__ */ import_react2.default.createElement("i", null), active?.rows.length || 0, " ", t("\u6761\u8BB0\u5F55"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-step-tabs", role: "tablist", "aria-label": t("\u5BFC\u51FA\u914D\u7F6E"), onKeyDown: (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const index = steps.findIndex(([key]) => key === stage);
    const next = e.key === "Home" ? 0 : e.key === "End" ? 2 : (index + (e.key === "ArrowRight" ? 1 : 2)) % 3;
    setStage(steps[next][0]);
    e.currentTarget.querySelectorAll("[role=tab]")[next].focus();
  } }, steps.map(([key, label], index) => /* @__PURE__ */ import_react2.default.createElement("button", { key, id: "ads-export-tab-" + key, role: "tab", "aria-selected": stage === key, "aria-controls": "ads-export-panel-" + key, tabIndex: stage === key ? 0 : -1, onClick: () => setStage(key) }, /* @__PURE__ */ import_react2.default.createElement("span", null, index + 1), t(label)))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-pane", id: "ads-export-panel-scope", role: "tabpanel", "aria-labelledby": "ads-export-tab-scope", hidden: stage !== "scope" }, /* @__PURE__ */ import_react2.default.createElement(Panel, { title: t("\u8303\u56F4\u8BBE\u7F6E") }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-fields" }, /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5E97\u94FA")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u4E0B\u8F7D\u5E97\u94FA"), value: storeId, onChange: (e) => {
    setStoreId(e.target.value);
    setCampaignKeys([]);
    setGroupKeys([]);
  } }, [{ id: "all", name: t("\u5168\u90E8\u5E97\u94FA") }, ...data.stores].map((store) => /* @__PURE__ */ import_react2.default.createElement("option", { key: store.id, value: store.id }, store.name)))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u65E5\u671F\u8303\u56F4")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u4E0B\u8F7D\u65E5\u671F\u8303\u56F4"), value: datePreset, onChange: (e) => changePreset(e.target.value) }, [["current", "\u6CBF\u7528\u5F53\u524D\u65E5\u671F"], ["7", "\u6700\u8FD17\u5929"], ["14", "\u6700\u8FD114\u5929"], ["30", "\u6700\u8FD130\u5929"], ["custom", "\u81EA\u5B9A\u4E49\u65E5\u671F"]].map(([id, label]) => /* @__PURE__ */ import_react2.default.createElement("option", { key: id, value: id }, t(label))))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5F00\u59CB\u65E5\u671F")), /* @__PURE__ */ import_react2.default.createElement("input", { type: "date", "aria-label": t("\u4E0B\u8F7D\u5F00\u59CB\u65E5\u671F"), value: dates.start, onChange: (e) => {
    setDates({ ...dates, start: e.target.value });
    setDatePreset("custom");
  } })), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u7ED3\u675F\u65E5\u671F")), /* @__PURE__ */ import_react2.default.createElement("input", { type: "date", "aria-label": t("\u4E0B\u8F7D\u7ED3\u675F\u65E5\u671F"), value: dates.end, onChange: (e) => {
    setDates({ ...dates, end: e.target.value });
    setDatePreset("custom");
  } })), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u8BB0\u5F55\u8303\u56F4")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u8BB0\u5F55\u8303\u56F4"), value: recordMode, onChange: (e) => setRecordMode(e.target.value) }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "all" }, t("\u6307\u5B9A\u8303\u56F4\u5168\u90E8\u8BB0\u5F55\uFF08\u542B\u5206\u9875\u5916\uFF09")), /* @__PURE__ */ import_react2.default.createElement("option", { value: "filtered", disabled: !context }, t("\u8FDB\u5165\u4E0B\u8F7D\u4E2D\u5FC3\u524D\u7684\u7B5B\u9009\u7ED3\u679C")), /* @__PURE__ */ import_react2.default.createElement("option", { value: "selected", disabled: !context?.selectedKeys.length }, t("\u8FDB\u5165\u4E0B\u8F7D\u4E2D\u5FC3\u524D\u9009\u4E2D\u7684\u8BB0\u5F55")))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u8D8B\u52BF\u6C47\u603B\u65B9\u5F0F")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u8D8B\u52BF\u6C47\u603B\u65B9\u5F0F"), value: aggregation, onChange: (e) => setAggregation(e.target.value) }, [["day", "\u6309\u65E5"], ["week", "\u6309\u5468\uFF08\u5468\u4E00\u5F00\u59CB\uFF09"], ["month", "\u6309\u6708"], ["period", "\u6574\u4E2A\u671F\u95F4"]].map(([id, label]) => /* @__PURE__ */ import_react2.default.createElement("option", { key: id, value: id }, t(label))))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5E01\u79CD\u5904\u7406")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u5E01\u79CD\u5904\u7406"), value: currencyMode, onChange: (e) => setCurrencyMode(e.target.value) }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "convert" }, t("\u7EDF\u4E00\u6362\u7B97")), /* @__PURE__ */ import_react2.default.createElement("option", { value: "separate" }, t("\u6309\u539F\u5E01\u79CD\u5206\u5F00\u6587\u4EF6")))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u76EE\u6807\u5E01\u79CD")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u76EE\u6807\u5E01\u79CD"), value: targetCurrency, disabled: currencyMode === "separate", onChange: (e) => setTargetCurrency(e.target.value) }, Object.keys(data.rates).map((code) => /* @__PURE__ */ import_react2.default.createElement("option", { key: code }, code))))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-types" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5E7F\u544A\u7C7B\u578B")), ["SP", "SB", "SD"].map((type) => /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-row", key: type }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", checked: adTypes.includes(type), onChange: (e) => {
    setAdTypes(toggle(adTypes, type, e.target.checked));
    setCampaignKeys([]);
    setGroupKeys([]);
  } }), type)), /* @__PURE__ */ import_react2.default.createElement("small", { className: "ads-muted" }, t("\u4E0D\u52FE\u9009\u8868\u793A\u5168\u90E8"))), /* @__PURE__ */ import_react2.default.createElement("details", { className: "ads-studio-entity-filter" }, /* @__PURE__ */ import_react2.default.createElement("summary", null, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u6307\u5B9A\u5E7F\u544A\u6D3B\u52A8\u4E0E\u5E7F\u544A\u7EC4")), /* @__PURE__ */ import_react2.default.createElement("small", null, campaignKeys.length ? campaignKeys.length + " " + t("\u4E2A\u6D3B\u52A8") : t("\u5168\u90E8\u6D3B\u52A8"), " / ", groupKeys.length ? groupKeys.length + " " + t("\u4E2A\u5E7F\u544A\u7EC4") : t("\u5168\u90E8\u5E7F\u544A\u7EC4"))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-scope-grid" }, [["\u5E7F\u544A\u6D3B\u52A8\u591A\u9009", campaignSearch, setCampaignSearch, campaigns, campaignKeys, (next) => {
    setCampaignKeys(next);
    setGroupKeys([]);
  }], ["\u5E7F\u544A\u7EC4\u591A\u9009", groupSearch, setGroupSearch, adGroups, groupKeys, setGroupKeys]].map(([label, search, setSearch, items, values, setValues]) => /* @__PURE__ */ import_react2.default.createElement("fieldset", { className: "ads-export-selector", key: label }, /* @__PURE__ */ import_react2.default.createElement("legend", null, t(label), " \xB7 ", values.length || t("\u5168\u90E8")), /* @__PURE__ */ import_react2.default.createElement("input", { "aria-label": t(label), placeholder: t("\u641C\u7D22\u540D\u79F0"), value: search, onChange: (e) => setSearch(e.target.value) }), /* @__PURE__ */ import_react2.default.createElement("div", null, items.filter((row) => row.name.toLowerCase().includes(search.toLowerCase())).map((row) => /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-row", key: keyOf2(row) }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", checked: values.includes(keyOf2(row)), onChange: (e) => setValues(toggle(values, keyOf2(row), e.target.checked)) }), /* @__PURE__ */ import_react2.default.createElement("span", null, row.name, " ", /* @__PURE__ */ import_react2.default.createElement("small", { className: "ads-muted" }, data.stores.find((store) => store.id === row.storeId)?.name))))), /* @__PURE__ */ import_react2.default.createElement("button", { className: "ads-quiet", onClick: () => setValues([]) }, t("\u6E05\u9664\u9009\u62E9")))))), /* @__PURE__ */ import_react2.default.createElement("p", { className: "ads-small ads-muted" }, t("\u5DF2\u52A0\u8F7D\u6570\u636E\u671F\u95F4"), "\uFF1A", data.range.start, " \u2014 ", data.range.end, " \xB7 ", t("\u4EC5\u5BFC\u51FA\u5DF2\u52A0\u8F7D\u6570\u636E"), " \xB7 ", t("\u793A\u4F8B\u6C47\u7387"), "\uFF1A1 GBP = ", data.rates.GBP / data.rates.USD, " USD \xB7 ", data.rateDate), /* @__PURE__ */ import_react2.default.createElement("p", { className: "ads-small ads-muted" }, t("\u6708\u5EA6\u9884\u7B97\u6309\u6708\u5EA6\u8BA1\u5212\u5BFC\u51FA\uFF0C\u65E5\u5FD7\u6309UTC\u53D8\u66F4\u65F6\u95F4\u7B5B\u9009\uFF1B\u8D8B\u52BF\u6C47\u603B\u65B9\u5F0F\u4EC5\u7528\u4E8E\u8D8B\u52BF\u62A5\u8868\u3002")), recordMode !== "all" && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-info" }, t("\u6765\u6E90\u8868\u683C"), "\uFF1A", t(reportLabels[context?.view] || context?.view || ""), " \xB7 ", t("\u4EC5\u5BFC\u51FA\u6765\u6E90\u8868\u683C\u5BF9\u5E94\u62A5\u8868")), rangeError && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-info ads-warning", role: "alert" }, rangeError))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-pane", id: "ads-export-panel-columns", role: "tabpanel", "aria-labelledby": "ads-export-tab-columns", hidden: stage !== "columns" }, /* @__PURE__ */ import_react2.default.createElement(Panel, { title: t("\u8868\u5934\u914D\u7F6E") }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-fields" }, /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5F53\u524D\u914D\u7F6E\u62A5\u8868")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u5F53\u524D\u914D\u7F6E\u62A5\u8868"), value: active?.id || activeId, onChange: (e) => setActiveId(e.target.value) }, reports.map((report) => /* @__PURE__ */ import_react2.default.createElement("option", { key: report.id, value: report.id }, t(reportLabels[report.id]))))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u8868\u5934\u8BED\u8A00")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u8868\u5934\u8BED\u8A00"), value: language, onChange: (e) => setLanguage(e.target.value) }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "zh" }, t("\u4E2D\u6587\u8868\u5934")), /* @__PURE__ */ import_react2.default.createElement("option", { value: "en" }, t("\u82F1\u6587\u5B57\u6BB5\u540D")))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u5E38\u7528\u8868\u5934\u6A21\u677F")), /* @__PURE__ */ import_react2.default.createElement("select", { "aria-label": t("\u5E38\u7528\u8868\u5934\u6A21\u677F"), value: chosenTemplate, onChange: (e) => {
    const name = e.target.value;
    setChosenTemplate(name);
    if (templates[name]) {
      setColumns(templates[name].columns);
      setLanguage(templates[name].language);
      setSelection(templates[name].reports);
    }
  } }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, t("\u9009\u62E9\u6A21\u677F")), Object.keys(templates).map((name) => /* @__PURE__ */ import_react2.default.createElement("option", { key: name }, name)))), /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react2.default.createElement("span", null, t("\u6A21\u677F\u540D\u79F0")), /* @__PURE__ */ import_react2.default.createElement("input", { "aria-label": t("\u6A21\u677F\u540D\u79F0"), maxLength: 40, value: templateName, onChange: (e) => setTemplateName(e.target.value) }))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-row ads-export-buttons" }, /* @__PURE__ */ import_react2.default.createElement("button", { onClick: saveTemplate, disabled: !templateName.trim() }, t("\u4FDD\u5B58\u6A21\u677F")), /* @__PURE__ */ import_react2.default.createElement("button", { onClick: () => setActiveColumns(definitions.map((field) => field.key)) }, t("\u6062\u590D\u9ED8\u8BA4\u8868\u5934")), /* @__PURE__ */ import_react2.default.createElement("button", { onClick: () => setActiveColumns(["source", "currency"]) }, t("\u6E05\u9664\u53EF\u9009\u8868\u5934"))), storageError && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-info ads-warning" }, storageError), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-column-layout" }, /* @__PURE__ */ import_react2.default.createElement("div", null, groups.filter((group) => definitions.some((field) => field.group === group)).map((group) => /* @__PURE__ */ import_react2.default.createElement("fieldset", { className: "ads-export-selector", key: group }, /* @__PURE__ */ import_react2.default.createElement("legend", null, t(group)), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-field-checks" }, definitions.filter((field) => field.group === group).map((field) => /* @__PURE__ */ import_react2.default.createElement("label", { className: "ads-row", key: field.key }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", "aria-label": t("\u5BFC\u51FA\u5B57\u6BB5") + " " + t(field.label), disabled: ["source", "currency"].includes(field.key), checked: ordered.includes(field.key), onChange: (e) => setActiveColumns(toggle(ordered, field.key, e.target.checked)) }), t(field.label))))))), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("h3", null, t("\u5DF2\u9009\u8868\u5934\u987A\u5E8F"), " (", ordered.length, ")"), /* @__PURE__ */ import_react2.default.createElement("ol", { className: "ads-export-column-order" }, ordered.map((key, index) => /* @__PURE__ */ import_react2.default.createElement("li", { key }, /* @__PURE__ */ import_react2.default.createElement("span", null, language === "en" ? key : t(definitions.find((field) => field.key === key)?.label || key)), /* @__PURE__ */ import_react2.default.createElement("button", { "aria-label": t("\u4E0A\u79FB") + " " + key, disabled: index === 0, onClick: () => {
    const next = [...ordered];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setActiveColumns(next);
  } }, "\u2191"), /* @__PURE__ */ import_react2.default.createElement("button", { "aria-label": t("\u4E0B\u79FB") + " " + key, disabled: index === ordered.length - 1, onClick: () => {
    const next = [...ordered];
    [next[index + 1], next[index]] = [next[index], next[index + 1]];
    setActiveColumns(next);
  } }, "\u2193")))))))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-pane", id: "ads-export-panel-preview", role: "tabpanel", "aria-labelledby": "ads-export-tab-preview", hidden: stage !== "preview" }, /* @__PURE__ */ import_react2.default.createElement(Panel, { title: t("\u6570\u636E\u9884\u89C8"), actions: /* @__PURE__ */ import_react2.default.createElement(Tag, null, t("\u524D10\u884C\u9884\u89C8")) }, /* @__PURE__ */ import_react2.default.createElement("p", { className: "ads-small" }, t(reportLabels[active?.id] || ""), " \xB7 ", active?.rows.length || 0, " ", t("\u6761\u8BB0\u5F55"), " \xB7 ", ordered.length, " ", t("\u5217")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-table-wrap ads-export-preview" }, /* @__PURE__ */ import_react2.default.createElement("table", null, /* @__PURE__ */ import_react2.default.createElement("thead", null, /* @__PURE__ */ import_react2.default.createElement("tr", null, ordered.map((key) => /* @__PURE__ */ import_react2.default.createElement("th", { key }, language === "en" ? key : t(definitions.find((field) => field.key === key)?.label || key))))), /* @__PURE__ */ import_react2.default.createElement("tbody", null, active?.rows.slice(0, 10).map((row, index) => /* @__PURE__ */ import_react2.default.createElement("tr", { key: index }, ordered.map((key) => /* @__PURE__ */ import_react2.default.createElement("td", { key }, row[key] == null ? "" : typeof row[key] === "object" ? JSON.stringify(row[key]) : String(exportValue(row[key], key))))))))), !active?.rows.length && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-empty" }, t("\u6682\u65E0\u53EF\u4E0B\u8F7D\u6570\u636E")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-export-filenames" }, previewFile.map((name) => /* @__PURE__ */ import_react2.default.createElement("code", { key: name }, name))), /* @__PURE__ */ import_react2.default.createElement("p", { className: "ads-small ads-muted" }, t("\u91D1\u989D\u5355\u4F4D\u89C1\u5E01\u79CD\u5217\uFF1B\u6708\u5EA6\u8BA1\u5212\u548C\u65E5\u5FD7\u53D8\u66F4\u91D1\u989D\u4FDD\u7559\u539F\u5E01\u3002")))))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-download-dock" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-task-summary" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "ads-studio-download-mark" }, /* @__PURE__ */ import_react2.default.createElement(Icon, { name: "export" })), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("strong", null, chosen.length, " ", t("\u4EFD\u62A5\u8868"), /* @__PURE__ */ import_react2.default.createElement("span", null, totals, " ", t("\u6761\u8BB0\u5F55"))), /* @__PURE__ */ import_react2.default.createElement("small", null, previewFile.length > 1 ? "ZIP" : "CSV", " \xB7 ", dates.start, " \u2014 ", dates.end))), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-studio-dock-actions" }, stage !== "preview" && /* @__PURE__ */ import_react2.default.createElement("button", { onClick: () => setStage("preview") }, t("\u67E5\u770B\u9884\u89C8")), /* @__PURE__ */ import_react2.default.createElement("button", { className: "ads-primary", disabled: !chosen.length || Boolean(rangeError) || missingColumns, onClick: download }, /* @__PURE__ */ import_react2.default.createElement(Icon, { name: "export" }), t("\u4E0B\u8F7D\u6240\u9009")))), missingColumns && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-info ads-warning" }, t("\u6BCF\u4EFD\u62A5\u8868\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u5185\u5BB9\u5B57\u6BB5")), downloadError && /* @__PURE__ */ import_react2.default.createElement("div", { className: "ads-info ads-warning", role: "alert" }, downloadError));
}

// plugins/amazon-ads-workbench/ui/model-picker.jsx
var import_react3 = __toESM(require("react"), 1);
function AssistantModelPicker({ rpc, t, value, onChange, onBusyChange, disabled, renderFactorySlot, preview = false }) {
  const [catalog, setCatalog] = (0, import_react3.useState)(null), [groups2, setGroups] = (0, import_react3.useState)([]);
  const [status, setStatus] = (0, import_react3.useState)("loading"), [error, setError] = (0, import_react3.useState)(null);
  const [failures, setFailures] = (0, import_react3.useState)([]), [pending, setPending] = (0, import_react3.useState)(null), [reload, setReload] = (0, import_react3.useState)(0);
  const active = (0, import_react3.useRef)(null), mounted = (0, import_react3.useRef)(false);
  (0, import_react3.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      active.current?.abort();
      onBusyChange(false);
    };
  }, []);
  (0, import_react3.useEffect)(() => {
    if (preview) {
      setStatus("ready");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    setError(null);
    rpc("assistantModels", {}, controller.signal).then(async (result) => {
      const entries = await Promise.all(result.providers.map(async (provider) => {
        const models = await Promise.all(provider.models.map(async (model) => ({
          ...model,
          ...await rpc("assistantModelInfo", { provider: provider.id, model: model.id }, controller.signal)
        })));
        return { id: provider.id, name: provider.name, models };
      }).map((task) => task.then((group) => ({ group }), () => ({ failed: true }))));
      if (controller.signal.aborted) return;
      setCatalog(result);
      setGroups(entries.flatMap((entry) => entry.group ? [entry.group] : []));
      setFailures([
        ...result.unavailable.map((id) => ({ id, name: id, message: t("\u6A21\u578B\u5217\u8868\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5") })),
        ...entries.flatMap((entry, index) => entry.failed ? [{ id: result.providers[index].id, name: result.providers[index].name, message: t("\u63A8\u7406\u7B49\u7EA7\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5") }] : [])
      ]);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) {
        setStatus("error");
        setError(t("\u6A21\u578B\u5217\u8868\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"));
      }
    });
    return () => controller.abort();
  }, [rpc, t, preview, reload]);
  async function select(requested) {
    if (disabled || !mounted.current) return void 0;
    const controller = new AbortController();
    active.current?.abort();
    active.current = controller;
    setPending(requested);
    setStatus("selecting");
    setError(null);
    onBusyChange(true);
    try {
      const info = await rpc("assistantModelInfo", requested, controller.signal);
      if (controller.signal.aborted || !mounted.current) return void 0;
      const effort = requested.reasoningEffort ?? info.reasoning?.defaultEffort;
      const next = { provider: requested.provider, model: requested.model, ...effort === void 0 ? {} : { reasoningEffort: effort } };
      onChange(next);
      setStatus("ready");
      return { ok: true, value: void 0 };
    } catch {
      if (controller.signal.aborted || !mounted.current) return void 0;
      setStatus("error");
      return { ok: false, error: { code: "AI_MODEL_UNAVAILABLE", message: t("\u63A8\u7406\u7B49\u7EA7\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5") } };
    } finally {
      if (!controller.signal.aborted && mounted.current) {
        setPending(null);
        onBusyChange(false);
      }
    }
  }
  const current = value || catalog?.current || null;
  const state = {
    current,
    groups: groups2,
    failures,
    status,
    pending,
    error,
    routable: current ? groups2.some((group) => group.id === current.provider && group.models.some((model) => model.id === current.model)) : null
  };
  return /* @__PURE__ */ import_react3.default.createElement("div", { className: "ads-ai-native-model" }, preview ? /* @__PURE__ */ import_react3.default.createElement("small", null, t("\u9884\u89C8\u672A\u63A5\u5165\u6A21\u578B")) : renderFactorySlot("model.selection", {
    state,
    available: true,
    locked: disabled,
    load: () => setReload((previous) => previous + 1),
    select
  }, { fallback: /* @__PURE__ */ import_react3.default.createElement("small", { role: "alert" }, t("\u9700\u8981\u66F4\u65B0DSH\u6E90\u7801\u7248\u4EE5\u4F7F\u7528\u539F\u88C5\u6A21\u578B\u83DC\u5355")) }));
}

// plugins/amazon-ads-workbench/ui/session.mjs
function createTemporaryAssistant(rpc, t) {
  let snapshot = { messages: [], busy: false, cleanupError: "" }, current = null, generation = 0, history = [], disposed = false;
  const listeners = /* @__PURE__ */ new Set(), cleanups = /* @__PURE__ */ new Set(), inflight = /* @__PURE__ */ new Set();
  const publish = (patch) => {
    if (disposed) return;
    snapshot = { ...snapshot, ...patch };
    listeners.forEach((fn) => fn());
  };
  const append = (message) => publish({ messages: [...snapshot.messages, message] });
  const release = (id) => {
    const task = rpc("assistantClose", { chatId: id }).catch(() => publish({ cleanupError: t("\u4E34\u65F6\u8BB0\u5F55\u5DF2\u6E05\u7A7A\uFF0C\u53D6\u6D88\u8BF7\u6C42\u672A\u9001\u8FBE\uFF0C\u540E\u53F0\u5C06\u5728\u8D85\u65F6\u540E\u505C\u6B62") }));
    cleanups.add(task);
    task.finally(() => cleanups.delete(task));
    return task;
  };
  const reset = () => {
    generation++;
    const previous = current;
    current = null;
    history = [];
    previous?.controller.abort();
    if (previous?.id) void release(previous.id);
    publish({ messages: [], busy: false, cleanupError: "" });
  };
  const runSend = async (question, contextArgs, modelSelection) => {
    if (disposed || snapshot.busy || !question.trim()) return;
    const ownGeneration = generation;
    const token = current || { id: null, controller: new AbortController() };
    current = token;
    const valid = () => !disposed && generation === ownGeneration && current === token;
    const previousHistory = history.map((row) => ({ ...row }));
    const requestedModel = modelSelection ? { ...modelSelection } : void 0;
    append({ role: "user", text: question });
    publish({ busy: true });
    try {
      if (!token.id) {
        const opened = await rpc("assistantOpen", {});
        if (!valid()) {
          await release(opened.chatId);
          return;
        }
        token.id = opened.chatId;
      }
      const result = await rpc("assistantAsk", { chatId: token.id, question, history: previousHistory, contextArgs, modelSelection: requestedModel }, token.controller.signal);
      if (!valid()) return;
      history.push({ role: "user", text: question }, { role: "assistant", text: result.text });
      append({ role: "assistant", text: result.text });
      if (result.limited) append({ role: "error", text: t("\u56DE\u7B54\u5DF2\u8FBE\u5230\u957F\u5EA6\u9650\u5236\uFF0C\u53EF\u7EE7\u7EED\u8FFD\u95EE") });
    } catch (error) {
      if (valid()) append({ role: "error", text: t(error.message === "AI_MODEL_UNAVAILABLE" ? "\u6240\u9009\u6A21\u578B\u6216\u63A8\u7406\u7B49\u7EA7\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9" : error.message === "AI_CONTEXT_TOO_LONG" ? "\u4E34\u65F6\u5BF9\u8BDD\u5185\u5BB9\u8F83\u957F\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB" : error.message === "AI_CHAT_EXPIRED" ? "\u4E34\u65F6\u5BF9\u8BDD\u5DF2\u8D85\u65F6\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB" : "AI\u54CD\u5E94\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u6216\u68C0\u67E5\u9ED8\u8BA4\u6A21\u578B\u8BBE\u7F6E") });
    } finally {
      if (valid()) publish({ busy: false });
    }
  };
  return {
    getSnapshot: () => snapshot,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    send(question, contextArgs, modelSelection) {
      const task = runSend(question, contextArgs, modelSelection);
      inflight.add(task);
      task.then(() => inflight.delete(task), () => inflight.delete(task));
      return task;
    },
    reset,
    close: reset,
    async dispose() {
      reset();
      disposed = true;
      listeners.clear();
      await Promise.allSettled([...inflight, ...cleanups]);
    }
  };
}

// plugins/amazon-ads-workbench/ui/entry.jsx
var PANEL = "amazon-ads-workbench";
var NS = "@local/dsh-amazon-ads-workbench";
var NAV = ["dashboard", "campaigns", "keywords", "searchTerms", "products", "strategy", "logs", "connection", "downloads"];
var MODULES = ["sales", "traffic", "types", "placements", "funnel", "budget", "campaigns", "searchTerms"];
var moduleLabels = {
  sales: "\u82B1\u8D39\u4E0E\u9500\u552E\u8868\u73B0",
  traffic: "\u66DD\u5149\u4E0E\u70B9\u51FB",
  types: "\u5E7F\u544A\u7C7B\u578B\u5206\u5E03",
  placements: "\u5E7F\u544A\u4F4D\u8868\u73B0",
  funnel: "\u8F6C\u5316\u6F0F\u6597",
  budget: "\u672C\u6708\u9884\u7B97\u8FDB\u5EA6",
  campaigns: "\u6D3B\u52A8\u6392\u884C\u699C",
  searchTerms: "\u641C\u7D22\u8BCD\u6392\u884C\u699C"
};
var matchLabels = { exact: "\u7CBE\u51C6", phrase: "\u8BCD\u7EC4", broad: "\u5E7F\u6CDB", negativeExact: "\u5426\u5B9A\u7CBE\u51C6", negativePhrase: "\u5426\u5B9A\u8BCD\u7EC4" };
var suggestionLabels = { harvest: "\u6536\u5272\u7CBE\u51C6", lower: "\u8BC4\u4F30\u964D\u4EF7", negative: "\u8BC4\u4F30\u5426\u5B9A", observe: "\u7EE7\u7EED\u89C2\u5BDF" };
var initialOpen = ["us/SP", "us/SP/status/enabled", "us/SP/c1", "us/SP/c1/groups/enabled", "us/SP/c1/g1", "us/SB"];
var originLabel = (origin, t) => origin === "DSH" ? "DSH" : t(origin === "amazon_console" ? "\u4E9A\u9A6C\u900A\u540E\u53F0" : "\u5916\u90E8\u6765\u6E90\u672A\u786E\u8BA4");
var fieldLabel = (field, t) => field === "budget" ? t("\u65E5\u9884\u7B97") : field === "bid" ? t("\u7ADE\u4EF7") : field === "status" ? t("\u72B6\u6001") : field;
var changeValue = (value, field, currency, t) => field === "status" ? t(statusLabels[value] || "\u672A\u77E5") : typeof value === "number" ? money(value, currency) : value ?? "\u2014";
var stamp = (value) => value ? value.slice(0, 19).replace("T", " ") : "\u2014";
var flatten = (nodes) => nodes.flatMap((node) => [node, ...flatten(node.children)]);
function App({ t, rpc, assistant, panelInfo, renderFactorySlot }) {
  const [exportContext, setExportContext] = (0, import_react4.useState)(null);
  const [snapshot, setSnapshot] = (0, import_react4.useState)(null), [error, setError] = (0, import_react4.useState)(""), [view, setView] = (0, import_react4.useState)("dashboard");
  const [storeId, setStoreId] = (0, import_react4.useState)("us"), [scope, setScope] = (0, import_react4.useState)({ storeId: "us" }), [selectedKey, setSelectedKey] = (0, import_react4.useState)("");
  const [days, setDays] = (0, import_react4.useState)("7"), [treeVisible, setTreeVisible] = (0, import_react4.useState)(() => window.innerWidth > 720), [treeWidth, setTreeWidth] = (0, import_react4.useState)(320);
  const [open, setOpen] = (0, import_react4.useState)(new Set(initialOpen)), [treeSearch, setTreeSearch] = (0, import_react4.useState)("");
  const [aiOpen, setAiOpen] = (0, import_react4.useState)(false), [query, setQuery] = (0, import_react4.useState)(""), [status, setStatus] = (0, import_react4.useState)("all");
  const [selected, setSelected] = (0, import_react4.useState)(/* @__PURE__ */ new Set()), [page, setPage] = (0, import_react4.useState)(0), [sort, setSort] = (0, import_react4.useState)("spend"), [segment, setSegment] = (0, import_react4.useState)("all");
  const [rawLogs, setRawLogs] = (0, import_react4.useState)(false), [origin, setOrigin] = (0, import_react4.useState)("all"), [actor, setActor] = (0, import_react4.useState)("all"), [logRange, setLogRange] = (0, import_react4.useState)("all");
  const [detail, setDetail] = (0, import_react4.useState)(null), [edit, setEdit] = (0, import_react4.useState)(null), [busy, setBusy] = (0, import_react4.useState)(false), [toast, setToast] = (0, import_react4.useState)("");
  const [modules, setModules] = (0, import_react4.useState)(MODULES), [hiddenModules, setHiddenModules] = (0, import_react4.useState)(/* @__PURE__ */ new Set()), [modulesOpen, setModulesOpen] = (0, import_react4.useState)(false);
  const refresh = async (signal) => {
    try {
      setError("");
      const next = await rpc("snapshot", {}, signal);
      setSnapshot(next);
    } catch (err2) {
      if (!signal?.aborted) setError(t("\u8FDE\u63A5\u5931\u8D25\uFF0C\u70B9\u51FB\u5237\u65B0\u91CD\u8BD5"));
    }
  };
  (0, import_react4.useEffect)(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    return () => controller.abort();
  }, []);
  (0, import_react4.useEffect)(() => {
    setQuery("");
    setStatus("all");
    setSelected(/* @__PURE__ */ new Set());
    setPage(0);
    setSegment("all");
  }, [view, scope, days]);
  (0, import_react4.useEffect)(() => {
    setPage(0);
    setSelected(/* @__PURE__ */ new Set());
  }, [query, status, segment, origin, actor, rawLogs, logRange]);
  (0, import_react4.useEffect)(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const data = snapshot?.data, demo = snapshot?.mode === "demo";
  const range = data?.range ? { start: days === "3" ? data.range.end.slice(0, 8) + String(Number(data.range.end.slice(8)) - 2).padStart(2, "0") : data.range.start, end: data.range.end } : null;
  const currency = storeId === "all" ? "USD" : data?.stores.find((store) => store.id === storeId)?.currency || "USD";
  const nodes = (0, import_react4.useMemo)(() => data ? buildTree(data, { storeId }) : [], [data, storeId]);
  const allNodes = (0, import_react4.useMemo)(() => flatten(nodes), [nodes]);
  const scopeNames = data ? [
    data.stores.find((row) => row.id === scope.storeId)?.name || t("\u5168\u90E8\u5E97\u94FA"),
    scope.adType,
    data.campaigns.find((row) => row.id === scope.campaignId && row.storeId === scope.storeId)?.name,
    data.adGroups.find((row) => row.id === scope.adGroupId && row.storeId === scope.storeId)?.name
  ].filter(Boolean) : [];
  const navigate = (nextView, nextScope = scope, key = "") => {
    if (nextView === "downloads" && view !== "downloads") setExportContext(["campaigns", "adGroups", "ads", "keywords", "targets", "negatives", "searchTerms", "placements", "logs"].includes(view) ? { view, rows: [...rows], selectedKeys: rows.filter((row) => selected.has(row.id)).map((row) => row.storeId + "/" + row.id) } : null);
    setView(nextView);
    setScope(nextScope);
    setSelectedKey(key);
  };
  const changeStore = (id) => {
    setStoreId(id);
    setScope({ storeId: id });
    setSelectedKey("");
    setOpen(new Set(id === "all" ? data.stores.map((row) => row.id) : initialOpen.map((key) => key.replace(/^us\//, id + "/"))));
  };
  const effectiveView = ["dashboard", "strategy", "downloads"].includes(view) ? scope.adGroupId ? "adGroups" : "campaigns" : view;
  let rows = data ? rowsForRange(data, scope, effectiveView, range) : [];
  if (view === "logs") rows = (rawLogs ? rows.map((row) => ({ ...row, origin: row.source === "dsh" ? "DSH" : row.origin || "external_unknown", evidence: [row] })) : mergeLogs(rows)).filter((row) => (origin === "all" || row.origin === origin) && (actor === "all" || (row.actor || "-") === actor) && (logRange === "all" || !range || row.occurredAt.slice(0, 10) >= range.start && row.occurredAt.slice(0, 10) <= range.end));
  rows = rows.filter((row) => (!query || [row.name, row.text, row.asin, row.sku, row.actor, row.entityId].filter(Boolean).join(" ").toLowerCase().includes(query.toLowerCase())) && (status === "all" || row.status === status) && (view !== "searchTerms" || segment === "all" || segment === "waste" && row.spend > 25 && row.orders === 0 || segment === "harvest" && row.suggestion === "harvest"));
  rows = [...rows].sort((a, b) => view === "logs" ? Date.parse(b.occurredAt) - Date.parse(a.occurredAt) : (b[sort] ?? -1) - (a[sort] ?? -1));
  const reportingRows = data ? rowsForRange(data, scope, scope.adGroupId ? "adGroups" : "campaigns", range) : [];
  const metrics = aggregateMetrics(["dashboard", "strategy"].includes(view) ? reportingRows : rows, { currency, rates: data?.rates || {} });
  const pageRows = rows.slice(page * 15, (page + 1) * 15);
  const [aiQuestion, setAiQuestion] = (0, import_react4.useState)("");
  const panel = (0, import_react4.useSyncExternalStore)(panelInfo.subscribe, panelInfo.getSnapshot, panelInfo.getSnapshot);
  const closeAssistant = () => {
    assistant.close();
    setAiQuestion("");
    setAiOpen(false);
  };
  (0, import_react4.useEffect)(() => () => assistant.close(), [assistant]);
  (0, import_react4.useEffect)(() => {
    if (panel.activePanelId !== PANEL) closeAssistant();
  }, [panel.activePanelId, assistant]);
  const contextArgs = {
    scope,
    view: effectiveView,
    range: view === "logs" && logRange === "all" ? void 0 : range,
    currency,
    selectedIds: selected.size ? [...selected] : rows.map((row) => row.id)
  };
  const exportRows = (items = rows, filename = view) => {
    if (!items.length) return;
    const keys = ["id", "name", "text", "storeId", "adType", "campaignId", "adGroupId", "status", "spend", "sales", "acos", "clicks", "orders", "origin", "actor", "field", "before", "after", "occurredAt"].filter((key) => items.some((row) => row[key] !== void 0));
    const cell = (value) => '"' + String(value ?? "").replace(/^[=+\-@]/, "'$&").replaceAll('"', '""') + '"';
    const blob = new Blob(["\uFEFFsample_data\n" + keys.map(cell).join(",") + "\n" + items.map((row) => keys.map((key) => cell(row[key])).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob), anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "dsh-sample-" + filename + ".csv";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  const openEdit = (row, field = "budget", value = row.budget) => setEdit({ row, field, value, draft: null });
  async function draftEdit() {
    setBusy(true);
    try {
      const draft = await rpc("draft", { storeId: edit.row.storeId, campaignId: edit.row.id, field: edit.field, value: edit.field === "budget" ? Number(edit.value) : edit.value });
      setEdit((old) => ({ ...old, draft }));
    } catch (err2) {
      setToast(t(err2.message === "INVALID_BUDGET" ? "\u8BF7\u8F93\u5165\u6709\u6548\u9884\u7B97" : "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"));
    } finally {
      setBusy(false);
    }
  }
  async function confirmEdit() {
    setBusy(true);
    try {
      await rpc("simulate", { draftId: edit.draft.id });
      await refresh();
      setEdit(null);
      setToast(t("\u6A21\u62DF\u4FEE\u6539\u5B8C\u6210"));
    } catch (err2) {
      setToast(t(err2.message === "STALE_DRAFT" ? "\u6D3B\u52A8\u5DF2\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u9884\u89C8" : "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"));
      setEdit((old) => ({ ...old, draft: null }));
    } finally {
      setBusy(false);
    }
  }
  function miniTable(items, name, nextView, extraScope) {
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-table-wrap" }, /* @__PURE__ */ import_react4.default.createElement("table", null, /* @__PURE__ */ import_react4.default.createElement("thead", null, /* @__PURE__ */ import_react4.default.createElement("tr", null, /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u540D\u79F0")), /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u82B1\u8D39")), /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u9500\u552E\u989D")), /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, "ACOS"))), /* @__PURE__ */ import_react4.default.createElement("tbody", null, items.slice(0, 5).map((row) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: row.id }, /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet ads-cell-name", onClick: () => navigate(nextView, { storeId: row.storeId, adType: row.adType, campaignId: row.campaignId || row.id, ...extraScope }, "") }, row.name || row.text)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.spend, row.currency)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.sales, row.currency)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, percent(row.acos ?? (row.sales ? row.spend / row.sales * 100 : null)))))))), !items.length && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u65E0\u5339\u914D\u6570\u636E")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", style: { marginTop: 8 }, onClick: () => navigate(nextView) }, t("\u67E5\u770B\u5168\u90E8"), /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "arrow" })));
  }
  function Dashboard() {
    const sourceView = scope.adGroupId ? "adGroups" : "campaigns", ids = new Set(reportingRows.map((row) => row.storeId + "/" + row.id));
    const facts = (data.performance || []).filter((row) => row.view === sourceView && ids.has(row.storeId + "/" + row.entityId) && (!range || row.date >= range.start && row.date <= range.end));
    const daily = [...new Set(facts.map((row) => row.date))].sort().map((date) => ({ date, ...aggregateMetrics(facts.filter((row) => row.date === date), { currency, rates: data.rates }) }));
    const types = ["SP", "SB", "SD"].map((type) => ({ type, spend: aggregateMetrics(reportingRows.filter((row) => row.adType === type), { currency, rates: data.rates }).spend || 0 }));
    const total = types.reduce((sum, row) => sum + row.spend, 0);
    const placements = rowsForRange(data, scope, "placements", range), search = rowsForRange(data, scope, "searchTerms", range).sort((a, b) => b.spend - a.spend);
    const actions = (module2, nextView) => nextView && /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => navigate(nextView) }, t("\u67E5\u770B\u660E\u7EC6"));
    const blocks = {
      sales: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.sales), actions: actions("sales", "campaigns") }, /* @__PURE__ */ import_react4.default.createElement(Trend, { rows: daily, fields: ["spend", "sales"], labels: [t("\u5E7F\u544A\u82B1\u8D39"), t("\u5E7F\u544A\u9500\u552E\u989D")], format: (value) => money(value, currency), t })),
      traffic: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.traffic), actions: actions("traffic", "campaigns") }, /* @__PURE__ */ import_react4.default.createElement(Trend, { rows: daily, fields: ["impressions", "clicks"], labels: [t("\u66DD\u5149"), t("\u70B9\u51FB")], t })),
      types: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.types), actions: actions("types", "campaigns") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-distribution" }, /* @__PURE__ */ import_react4.default.createElement("svg", { className: "ads-ring", viewBox: "0 0 200 200", role: "img", "aria-label": t("\u5E7F\u544A\u7C7B\u578B\u5206\u5E03") }, /* @__PURE__ */ import_react4.default.createElement("circle", { cx: "100", cy: "100", r: "75", fill: "none", stroke: "var(--ads-line)", strokeWidth: "23" }), types.map((row, index) => /* @__PURE__ */ import_react4.default.createElement("circle", { key: row.type, cx: "100", cy: "100", r: "75", fill: "none", stroke: ["var(--ads-blue)", "var(--ads-green)", "var(--ads-amber)"][index], strokeWidth: "23", strokeDasharray: `${total ? row.spend / total * 471.24 : 0} 471.24`, strokeDashoffset: -types.slice(0, index).reduce((sum, item) => sum + (total ? item.spend / total * 471.24 : 0), 0), transform: "rotate(-90 100 100)" }))), /* @__PURE__ */ import_react4.default.createElement("dl", null, types.map((row) => /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, { key: row.type }, /* @__PURE__ */ import_react4.default.createElement("dt", null, row.type, " \xB7 ", t({ SP: "\u5546\u54C1\u63A8\u5E7F", SB: "\u54C1\u724C\u63A8\u5E7F", SD: "\u5C55\u793A\u578B\u63A8\u5E7F" }[row.type])), /* @__PURE__ */ import_react4.default.createElement("dd", null, money(row.spend, currency), " ", /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-muted ads-small" }, percent(total ? row.spend / total * 100 : null)))))))),
      placements: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.placements), actions: actions("placements", "placements") }, miniTable(placements, "placements", "placements")),
      funnel: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.funnel), actions: actions("funnel", "searchTerms") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-funnel" }, [["\u66DD\u5149", metrics.impressions, "95%"], ["\u70B9\u51FB", metrics.clicks, "72%"], ["\u5E7F\u544A\u8BA2\u5355", metrics.orders, "48%"]].map(([label, value, width]) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-funnel-step", style: { width }, key: label }, /* @__PURE__ */ import_react4.default.createElement("span", null, t(label)), /* @__PURE__ */ import_react4.default.createElement("b", null, number(value)))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-scope" }, "CTR ", percent(metrics.ctr), " \xB7 CVR ", percent(metrics.cvr), " \xB7 CPC ", money(metrics.cpc, currency)))),
      budget: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.budget), actions: actions("budget", "strategy") }, storeId === "us" && !scope.campaignId && !scope.adType ? /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-muted ads-small" }, t("\u5DF2\u82B1\u8D39"), " / ", t("\u6708\u5EA6\u9884\u7B97"), " \xB7 USD"), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-budget-amount" }, money(data.monthlySpend), " ", /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-muted", style: { fontSize: 15 } }, "/ ", money(data.monthlyBudget))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-progress" }, /* @__PURE__ */ import_react4.default.createElement("span", { style: { width: data.monthlySpend / data.monthlyBudget * 100 + "%" } })), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-budget-grid" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-small ads-muted" }, t("\u9884\u8BA1\u6708\u672B")), /* @__PURE__ */ import_react4.default.createElement("b", null, money(data.monthlyProjection))), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-small ads-muted" }, t("\u6708\u5EA6\u9884\u7B97")), /* @__PURE__ */ import_react4.default.createElement("b", null, money(data.monthlyBudget))), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-small ads-muted" }, t("\u5DF2\u82B1\u8D39")), /* @__PURE__ */ import_react4.default.createElement("b", null, percent(data.monthlySpend / data.monthlyBudget * 100)))), /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-small ads-muted" }, t("\u9884\u7B97\u6765\u6E90\u4E3A\u5E97\u94FA\u6708\u5EA6\u8BA1\u5212"))) : /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u8303\u56F4\u6682\u65E0\u9884\u7B97\u8BA1\u5212"))),
      campaigns: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.campaigns), actions: actions("campaigns", "campaigns") }, miniTable([...reportingRows].sort((a, b) => b.sales - a.sales), "campaigns", scope.adGroupId ? "adGroups" : "campaigns")),
      searchTerms: /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(moduleLabels.searchTerms), actions: actions("searchTerms", "searchTerms") }, miniTable(search, "searchTerms", "searchTerms"))
    };
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement(Metrics, { metrics, currency, t }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-grid" }, modules.filter((module2) => !hiddenModules.has(module2)).map((module2) => /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, { key: module2 }, blocks[module2]))), /* @__PURE__ */ import_react4.default.createElement("details", { className: "ads-info" }, /* @__PURE__ */ import_react4.default.createElement("summary", null, t("\u6570\u636E\u53E3\u5F84")), /* @__PURE__ */ import_react4.default.createElement("p", null, t("ACOS\u6309\u603B\u82B1\u8D39\u9664\u4EE5\u603B\u9500\u552E\u989D\u8BA1\u7B97"), " \xB7 ", t("\u6CA1\u6709\u5206\u6BCD\u6216\u7F3A\u5931\u6570\u636E\u65F6\u663E\u793A\u6A2A\u6760")), /* @__PURE__ */ import_react4.default.createElement("p", null, t("\u793A\u4F8B\u6C47\u7387"), " 1 GBP = 1.25 USD \xB7 ", data.rateDate)));
  }
  function Logs() {
    const unfiltered = mergeLogs(selectRows(data, scope, "logs"));
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-toolbar" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tabs", style: { margin: 0 } }, /* @__PURE__ */ import_react4.default.createElement("button", { "aria-pressed": !rawLogs, onClick: () => setRawLogs(false) }, t("\u5408\u5E76\u89C6\u56FE"), " (", unfiltered.length, ")"), /* @__PURE__ */ import_react4.default.createElement("button", { "aria-pressed": rawLogs, onClick: () => setRawLogs(true) }, t("\u539F\u59CB\u8BB0\u5F55"), " (", selectRows(data, scope, "logs").length, ")")), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u53D1\u8D77\u5E73\u53F0"), value: origin, onChange: (e) => setOrigin(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, t("\u5168\u90E8\u5E73\u53F0")), ["DSH", "amazon_console", "external_unknown"].map((value) => /* @__PURE__ */ import_react4.default.createElement("option", { key: value, value }, originLabel(value, t)))), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u53D1\u8D77\u4EBA"), value: actor, onChange: (e) => setActor(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, t("\u5168\u90E8\u64CD\u4F5C\u4EBA")), [...new Set(unfiltered.map((row) => row.actor || "-"))].map((value) => /* @__PURE__ */ import_react4.default.createElement("option", { value, key: value }, value === "-" ? t("\u5E73\u53F0\u672A\u63D0\u4F9B") : value))), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u65E5\u5FD7\u65F6\u95F4\u8303\u56F4"), value: logRange, onChange: (e) => setLogRange(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, t("\u5168\u90E8\u65F6\u95F4")), /* @__PURE__ */ import_react4.default.createElement("option", { value: "report" }, t("\u62A5\u544A\u671F\u95F4")))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, t("\u5355\u72EC\u4FDD\u7559\u539F\u59CB\u8BC1\u636E"), " \xB7 ", t("\u793A\u4F8B\u6570\u636E"), " \xB7 ", t("\u53D8\u66F4\u65F6\u95F4\u6309UTC\u663E\u793A")), /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t("\u64CD\u4F5C\u65E5\u5FD7") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-table-wrap" }, /* @__PURE__ */ import_react4.default.createElement("table", null, /* @__PURE__ */ import_react4.default.createElement("thead", null, /* @__PURE__ */ import_react4.default.createElement("tr", null, ["\u65F6\u95F4", "\u5BF9\u8C61", "\u4FEE\u6539\u5B57\u6BB5", "\u4FEE\u6539\u524D\u540E", "\u53D1\u8D77\u5E73\u53F0", "\u53D1\u8D77\u4EBA", "\u6267\u884C\u65B9\u5F0F", "\u7ED3\u679C", "\u5173\u8054\u72B6\u6001", "\u64CD\u4F5C"].map((label) => /* @__PURE__ */ import_react4.default.createElement("th", { key: label }, t(label))))), /* @__PURE__ */ import_react4.default.createElement("tbody", null, pageRows.map((row) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: row.source + row.id }, /* @__PURE__ */ import_react4.default.createElement("td", null, stamp(row.occurredAt)), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("div", null, data.campaigns.find((c) => c.id === row.campaignId)?.name || row.entityId), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-cell-sub" }, row.entityId, " \xB7 ", row.adType)), /* @__PURE__ */ import_react4.default.createElement("td", null, fieldLabel(row.field, t)), /* @__PURE__ */ import_react4.default.createElement("td", null, changeValue(row.before, row.field, row.currency, t), " \u2192 ", changeValue(row.after, row.field, row.currency, t)), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: row.origin === "DSH" ? "blue" : "muted" }, originLabel(row.origin, t))), /* @__PURE__ */ import_react4.default.createElement("td", null, row.actor || t("\u5E73\u53F0\u672A\u63D0\u4F9B")), /* @__PURE__ */ import_react4.default.createElement("td", null, t(row.method === "rule" ? "\u89C4\u5219" : row.method === "ai_assisted" ? "AI\u8F85\u52A9" : row.method === "manual" ? "\u624B\u52A8" : "\u672A\u77E5")), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(State, { status: row.status, t })), /* @__PURE__ */ import_react4.default.createElement("td", null, row.linkStatus ? /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: row.linkStatus === "confirmed" ? "green" : "amber" }, t(linkLabels[row.linkStatus])) : "\u2014"), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => setDetail({ kind: "log", row }) }, t("\u539F\u59CB\u8BC1\u636E"), " (", row.evidence.length, ")"))))))), /* @__PURE__ */ import_react4.default.createElement(Pagination, null)));
  }
  function Pagination() {
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, !rows.length && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u65E0\u5339\u914D\u6570\u636E"), /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-small" }, t("\u5207\u6362\u8303\u56F4\u6216\u6E05\u9664\u7B5B\u9009"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-pagination" }, /* @__PURE__ */ import_react4.default.createElement("span", null, rows.length, " ", t("\u6761\u8BB0\u5F55")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, /* @__PURE__ */ import_react4.default.createElement("button", { disabled: !page, onClick: () => setPage(page - 1), "aria-label": "Previous" }, "\u2039"), /* @__PURE__ */ import_react4.default.createElement("span", null, page + 1, " / ", Math.max(1, Math.ceil(rows.length / 15))), /* @__PURE__ */ import_react4.default.createElement("button", { disabled: (page + 1) * 15 >= rows.length, onClick: () => setPage(page + 1), "aria-label": "Next" }, "\u203A"))));
  }
  function EntityTable() {
    const isCampaign = view === "campaigns", negative = view === "negatives", products = view === "products" || view === "ads";
    const targeted = ["keywords", "targets", "searchTerms", "negatives"].includes(view), searchTerms = view === "searchTerms";
    const toggle = (id) => setSelected((old) => {
      const next = new Set(old);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement(Metrics, { metrics, currency, t }), ["keywords", "targets", "negatives", "ads", "adGroups", "placements"].includes(view) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tabs" }, ["adGroups", "ads", "keywords", "targets", "negatives", "searchTerms", "placements"].map((tab) => /* @__PURE__ */ import_react4.default.createElement("button", { key: tab, "aria-pressed": view === tab, onClick: () => navigate(tab) }, t(viewLabels[tab])))), searchTerms && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tabs" }, [["all", "\u5168\u90E8\u641C\u7D22\u8BCD"], ["waste", "\u65E0\u8F6C\u5316\u9AD8\u82B1\u8D39"], ["harvest", "\u9AD8\u6548\u8BCD\u5F85\u6536\u5272"]].map(([value, label]) => /* @__PURE__ */ import_react4.default.createElement("button", { key: value, "aria-pressed": segment === value, onClick: () => setSegment(value) }, t(label)))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-toolbar" }, /* @__PURE__ */ import_react4.default.createElement("input", { value: query, onChange: (e) => setQuery(e.target.value), placeholder: t("\u641C\u7D22\u540D\u79F0\u3001\u5173\u952E\u8BCD\u3001ASIN"), "aria-label": t("\u641C\u7D22\u540D\u79F0\u3001\u5173\u952E\u8BCD\u3001ASIN") }), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u72B6\u6001"), value: status, onChange: (e) => setStatus(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, t("\u5168\u90E8\u72B6\u6001")), ["enabled", "paused", "archived"].map((value) => /* @__PURE__ */ import_react4.default.createElement("option", { key: value, value }, t(statusLabels[value])))), /* @__PURE__ */ import_react4.default.createElement("select", { value: sort, "aria-label": t("\u82B1\u8D39"), onChange: (e) => setSort(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "spend" }, t("\u6309\u82B1\u8D39\u6392\u5E8F")), /* @__PURE__ */ import_react4.default.createElement("option", { value: "acos" }, t("\u6309ACOS\u6392\u5E8F"))), /* @__PURE__ */ import_react4.default.createElement("button", { onClick: () => exportRows(), disabled: !rows.length }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "export" }), t("\u5BFC\u51FA"))), selected.size > 0 && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-bulk" }, /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u9009\u4E2D"), " ", selected.size, " ", t("\u9879")), /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => setSelected(/* @__PURE__ */ new Set()) }, t("\u6E05\u9664\u9009\u62E9"))), /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t(viewLabels[view]) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-table-wrap" }, /* @__PURE__ */ import_react4.default.createElement("table", null, /* @__PURE__ */ import_react4.default.createElement("thead", null, /* @__PURE__ */ import_react4.default.createElement("tr", null, /* @__PURE__ */ import_react4.default.createElement("th", null, /* @__PURE__ */ import_react4.default.createElement("input", { type: "checkbox", "aria-label": t("\u9009\u62E9\u5168\u90E8\u8BB0\u5F55"), checked: pageRows.length > 0 && pageRows.every((row) => selected.has(row.id)), onChange: (e) => setSelected(e.target.checked ? new Set(pageRows.map((row) => row.id)) : /* @__PURE__ */ new Set()) })), /* @__PURE__ */ import_react4.default.createElement("th", null, t(targeted ? "\u5173\u952E\u8BCD\u4E0E\u5546\u54C1\u6295\u653E" : "\u540D\u79F0")), /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u5E97\u94FA")), isCampaign && /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u7C7B\u578B")), !searchTerms && view !== "placements" && /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u72B6\u6001")), isCampaign && /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u65E5\u9884\u7B97")), targeted && view !== "targets" && /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u5339\u914D\u65B9\u5F0F")), ["keywords", "targets"].includes(view) && /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u7ADE\u4EF7")), !negative && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, ["\u82B1\u8D39", "\u9500\u552E\u989D", "ACOS", "\u66DD\u5149", "\u70B9\u51FB", "\u8BA2\u5355", "CPC", "CVR"].map((label) => /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num", key: label }, t(label)))), view === "products" && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u53EF\u552E\u5E93\u5B58")), /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u5E93\u5B58\u5929\u6570")), /* @__PURE__ */ import_react4.default.createElement("th", { className: "ads-num" }, t("\u76C8\u4E8F\u5E73\u8861ACOS")), /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u5EFA\u8BAE"))), searchTerms && /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u5EFA\u8BAE")), /* @__PURE__ */ import_react4.default.createElement("th", null, t("\u64CD\u4F5C")))), /* @__PURE__ */ import_react4.default.createElement("tbody", null, pageRows.map((row) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: row.id, "data-selected": selected.has(row.id) }, /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("input", { type: "checkbox", "aria-label": row.name || row.text || row.id, checked: selected.has(row.id), onChange: () => toggle(row.id) })), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet ads-cell-name", onClick: () => isCampaign ? navigate("adGroups", { storeId: row.storeId, adType: row.adType, campaignId: row.id }) : view === "adGroups" ? navigate(row.targetingType === "keyword" ? "keywords" : "targets", { storeId: row.storeId, adType: row.adType, campaignId: row.campaignId, adGroupId: row.id }) : setDetail({ kind: "entity", row }) }, row.name || row.text), products && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-cell-sub" }, row.sku, " \xB7 ", row.asin)), /* @__PURE__ */ import_react4.default.createElement("td", null, data.stores.find((store) => store.id === row.storeId)?.name), isCampaign && /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(Tag, null, row.adType)), !searchTerms && view !== "placements" && /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(State, { status: row.status, t })), isCampaign && /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.budget, row.currency)), targeted && view !== "targets" && /* @__PURE__ */ import_react4.default.createElement("td", null, row.matchType ? t(matchLabels[row.matchType]) : "\u2014"), ["keywords", "targets"].includes(view) && /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.bid, row.currency)), !negative && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.spend, row.currency)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.sales, row.currency)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, percent(row.acos)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, number(row.impressions)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, number(row.clicks)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, number(row.orders)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, money(row.cpc, row.currency)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, percent(row.cvr))), view === "products" && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, number(row.available)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, number(row.dailyUnits ? row.available / row.dailyUnits : null)), /* @__PURE__ */ import_react4.default.createElement("td", { className: "ads-num" }, percent(row.breakEvenAcos)), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: row.dailyUnits && row.available / row.dailyUnits < 14 ? "amber" : "muted" }, t(row.dailyUnits && row.available / row.dailyUnits < 14 ? "\u5E93\u5B58\u504F\u4F4E" : "\u7EE7\u7EED\u89C2\u5BDF")))), searchTerms && /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: row.suggestion === "negative" ? "amber" : "blue" }, t(suggestionLabels[row.suggestion] || "\u7EE7\u7EED\u89C2\u5BDF"))), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, isCampaign ? /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => openEdit(row) }, t("\u8C03\u6574\u9884\u7B97")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => openEdit(row, "status", row.status === "enabled" ? "paused" : "enabled") }, t(row.status === "enabled" ? "\u6682\u505C" : "\u5F00\u542F"))) : /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null)))))))), /* @__PURE__ */ import_react4.default.createElement(Pagination, null)), view === "products" && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, t("\u62A5\u8868\u4E0E\u5E93\u5B58\u4E3A\u793A\u4F8B\u53E3\u5F84"), " \xB7 ", t("\u4EC5\u663E\u793A\u6709\u5E7F\u544A\u6570\u636E\u7684\u5546\u54C1")));
  }
  function Strategy() {
    const weekdays = ["\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D", "\u5468\u65E5"];
    return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement(Metrics, { metrics, currency, t }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-grid" }, /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t("\u9884\u7B97\u76D1\u63A7") }, miniTable(reportingRows, "budgets", "campaigns")), /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t("\u6BCF\u5468\u65F6\u6BB5\u8868\u73B0") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-small ads-muted" }, t("\u8BA2\u5355\u8F6C\u5316\u7387"), " \xB7 ", t("\u793A\u4F8B\u6570\u636E"), " \xB7 America/Los_Angeles"), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-heat-wrap" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-heatmap" }, /* @__PURE__ */ import_react4.default.createElement("span", null), Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ import_react4.default.createElement("span", { key: i }, String(i * 2).padStart(2, "0"))), weekdays.map((day, d) => /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, { key: day }, /* @__PURE__ */ import_react4.default.createElement("span", { style: { paddingTop: 5 } }, t(day)), Array.from({ length: 12 }, (_, h) => {
      const value = 3 + (d * 5 + h * 7) % 17;
      return /* @__PURE__ */ import_react4.default.createElement("div", { key: h, className: "ads-heat-cell", title: `${t(day)} ${h * 2}:00 ${value}%`, style: { "--heat": value * 3 + "%" } }, value, "%");
    }))))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-small ads-muted" }, t("\u5206\u65F6\u7B56\u7565\u9700\u771F\u5B9E\u6570\u636E\u4E0E\u6267\u884C\u5668\u63A5\u5165")))), /* @__PURE__ */ import_react4.default.createElement("div", { style: { marginTop: 16 } }, /* @__PURE__ */ import_react4.default.createElement(Panel, { title: t("\u5206\u65F6\u7B56\u7565") }, /* @__PURE__ */ import_react4.default.createElement("table", null, /* @__PURE__ */ import_react4.default.createElement("thead", null, /* @__PURE__ */ import_react4.default.createElement("tr", null, ["\u7B56\u7565\u540D\u79F0", "\u76EE\u6807\u65F6\u533A", "\u6267\u884C\u65F6\u6BB5", "\u8C03\u6574\u5E45\u5EA6", "\u72B6\u6001", "\u64CD\u4F5C"].map((label) => /* @__PURE__ */ import_react4.default.createElement("th", { key: label }, t(label))))), /* @__PURE__ */ import_react4.default.createElement("tbody", null, [["\u665A\u9AD8\u5CF0\u7ADE\u4EF7\u589E\u5F3A", "18:00\u201323:00", "+12%"], ["\u51CC\u6668\u964D\u4F4E\u7ADE\u4EF7", "00:00\u201306:00", "\u221215%"]].map(([name, hours, value]) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: name }, /* @__PURE__ */ import_react4.default.createElement("td", null, t(name)), /* @__PURE__ */ import_react4.default.createElement("td", null, "America/Los_Angeles"), /* @__PURE__ */ import_react4.default.createElement("td", null, hours), /* @__PURE__ */ import_react4.default.createElement("td", null, value), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: "muted" }, t("\u793A\u4F8B\u7B56\u7565\u5C1A\u672A\u6267\u884C"))), /* @__PURE__ */ import_react4.default.createElement("td", null, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => setDetail({ kind: "strategy", name, hours, value }) }, t("\u67E5\u770B\u7B56\u7565\u8BF4\u660E"))))))))));
  }
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-wb", "data-ads-root": true, role: "region", "aria-label": t("\u5E7F\u544A\u5DE5\u4F5C\u53F0") }, /* @__PURE__ */ import_react4.default.createElement("style", { "aria-hidden": "true" }, style_default), /* @__PURE__ */ import_react4.default.createElement("header", { className: "ads-top" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-brand" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-brand-mark" }, /* @__PURE__ */ import_react4.default.createElement(Icon, null)), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-headline" }, /* @__PURE__ */ import_react4.default.createElement("strong", null, t("\u5E7F\u544A\u5DE5\u4F5C\u53F0")), /* @__PURE__ */ import_react4.default.createElement(Tag, { tone: demo ? "blue" : "amber" }, t(demo ? "\u793A\u4F8B\u6570\u636E" : "\u5C1A\u672A\u63A5\u5165"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-crumb" }, "DSH ERP / Amazon Ads"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tools" }, /* @__PURE__ */ import_react4.default.createElement("button", { "aria-label": t(treeVisible ? "\u6536\u8D77\u7ED3\u6784\u6811" : "\u5C55\u5F00\u7ED3\u6784\u6811"), onClick: () => setTreeVisible(!treeVisible) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "tree" })), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u5E97\u94FA"), value: storeId, onChange: (e) => changeStore(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, t("\u5168\u90E8\u5E97\u94FA")), data?.stores.map((store) => /* @__PURE__ */ import_react4.default.createElement("option", { key: store.id, value: store.id }, store.name, " \xB7 ", store.site))), /* @__PURE__ */ import_react4.default.createElement("select", { "aria-label": t("\u65F6\u95F4\u8303\u56F4"), value: days, onChange: (e) => setDays(e.target.value) }, /* @__PURE__ */ import_react4.default.createElement("option", { value: "7" }, t("\u6700\u8FD17\u5929")), /* @__PURE__ */ import_react4.default.createElement("option", { value: "3" }, t("\u6700\u8FD13\u5929"))), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-tag" }, currency), /* @__PURE__ */ import_react4.default.createElement("button", { onClick: () => refresh(), "aria-label": t("\u5237\u65B0") }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "refresh" })), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-ai-toggle", "aria-label": t("\u5E7F\u544A\u52A9\u7406"), "aria-expanded": aiOpen, onClick: () => aiOpen ? closeAssistant() : setAiOpen(true) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "ai" }), "AI"))), /* @__PURE__ */ import_react4.default.createElement("nav", { className: "ads-nav", "aria-label": t("\u4E9A\u9A6C\u900A\u5E7F\u544A") }, NAV.map((tab) => /* @__PURE__ */ import_react4.default.createElement("button", { key: tab, "aria-current": view === tab || tab === "keywords" && ["targets", "ads", "adGroups", "negatives", "placements"].includes(view) ? "page" : void 0, onClick: () => navigate(tab) }, t(viewLabels[tab])))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-work" }, treeVisible && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("aside", { className: "ads-tree", style: { width: treeWidth } }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-header" }, /* @__PURE__ */ import_react4.default.createElement("h2", null, t("\u5E7F\u544A\u7ED3\u6784")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", "aria-label": t("\u6536\u8D77\u7ED3\u6784\u6811"), onClick: () => setTreeVisible(false) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "close" }))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-tools" }, /* @__PURE__ */ import_react4.default.createElement("input", { "aria-label": t("\u5E7F\u544A\u7ED3\u6784"), value: treeSearch, onChange: (e) => setTreeSearch(e.target.value), placeholder: t("\u641C\u7D22\u6D3B\u52A8\u3001\u5E7F\u544A\u7EC4\u3001SKU") }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-controls" }, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => setOpen(new Set(allNodes.map((node) => node.key))) }, t("\u5C55\u5F00\u5168\u90E8")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => setOpen(/* @__PURE__ */ new Set()) }, t("\u6536\u8D77\u5168\u90E8")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", "aria-label": t("\u5237\u65B0\u7ED3\u6784"), onClick: () => refresh() }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "refresh" })))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-scroll" }, /* @__PURE__ */ import_react4.default.createElement(Tree, { nodes, selectedKey, open, setOpen, search: treeSearch, lookupText: (node) => ["campaign", "adGroup"].includes(node.kind) ? selectRows(data, node.scope, "ads").map((row) => [row.sku, row.asin].join(" ")).join(" ") : "", t, onSelect: (node) => navigate(node.view, node.scope, node.key) }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-node", style: { marginTop: 15 } }, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-tree-link", onClick: () => setDetail({ kind: "portfolio" }) }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-muted" }, "\u229E ", t("\u5E7F\u544A\u7EC4\u5408"), " (0)")))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-tail" }, t("\u70B9\u51FB\u8282\u70B9\u67E5\u770B\u6570\u636E\uFF0C\u52A0\u51CF\u53F7\u5C55\u5F00\u4E0B\u7EA7"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-tree-separator", role: "separator", "aria-orientation": "vertical", "aria-label": t("\u62D6\u52A8\u8C03\u6574\u7ED3\u6784\u6811\u5BBD\u5EA6"), tabIndex: "0", onKeyDown: (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setTreeWidth((old) => Math.min(390, Math.max(230, old + (e.key === "ArrowRight" ? 10 : -10))));
    }
  }, onPointerDown: (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.start = e.clientX;
    e.currentTarget.dataset.width = treeWidth;
  }, onPointerMove: (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setTreeWidth(Math.min(390, Math.max(230, Number(e.currentTarget.dataset.width) + e.clientX - Number(e.currentTarget.dataset.start))));
  } })), /* @__PURE__ */ import_react4.default.createElement("main", { className: "ads-main" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-page-head" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("h1", null, t(viewLabels[view])), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-scope" }, scopeNames.map((name) => /* @__PURE__ */ import_react4.default.createElement("span", { key: name }, name)), range && /* @__PURE__ */ import_react4.default.createElement("span", null, range.start, " \u2014 ", range.end), (scope.adType || scope.campaignId || scope.adGroupId) && /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => navigate(view, { storeId }) }, t("\u8FD4\u56DE\u5168\u5C40")))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, view === "dashboard" && /* @__PURE__ */ import_react4.default.createElement("button", { "aria-label": t("\u6A21\u5757\u8BBE\u7F6E"), onClick: () => setModulesOpen(true) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "settings" })), /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null))), error ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info ads-warning" }, error, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", onClick: () => refresh() }, t("\u5237\u65B0"))) : !data ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u6B63\u5728\u52A0\u8F7D")) : view === "connection" ? /* @__PURE__ */ import_react4.default.createElement(Connection, { t }) : !demo ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u672A\u8FDE\u63A5\u4E9A\u9A6C\u900A\u5E7F\u544A\u8D26\u6237"), /* @__PURE__ */ import_react4.default.createElement("p", null, t("\u771F\u5B9E\u63A5\u53E3\u63A5\u5165\u524D\u4FDD\u6301\u672A\u8FDE\u63A5\u72B6\u6001"))) : view === "downloads" ? /* @__PURE__ */ import_react4.default.createElement(Downloads, { data, scope, range, currency, demo, t, notify: setToast, context: exportContext }) : view === "dashboard" ? Dashboard() : view === "logs" ? Logs() : view === "strategy" ? Strategy() : EntityTable()), aiOpen && /* @__PURE__ */ import_react4.default.createElement(AssistantPanel, { t, assistant, rpc, renderFactorySlot, contextArgs, demo, scopeNames, question: aiQuestion, setQuestion: setAiQuestion, onClose: closeAssistant }), " ", toast && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-toast", role: "status" }, toast)), edit && /* @__PURE__ */ import_react4.default.createElement(Modal, { title: t(edit.field === "budget" ? "\u9884\u7B97\u8C03\u6574\u9884\u89C8" : "\u6A21\u62DF\u72B6\u6001\u8C03\u6574"), t, onClose: () => !busy && setEdit(null), footer: /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("button", { disabled: busy, onClick: () => setEdit(null) }, t("\u53D6\u6D88")), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-primary", disabled: busy, onClick: edit.draft ? confirmEdit : draftEdit }, t(edit.draft ? "\u786E\u8BA4\u6A21\u62DF\u4FEE\u6539" : "\u751F\u6210\u4FEE\u6539\u9884\u89C8"))) }, /* @__PURE__ */ import_react4.default.createElement("p", null, edit.row.name), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info ads-warning" }, t("\u4EC5\u4FEE\u6539\u793A\u4F8B\u6570\u636E")), /* @__PURE__ */ import_react4.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u5F53\u524D\u503C")), /* @__PURE__ */ import_react4.default.createElement("b", null, changeValue(edit.row[edit.field], edit.field, edit.row.currency, t))), /* @__PURE__ */ import_react4.default.createElement("label", { className: "ads-field" }, /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u62DF\u4FEE\u6539\u503C")), edit.field === "budget" ? /* @__PURE__ */ import_react4.default.createElement("input", { type: "number", min: "0.01", step: "0.01", value: edit.value, onChange: (e) => setEdit({ ...edit, value: e.target.value, draft: null }), "aria-label": t("\u62DF\u4FEE\u6539\u503C") }) : /* @__PURE__ */ import_react4.default.createElement("select", { value: edit.value, onChange: (e) => setEdit({ ...edit, value: e.target.value, draft: null }) }, ["enabled", "paused"].map((value) => /* @__PURE__ */ import_react4.default.createElement("option", { key: value, value }, t(statusLabels[value]))))), edit.draft && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, changeValue(edit.draft.before, edit.field, edit.row.currency, t), " \u2192 ", changeValue(edit.draft.after, edit.field, edit.row.currency, t))), detail && /* @__PURE__ */ import_react4.default.createElement(Modal, { t, title: t(detail.kind === "log" ? "\u64CD\u4F5C\u8BE6\u60C5" : detail.kind === "strategy" ? "\u7B56\u7565\u8BF4\u660E" : detail.kind === "portfolio" ? "\u5E7F\u544A\u7EC4\u5408" : "\u67E5\u770B\u660E\u7EC6"), onClose: () => setDetail(null) }, detail.kind === "log" ? /* @__PURE__ */ import_react4.default.createElement(LogDetails, { row: detail.row, t }) : detail.kind === "portfolio" ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-empty" }, t("\u6682\u65E0\u5E7F\u544A\u7EC4\u5408")) : detail.kind === "strategy" ? /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("h2", null, t(detail.name)), /* @__PURE__ */ import_react4.default.createElement("p", null, "America/Los_Angeles \xB7 ", detail.hours, " \xB7 ", detail.value), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, t("\u7B56\u7565\u4EC5\u4F9B\u53C2\u8003\uFF0C\u5C1A\u672A\u6267\u884C")), /* @__PURE__ */ import_react4.default.createElement("p", null, t("\u5206\u65F6\u7B56\u7565\u9700\u771F\u5B9E\u6570\u636E\u4E0E\u6267\u884C\u5668\u63A5\u5165")), /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null)) : /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("h2", null, detail.row.name || detail.row.text), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-list" }, ["id", "asin", "sku", "campaignId", "adGroupId", "matchType", "bid"].filter((key) => detail.row[key] !== void 0).map((key) => /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, { key }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-muted" }, key), /* @__PURE__ */ import_react4.default.createElement("span", null, String(detail.row[key]))))), /* @__PURE__ */ import_react4.default.createElement(Tag, null, t("\u793A\u4F8B\u6570\u636E")))), modulesOpen && /* @__PURE__ */ import_react4.default.createElement(Modal, { t, title: t("\u6A21\u5757\u8BBE\u7F6E"), onClose: () => setModulesOpen(false) }, modules.map((module2, index) => /* @__PURE__ */ import_react4.default.createElement("div", { key: module2, className: "ads-row", style: { padding: "9px 0", justifyContent: "space-between" } }, /* @__PURE__ */ import_react4.default.createElement("label", { className: "ads-row" }, /* @__PURE__ */ import_react4.default.createElement("input", { type: "checkbox", checked: !hiddenModules.has(module2), onChange: () => setHiddenModules((old) => {
    const next = new Set(old);
    next.has(module2) ? next.delete(module2) : next.add(module2);
    return next;
  }) }), t(moduleLabels[module2])), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, [-1, 1].map((direction) => /* @__PURE__ */ import_react4.default.createElement("button", { key: direction, disabled: index + direction < 0 || index + direction >= modules.length, onClick: () => setModules((old) => {
    const next = [...old];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    return next;
  }) }, t(direction === -1 ? "\u4E0A\u79FB" : "\u4E0B\u79FB"))))))));
}
function Connection({ t }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-panel ads-connection" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-brand-mark" }, /* @__PURE__ */ import_react4.default.createElement(Icon, null)), /* @__PURE__ */ import_react4.default.createElement("h1", { style: { marginTop: 14 } }, t("\u672A\u8FDE\u63A5\u4E9A\u9A6C\u900A\u5E7F\u544A\u8D26\u6237")), /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-muted" }, t("\u672C\u9875\u4EC5\u6F14\u793A\u7ED3\u6784\u4E0E\u64CD\u4F5C\u6D41\u7A0B")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-grid", style: { marginTop: 24 } }, [["\u8FDE\u63A5\u72B6\u6001", "\u672A\u6388\u6743"], ["\u62A5\u544A\u540C\u6B65", "\u672A\u540C\u6B65"], ["\u5386\u53F2\u65E5\u5FD7\u80FD\u529B", "\u9700\u9A8C\u8BC1\u63A5\u53E3\u8986\u76D6\u8303\u56F4\u4E0E\u8EAB\u4EFD\u5B57\u6BB5"], ["\u6837\u4F8B\u6A21\u5F0F\u53EF\u5173\u95ED", "\u5728\u63D2\u4EF6\u914D\u7F6E\u4E2D\u5C06mode\u8BBE\u4E3Aempty"]].map(([label, text]) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-evidence", key: label }, /* @__PURE__ */ import_react4.default.createElement("h2", null, t(label)), /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-small ads-muted" }, t(text))))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, t("\u5E7F\u544A\u9700\u8981\u72EC\u7ACB\u6388\u6743")));
}
function LogDetails({ row, t }) {
  return /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-grid" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-label" }, t("\u53D1\u8D77\u5E73\u53F0")), originLabel(row.origin, t)), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-label" }, t("\u53D1\u8D77\u4EBA")), row.actor || t("\u5E73\u53F0\u672A\u63D0\u4F9B")), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-label" }, t("\u5173\u8054\u72B6\u6001")), row.linkStatus ? t(linkLabels[row.linkStatus]) : "\u2014"), /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-label" }, t("\u4FEE\u6539\u524D\u540E")), changeValue(row.before, row.field, row.currency, t), " \u2192 ", changeValue(row.after, row.field, row.currency, t))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info" }, t(row.linkStatus === "confirmed" ? "\u5171\u540C\u6807\u8BC6\u4E0E\u5B57\u6BB5\u4E00\u81F4" : row.linkStatus === "inferred" ? "\u552F\u4E00\u5019\u9009\u4E0E\u5B57\u6BB5\u65F6\u95F4\u4E00\u81F4" : "\u672A\u5F3A\u5236\u5408\u5E76")), /* @__PURE__ */ import_react4.default.createElement("h2", null, t("\u539F\u59CB\u8BC1\u636E")), row.evidence.map((item) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-evidence", key: item.source + item.id }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, /* @__PURE__ */ import_react4.default.createElement(Tag, null, t(item.source === "dsh" ? "DSH\u6D41\u6C34" : "\u793A\u4F8B\u56DE\u6D41")), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ads-small ads-muted" }, stamp(item.occurredAt), " UTC")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-detail-list" }, /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u5BF9\u8C61")), /* @__PURE__ */ import_react4.default.createElement("code", null, item.entityId), /* @__PURE__ */ import_react4.default.createElement("span", null, "ID"), /* @__PURE__ */ import_react4.default.createElement("code", null, item.sourceEventId || item.id), /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u53D1\u8D77\u4EBA")), /* @__PURE__ */ import_react4.default.createElement("span", null, item.actor || t("\u5E73\u53F0\u672A\u63D0\u4F9B")), /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u4FEE\u6539\u524D\u540E")), /* @__PURE__ */ import_react4.default.createElement("span", null, changeValue(item.before, item.field, item.currency, t), " \u2192 ", changeValue(item.after, item.field, item.currency, t)), item.correlationId && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("span", null, t("\u5173\u8054\u4F9D\u636E")), /* @__PURE__ */ import_react4.default.createElement("code", null, item.correlationId))))));
}
function AssistantPanel({ t, assistant, rpc, renderFactorySlot, contextArgs, demo, question, setQuestion, onClose }) {
  const [modelSelection, setModelSelection] = (0, import_react4.useState)(null);
  const [modelBusy, setModelBusy] = (0, import_react4.useState)(false);
  const state = (0, import_react4.useSyncExternalStore)(assistant.subscribe, assistant.getSnapshot, assistant.getSnapshot), bottom = (0, import_react4.useRef)();
  const [sending, setSending] = (0, import_react4.useState)(false), [sendError, setSendError] = (0, import_react4.useState)("");
  (0, import_react4.useEffect)(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [state.messages]);
  async function send(value = question) {
    if (!value.trim() || sending || state.busy || modelBusy) return;
    setSending(true);
    setSendError("");
    try {
      setQuestion("");
      await assistant.send(value.trim(), contextArgs, modelSelection);
    } catch {
      setSendError(t("\u53D1\u9001\u5931\u8D25\uFF0C\u53EF\u91CD\u8BD5"));
    } finally {
      setSending(false);
    }
  }
  return /* @__PURE__ */ import_react4.default.createElement("aside", { className: "ads-ai", "aria-label": t("\u5E7F\u544A\u52A9\u7406") }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "ads-ai-head" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "ai" }), /* @__PURE__ */ import_react4.default.createElement("h2", null, t("\u5E7F\u544A\u52A9\u7406"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-row" }, /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", "aria-label": t("\u91CD\u65B0\u5F00\u59CB\u5BF9\u8BDD"), onClick: () => {
    assistant.reset();
    setQuestion("");
    setSending(false);
    setSendError("");
  } }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "refresh" })), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-quiet", "aria-label": t("\u5173\u95ED"), onClick: onClose }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "close" })))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-ai-context" }, /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-ai-temporary-note" }, t("\u4E34\u65F6\u5BF9\u8BDD \xB7 \u5173\u95ED\u540E\u6E05\u7A7A\uFF0C\u4E0D\u52A0\u5165\u4F1A\u8BDD\u8BB0\u5F55")), assistant.demo && /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-small ads-muted" }, t("\u6F14\u793A\u5206\u6790\uFF0C\u672A\u8C03\u7528\u6A21\u578B"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-ai-content" }, !state.messages.length && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-ai-welcome" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-brand-mark" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "ai" })), /* @__PURE__ */ import_react4.default.createElement("h2", null, t("\u5148\u57FA\u4E8E\u5F53\u524D\u6570\u636E\u5206\u6790\u95EE\u9898")), /* @__PURE__ */ import_react4.default.createElement("p", { className: "ads-small ads-muted" }, t("\u4FDD\u7559\u5F53\u524D\u7B5B\u9009\u4E0E\u9009\u62E9")), ["\u4E3A\u4EC0\u4E48ACOS\u53D8\u5316", "\u6700\u8FD1\u8C01\u4FEE\u6539\u4E86\u9884\u7B97", "\u68C0\u67E5\u9AD8\u82B1\u8D39\u65E0\u8BA2\u5355\u641C\u7D22\u8BCD"].map((label) => /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-ai-suggestion", key: label, onClick: () => send(t(label)), disabled: sending || state.busy }, t(label), /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "arrow" })))), state.messages.map((message, index) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-ai-message", "data-role": message.role, key: index }, /* @__PURE__ */ import_react4.default.createElement("small", null, message.role === "user" ? "You" : message.role === "error" ? t("\u9519\u8BEF") : t("\u5E7F\u544A\u52A9\u7406"), assistant.demo && message.role === "assistant" ? " \xB7 " + t("\u6F14\u793A\u5206\u6790\uFF0C\u672A\u8C03\u7528\u6A21\u578B") : ""), message.text)), (state.busy || sending) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-small ads-muted", role: "status" }, t("\u6B63\u5728\u5206\u6790"), "\u2026"), state.cleanupError && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info ads-warning" }, state.cleanupError), sendError && /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-info ads-warning" }, sendError), /* @__PURE__ */ import_react4.default.createElement("div", { ref: bottom })), /* @__PURE__ */ import_react4.default.createElement("form", { className: "ads-ai-footer", onSubmit: (e) => {
    e.preventDefault();
    send();
  } }, /* @__PURE__ */ import_react4.default.createElement("textarea", { value: question, onChange: (e) => setQuestion(e.target.value), placeholder: t("\u8BF7\u8F93\u5165\u95EE\u9898"), "aria-label": t("\u8BF7\u8F93\u5165\u95EE\u9898"), maxLength: "6000" }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ads-ai-send" }, /* @__PURE__ */ import_react4.default.createElement(AssistantModelPicker, { rpc, t, renderFactorySlot, value: modelSelection, onChange: setModelSelection, onBusyChange: setModelBusy, disabled: sending || state.busy, preview: Boolean(assistant.demo) }), /* @__PURE__ */ import_react4.default.createElement("button", { className: "ads-primary", type: "submit", disabled: sending || state.busy || modelBusy || !question.trim() }, t("\u53D1\u9001"), /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "arrow" }))), /* @__PURE__ */ import_react4.default.createElement("small", { className: "ads-ai-footer-scope" }, t("\u5E26\u5165\u5F53\u524D\u8303\u56F4"), " \xB7 ", t(demo ? "\u793A\u4F8B\u6570\u636E" : "\u5C1A\u672A\u63A5\u5165"))));
}
var entry_default = {
  inject: ["slots", "locale", "layout", "connection"],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, dictionaries), "amazon-ads-workbench: locale");
    const t = ctx.locale.bind(NS);
    const rpc = async (action, args = {}, signal) => {
      const result = await ctx.connection.rpc.call("/api", "amazon-ads-workbench", { action, args }, signal);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    };
    const assistant = createTemporaryAssistant(rpc, t);
    ctx.effect(() => () => assistant.dispose(), "amazon-ads-workbench: temporary assistant");
    ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL, locale: NS, inject: () => ({ rpc, assistant, panelInfo: ctx.layout.panelInfo }) }, App));
    ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
      name: "sidebar.panellist",
      id: PANEL,
      order: 13,
      locale: NS,
      label: () => t("\u4E9A\u9A6C\u900A\u5E7F\u544A\u5DE5\u4F5C\u53F0")
    }, Icon));
  }
};

return module.exports.default;
}});
