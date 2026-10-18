---
kind: upgrade-guide
description: Listing Agent CSV exports append a Product Name column for consumers of the seven-column export.
---

# Listing Agent export product names

English | [中文](guide.zh.md)

## Change

The local `@local/dsh-listing-agent` plugin version `0.2.5` exports eight CSV columns instead of seven. `Product Name` follows `Missing Facts`; the first seven columns retain their names and positions. TXT exports retain the product ID and add a product name from the saved task snapshot.

## Migration

1. Update CSV readers that require exactly seven columns to accept eight columns, preferably matching columns by header name.
2. Export a saved task and confirm `Product Name` matches the task product with the same `Product ID`. Unknown names export as empty cells. Spreadsheet formula escaping also applies to names.

No saved task migration or model rerun is required.
