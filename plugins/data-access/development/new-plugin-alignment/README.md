---
description: "Data-only alignment requirements for a new plugin: fields, product identity, sources, reads, writes and access scope."
kind: "reference"
---

# New plugin data alignment

English | [中文](README.zh.md)

## Summary

Align the new plugin's data using this reference. Reuse existing data owners and shared queries so plugins interpret the same product, field and scope consistently and retrieve only task-relevant information. Discover actual business fields from the new plugin's source instead of guessing their meaning. The [data-access package](../../README.md) and [type definitions](../../src/types.ts) own the actual interfaces.

## Required work

List the data the plugin reads, stores and may modify; complete the mapping below before implementing necessary adapters. Existing owners retain their data rather than creating independently maintained product catalogs. Pages and Agents retrieve information from the same owner.

| Plugin field | Business meaning | Dataset and field | Product/record id | Platform, site, store, period | Type, currency, unit | Source and modification time | Read/write access |
|---|---|---|---|---|---|---|---|
| Fill each field | Define meaning | Reuse registered fields; define only absent ones | Explicit reference | Preserve unresolved scope | No assumed conversion or value | Retain original evidence | Owner-validated |

Separate identically named fields with different meanings. Explicitly map equivalent fields whose names, types or units differ. Preserve original values, units and sources during conversion; report missing or unresolved information when conversion is unreliable.

## Product identity and pairing

- Products have stable internal ids and allow manual creation without platform ids. SKU, name and platform id do not automatically equal the internal product id.
- Explicit pairings associate records for the same product across platforms and stores. Matching names alone never establish a pairing.
- Pairing does not merge platform prices, inventory or sales. Retain each record's scope in queries and results.
- Preserve legacy ids and records without guessing, deleting or overwriting unclear ownership. Confirm it when actual use requires it.
- Task references retain product id, record revision and necessary sources. Later basic-information updates never silently change existing task snapshots.

## Fields, sources and states

- Amounts retain currency, quantities/dimensions retain units, and metrics retain their periods. Do not directly combine different currencies, units or overlapping periods.
- Distinguish interface facts, user-maintained product basics and AI-generated results. Analysis, reports, copy and conclusions remain in native Sessions or result stores instead of automatically becoming facts or global memory.
- Preserve `present/missing/stale/conflict` field states; missing values never become zero, empty strings or verified facts.
- Retain source, version, content-modification time and acquisition time. Last-modified precedence compares the same entity, field meaning and scope using trustworthy content timestamps, never read/collection timestamps.
- Preserve current values and conflict evidence when times are unreliable or equal timestamps carry different values; never overwrite silently.

## Reads, edits and scope

Ordinary queries read existing information without implicitly requesting interfaces, synchronizing, writing or starting tasks. Use Skill-specified fields when provided; otherwise select by the current task. Never preload the full catalog, all-plugin information or entire chat history.

Owners validate actual Workspace/Session membership and permitted records, fields and filters. Default to the task's established platform scope. Cross-platform material requires necessity and authorization and retains its original identity. Frontend platform selection grants no access and cannot retarget running work.

Edit basics through the existing owner's business service. Successful edits update revisions and invalidate related cache so later queries see new values. Cached reads must still satisfy current permissions, scope, version and freshness. Fresh information uses a separate update operation; coordinate compatible demands without arbitrarily combining different permissions, stores, periods or freshness requirements.

The intended flow is interfaces/user maintenance → shared storage → authorized queries → plugins. Only an explicitly enabled development mock product source currently exists; there is no production database or general production write/refresh API. This alignment neither designs MySQL tables nor invents those interfaces.

## Existing data interfaces

| Consumer | Existing interface | Alignment requirement |
|---|---|---|
| Native Agent | `data_query`: `discover/search/get` | Select necessary records and fields by purpose and retain tool permissions. |
| Web plugin | `localData.query(sessionId, request, signal)` | Use the actual Session; handle partial results and explicit failures. |
| Host plugin | `ctx.localDataAccess.query(request, context)` | Host-established identity; never trust Client/model authorization claims. |
| Data provider | `DatasetProvider`: `resolveAccess/search/get` | Declare fields, filters and scope; return null on denial so the service reports `FORBIDDEN`. |

Request `scope` currently supports only `platform/site/storeId`; owners validate accounts, tenants and other membership. Discover actual datasets instead of treating examples as connected production sources. Replace the example id with an actual authorized reference:

```json
{
  "action": "get",
  "dataset": "product",
  "purpose": "Read the material needed by this task.",
  "fields": ["name", "material"],
  "target": { "id": "known-product-id" }
}
```

## Completion criteria

Deliver the field map, owners and reference relations, changed code locations and these data checks: consistent reads of one product; updated revisions after basic edits; platform/store isolation; no unauthorized field disclosure; no invented facts for missing/conflicting values; no acquisition during ordinary reads; and no AI results stored as product facts. List unresolved business fields or relations separately and request confirmation.
