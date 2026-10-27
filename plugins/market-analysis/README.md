# Market analysis plugin

English | [中文](README.zh.md)

Each plugin uses its own native Sessions. The shared sidebar keeps ordinary chat titles, and opening history restores this plugin. New chats stay in the current plugin. Routing is saved in this browser; previous unowned chats remain ordinary conversations.

The left conversation hides `dsh-market-analysis` result code blocks, including while streaming and when reopening history. Readable report text and ordinary code blocks remain visible. The original result stays in the Session and continues to populate Research materials on the right.

Version `0.4.12` targets DSH `0.2.1-alpha.4`. The plugin uses the native conversation editor for analysis requests, with market, competitor, review, compliance and keyword templates.

All five templates support 23 Amazon marketplaces with matching domains and currencies. Offline category trees cover the US, UK, Germany, Canada and the UAE. UK, German and Canadian source trees have incomplete branches, which are labelled in the selector; UAE coverage matches its public source. The existing tree, search, multiselect, parent coverage and selection fields are retained; changing marketplace clears incompatible categories. For marketplaces without a catalog, users can enter category names, links or IDs, one per line (up to 20 lines, 500 characters each). These unverified entries are saved separately from snapshot category records, included in research drafts and restored with tasks. Changing marketplace clears both category inputs.

In the native workbench, the analysis form is a page-level modal. Report arrival, pane navigation and responsive width changes retain the open form and its values even when the conversation pane is hidden.

## Source and build

Edit `src/client.cjs` for client components and `src/workbench.css` for workbench styling. The template buttons and native editor share the same horizontal inset. The workbench follows the application theme: warm white, oatmeal and terracotta under OLDA AI, with dark-theme support. Wide windows start with a 44% / 56% conversation / research-materials split. Dragging or keyboard resizing keeps the conversation at least 560 px and 35% wide, the research-materials area at least 480 px, and the conversation at most 60%. At content widths of 1100 px or less, tabs switch between chat and research materials, including after browser zoom or sidebar resizing. The editor has a 200 px minimum height and uses the theme panel radius; content-sized template buttons form a compact wrapping toolbar with a 30 px minimum button height. Blank research conversations have no centered welcome illustration or instructions. Model, permissions, attachments, send and stop remain native DSH controls. Focus is indicated on the outer composer border; the internal editable text has no separate outline.

`npm run build` generates `client.js` from the sources and reads category data and the original distribution documentation from the tracked `../local-dsh-market-analysis-0.4.0.tgz` archive. Additional marketplace trees come from the shared `../amazon-category-snapshots-20261021.json.gz` archive. Keep both archives: generated client code, data and distribution docs are ignored by Git. No network is required for the build.

```powershell
npm run build
npm test
npm pack --pack-destination ..
```

Tests require the package's React development dependencies. The current repository can also supply them through `NODE_PATH` pointing to `packages/client/ui-renderer/node_modules`.

## Installation and verification

Install `plugins/local-dsh-market-analysis-0.4.11.tgz` through `dsh plugin --profile web add` with `DSH_HOME` set to this repository's `.dsh-local`. Confirm the bundle remains selected, restart the Web profile, and reload using the new login URL. Use `plugins/start.ps1 --port 4183 --no-open` from the repository root to launch this instance. Reinstall the retained `0.4.0` archive to roll back.

Verify the prompt-generator title and button / editor left edges, editor height, narrow windows, template-dialog opening and preservation of native drafts. Layout verification does not exercise a model or an external data provider. Verify report selection after a stopped task and the parameter / evidence notices; original distribution references are included in the generated `docs/` directory.

The [English test plan](TEST_PLAN.md) / [Chinese test plan](TEST_PLAN.zh.md) covers templates, native draft protection, reports, followed subjects and data alignment.

## Reports and evidence

Each report retains the original confirmed request separately from candidate wording. Optional `audit.evidence` entries declare a claim, excerpt, kind (`user`, `tool`, `history`, `inference`), URL and source date/period. The Host matches tool excerpts and URLs against the last ten successful committed tool text results in the current request (each at most 50,000 characters), and user excerpts against current request fields. Larger or older results remain unmatched. The Host supplies the tool-result logging time; it does not replace source publication dates. Unmatched evidence lowers the displayed declaration to unverified. These checks establish text correspondence, never source authenticity, claim entailment or complete search coverage. Existing reports remain readable without evidence records.

Optional `audit.calculations` accepts up to ten entries with `id`, `operation`, `input`, optional `label` and `reported`. Operations count Unicode code points, UTF-8 bytes, case-insensitive word frequency, duplicate/shared words, sample percentages, unit prices and unique text items. Words use Unicode letters/numbers; unique items trim whitespace and ignore case. Percentages and unit prices round to two decimals. Unit prices require a supplied positive integer package quantity. The Host and Client recompute values instead of accepting model-provided results, display discrepancies and mark inconsistent metadata unverified. Missing inputs never imply a passed check. Source facts, currency and platform limits still require independent review; historical prose is preserved.

Compliance instructions separate law, platform policy, testing services and marketing claims, require product-specific applicability checks and distinguish planned searches from executed queries. Reference entry points include [German LFGB](https://www.gesetze-im-internet.de/lfgb/BJNR261810005.html), [OEHHA business guidance](https://www.p65warnings.ca.gov/business-resources/frequently-asked-questions-businesses), [USPTO trademark search](https://www.uspto.gov/trademarks/search) and [Patent Center](https://patentcenter.uspto.gov/). The Agent must recheck current official requirements and individual records; generic entry points do not establish product compliance or freedom to operate.

The market form exposes overview, opportunity discovery and demand trends, plus optional brand, seller and additional requirements. These values remain in generated drafts and exported task instructions; restoring a task retains its original focus and category selections.

Open forms keep separate in-memory drafts per conversation and analysis type for the plugin's active lifetime, including panel unmounts and remounts. Switching types starts with that type's draft or a blank form; returning retains unfinished edits. New task clears only the current form. Editing a historical task restores its confirmed scope after the guarded composer insertion succeeds; neither action changes approval mode or sends a request.

Task history derives execution status from each request's Host outcome. User stops are distinct from failures and do not create reports; stopped and failed tasks keep earlier reports available through explicit selection. Status and recovery messages are localized. Restart rebuilds derived outcomes from Session events without rewriting those events.

Followed entries are research subjects across all five analysis types. Footer, empty states and action guidance use the same subject wording. Review, compliance and keyword reports request their own sample coverage instead of marketplace listing counts; their result cards omit an irrelevant missing-sales notice. Existing sales observations remain accessible when present. Saved entries and cross-plugin reads keep their original identities.

The conversation stays on the left; Research materials on the right has Analysis results, Followed subjects and Task history tabs. Results include the report picker, summary, coverage limits and candidates. A newly available report opens Analysis results once, including the Research materials view in narrow windows; unchanged report refreshes preserve manual navigation. Following selected candidates opens Followed subjects without changing the report. Task-history results open in the same materials panel. Collapse report hides the summary, audit and candidates while keeping the report heading, completion time and picker visible; expanding restores selected candidates. Ordinary refreshes retain the current fold state, and newly completed reports start expanded. Folding does not change reports or followed subjects.

The report picker and each completed task's **View results** action select a report by Session and request ID. A new failed or stopped task does not delete previous reports; choose one to review and follow its candidates. The latest-task failure remains visible while viewing a historical result. Report selection cannot expose another Session's candidates. Native task history merges against the latest saved index and deduplicates by Session and request ID, including repeated mounts; the original reports are retained.

Completed reports can contain zero candidates. The summary, coverage details and Task history entry remain available; the workbench shows an empty-candidate notice without follow controls. Reports without candidates retain the original request scope. On restart, the Host rebuilds this plugin's projection cache from existing Session events so historical zero-candidate reports become readable without rerunning the model or changing conversation text.

New prompts require a requested / actual / missing-reason table appropriate to the research type; product research distinguishes result positions from unique products and uses the requested leading-listing count. Missing listing dates leave the new-product filter unverified. Optional `audit` metadata accompanies completed structured results: `verification` is `verified`, `partial` or `unverified`; each `coverage` row contains `key`, `actual`, `status` and `reason`. Request values come from the original task, not the model's copy. The workbench compares actual values against those requests and marks deviations and omissions. Verification labels are model declarations and parameter comparisons, not independent validation of external facts.

Optional `audit.sales` contains `nonOverlapping`, a source URL, the request's `period`, `unit: "units"`, and `observations` with sales-group `groupId` and integer `lowerBound`; custom periods also carry matching `startDate` and `endDate`. A displayed total requires declared nonoverlap, unique group IDs, a source, matching dates/period and valid counts. Otherwise the workbench withholds the aggregate and preserves supplied observations. Grouping and sources still require review. Repeated variants or unknown overlap must never be described as an aggregate sales lower bound in the report, summary or candidate reasons.

Reports without audit metadata remain readable and followable with an unverified-data notice. Invalid metadata produces a notice without discarding the original report. This optional projection field uses existing Session events and needs no Session migration or model rerun. Historical report text is not rewritten. `tests/fixtures/report-audit.expected.json` owns the keyless persisted-result output snapshot; interaction tests cover historical selection, following and Session isolation.

## Selected saved results

When the optional shared data service is present, the Host registers `market_report` for selected completed-report conclusions, candidates, original request, coverage limits or completion times. Host workspace membership authorizes the read, which remains within the calling Session until explicit cross-task platform association exists. It returns neither active drafts nor chat messages, regenerates no report and writes no product facts. Native analysis Sessions use the existing `data_query` field selection; see the [plugin inventory](../data-access/development/inventory/README.md).
