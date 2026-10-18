---
description: "Amazon Ads workbench for the isolated DSH source profile: sample reports, exports, simulated edits, and temporary AI questions."
kind: "package-reference"
---

# Amazon Ads Workbench

English | [中文](README.zh.md)

## Summary

This plugin targets the E-drive source build, DSH `0.2.1-alpha.4`, using the isolated `.dsh-local` Web profile on port 3211. All advertising records and edits are fictional samples. The native workbench uses DSH React, Slots, theme, RPC, tools, and storage.

## Table of Contents

- [Workbench](#workbench)
- [Temporary AI questions](#temporary-ai)
- [Configuration](#configuration)
- [Installation and development](#installation)
- [Model Experience](#model-experience)
- [Known limitations](#limitations)

<a id="workbench"></a>
## Workbench

The hierarchy follows SP/SB/SD → campaign status → campaign → ad-group status → ad group → ads, keywords or product targets, negative targets, search terms, and logs. Campaign-level negatives, search terms, placements, and logs remain separate. Names select scope; expand controls reveal children. Counts use the same sample records. Search, store switching, expand/collapse, and width adjustment are supported.

The dashboard, campaigns, keywords, search terms, product diagnosis, budget/strategy, logs, connection, and downloads pages share the selected scope. Ad-group and entity details remain reachable through the hierarchy. The standalone HTML prototype runs offline, marks local AI analysis as a demo, and resets simulated data on reload.

Budget and campaign-status changes require a draft, before/after preview, and explicit user confirmation before simulation. Reconfirming a draft does not execute twice; changed records invalidate old drafts; persistence failure does not expose a successful change. Agent tools can query and draft but cannot confirm or execute.

Merged logs display a correlated DSH/platform change once while retaining both evidence records. Matching shared identity, entity, and values confirm a link; unique time/field candidates remain inferred; conflicts and ambiguity stay separate. Initiating platform and evidence source are distinct. Missing actors remain unknown, and sample platform evidence does not establish Amazon API coverage.

The download center supports 14 report types, store/ad-type/campaign/group filters, custom dates, source-table filtered or selected records beyond pagination, daily/weekly/monthly/period aggregation, and separate original currencies or explicit conversion. Only loaded records are exported; date shortcuts use the loaded report end. Monthly plans ignore report dates; plans and log-change amounts retain original currencies.

Each report has classified selectable columns, ordering, defaults, Chinese/English headers, and named browser-local templates with overwrite support. Source and currency fields remain; at least one content field is required; missing values stay empty. The first ten preview rows use the same ordered fields and formats as CSV, alongside planned filenames and totals. Multiple reports or currency files use fflate ZIP.

The left directory selects files; clicking a report opens its configuration. Scope, columns, and preview tabs retain configuration. The bottom bar shows selected reports, totals, and downloads; narrow screens collapse the directory. Dashboard cards keep detail links, while report downloads use the dedicated navigation entry.

<a id="temporary-ai"></a>
## Temporary AI questions

Only the top-right AI button opens the assistant. Scope, filters, selected records, dates, currency, and sample-data identity accompany questions internally; the sidebar shows only the temporary-chat notice. Business text is not promoted to system instructions.

The input uses the actual DSH `model.selection` Component Factory: native theme, model/effort panes, keyboard navigation, and portaled placement. It requires this source build with the Factory registered by `ui-model-selection`; the plugin does not bundle copied native UI. Catalogs and reasoning levels come from loaded host providers; unsupported effort controls are absent.

Model choice stays in sidebar memory and accompanies each request. Without a choice, `agentDefaultModel.currentSelection()` supplies the default. Selection and generation disable conflicting actions. Closing restores the host default; it does not save Session selection or global settings. Invalid models or efforts fail visibly without fallback. Catalog failures offer retry; configure new providers in the host first.

Questions call `llm.prepareCall` directly, with no DSH Session, transcript persistence, history-list entry, or tool execution. Only sending allocates a host cancellation handle; completed turns stay in browser memory. Close, top-button toggle, reset, and leaving the workbench clear messages and input and cancel pending work. Late opens are reclaimed and old answers cannot populate a new chat. Switching models preserves the current temporary context.

`assistantTimeoutMs` defaults to 300000 for active requests and idle handles, `assistantMaxChats` to 16, and `assistantMaxResponseChars` to 60000. Timeout, close, and unload abort and release handles. Host handles retain no answers; sidebar history uses neither localStorage nor IndexedDB. Transport-cancellation failures are visible and timeout remains effective. Oversized history requires restarting rather than silently dropping turns.

<a id="configuration"></a>
## Configuration

Runtime dependencies are `zod` and `fflate`; the host supplies React and DSH services. Development uses esbuild, React, and React DOM. Host injection requires `connection`, `storageDomain`, `tools`, `llm`, and `agentDefaultModel`. The bundle adds its own row without replacing other plugins.

`mode: demo` shows samples; `mode: empty` shows unconnected state and rejects simulated edits. `operator` labels the local sample actor, not an Amazon identity. Sample edits persist through the storage domain; no Amazon API keys or tokens are present.

<a id="installation"></a>
## Installation and development

From the repository, install the archive selected by [installation.json](../installation.json) through `pnpm dsh plugin --profile web add <absolute-archive-path>`, with `DSH_HOME` set to the repository `.dsh-local`. Start the isolated instance through `plugins/dev.ps1 Start -Port 3211`. Host changes need a restart; client changes need a reload. Verify bundle selection and the live workbench, not installation output alone.

Remove or deselect the bundle in the plugin page to roll back; profile files need no manual edits. Saved sample domain data may remain after removal. Test and build from this source directory with `npm test` and `npm run build`; installed archives omit tests and development scripts. Structural bundle validation does not establish activation or real Amazon access.

<a id="model-experience"></a>
## Model Experience

The assistant receives the current sample business context and in-memory completed turns. Its system instructions limit it to analysis without tools or advertising writes. Tool queries can inspect sample reports and draft changes; only the user-facing confirmation flow can apply a sample edit.

<a id="limitations"></a>
## Known limitations

There is no live Amazon authorization, advertising write, report synchronization, or executing strategy in this package. Independent authorization, account discovery, SP/SB/SD entities and reports, pagination, sync jobs, receipts, and historical coverage remain separate integration work. History retention, actor/platform fields, and shared correlation IDs need verification against actual API responses; absent fields stay unknown.
