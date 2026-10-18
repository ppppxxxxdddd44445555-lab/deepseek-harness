---
description: "Code-based inventory of local plugin data owners, browser state, identity differences and integration scope."
kind: "reference"
---

# Local business plugin data inventory

English | [中文](README.zh.md)

## Summary

The inventory covers the 18 installation-manifest entries plus the ERP and platform-workbench bundles in the inspected profile. It is based on selected archives, maintained source and profile metadata; it does not claim activation in the existing instance. The data-access infrastructure is not counted as another business plugin. Mock runtime evidence and remaining work are owned by the [development reference](../README.md).

## Table of Contents

- [Owners and integration](#owners-and-integration)
- [Identity differences](#identity-differences)

<a id="owners-and-integration"></a>
## Owners and integration

| Plugin | Sources, storage and read evidence | Current integration or gap |
|---|---|---|
| ERP / `@local/dsh-erp` | Maintained source recovered under `plugins/erp`; `local_erp` business/cache/settings domains and `local_erp_images`; `read/mutate/sync/media` RPC. | Shared mock product basics through the existing ERP page. Original broad read never serves Agent product queries. |
| Selection / `@local/dsh-selection-agent` | `src/service.js`, storage domain `selection_agent`; candidates and preferences; native Sessions. Column/layout/draft state belongs to the browser. | Native Agent uses data_query; product navigation uses localData. Candidate deduplication/transfer is separate and remains unavailable. |
| Listing / `@local/dsh-listing-agent` | `lib/host.js`, domain `listing_agent`; tasks, drafts and versions; Session projection. Materials selection is a task snapshot. | Shared browser reads replace retired product-library calls; listing_result exposes completed saved drafts within the calling Session without reconciliation; cross-task platform association is pending. |
| Market / `@local/dsh-market-analysis` | `src/report-projection.cjs` projects saved reports from native Session events. Followed markets/task indexes remain browser-local. | market_report offers selected completed-report fields, original requests and coverage within the calling Session; cross-task platform association is pending. Native Agent inherits data_query; no full chat is shared. |
| Platforms / `@local/dsh-platform-workbench` | Host GET config and `src/client.js`; current platform is per-window session storage; native home panel ownership. | Navigation is unchanged. Development Host fixes Amazon/US/test-amazon independently of the selected tab; no persistent business-task scope service is claimed. |
| Ads / `@local/dsh-amazon-ads-workbench` | `plugins/amazon-ads-workbench`: demo storage domain, scoped query/draft tools, temporary direct-model assistant; no verified live Ads API. | Pending source/product pairing and temporary-assistant integration. Demo store ids such as us are not shared-store grants. No runtime code changed in this batch. |
| Studio / `@oldaai/dsh-content-studio` | `src/storage.mjs`, own SQLite/files; assetProducts, assets, tasks and video projects. bootstrap returns broad studio state. | Pending explicit stable product references and selected asset/result reads. Prototype browser state is not imported; generation APIs stay disabled in the mock profile. |
| Cases / `@local/dsh-case-center` | `index.js`, domain local_case_center; caseCenter owner, core.js templates/versions and runtime.js runs. Draft recovery uses localStorage. | Pending selected template/result adapter. Template instructions are not product facts and must not auto-enter prompts. |
| Research / `@local/dsh-free-research` | `lib/router.js` calls external providers via research_search/fetch; research_status is its own capability. | Real acquisition adapter pending. Mock refresh coordination is implemented separately; stored discovery never invokes research tools. |
| Instructions / `@local/dsh-global-instructions` | Settings-owned preferences and memory backend; pre-step retrieval; automatic-memory.js can promote extracted memory. | Instruction/memory policy stays separate from facts. No business records or new memory candidates are injected by data-access; the planned capture-mode switch is not implemented here. |
| Projects / `@local/dsh-project-center` | Domain local_project_center plus project documents/files; project_workspace dispatch; existing project/workspace mapping. | Pending selected project document/result reads using the native mapping; no guessed projectId-to-WorkspaceId equivalence. |
| Router / `ecommerce-agent-router` | src/dsh-plugin.mjs tools; src/state-store.mjs writes projectId-keyed files. Labeling/planning are operations. | Pending passive summaries with explicit project mapping; queries must not run a plan or label job. |
| Teams / `@nanmicoder/dsh-agent-teams` | lib/state.js file state; tasks/members/mailboxes/artifacts. agent_teams_status may call scheduler.kickTeam. | Pending passive authorized status/result reader. Never call this status tool from discovery; existing role tool restrictions remain effective. |
| Teams / `@orld/dsh-agent-team` | Native storage manager and delegation Sessions; catalog/history/detail; roles and input capability snapshots. | Pending participant-scoped saved-run projection; query must neither delegate nor expose role instructions. |
| Automation / `@orld/dsh-automation` | Native automation manager; catalog/history and explicit run/save; editor draft recovery in sessionStorage. | Pending passive saved-plan/run adapter with its original execution scope; no schedules are started here. |
| Legacy library / `@local/dsh-product-library` | Selected archive in installation.json, absent from the inspected existing profile; own product_library domain and Amazon importer. | Intentionally not installed as a prerequisite. ERP is the current product page; no implicit migration of old ids. |
| Skills / `@local/dsh-skill-manager` | Managed skill registry and settings; projects/catalog/detail. | Use the native Skill mechanism and its task-specific field requirements; no business fact dataset is invented. |
| Optimizer / `@local/dsh-prompt-optimizer` | optimize_prompt and temporary model Session, cancellation RPC; no durable fact catalog. | Operation-only role; no automatic business lookup or full-history forwarding. |
| MCP / `@orld/dsh-mcp-manager` | Settings/credentials-backed manager; catalog and Session selections; select changes the activation set. | Configuration role; preserve native connection selection. Credentials, headers and environment values are excluded from shared facts. |
| Skin / `@olda/dsh-skin` | No-op Host; Client appearance and layout contributions. | No data adapter needed; it contributes no facts or report context. |

<a id="identity-differences"></a>
## Identity differences

ERP internal ids/SKUs, platform ids/store pairings, Selection candidate ids/itemIds, Listing task-product ids and Studio assetProducts ids are independently owned. The shared mock source separates internal products from platform observations and pairs only through an explicit productId. Equal names do not establish identity; platform prices and stock stay separate. Brand, asset and legacy-task associations remain with their owners; pending adapters do not infer old-record ownership.

Host WorkspaceId is not interchangeable with a project path, project id, browser workspaceId field or navigation partition. Legacy Listing tasks retain their cwd key; new product reads use current Host Session membership. The mock source fixes development task defaults; it is not a persistent task-scope service for every plugin. Metric-period datasets, real acquisition and a production database remain unconnected.
