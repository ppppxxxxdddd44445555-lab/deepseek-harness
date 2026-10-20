---
description: "Configure and extend task-scoped stored-data queries for local DeepSeek Harness plugins, including field selection, authorization, provider ownership, and failure handling."
kind: "package-bundle"
---

# @local/dsh-data-access

English | [中文](README.zh.md)

## Summary

Agents can discover available stored datasets and read the fields needed by their current task. Each data owner controls which records, fields, filters, and scopes the caller may use. This local bundle targets DeepSeek Harness `0.2.1-alpha.4`. Its default composition has no business provider; the explicit [development profile](development/README.md) supplies one shared mock owner to the existing ERP page, native Selection Agent and Listing UI. No production database or external connector is connected.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

New Web/Desktop business profiles include this passive service. Existing profiles retain their bundle selections: enable `@local/dsh-data-access` through Plugins when absent. The default application protection allows `data_query`; custom policy overrides must retain that exact tool name. Discovery returns only registered authorized providers and may be empty; enabling this service does not import mock data, collect data or grant new dataset access.

The bundle contains the Host query service, an authenticated Web read adapter and a shared Client service with no page or automatic data load. Its [patch](cordis.patch.yml) mounts the query and Web adapter rows. The query service needs `tools` and `workspaceRegistry`; the Web adapter also needs `connection`. The Client exposes `localData` to consumers. The development profile verifies real activation and page behavior; the existing user profile is not modified.

### Validate the local checkout

Run these commands from the repository root with its existing Node dependencies. The type check uses the repository's project references and requires their current declaration outputs; it keeps the source path mappings and strict compiler options.

```sh
node plugins/data-access/build.mjs
node node_modules/typescript/bin/tsc -p plugins/data-access/tsconfig.json
node --import tsx/esm --test plugins/data-access/test/*.test.mjs
```

The build checks the modules scanned from `src/`, rewrites local TypeScript import extensions, and emits JavaScript and public declarations into this package's `lib/`. It uses the checkout's TypeScript and does not install dependencies. These development commands require the source checkout; the built runtime entry does not require TypeScript or tsx.

### Read selected information

The `data_query` tool accepts `discover`, `search`, and `get`. Discovery returns only authorized capabilities. Search requires restrictive text or registered filters and supports `page.limit` and `page.cursor`. A known reference can use get directly. Search/get require a short purpose and explicit fields; each Skill chooses its own fields, or the agent derives them from the task.

This is a request example, not a connected dataset or a product record:

```json
{
  "action": "get",
  "dataset": "product",
  "purpose": "Read product material for this task.",
  "fields": ["material"],
  "target": { "id": "known-product" }
}
```

With no registered provider, targeted discovery and reads return `UNAVAILABLE`; untargeted discovery returns an empty capability list. Missing current-session workspace membership returns `SCOPE_REQUIRED`. The Host derives identity from the actual Agent Session and validated workspace membership. Caller-supplied identity keys are invalid requests. A purpose or platform selector cannot grant access.

Results distinguish complete, partial, and error outcomes. Missing, stale, and disputed values retain explicit field states. Results include only requested fields, their selected revisions, and necessary source evidence. Hidden and absent references both return `NOT_FOUND`. Ordinary reads do not collect fresh data, modify business records, or start tasks.

### Resource limits

The [Host Config](src/index.ts) owns all eight deployment limits. The default page size must not exceed the maximum. Byte limits apply to serialized UTF-8 JSON.

| Config | Default | Meaning |
|---|---:|---|
| `defaultPageSize` | 20 | Search page size when omitted |
| `maxPageSize` | 100 | Largest requested search page |
| `maxFields` | 32 | Maximum selected fields |
| `maxRequestBytes` | 65536 | Maximum serialized request bytes |
| `maxResultBytes` | 262144 | Maximum serialized successful result bytes |
| `timeoutMs` | 10000 | Cooperative query deadline |
| `cursorTtlMs` | 300000 | Continuation lifetime |
| `maxCursors` | 256 | Maximum live continuation tokens |

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Provider ownership and lifecycle — click to expand</summary>

The Host provides `ctx.localDataAccess`. A data-owner plugin injects that service and registers a provider inside its own context effect. The provider declares supported fields, filters, scope dimensions, and freshness checks. It resolves access from the actual caller and supplies passive search/get operations. Access denial returns null, which the query service reports as `FORBIDDEN`; it must not depend on an exception class from another installed copy. Field permissions and filter permissions are independent; projection also checks record visibility and keeps scope and metric periods distinct.

Provider registration returns an asynchronous disposer. The owner must await it before closing its storage or other dependencies. Unregistration removes discovery visibility, aborts outstanding reads, invalidates continuations, and waits for actual provider operations to settle. The Host removes its tool and service before closing the query owner. Providers must observe or forward the supplied cancellation signal; the query service cannot forcibly stop same-process code.

Cancelled or timed-out reads return no late business result. The service continues tracking unsettled provider operations until their owner finishes. Unexpected provider failures produce safe `UNAVAILABLE` results and a fixed private diagnostic; raw exception text does not enter model results. Query continuation tokens bind the query, selected fields, caller, resolved scope, and owner authorization. These tokens grant no access by themselves.

| Source | Responsibility |
|---|---|
| [Host entry](src/index.ts) and [tool adapter](src/host.ts) | Configuration, real execution identity, registration, and lifecycle |
| [Query service](src/service.ts) | Owner access, projections, continuations, and pending reads |
| [Provider types](src/types.ts) and [JSON parsers](src/schema.ts) | Consumer declarations and strict request validation |
| [Bundle patch](cordis.patch.yml) and [build](build.mjs) | Query/Web adapter rows and checkout-owned JavaScript emission |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

The [data-alignment proposal](../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-data-access.md) owns the full plugin scope and database/acquisition direction. The [query protocol proposal](../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-query-protocol.md) owns the broader design. Current provider and result declarations live in [types](src/types.ts); database technology and table design are outside this package.

-----

<a id="model-experience"></a>
## Model Experience

The registered tool contributes its schema to ordinary tool assembly. It adds no automatic business-data context or custom system prompt. The [adapter](src/host.ts) renders the authorized canonical outcome as JSON, and normal tool results retain the model-visible projection in Session history. Record text remains data and cannot change permissions or instructions. Calls load only their selected values and interpretation evidence; discovery lists capabilities rather than whole plugin snapshots.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The default package has no business provider. The opt-in development directory supplies TEST DATA from a fixed file and resets memory on restart; it is excluded from production packaging.
- The separate [shared mock bundle](../shared-mock-data/README.md) can explicitly supply mock facts in a local Web profile. The `./mock-owner` export exposes `MemoryProducts` for that composition; it does not activate a provider. Mock verification does not establish real model/API behavior.
- Browser platform navigation is not trusted Host authorization. Providers must resolve necessary platform, site, store, and task scope or return an explicit failure.
- The passive read service does not acquire or write. A separate development owner coordinates simulated updates, caches verification and handles content-time conflicts. Real acquisition, durable update jobs and database schema remain deferred. Saved AI results retain native ownership and are exposed only through selected-result adapters.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
