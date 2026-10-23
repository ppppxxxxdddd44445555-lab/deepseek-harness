---
kind: upgrade-guide
description: "Creator cooperation records with the same store, creator and product are consolidated instead of retaining separate active rounds."
---

# Creator cooperation records share one active identity

English | [中文](guide.zh.md)

## Change

Creator Workbench consolidates active records with the same store, creator and product on startup. The record at the furthest stage remains active, with ties resolved by update time, creation time and id. Missing details are inherited, and the primary work retains inherited links and advertising Codes through subsequent edits. Complete original records remain in `cooperationArchives`; message and invitation references point to the retained record. Voided records and candidates without a product remain separate.

Repeated invitations reuse the active cooperation and append invitation and chat history without resetting its stage. Starting outreach requires successful simulated message delivery. Shipment and publication transitions require logistics details and a valid HTTP(S) work link respectively. Unsubmitted invitation forms reopen blank instead of restoring saved drafts.

## Migration

1. Close the Desktop instance before upgrading. For the repository development launcher, copy `apps/desktop/.desktop-build/development/home` and `apps/desktop/.desktop-build/development/electron-user-data` together to an offline backup outside those directories. The business data is under the backed-up home's `oldaai-data`. If using `plugins/development/desktop/run.ps1`, back up `.artifacts/desktop-dev/home` and `.artifacts/desktop-dev/electron` instead. For other installations, back up their actual Harness home, business data and Electron user-data directories together.
2. Start the updated instance with the same data directories. Consolidation runs once and records `db.cooperationVersion: 1`; no manual JSON edits or Session-format changes are required. Do not assume an internal backup replaces the offline copy.
3. Check the affected store's cooperation details: one active record per creator/product pair, original records under the merged-history section, and preserved message history. Edit only a note, reopen the instance and verify its work link and advertising Code remain intact.
4. To restore separate rounds, close the instance, preserve a separate copy of its current data, then restore the complete matching offline backup and compatible prior source together. Reverting source alone does not undo consolidation. Restoring a backup discards subsequent local changes; it cannot undo external platform operations.
