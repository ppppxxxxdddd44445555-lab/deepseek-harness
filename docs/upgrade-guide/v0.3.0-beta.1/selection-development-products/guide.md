---
kind: upgrade-guide
description: "Selection research follows the sidebar platform and confirmed candidate transfers persist associated ERP development products."
---

# Selection development products

English | [中文](guide.zh.md)

## Change

Selection research forms follow the sidebar platform instead of their saved platform selector. Candidate queries add `workspaceTotal`; `total` remains the filtered count. Candidate transfers require UI confirmation of an internal SKU or explicit association with an existing ERP product. New products retain source-workspace associations and research separately from confirmed specifications. Associated products become readable through the shared `product` dataset in those workspaces; unassociated legacy ERP products remain outside this adapter.

Libraries now belong to a workspace and target sales platform, separately from source markets. External tools support addition and duplicate checks only; `selection_candidate_update` is removed. Both candidate tools require `targetPlatform`; additions require a real product image and start Pending evaluation. Duplicate additions do not change existing records. Fully associated ERP transfers are hidden from the default view and retained under Transferred to ERP.

## Migration

1. Stop the development Desktop and back up its Harness home and Electron user-data directory with the matching code version. The storage-domain envelope remains version 1; candidate state upgrades from version 1 to 2. ERP tables are unchanged. Older candidate code rejects state version 2.
2. Rebuild and restart through `apps/desktop/scripts/start-development.ps1`. Enable Selection Agent, ERP and shared data access. Select the target platform in the sidebar before opening a research form.
3. Open Ownership to confirm and explicitly assign legacy records to a target library. No platform or target marketplace is inferred from old source fields or the sidebar. Unknown target marketplaces remain Undecided. For existing missing thumbnails, repair only images matched by source platform, site and product identifier. Preserve unknown fields; cumulative sales are not monthly sales. No automatic historical-image backfill runs at boot.
4. Confirm a candidate transfer with a unique internal SKU. Check the development product in ERP, repeat the request to confirm no duplicate, and verify the candidate link after restart. If product saving succeeded but the candidate link failed, retry to reuse the existing product.
5. Update tool callers to supply an explicit target platform and image, use source fields for source observations, and use the UI for editing or deletion. A successful add returns `location` identifying the Selection Agent library.
6. To undo data repair or newly created development records, stop Desktop and restore its matching data backup. Reverting source alone does not remove these saved changes.
