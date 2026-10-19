# Shared mock data

English | [中文](README.zh.md)

This plugin supplies fixed, explicitly marked mock data for OLDA integration testing. It connects to no real ERP, Amazon, or TikTok API. Product, store, and creator names contain `【模拟】`; query fields include `testData: true`. Products and platform listings use the common query service. Stores and creators are supplied to Creator Collaboration by the same owner; consumers do not retain a separate basic product catalog.

Install and enable through DSH plugin management in this order: `@local/dsh-data-access` 0.1.3, `@local/dsh-erp` 1.0.1-olda.6+dsh.0.3.0-beta.1 with its `sharedMock` setting, Creator Collaboration olda.9, then this plugin. The bundle enables `sharedMock` on the ERP row. A small dispatcher selects the in-memory adapter while retaining the release Host implementation, Client bytes, and formal storage. ERP edits update the shared owner immediately. Reselect a product in Listing Studio or refresh Creator Collaboration to read current values. Restarting restores the fixed seed; mock edits never enter formal ERP storage.

“More features → Shared mock data” displays shared IDs, stores, creators, and actual consumer reads. Refreshing this page inspects current state without manufacturing consumer activity. Selection, Listing, and Market Analysis use the installed common query service. Ads reads the shared Amazon catalog and SP metrics; Content Studio reads the same product IDs in its isolated shared-mock data directory. Private assets and generated tasks remain outside public product facts.

Creator Collaboration uses a separate shared-mode domain that persists workflows, preferences, and conversation records without saving shared catalogs. Its `clearLegacyDemo` setting removes only records and backups explicitly marked `demo` in the old demo domain, preserving formal domains. Mock recommendations carry `sample: true`, and the page displays an explicit shared-mock notice.

Disabling this bundle restores the original ERP row. Shared catalog consumers report an error while the owner is unavailable. To recreate the old standalone Creator demo, configure `dataSource: legacy, demo: true`. Future real ERP adapters should supply the same query service before replacing the mock provider; consumers retain selected-field queries and explicit record associations.

## Mock coverage

| Data | Count and fields |
|---|---|
| Product basics | 3: name, SKU, brand text, category, material, description, dimensions, units, status and mock tags; IDs mock-product-1/2/3 |
| Stores | 2: Amazon US and TikTok US, with separate platform, site and store IDs |
| Platform listings | 6: three products per store with explicit product associations, mock platform IDs, USD prices, available units and content times |
| Creators and store performance | 3 creators and 3 TikTok product observations with fixed follower, engagement, unit, GMV and commission metrics |
| SP advertising | 3 campaigns, 3 groups, 3 product ads, 6 keywords and 3 search terms; budgets, bids, status, impressions, clicks, spend, orders and sales |
| Advertising dates | 2026-10-12 through 2026-10-18; 7 daily summaries and 126 entity-day observations |

Advertising orders are test metrics, not ERP orders. SB/SD, competitors, real ratings, procurement, shipping, contracts, email, real transactions, asset files and generated images/videos are not simulated. ERP brand entity tables are not supplied by this owner; product brand text is available to shared queries and creative consumers. Mock names retain 【模拟】; metric results carry testData or the existing demo/fictional label. Restarting restores the fixed seed.
