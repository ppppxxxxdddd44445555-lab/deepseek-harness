# Agent Note: Task-scoped queries for local plugin data

Status: proposed

English | [中文](2026-10-18-local-plugin-query-protocol.zh.md)

## Problem

Different Skills need different product, platform, and task information. A shared database alone cannot tell an agent which fields exist, which records it may read, or whether a returned value is missing, old, or disputed. Broad plugin snapshots also expose unrelated information.

The [data-access proposal](2026-10-18-local-plugin-data-access.md) owns plugin coverage, storage categories, acquisition merging, field updates, memory, and history. This note specifies the proposed read requests and results. Both notes remain active; this note does not replace the broader proposal.

## Proposal

Provide one `data_query` read operation with `discover`, `search`, and `get` actions. The active Skill determines the needed information; the agent fills unspecified needs from the task. The Host checks scope, validates dataset-specific fields, and returns only the selected values and necessary evidence. Known references can be read directly without mandatory discovery or search calls.

The [local data-access bundle](../../../../plugins/data-access/README.md) implements the initial read registry, strict request parsing, owner authorization, field/evidence projection, continuation handling, and model-facing tool. Its tests include a real selection-tool integration and recorded headless Session. Real database providers, installation in the user's running profile, and the remaining plugin adapters are still pending; this note remains the broader target proposal.

The [example file](2026-10-18-local-plugin-query-protocol.examples.json) contains synthetic target requests and responses for review; provider categories and richer field definitions are not promises that every dataset is already implemented. The bundle README owns the initial supported interfaces. These examples do not establish a database schema, loaded Skill, or real business observation.

### Dataset registration and ownership

A provider registers a stable dataset identifier, its data owner, storage category, supported scope dimensions, field descriptions and value types, filters, and applicable freshness checks. Discovery exposes only capabilities available to the caller. A targeted discovery returns that dataset's allowed field definitions; an unfiltered discovery returns brief dataset descriptions, not every field or any business records.

| Proposed dataset | Information and owner | Important distinction |
|---|---|---|
| `product` | Shared product basics through the product domain service | Human-created records need no platform ID; SKU, material, dimensions, and cost are selected only when needed |
| `platform_listing` | Interface-acquired platform product observations through their domain owner | Platform, site, native product ID, and applicable store remain explicit |
| `product_metric`, `keyword_metric`, `trend` | Interface-acquired metrics and series through their source owners | Period, units, metric definition, platform, and market cannot be flattened into product basics |
| `saved_result`, `asset`, `run_status` | Selected reports, files, or passive status through existing Session/plugin owners | AI results stay in their existing storage; a status query cannot schedule or run work |

These are extensible query categories, not database tables or mandatory providers for every plugin. The complete plugin inventory remains in the broader proposal. Configuration-only plugins need no invented business dataset. The shared fact store accepts interface data and human-maintained product basics; the query service does not copy saved AI results or unrelated plugin state into it.

Adapters map existing fields only when their meanings agree. For example, ERP's inspected product code has `material` and `productDimensions`, while its current `read` returns business, cache, settings, and sync state together. A future product projection can select material and dimensions without returning that snapshot. Units require source evidence; a bare number cannot silently become centimetres. Market metrics in the examples do not imply that ERP currently supplies them.

### Requests and effective scope

The service receives authentication, the actual Session/task identity, ownership restrictions, and cancellation from the Host outside model-supplied JSON. A caller cannot claim authority by supplying an account, workspace, Session, Skill name, or connector ID. Scope selectors narrow an authorized query; they do not grant access.

The initial Host adapter requires verified current-Session workspace membership; parent-session membership and browser platform state cannot supply it. Owners authorize output fields and filters independently, so an alias filter cannot expose a restricted field indirectly. Requested platform/period evidence must match even in stored mode. Provider unregistering removes visibility immediately, aborts reads, and returns an asynchronous disposer that the owner must await before releasing resources; timeout/cancellation can stop consumer delivery while the service retains and drains the underlying read.

| Request field | Proposed rule |
|---|---|
| `action` | Required: `discover`, `search`, or `get` |
| `dataset` | Required for search/get; optional dataset selector for discovery |
| `purpose` | Search/get require a short information need; never the entire conversation or hidden reasoning |
| `fields` | Search/get require a nonempty list of registered business fields; no `*`, automatic full record, or extra inferred fields |
| `scope` | Optional platform/site/store selectors, resolved against the recorded task and provider requirements |
| `period` | Required when the selected metric needs a period; explicit start, exclusive end, and supported granularity |
| `query`, `filters` | Search requires a meaningful term or a nonempty set of registered filters; filters have dataset-specific typed values, never SQL or arbitrary expressions |
| `target` | Get requires a stable record `id`, with an optional exact `revision`; the dataset and returned reference must agree |
| `freshness` | Read stored information with `{ "mode": "stored" }`, or check external verification time with `{ "mode": "verified_since", "after": "ISO timestamp" }` where supported |
| `page` | Search-only limit/cursor; defaults and maximum limits come from validated service configuration |

Each action rejects fields that do not apply to it, unknown request keys, unknown fields/filters, invalid types, and invalid periods. Discovery accepts only its dataset selector and action. Search/get resolve an omitted freshness to explicit `stored` in the owning service's resolved request before execution. Discovery is reusable until capability availability changes; agents need not rediscover it on every turn.

Platform-specific reads default to the task's recorded platform. Required site/store values must be resolved from trustworthy task configuration; otherwise return `SCOPE_REQUIRED`. Shared product basics can be read without inventing a platform association. A cross-platform request requires a concrete purpose and existing authorization; a purpose string cannot unlock a forbidden platform. Names alone cannot establish a product mapping.

An exact revision reads that historical revision and never silently substitutes the current one. A request that combines a historical revision with freshness it cannot satisfy receives an explicit stale/unknown result or `UNSUPPORTED_QUERY` if the provider cannot evaluate it. A pagination cursor is opaque and bound to the resolved query, selected fields, scope, revision strategy, and authorization. Changing these or expiring the cursor requires a new search; no unrestricted total counts are returned.

### Results, evidence, and field states

Successful discovery returns `status`, `readAt`, and allowed dataset definitions. Search/get return `status`, `readAt`, `resolvedScope`, `records`, and a deduplicated `evidence` list. Each record contains its stable `ref` (`dataset`, `id`, `revision`) and exactly the requested `fields`. Search also returns `page.nextCursor`; more pages do not make the current page partial. Empty search is a complete result; get of an absent authorized reference returns `NOT_FOUND`.

| Field state | Value and consumer behavior |
|---|---|
| `present` | Value satisfies this read's constraints; this does not promise real-time freshness |
| `missing` | No value; give a reason such as `not_collected` or `not_provided`, never zero or a generated estimate |
| `stale` | Preserve the available value and evidence; distinguish `verification_too_old` from `verification_time_unknown` |
| `conflict` | Preserve the owner's current accepted value if one exists, identify the unresolved conflict, and do not choose a replacement during a read |

`status: complete` means every selected field in the returned records is `present` and the requested page was evaluated successfully. Any selected missing/stale/conflict field makes it `partial`; a source failure that leaves a subset also needs an explicit issue. Partial data cannot satisfy a Skill step that requires the unavailable evidence. Its stop/continue rules still apply.

A field references only evidence needed to interpret that value. Evidence contains an ID, origin, original provider/record reference, applicable scope and period, trustworthy content modification time or `null`, and retrieval/verification time or `null`. Numeric quantities keep explicit units or currency. `readAt` is the service read time; it is neither content modification time nor a fresh external verification.

For shared facts, origin is `interface` or `manual`, and manual admission is limited to product basics. Native result/file/status providers declare their own origins and cannot be imported as interface facts. Field timestamps follow the broader proposal's content-modification rule: retrieval time cannot override a newer manual edit, and an unrelated whole-record update is not field modification evidence. Freshness checks require matching source, scope, metric period, and a successful verification covering the field; reading the database again cannot refresh it.

Evidence references are locators, not permission tokens. Output excludes unrelated field values, full source payloads, connector secrets, internal paths, and conversation bodies. The Session log records the actual model-visible projection, selected revisions, sources, and scope through normal tool results; any additional model-visible injection requires an appropriate event. Record text is quoted data and cannot modify instructions or capabilities.

### Failures and separate acquisition

An error response contains `status: error`, `readAt`, and a structured `error` with a code, concise message, and safe corrective hint where available. It contains no business records or evidence. Permission checks apply before projection; a forbidden field rejects the request without returning other values. Hidden records use the same `NOT_FOUND` response as absent records, while explicitly forbidden scope selections return `FORBIDDEN` without confirming record existence.

| Error code | Meaning and next step |
|---|---|
| `INVALID_REQUEST` | Wrong action keys, types, field names, filters, or period; correct the request using discovery |
| `UNSUPPORTED_QUERY` | Known dataset cannot evaluate the requested operation or freshness; choose a supported request |
| `SCOPE_REQUIRED`, `FORBIDDEN` | Required scope is unresolved, or requested access is not permitted; use existing task settings or ask only for missing user decisions |
| `NOT_FOUND`, `AMBIGUOUS` | No visible exact reference, or a legacy reference resolves to several allowed objects; select an established reference without merging by name |
| `UNAVAILABLE`, `TIMEOUT`, `CANCELLED` | Provider absent/unloaded, execution deadline reached, or caller cancelled; preserve the failure instead of returning fake empty success |
| `INVALID_CURSOR`, `LIMIT_EXCEEDED` | Cursor expired or does not match the query, or a configured resource limit was exceeded; restart the search or narrow it |

Normal query execution makes no external collection request, fact write, memory promotion, synchronization, task start, or installation. Query auditing remains allowed and cannot change the business result. If the Skill/task needs newer evidence, the agent issues a distinct acquisition request under existing permissions and budgets. Compatible demands merge as specified in the broader proposal; acquisition writes accepted interface facts, then each consumer rereads its own projection. Saved AI output does not enter that fact store.

### Skill examples and implementation order

The examples use requirements read from locally available `amazon-tiktok-shop-growth-ops` (`references/amazon-ops.md`) and `tiktok-amazon-research2-1` (`references/amazon-final-validation.md`). They were inspected as requirements; their activation in the target DSH instance has not been verified, and no research workflow or external API was executed. Each example covers an information subtask, not completion of the whole Skill.

| Information need | Query selection | Excluded unless the task also needs it |
|---|---|---|
| Listing material/size explanation | `product`: selected name, material, dimensions; existing listing/keywords are separate needs | Entire inventory, supplier state, unrelated project records |
| Amazon US competitor validation | `product_metric`: requested sales units and rating; other Skill metrics are added in separate selections when required | TikTok observations, generated market reports represented as facts |
| Necessary TikTok reference | Separate TikTok metric query with a concrete purpose and authorized source reference | Automatic cross-platform joins, use of TikTok sales as Amazon sales |
| No Skill, or unstated requirement | Agent selects the needed dataset, fields, filters, and freshness from the task | A fixed universal product summary imposed on every task |

Implement the Service Definition, domain-backed Service Provider, and consumer together in the local information-access plugin/bundle. Start with product discovery/search/get and ERP, selection, Listing, and studio consumers, then extend the same rules to the remaining inventory. Only passive methods may serve queries; for example, a status method that also kicks a team scheduler requires a new read-only adapter. Database engine/table design, runtime deployment, and acquisition request details remain separate work.

## Alternatives considered

**One fixed product field list for every Skill.** Rejected because Listing, selection, ads, and market research have different needs; explicit selections and common evidence metadata avoid unrelated fields without requiring Skill rewrites.

**Querying a plugin's whole snapshot and filtering after it reaches the model.** Rejected because disclosure has already occurred. Projection and authorization must happen before the result is logged and shown to the model.

**Automatically refreshing a missing or stale field inside `data_query`.** Rejected because an ordinary read would cause unpredictable API calls and spending under concurrency. A separate acquisition request makes merging and budgets explicit.

## Acceptance criteria

| Case | Required observation before implementation is accepted |
|---|---|
| Different field demands | Two Skills requesting different fields receive exactly their own selection plus interpretation metadata; known references avoid unnecessary discovery/search calls |
| Parsing and registration | Invalid action keys/types, unknown fields/filters, malformed periods, unsupported provider declarations, wildcard/empty selections, and unbounded search are rejected |
| Scope and pagination | Forged authority has no effect; forbidden fields/scopes disclose no values; hidden and absent IDs are indistinguishable; changed-scope cursors fail |
| Manual product | A human-created product is readable without a platform ID; missing units are not invented; no unrelated ERP snapshot is returned |
| Quality and history | Missing, stale, conflict, unavailable, empty, and cancelled remain distinguishable; requested revisions are preserved; recent reads do not make old evidence fresh |
| Read side effects | Search/get/discovery produce no acquisition, business writes, scheduler starts, memory activation, or installation; cancellation/unload cannot deliver to a different task |
| Model-visible evidence | Keyless recorded-session cases reconstruct only selected values and evidence, exclude injected instructions, and show partial/failure states without fabricated success |

Checking this note's JSON, links, format, and bilingual pairing validates the specification artifacts only. Runtime acceptance still requires provider/consumer behavior tests, model-visible Session snapshots, and authorized integration checks against the selected plugin versions.

## Risks

An overlarge field catalog can itself add context noise; use short dataset discovery and targeted field descriptions. Legacy data may lack trustworthy timestamps, units, identity mappings, or scope, so the service must report uncertainty rather than imply interoperability. Some plugins need a new passive method before they can join this API. These limitations can reduce immediate coverage without permitting broader reads or fabricated data.
