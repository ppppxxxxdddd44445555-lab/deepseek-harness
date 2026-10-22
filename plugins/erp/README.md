---
description: "Maintain the native ERP and connect its existing product page to the isolated shared development source."
kind: "package-bundle"
---

# @local/dsh-erp

English | [中文](README.zh.md)

## Summary

This source package supports DSH `0.2.1-alpha.4` and `0.3.0-beta.1`, package `1.0.1-olda.6`, retaining the native product, purchasing, stock, order, logistics and calendar implementation. Existing wire operations are documented in [API.md](API.md); dependencies retain their [licenses](THIRD_PARTY_NOTICES.md). The development profile does not alter the separately installed ERP or its records.


The [OLDA AI interface](ui/README.md) supplies top business navigation and the shared theme. `node scripts/build.mjs` builds the Host, browser and opt-in shared-data adapter from this checkout; no retained runtime archive is loaded during the build.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)

<a id="use-this-package"></a>
## Use this package

Application Settings → Store management defaults to official Ziniao CLI authorization. Install a ZClaw-capable Ziniao client locally and sign in with store permissions. Select “Connect authorized account” to reuse this computer’s current CLI authorization, or “First authorization / Switch account” and approve the official browser link. Approval creates and activates a new CLI profile; OLDA verifies the account and store list before saving a connection. The runtime dependency `@ziniao-open/cli` is pinned to 1.2.0; its official installer downloads and verifies the platform binary. Node and CLI paths are not required in the settings UI.

CLI mode saves only the profile, company and user identifiers as a grant in the Harness credential record `local-dsh-erp/ziniao`; the official CLI owns its encrypted Key. Every CLI operation checks the current account before and after execution and stops on a profile/account change. Closing settings cancels its pending authorization; plugin unload aborts and waits for the child process. Authorization expires after five minutes by default. Stopping authorization does not revoke approval or delete a profile already saved by the CLI.

Advanced connection retains manual API Key entry and existing saved Keys. It validates the local Bridge before saving a Key in the same credential record. Neither mode sends Keys to ERP settings, persistent browser storage, Sessions or the model. Removing a connection deletes only this OLDA credential; Ziniao authorization, CLI profiles, store windows and receipts remain. Moving computers requires local Ziniao sign-in and separate authorization; do not copy credential files. Source rollback leaves data intact; older store-management UI requires reconnecting through its API Key entry if the record uses CLI mode.

Open an Amazon US product or advertising edit form in Ziniao to read the page and preview product title, price, advertising budget, bid or status changes. Only ordinary text, numeric and select controls with identifiable labels, targets and one save button are supported; unsupported layouts stop. Submission requires a separate user review of the store, target, field and before/after values plus an explicit checkbox. Previews bind the store, tab, URL, field and original value, expire after two minutes by default, are checked again before execution and can run only once. Clicking the page save button reports only a submitted, unverified result, never proof that Amazon saved it. Unknown outcomes are not retried automatically; check them in Ziniao.

Edit receipts use the separate `local_store_management` version 1 domain and retain the latest 100 entries by default without changing existing ERP table versions. An unknown-outcome receipt is written before dispatch; journal failure stops submission. Unload waits for accepted operations before closing storage. Removing a connection or reverting source retains receipts; source rollback cannot undo Amazon submissions. This entry registers no Agent write or confirmation tools and does not guarantee unrestricted account access or freedom from account association.

Host configuration exposes `storeBridgeUrl` (default `http://127.0.0.1:9481`, loopback IP HTTP only), `storeTimeoutMs` (120000), `storeProposalTtlMs` (120000), `storeMaxStores` (1000), `storeMaxPageChars` (20000), `storeMaxResponseBytes` (2000000), `storeMaxReceipts` (100), `storeCliPath` (empty uses the dependency’s native binary), `storeAuthTimeoutMs` (300000) and `storeAuthPollMs` (1000). Live layouts, store permissions and Amazon save results require separate verification; local form fixtures do not establish live advertising or product write acceptance.

From the repository root, `pnpm run test:store-management` verifies store authorization, credential isolation, human confirmation, conflicts and unknown outcomes. Setting `DSH_ERP_BROWSER=1` enables isolated Chrome form and settings-page tests in the same command and requires an installed Chrome; these tests never access a real Amazon account.

Run `node scripts/build.mjs` in this directory with the declared dependencies. `DSH_PLUGIN_DEPENDENCIES` optionally supplies existing dependency roots, separated by the platform path delimiter. `node --test tests/*.test.mjs` runs existing behavior/render tests. Actual UI verification uses the [isolated shared-data profile](../data-access/development/README.md).

`developmentData` defaults to false. Enabling it requires `DSH_DATA_DEVELOPMENT=1`, a non-production environment and the separately provided `localProductData` service. This adapter opens no ERP storage domain, collector or sync timer. The existing page displays a TEST DATA banner. Development memory resets on process restart; closing a page alone does not reset the shared owner.

With development mode disabled, the existing `local_erp` business/cache/settings and `local_erp_images` domains retain their behavior. Node/CLI paths, connector profile and optional synchronization interval remain explicit configuration. Mock verification must not enable a real connector. Installing/updating an existing profile remains a separate plugin-manager operation.

<a id="understand-the-implementation"></a>
## Understand the implementation

`src/host/index.mjs` composes the plugin; `service.mjs` and `business.mjs` retain ERP rules. `development.mjs` adapts one shared source without duplicating query or acquisition. Product edits retain ERP revision checks/validation, and the source retains stable ids. ERP-only notes/events stay private. The page's documented cm/kg fields carry explicit units into the shared owner.

`src/client/`, `src/client-entry.jsx` and `src/locale.mjs` own UI/copy. Builds emit `lib/index.js` and `lib/client.js`; installed files are not maintenance inputs. The `local-erp-v100` namespace and protocol 4 remain unchanged; development adds no persistence schema or migration.

<a id="model-experience"></a>
## Model Experience

The ERP initialization response is not injected into model context. Agents use shared `data_query` for selected fields from the same product owner. Native tool results log those fields, revisions and sources. AI analysis and generated copy never become shared product facts.

Agents also use `erp_brand_manage` to list brands and create a user-requested brand with name, owner, description and status. Creation requires the current business revision and a stable request identifier; retries reuse that identifier. Missing owner or description must be clarified with the user. The tool shares page validation, version checks and durable writes, returns only brand fields, and exposes no general mutation, connector settings or other collections. A failed write returns an error; refresh the brand list after a revision conflict. Unload waits for accepted durable writes before closing storage. Existing storage versions and RPC methods remain unchanged.

<a id="known-limitations-and-deferred-work"></a>
## Known Limitations and Deferred Work

Development has no platform sync, uploaded-image table or production database. Shared platform observations/explicit pairings are queryable but not integrated into every ERP platform/pairing screen. Other ERP pages retain their UI over empty private development state. This mock configuration cannot migrate or replace existing real records.

The normal ERP owner provides candidate-to-development transfers through `erpProducts`. Each confirmed transfer uses an internal SKU, preserves candidate research separately and creates a product with status In development. Duplicate SKUs require explicit association; repeated requests for the same candidate and target platform reuse their existing product. Candidates for another target platform require explicit confirmation before sharing that product. The passive `product` dataset exposes selected confirmed fields only to Sessions in an associated source workspace, without copying candidate research, costs or other ERP collections.

Local GUI consumers can list active products and read basic product fields through the same owner. Content Studio uses this read-only list for explicit associations; it cannot write ERP products. Archived and disabled products are excluded from the list. Session tools continue to use the workspace-authorized dataset.

The local `ziniaoStores` service shares connection status, authorized stores, store opening and fixed read-only advertising-page inspection with GUI plugins. Credentials stay inside store management. Advertising reads recheck store authorization and accept only HTTPS advertising.amazon.com pages; login, unsupported pages and invalid responses fail visibly. The service exposes no mutation method and adds no storage format.
