# Listing Agent

English | [中文](README.zh.md)

Each plugin uses its own native Sessions. The shared sidebar keeps ordinary chat titles, and opening history restores this plugin. New chats stay in the current plugin. Routing is saved in this browser; previous unowned chats remain ordinary conversations.

Local plugin for DeepSeek Harness **0.2.1-alpha.4**, package `@local/dsh-listing-agent`, version `0.2.9`.

A native DSH conversation workbench with a 3:2 creation/product-library layout. New chat sits at the top right; task history remains in the product panel. Blank conversations keep the title at the top and align the creation controls to the bottom of the available column. Categories, scenario buttons, joined guide, native editor and the product-library/preferences/language row move together, keeping the utility row near the product-library panel’s bottom edge. The Listing panel hides the generic team, automation and skills shortcuts; ordinary chat retains them. Existing transcripts keep their native scrolling and composer layout. At content widths of 800 px or less, tabs switch between conversation and product facts. Product search stays visible; library failures provide Retry and expandable error details while preserving existing products. Eleven scenarios cover writing, optimization, compliance and buyer questions, each with a guide form. Host light and dark themes apply. Prototype trending products, prompt and keyword libraries, skill switches and favorites are unavailable; the toolbox provides the working product-library and preferences actions.

## Installation

Import this directory from the DSH Plugins page and enable it:

```text
E:\deepseek-harness\plugins\listing-agent
```

Inside DSH, its Agent can use `plugin_manager` with `action: install_bundle` and an absolute package directory or delivered `.tgz` as `target`. This tool belongs to DSH and is unavailable to Codex.

For scripted installation, use the locally verified CLI:

```powershell
$listingDshCli = 'C:\Users\80412\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
& $listingDshCli plugin --profile desktop add 'E:\deepseek-harness\plugins\local-dsh-listing-agent-0.2.9.tgz'
& $listingDshCli plugin --profile desktop list --depth 0
```

macOS / Linux:

```sh
dsh plugin --profile desktop add '/absolute/path/local-dsh-listing-agent-0.2.9.tgz'
dsh plugin --profile desktop list --depth 0
```

Installation and selection are separate. After CLI installation, confirm selection, loading status and the Listing studio entry in Plugins. Restart DSH after replacing an installed version and refresh the client; open pages retain their previous client code.

## Usage

1. Open a workspace and native conversation in DSH, then select Listing studio.
2. Search and cite products from My product library on the right, or import TXT / CSV. Cited products can be own products (writing targets) or references (differentiation only, excluded from generated products).
3. Choose a category and scenario. Fill scenario brief opens the scenario form: required product facts, competitor ASINs or text (1–20 references), required source-market copy for migration, buyer questions, an optimization goal, or batch rows (`name | features`, up to 50, with CSV upload and template download). Brand, keywords, marketplace and language are in output preferences; marketplace and language also appear in Preferences below the editor. Free input hides the guide and lets you use the native editor directly. Example data is explicitly marked as demonstration material.
4. Review the native draft and use the DSH send button. Model, attachments, MCP, skills, permissions, streaming and stop actions use the current DSH session settings.
5. An editable result card appears after a complete turn with valid structured results. Title-only tasks omit bullet editing; compliance and buyer questions start on checks / questions; keyword tasks start on keywords. Save edits, then copy or export TXT / CSV.

Unsent forms automatically persist as per-session workbench drafts, restoring category, scenario, fields, cited products, roles and text attachments after restart. Task and product snapshots are saved before generation. Preparing a draft does not call the model; DSH runs generation only after sending. Stops, failures and incomplete results retain the original conversation and are never marked successful. Restore task facts, including references, source text, questions and goals, from history to start a new task. Result cards support regenerating a single product. Loading an older saved version fills the editor; saving creates a new version.

Batch tasks request all specified products in a single response, up to 50. Missing products or invalid results require follow-up; the raw reply stays in the conversation. Restore facts and retry with fewer products if necessary. Unattended per-product background scheduling is unsupported.


Repeated CSV imports skip rows whose name, brand, ASIN, features, keywords and source exactly match an already imported product in this workbench, preserving its ID and role. Different facts remain separate; existing duplicates are not removed. Import feedback reports added and skipped counts. The editor footer shows the current marketplace and language, which remain selected when changing scenarios.

After loading a historical draft or editing a result, **Discard edits and return to latest** restores the latest saved content without saving a version. Exports use saved content and match product names by ID from the task snapshot. TXT includes product names; CSV appends `Product Name` after the existing seven columns.

Prepared requests start with the scenario, product name, marketplace, language and writing requirements. The task marker and result format follow these instructions so the workbench can associate the reply with its saved task. Labelled manual facts use the `商品` / `产品` / `Product name` line as the product name and retain all remaining lines, including usage limits. Full-copy requests include a separate product description; result cards let users edit, copy and save it. TXT includes that description, and CSV appends `Description` when the saved results contain this field. Older drafts without a description remain readable and do not gain generated text automatically.

Successful tasks automatically open their result under Task history. Compliance and buyer-question tasks select Checks and evidence; keyword tasks select Keywords; writing tasks select Listing copy. Opening an existing conversation reveals its latest completed result. Refreshing unchanged records preserves manual navigation, failed tasks do not open a successful result, and unsaved result edits prevent automatic switching until the user saves or discards them and chooses the new result.

## Product facts and limitations

- My product library uses selected-field `localData` queries. Browsing reads bounded product names; citation reads task-relevant facts and retains the exact internal reference. Queries never write products. Manual entry and file imports remain available if the shared service is unavailable.
- TXT files become removable text attachments (same-name replacement, at most 10), passed to the task in full. CSV uses one product per row and UTF-8, supporting BOM, quotes, commas and embedded newlines.
- CSV columns are `name,brand,features,keywords`, optionally `id,asin,source` and equivalent Chinese headers. Separate features with semicolons or newlines, and keywords with commas, semicolons or newlines. Duplicate or synonymous headers and empty names are rejected.
- An ASIN or link alone does not fetch Amazon pages. Real rankings, prices, ratings and search volumes are unavailable; prototype demonstration products are never imported as real products.
- Compliance output lists risks, evidence and facts to verify. Buyer-question scenarios check product information and propose validation. No external Alexa testing service is connected.
- Incomplete structured results leave the original answer accessible in the native conversation. Model-output formatting still requires live generation verification after installation.

## Persistence and migration

DSH owns native session records. The `listing_agent` data domain stores tasks, references, edit versions and workspace preferences; unsent forms have one workbench record per session, restored after restart. Model results and edits remain separate; later tasks can explicitly cite saved versions. Tasks and copy are isolated per session. Concurrent saves check versions, reject stale writes and retain current edits in the UI.

The plugin does not automatically read the old HTML browser data at `127.0.0.1`. To migrate, save `localStorage.getItem('dsh-listing-prototype-v1')` from the old page console into `prototype-snapshot.json`, then run:

```powershell
node scripts/migrate-prototype.mjs prototype-snapshot.json legacy-import.txt
```

Explicitly import the resulting TXT in the plugin. Migration preserves edited text, omits image binaries and marks old drafts and demonstration facts as unverified. It neither represents them as real model results nor overwrites existing files.

The data-domain schema version is 1. Schema changes require explicit migration; this version performs no automatic cross-version migration.

## Configuration and dependencies

Uses the host model without requesting another API key. Runtime services are Cordis, Schemastery, Storage Domain, Tools, Sessions, Session Projections and related Client UI services. The only npm dependency is `zod ^4.4.3`. React comes from the host ModuleLoader. No model SDK, CDN, second browser chat editor or DSH distribution is bundled.

| Config field | Default | Purpose |
| --- | --- | --- |
| `defaultSite` | `US` | Default marketplace for new tasks |
| `defaultLanguage` | `en-US` | Default output language |
| `maxImportBytes` | `2097152` | TXT / CSV size limit, 2 MiB |
| `maxBatchItems` | `50` | Products per task; configurable up to 50 |
| `maxTasksPerSession` | `100` | Tasks per session |
| `maxStoredBytes` | `20971520` | Total tasks, facts and versions, 20 MiB |
| `maxDraftVersions` | `50` | Recent versions retained per draft |

The default patch inserts only this package row; it does not disable or replace host or other plugin rows. The plugin manager owns configuration. A user-layer `config` override replaces the entire object without deep merging.

## Development and verification

```powershell
npm run build
npm run check
npm test
```

`build` embeds local CSS in the client without build dependencies or network resources. Tests cover CSV, correlated messages, session isolation, completion states, version conflicts and migration. `node scripts/verify-runtime.mjs` is an additional offline integration check requiring matching DSH development dependencies: it uses real Cordis, Session, projections and JSON storage, with test substitutes for Connection, session lookup and Tools registration. It does not verify Desktop transport or the full ToolRuntime. `node scripts/verify-slots.mjs` checks five registrations and teardown with real SlotCore; it does not render React or exercise the native editor.

Structural, offline integration and prototype browser checks do not replace live plugin verification. After installation, verify the entry and native editor, absence of slot crashes, result cards after real model generation, session isolation, copy / download, restart recovery, host light and dark themes, and narrow windows.

## Repository maintenance

Source lives in `plugins/listing-agent/`, where it is built, tested and packaged. `client.css` owns styles; `npm run build` embeds them in `client.js`. JavaScript in `lib/` is this plugin's business source and is tracked by Git. `.dsh-local` and the pnpm store contain installed copies, not the source to edit.

The workbench adapts the embedded editor through public DSH DOM data attributes, retaining its instance, model, attachments, permissions and sending behavior. Wide windows use two columns; at an available workbench width of 1040 CSS px or less, Conversation and Product facts switch one pane at a time, matching the selection workbench. Switching panes retains the native editor, creation fields and selected products. Search expands, with import and task history in the right tabs. Manage products uses the shared Client service to open the configured ERP product panel. Demonstration products and unconnected services do not enter runtime data.

Use the [isolated development profile](../data-access/development/README.md) to verify source integration. Product-material reads require the `@local/dsh-data-access` Web service and an authorized provider, not the retired standalone library. No production provider is connected, so do not replace an existing instance with this mock composition.

## Disable and rollback

Disable or remove `@local/dsh-listing-agent` in DSH Plugins. CLI:

```powershell
& $listingDshCli plugin --profile desktop remove '@local/dsh-listing-agent'
```

macOS / Linux: `dsh plugin --profile desktop remove '@local/dsh-listing-agent'`. Removal cleans up entries, styles, projections and tools through plugin disposal. It does not actively delete native sessions or saved plugin data.

## Shared products and saved results

The brief form offers Clear form beside Fill example. It clears scenario fields, validation and any pending insertion, while retaining the scenario, marketplace, language, selected products, attachments and native message draft. Free-input instructions appear on hover or keyboard focus of Free input; a subtle divider separates the brief header from the input area. Each task opens its result directly below its own row. Collapse result keeps the editor mounted, including unsaved edits; switching to another result remains blocked until edits are saved or discarded. Collapsing does not change saved copy or versions.

The materials panel pages through selected product fields via `localData`, and retrieves the basic facts needed for the task when a product is chosen. The native task keeps an input snapshot with its internal id and revision; later product edits do not silently change a prepared task. `listing_result` exposes completed saved copy, its original site and its version only within the calling Session after Host workspace-membership validation. Cross-Session result sharing awaits explicit task/platform association. Reading performs no reconciliation, model call or product-fact write.
