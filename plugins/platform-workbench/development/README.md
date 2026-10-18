---
description: "Develop business plugins that join Amazon and TikTok Shop navigation while preserving native pages, conversations and data ownership."
kind: "reference"
---

# Platform plugin development reference

English | [中文](README.zh.md)

## Summary

Read this reference before adding an Amazon, TikTok Shop or shared business plugin to this source checkout. It defines integration with the platform workbench and the questions to resolve before adding business storage, cross-plugin queries or store operations. Installation and verification commands belong in the [workbench README](../README.md).

The workbench provides platform navigation and separate native conversation homes. It does not provide a unified product database, a business-scope service, platform-aware tool authorization or a store-operation approval workflow. Existing plugin pages, records and permissions retain their owners. A plugin appearing in both platforms does not establish shared data access.

## Table of Contents

- [Choose the plugin's platform](#choose-the-plugins-platform)
- [Register pages and conversations](#register-pages-and-conversations)
- [Preserve appearance and lifecycle](#preserve-appearance-and-lifecycle)
- [Define business data ownership](#define-business-data-ownership)
- [Bind tasks to their business scope](#bind-tasks-to-their-business-scope)
- [Review store operations by risk](#review-store-operations-by-risk)
- [Maintain source and delivery](#maintain-source-and-delivery)
- [Acceptance checklist](#acceptance-checklist)

<a id="choose-the-plugins-platform"></a>
## Choose the plugin's platform

Register the plugin's existing page normally, then classify its panel id in the workbench configuration. The [configuration schema and defaults](../index.js) own the lists; the [configuration reference](../README.md#configuration) owns precedence and activation behavior. Classification controls visibility and does not enable a disabled plugin.

| Plugin purpose | Configuration field | Business responsibility |
|---|---|---|
| Amazon-specific business | `amazonPanels` | Resolve Amazon accounts, marketplaces and stores in the business plugin |
| TikTok Shop-specific business | `tiktokPanels` | Resolve TikTok Shop markets and stores in the business plugin |
| A capability used by both platforms | `sharedPanels` | Define whether records are shared, scoped or available through an aggregate view |

Unclassified panels appear in the common section. Explicitly classify a new business panel; do not treat this fallback as a decision to share its records. For a capability such as an ecommerce agent router used by both platforms, share its navigation entry and resolve the target platform separately for each task.

Use the registered panel id, which can differ from both the package name and the loader entry id. Never classify by a translated page title, directory name or guessed package suffix.

| Identifier | Workbench example | Purpose |
|---|---|---|
| Package name | `@local/dsh-platform-workbench` | Installation and module resolution |
| Loader entry id | `local-platform-workbench` | Identifies the mounted Host plugin in the bundle patch |
| Main-panel id | `ecommerce-home-amazon` | Selects one registered page; this id belongs to the workbench |

There is no public business-platform service in this bundle. Its window-local selection and authenticated configuration endpoint are navigation mechanisms. Do not read the private `ecw.platform` storage key as a task identity or authorization decision, or assume APIs such as `ctx.platform` exist.

<a id="register-pages-and-conversations"></a>
## Register pages and conversations

Register a root-scoped `main` entry and a `sidebar.panellist` entry with the same panel id, following the [sidebar registration reference](../../../packages/client/ui-sidebar/README.md#use-this-package). Select pages through `ctx.layout.selectPanel(id)`. The workbench reads existing sidebar registrations; a business plugin does not need a second sidebar or its own platform switcher.

For a page with native chat, register its own conversation-panel id through `ctx.uiWorkspace.registerConversationPanel(id)` and own the returned disposer. Render the native `conversation.content` factory within a `session-maybe` child slot so that the draft, Session, sending and stopping belong to that page. See the [workbench implementation](../src/client.js) and [workspace reference](../../../packages/client/ui-workspace/README.md) for the complete composition.

Give distinct chat owners distinct panel ids. The workbench owns `ecommerce-home-amazon` and `ecommerce-home-tiktok`; business plugins must use their own ids. Its homes open from the platform menu, including reselecting the current platform, and have no separate sidebar entry. A shared navigation entry does not automatically split a business plugin's chat by platform. If that split is needed, design its owners and restore behavior explicitly.

Opening a page or switching platforms must not send a model request, start a store operation or silently attach unrelated conversation history. The homepage label alone does not provide the model with a durable platform instruction. Record any business context supplied to the model in its Session, following the [architecture rules](../../../docs/architecture.md).

<a id="preserve-appearance-and-lifecycle"></a>
## Preserve appearance and lifecycle

Keep each business page's layout and interactions inside its own plugin. Use native UI primitives, theme tokens and locale dictionaries; scope styles to the plugin's own classes or CSS Modules. Avoid global rules targeting other plugins, the whole sidebar or the native composer. Responsive layout, translated labels, keyboard focus and disabled controls remain part of the plugin's acceptance criteria.

Own registrations, subscriptions, DOM styles, listeners and background work through the relevant disposer and `ctx.effect()`. Keep runtime state inside the plugin instance. On disposal, stop dependent work, remove contributions and prevent late results from writing into another Session. Refreshing or disabling a plugin must not duplicate its navigation rows or discard existing business records.

Preserve the original plugin's tool names, public configuration and records when only adding platform classification. A change to those interfaces needs its own consumer updates and, when applicable, an [upgrade guide](../../../.agents/skills/dsh-create-upgrade-guide/SKILL.md).

<a id="define-business-data-ownership"></a>
## Define business data ownership

Before adding storage, identify the existing data owner and how consumers obtain authorized records. The [local-plugin data-access proposal](../../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-data-access.md) describes a common database for collected interface records and manually maintained product facts, with scoped domain queries; it is a design proposal, not an available runtime API. Consult its companion [query proposal](../../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-query-protocol.md) before designing another cross-plugin protocol.

Use the following distinctions when designing the owning service. These are data-design requirements for business extensions, not fields already added by the navigation bundle.

| Data | Ownership and access to define |
|---|---|
| Base products and variants | Stable product/variant ids, revisions and an explicit relationship to platform listings; do not merge solely by name |
| Product materials | Separate the original file's owner from permission to use it on particular platforms, markets or stores; retain source, versions and use restrictions |
| Listings, prices, stock and advertising | Resolve the platform, account, marketplace and store relationships; validate them in the owning Host service |
| Reports and generated content | Keep the owning Session or result store and references to input revisions; reuse approved results through scoped reads |
| Aggregate views | Query eligible records across scopes while retaining their identities, currencies, time zones, units and reporting periods |

“All platforms” and “all stores” are read filters, not writable business targets. A consolidated view must preserve each record's owner. A missing scope is not an instruction to share data, infer the active platform or silently assign old records to it.

Use opaque ids and explicit relationships rather than display names or file paths as identities. Keep shared product facts separate from platform-specific facts. Existing records with uncertain ownership require a deliberate association process when they are used; opening the workbench does not authorize migration, rewriting or deletion.

Consumers should use the owning service's authorized queries rather than reading another plugin's database files or fetching its entire bootstrap state. A single-user deployment still needs Host-side checks for the requested records and fields. Do not equate hidden navigation with inaccessible data.

<a id="bind-tasks-to-their-business-scope"></a>
## Bind tasks to their business scope

Resolve and capture the target platform, account, marketplace, store, product references, input revisions and owning Workspace/Session when a business task is created. Validate supplied ids and their relationships in the Host. Do not repeatedly read the browser's current selection during execution: switching a page must not redirect running work.

For shared tools, include an explicit operation and resolved target in the task specification. A model-supplied scope is a request to validate, not evidence of permission. Cross-platform evidence retains its original identity and purpose; it cannot silently replace target-platform facts.

Specify version conflicts, cancellation, partial results, connector unavailability and unknown external outcomes. An unavailable connector can leave a supported manual entry or export path available, with the result clearly identified. It cannot turn demonstration data into a successful synchronization. Durable restart and retry behavior require an implemented task owner; navigation state does not provide them.

For persistence work, follow the repository's [persistence-type review](../../../docs/cookbook/reviewing-persistence-type-changes.md) and [Session format authority](../../../docs/session-format-status.md). Add the owning schema migration and upgrade guidance when required; do not rewrite committed migration generations or modify installed database files as a shortcut.

<a id="review-store-operations-by-risk"></a>
## Review store operations by risk

Human review here concerns business operations against stores. It is separate from deciding whether a product image or generated draft is acceptable. Define the operation's risk and execution policy in the owning business plugin; the navigation bundle supplies neither that policy nor a business approval queue.

| Operation | Review policy to define |
|---|---|
| Read-only queries and analysis | May run within authorized scope without a business confirmation; preserve source and query records |
| Local draft creation or export | Keep a reviewable result; distinguish it from a platform submission |
| Publishing or changing listings, prices, stock or ad budgets | Present the exact target, changes and consequences; require human approval according to the configured risk policy |
| Bulk destructive actions, payments or irreversible changes | Require explicit approval of a concrete operation with stricter limits and execution evidence |

The native conversation approval controls are not a persistent store-operation workflow. When adding such a workflow, bind approval to the exact account, store, operation, parameters and input revision; changed parameters or expired approval require review again. Keep approval separate from execution and record who approved what, when and with which outcome.

Use an operation id and provider-supported idempotency where available to prevent duplicate submissions. If a timeout leaves an external outcome unknown, reconcile the result before retrying. Switching platforms, closing a page or approving one operation must not authorize a different target or later operations.

<a id="maintain-source-and-delivery"></a>
## Maintain source and delivery

Keep a plugin's source directory and repeatable build entry, then install through the supported profile/bundle mechanism. Do not maintain changes inside `.dsh-local/node_modules`, a package-manager cache or the compiled client as the only source. Launch the application through `dsh` profiles, following [repository development guidance](../../../docs/development.md).

In this workbench, edit `src/client.js`, `src/client.css` and `src/locales.json`, then use the documented build and install workflow. `client.js` is generated. The bundle's [patch](../cordis.patch.yml) uses an `insert` operation to mount its Host entry. Client modules do not automatically receive Host configuration; this bundle explicitly fetches its navigation rules through the authenticated connection.

Keep the guide and the [README](../README.md) with the plugin source and distributable. Document the maintained source path, installed version and enabled state separately when diagnosing a plugin; a file being present does not demonstrate that its code is running.

<a id="acceptance-checklist"></a>
## Acceptance checklist

- Confirm the package name, loader id and panel ids; explicitly classify each sidebar entry and verify that disabled plugins remain disabled.
- Open both platform homes and the original business page; verify independent chat drafts where promised, restored navigation and no request on page opening.
- Check the existing page appearance, narrow windows, keyboard operation, translated copy and cleanup after reload or disablement.
- For business-data changes, verify authorized reads, rejected scope substitutions, cross-platform references, input versions and stable task targets during navigation.
- For external writes, verify the actual risk policy, approval invalidation, duplicate prevention, cancellation and reconciliation of unknown outcomes.
- Run focused behavior tests and owner-local output snapshots; use the real source composition for browser checks. Verify built artifacts and type checks when code changes, following the [check-selection workflow](../../../.agents/skills/dsh-pre-push-checks/SKILL.md).
- Report commands actually run and distinguish simulated results, missing credentials and unverified integration from successful live operations.
