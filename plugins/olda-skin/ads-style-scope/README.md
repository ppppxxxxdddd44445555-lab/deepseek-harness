---
description: "Compare the Amazon Ads HTML reference with the installed sample plugin before applying OLDA AI styling."
kind: "reference"
---

# Amazon Ads appearance scope

English | [中文](README.zh.md)

## Summary

The OLDA AI treatment changes colors, typography, alignment and visible application branding. It retains the installed workbench's navigation, tables, tree, dialogs and sample behavior. It adds no Amazon Ads API usage and performs no real advertising-account operations.

## Evidence

The inspected baseline is `@local/dsh-amazon-ads-workbench@0.1.11+dsh.0.2.1-alpha.4` in the [installation catalog](../../installation.json). Its installed browser entry matches the source-built `client.js`; the [entry](../../amazon-ads-workbench/ui/entry.jsx), [locale](../../amazon-ads-workbench/ui/locale.js) and [Host](../../amazon-ads-workbench/index.js) define the existing behavior. The [plugin guide](../../amazon-ads-workbench/README.md) owns its configuration and limitations.

The separately inspected HTML is `E:/codex项目/广告/output/amazon-ads-prototype/广告工作台-可交互原型.html`. It starts on campaigns, exposes a placements navigation entry and includes additional management/review dialogs. The installed plugin starts on the dashboard and includes authorization and download navigation. Styling retains the installed version; it does not import the HTML's additional workflows.

## Functional coverage

Official documentation was checked on 2026-10-19. The API column records documented capabilities or explicit verification gaps; it is not evidence of an implemented connection. Every advertising record, metric, modification and platform-history example below remains simulated.

| Advertising area | Inspected HTML reference | Installed plugin baseline | Amazon Ads API coverage and this scope |
| --- | --- | --- | --- |
| Account authorization and synchronization | Unconnected `Connection` branch; offline sample data | Authorization navigation shows unconnected/unsynchronized status | Advertiser consent is required through [authorization grants][auth]; this plugin has no authorization or synchronization implementation. |
| Performance dashboard | Eight configurable sample modules | Same module categories, range filtering and aggregated sample metrics | Amazon documents [performance datasets][performance]; no reporting request or live metric validation is added. |
| Sponsored Products structure | SP tree, campaign/group/entity tables and management dialogs | SP tree and scoped entity tables | [Global SP][sp] documents campaign, group, ad and target operations with its own account/marketplace rules; none is connected here. |
| Sponsored Brands structure | SB sample branches and tables | SB sample branches and tables | [SB v4][sb] has its own ad-group and reporting model; SP settings do not establish SB support. No SB requests are implemented. |
| Sponsored Display structure | SD sample branches and tables | SD sample branches and tables | [SD][sd] distinguishes contextual/audience targeting and bid optimization; SP settings do not establish SD support. No SD requests are implemented. |
| Keywords, products, negatives and search terms | Tables plus create/batch management dialogs | Existing entity tables, filters and details | Product-specific targets and reports require separate validation against [SP][sp], [SB][sb] and [SD][sd]. HTML-only management actions are not imported. |
| Placement performance and bidding | Dedicated placement navigation and editing workflow | Placement subviews reached through the tree | [Global SP][sp] documents placement bid adjustments; the installed sample views add no placement API read or write. |
| Budgets and strategies | Additional review/settings dialogs and simulated changes | Campaign budget/status drafts require confirmation before simulation; dayparting is explanatory | Campaign APIs exist by ad product; this scope adds no scheduler, rule executor or account mutation. |
| Change history | Sample merged/raw evidence plus additional review/rollback controls | Sample merged/raw logs, initiator filters and evidence details | Console-history coverage, retention, actor fields and cross-source identifiers remain unverified; no completeness or rollback API support is claimed. |
| Product diagnosis | Sample inventory and advertising indicators | Sample stock, sales and advertising diagnostics | Inventory, costs and eligibility sources are not verified in this scope; sample values do not establish Ads API field availability. |
| Downloads | Existing table CSV export; no `Downloads` component | Dedicated download center with 14 local sample report categories | Local CSV/ZIP generation is not a reporting integration. Report dimensions depend on ad product and report type; see [performance data][performance]. |
| AI assistant | Offline demo response; no model request | Existing temporary Host-model calls over sample context | The appearance change invokes neither models nor advertising APIs. Existing temporary-assistant behavior remains unchanged. |

## Acceptance and unverified items

The following acceptance checks apply to the appearance delivery; this document does not record them as completed.

- Preserve the pinned Host, configuration, RPC operations, storage fields and technical identifiers; change only browser styling and visible brand labels.
- Keep sample/unconnected labels, disabled actions, selected states and warning/success colors legible in both themes.
- Check the original tree, dashboard, tables, downloads, logs and dialogs at desktop width and 390 CSS pixels; preserve their actions and draft behavior.
- Verify browser artifacts and package-file preservation; inspect the workbench without sending model requests or applying simulated modifications.
- Leave advertiser authorization, real-account reads/writes, reporting jobs, pagination, quotas, error responses, write receipts and execution scheduling unverified.

## Dev Note

This is a scoped appearance reference. Real Amazon integration and any transfer of additional HTML workflows require their own implementation scope and verification.

[auth]: https://advertising.amazon.com/API/docs/en-us/guides/account-management/authorization/authorization-grants
[performance]: https://advertising.amazon.com/API/docs/en-us/guides/amazon-marketing-stream/v2/datasets/ads-performance
[sp]: https://advertising.amazon.com/API/docs/en-us/guides/campaign-management/global-campaigns
[sb]: https://advertising.amazon.com/API/docs/en-us/sponsored-brands/v4-migration-guide
[sd]: https://advertising.amazon.com/API/docs/en-us/guides/sponsored-display/overview
