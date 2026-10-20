---
kind: upgrade-guide
description: "Selection research follows the sidebar platform and confirmed candidate transfers persist associated ERP development products."
---

# Selection development products

English | [中文](guide.zh.md)

## Change

Selection research forms follow the sidebar platform instead of their saved platform selector. Candidate queries add `workspaceTotal`; `total` remains the filtered count. Candidate transfers require UI confirmation of an internal SKU or explicit association with an existing ERP product. New products retain source-workspace associations and research separately from confirmed specifications. Associated products become readable through the shared `product` dataset in those workspaces; unassociated legacy ERP products remain outside this adapter.

## Migration

1. Stop the development Desktop and back up its Harness home and Electron user-data directory with the matching code version. Candidate and ERP storage versions remain unchanged; existing records remain readable.
2. Rebuild and restart through `apps/desktop/scripts/start-development.ps1`. Enable Selection Agent, ERP and shared data access. Select the target platform in the sidebar before opening a research form.
3. For existing missing thumbnails, repair only images matched by source platform, site and product identifier. Preserve unknown fields; cumulative sales are not monthly sales. No automatic historical-image backfill runs at boot.
4. Confirm a candidate transfer with a unique internal SKU. Check the development product in ERP, repeat the request to confirm no duplicate, and verify the candidate link after restart. If product saving succeeded but the candidate link failed, retry to reuse the existing product.
5. To undo data repair or newly created development records, stop Desktop and restore its matching data backup. Reverting source alone does not remove these saved changes.
