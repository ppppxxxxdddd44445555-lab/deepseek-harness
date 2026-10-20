---
description: "Build and install the OLDA AI ERP interface over the retained ERP Host release."
kind: "reference"
---

# OLDA AI ERP interface

English | [中文](README.zh.md)

## Interface

The ERP uses the application's light/dark theme. Business navigation runs across the top; native selection controls expose products, purchasing, local/overseas warehouses and logistics. Dropdown labels use compact outlined chevrons that point up while open; compatible browsers retain the native picker, keyboard selection and viewport placement. Local movement pages retain local scope. Open-page tabs retain separate drafts. Overview filters, sales, stock, procurement, reminders, transit records and the calendar use existing records; unavailable sales and stock display a dash rather than a fabricated zero. Search and clock settings remain available.

## Build and install

`node scripts/build.mjs` builds `lib/index.js`, `lib/client.js`, `lib/entry.js` and `lib/shared-mock.js` from the maintained source. `node scripts/build-client.mjs` rebuilds only the browser. The builtin catalog resolves this package directly to the workspace; restart Desktop development after a Host or composition change.

The retained archives support comparison and rollback. `scripts/pack-ui.mjs` and `scripts/pack-mock.mjs` are historical archive assembly tools; normal source builds do not invoke them.

## Verification and rollback

`node --test tests/*.test.mjs` runs the package tests. The recorded navigation output covers both locales; route tests retain local/overseas separation. Browser checks cover filters, routes, draft tabs, search, clocks, both themes and 390 px layouts without invoking connectors or changing business records.

Archives remain available for comparison and rollback. Development source rolls back through repository Git commits; Git does not restore databases or settings, so verify data-version compatibility before restoring code.

## Shared mock data

`node scripts/pack-mock.mjs` packages olda.5 from the pinned olda.3 archive, adds `./mock` and a default entry dispatcher, and verifies that the release Host implementation, Client, and Cordis patch bytes are retained. The [shared mock bundle](../../shared-mock-data/README.md) selects mock mode with `sharedMock: true` only when enabled. Mock edits enter shared memory without opening formal ERP storage; restarting restores the fixed seed.
