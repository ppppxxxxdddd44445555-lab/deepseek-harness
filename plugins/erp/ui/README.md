---
description: "Build and install the OLDA AI ERP interface over the retained ERP Host release."
kind: "reference"
---

# OLDA AI ERP interface

English | [中文](README.zh.md)

## Interface

The ERP uses the application's light/dark theme. Business navigation runs across the top; native selection controls expose products, purchasing, local/overseas warehouses and logistics. Local movement pages retain local scope. Open-page tabs retain separate drafts. Overview filters, sales, stock, procurement, reminders, transit records and the calendar use existing records; unavailable sales and stock display a dash rather than a fabricated zero. Search and clock settings remain available.

## Build and install

`node scripts/build-client.mjs` builds only `lib/client.js` from the ERP package root with its declared dependencies. `DSH_PLUGIN_DEPENDENCIES` accepts existing dependency roots. The repository's `plugins/build.ps1` supplies its workspace dependency paths and builds this entry with the other maintained UI bundles.

`node scripts/pack-ui.mjs` creates `plugins/local-dsh-erp-1.0.1-olda.2.tgz`. It verifies the retained `plugins/local-dsh-erp-1.0.0.tgz`, replaces its browser entry and updates package compatibility metadata for DSH `0.2.1-alpha.4`. Host bytes, Cordis configuration, RPC namespace and persisted schemas remain those of the retained release. This package does not install the separate shared-data development Host.

From the repository root, set `DSH_HOME` to this checkout's `.dsh-local`, then install through `pnpm dsh plugin --profile web add E:/deepseek-harness/plugins/local-dsh-erp-1.0.1-olda.2.tgz`. Confirm selection and reload the Web profile. The local plugin catalog selects the same artifact and verifies its SHA256.

## Verification and rollback

`node --test tests/*.test.mjs` runs the package tests. The recorded navigation output covers both locales; route tests retain local/overseas separation. Browser checks cover filters, routes, draft tabs, search, clocks, both themes and 390 px layouts without invoking connectors or changing business records.

The packer also creates `plugins/local-dsh-erp-1.0.0+dsh.0.2.1-alpha.4.tgz`, retaining the original browser and Host entries with compatibility metadata for the current runtime. Install it through the same plugin-manager command to restore the original interface. Keep the pinned original archive for repeatable builds; the package's development-data build is a separate delivery.

## Shared mock data

`node scripts/pack-mock.mjs` packages olda.5 from the pinned olda.3 archive, adds `./mock` and a default entry dispatcher, and verifies that the release Host implementation, Client, and Cordis patch bytes are retained. The [shared mock bundle](../../shared-mock-data/README.md) selects mock mode with `sharedMock: true` only when enabled. Mock edits enter shared memory without opening formal ERP storage; restarting restores the fixed seed.
