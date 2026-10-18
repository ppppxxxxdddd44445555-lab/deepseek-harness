---
description: "Run the isolated fixed-data product flow through the existing ERP, Selection and Listing pages, and inspect counted simulated updates."
kind: "reference"
---

# Shared product development profile

English | [中文](README.zh.md)

## Summary

This profile loads [fixed TEST DATA](products.json) into one Host-owned memory source. The existing ERP product page and `data_query` read the same product owner. Opening or closing a page does not create or dispose that owner. The profile is generated under `.artifacts/data-interconnect/home`; `.dsh-local` and installed Desktop configuration are untouched. See the [complete plugin inventory](inventory/README.md) for coverage and pending adapters.

## Table of Contents

- [Run](#run)
- [Data and ownership](#data-and-ownership)
- [Read and update](#read-and-update)
- [Verification evidence](#verification-evidence)
- [Limits](#limits)

<a id="run"></a>
## Run

Use the repository's supported Node version and current `pnpm run build` output. Build the shared bundle and the existing Selection client from the repository root:

```powershell
node plugins/data-access/build.mjs
node plugins/selection-agent/build.mjs
```

The recovered ERP maintenance source uses its declared build dependencies. Install those in `plugins/erp` or supply existing dependency roots through `DSH_PLUGIN_DEPENDENCIES`, separated by the platform path delimiter. Its build runs from that directory:

```powershell
Push-Location plugins/erp
node scripts/build.mjs
Pop-Location
```

Start the isolated composition in the current terminal, or run its actual browser checks and stop the test process afterward:

```powershell
.\plugins\data-access\development\run.ps1
.\plugins\data-access\development\run.ps1 -Verify
```

The script prepares only its private profile, sets `DSH_DATA_DEVELOPMENT=1`, and launches the normal built `dsh web` CLI with the in-page directory picker. Port `0` lets the OS choose an available port; `-Port` can pin one. It restores caller environment variables on exit. Do not run another process against the same development home concurrently. `-Verify` uses installed Chrome by default; `DSH_PLATFORM_BROWSER_CHANNEL` can select another Playwright browser channel.

In the UI, select the TEST DATA workspace and create a conversation in the desired plugin. The offline scripted model executes the query following `TEST_QUERY`, through the real Agent/tool/Session path. It is a controlled model substitute, not evidence of a real model's Skill selection or reasoning:

```text
TEST_QUERY {"action":"get","dataset":"product","purpose":"Read the material needed by this task","fields":["name","material"],"target":{"id":"test-flask"}}
```

<a id="data-and-ownership"></a>
## Data and ownership

The default bundle patch registers no sample provider. Development activation requires all three conditions: its row explicitly sets `enabled: true`, `DSH_DATA_DEVELOPMENT` equals `1`, and `NODE_ENV` is not `production`. An explicitly configured seed path must contain `testData: true`. The production bundle excludes the development directory and fixture. Samples have TEST names/ids, dataset descriptions and `DEVELOPMENT_TEST_DATA` source evidence; the ERP page displays a test-data banner.

Every restart reloads the fixed file and discards in-memory product edits, history, query cache, task defaults, verification receipts and acquisition logs. Closing/reopening a page preserves them while the Host remains alive. Native Session history and the other plugins' original result stores keep their existing persistence; their historical test tool results can therefore outlive the reset source. No production record is imported or reclassified.

Internal product ids survive edits and do not require a platform id. Platform observations use separate ids, platform/site/store scope and currency. Only an explicit `productId` pairs an observation to a product; null remains unpaired. Equal names never create links or combine stock and prices. Page edits pass the existing ERP business validation. Shared storage admits only registered basic attributes; ERP notes/events remain in its private development memory and AI results remain native results.

The Host authorizes direct Session membership in the configured development workspace. Its task default is fixed to Amazon/US/test-amazon, independently of browser navigation. The supplied composition does not authorize TikTok or other stores. This is a development policy, not the proposed general persistent task-scope service. Missing old-record ownership is never inferred from the selected platform.

<a id="read-and-update"></a>
## Read and update

`data_query` and the authenticated Client bridge use the same query service. The shared Client service is `localData`: `query(sessionId, request, signal)`, `capabilities(signal)`, and `openProducts(signal)`. These methods do not inject facts or send a model prompt. UI navigation configuration selects a product panel and grants no access. UI-selected product material in Listing is a versioned task snapshot; later page edits require selecting it again to replace that snapshot.

Stored queries do not collect, write, synchronize or schedule. Authorized reads reuse source projections within the configured TTL and current source version; product edits invalidate them synchronously. Every query rechecks permissions, scope and requested fields. Missing values retain a missing state; no zero or empty string is synthesized. Historical revisions remain readable within the configured per-record retention limit. Current/partial/error query outcomes and stale/conflict fields retain the existing query protocol.

The opt-in `data_refresh` tool and development RPC perform only simulated platform-listing verification. Compatible in-flight requests share an acquisition; later compatible requests reuse a successful verification that satisfies their cutoff and return `current`. Stricter cutoffs, different owner permissions, fields or store scope cannot reuse an incompatible request. Listing attributes do not accept statistical periods; metric-period acquisition remains unimplemented. Cancellation affects an individual consumer, and the collector is cancelled when no consumers remain. Deadlines stop consumer delivery while teardown still drains the real collector operation.

`updated` means the simulated response was validated and committed; `current` means stored verification already satisfies the request. `UPDATE_FAILED`, `TIMEOUT`, `CANCELLED`, permission and input failures remain separate from stale query fields. Failed updates preserve prior data. A changed field wins only with a trustworthy newer content modification time in the same identity/scope/unit; unreliable or equal conflicting times retain the current value and conflict evidence. Read and verification times never stand in for content modification time.

The development provider config owns `seedPath`, `workspacePath`, `defaultScope`, `allowedScopes`, `allowedFields`, `cacheTtlMs`, `maxRefreshes`, `maxHistory`, `refreshTimeoutMs` and `simulatedDelayMs`. The generated fixture supplies its paths and grants explicitly. `maxHistory` bounds per-record history, update audit events and verification receipts. Query resource limits remain owned by the [main bundle](../README.md).

<a id="verification-evidence"></a>
## Verification evidence

The real-browser test owns `.artifacts/data-interconnect/browser-evidence.json` and screenshots of the existing ERP, Selection and Listing pages. It verifies page/Agent values, edit invalidation after page unmount, platform/store/field rejection, missing fields, the native product navigation button and Listing selection. It compares acquisition counters and bounded audit events across 20 stored reads and 20 refresh requests. A passing unit test alone does not establish these UI outcomes. The offline model does not validate a commercial model's decisions.

Run focused behavior tests and the keyless native Session replay separately:

```powershell
node --import tsx/esm --test plugins/data-access/test/*.test.mjs
node --test plugins/data-access/test/package.built.mjs
pnpm run test:snapshot snapshots/session/headless.snapshot.ts -t local-data-query
```

The replay uses the same memory owner, strict service and real tool adapter. Its logged outputs distinguish selected facts, missing fields, forbidden costs and forged authority. Market and Listing result adapters use completed native results after current workspace-membership validation, retain original request/site metadata, and restrict reads to the calling Session until cross-task platform association exists; they do not read raw chat or write generated conclusions into product facts.

<a id="limits"></a>
## Limits

There is no MySQL schema, real/paid connector, production installation, database migration or durable update queue. The sample collector only re-verifies its fixed observations. ERP platform synchronization remains unavailable in this development adapter. Candidate transfers, broader owner adapters, asset-product linking, the memory capture-mode switch, general cross-account authorization and persistent task-scope recovery remain pending as itemized in the inventory. Existing plugin tools retain their original behavior and permission rules; this package does not silently replace every legacy bootstrap or management operation.
