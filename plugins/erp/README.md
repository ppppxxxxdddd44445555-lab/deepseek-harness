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
