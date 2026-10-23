---
description: "Creator Workbench usage and reference navigation."
kind: "reference"
---

# Creator Workbench

English | [中文](README.zh.md)

## Summary

Module navigation and detail return/action controls remain visible while scrolling. Anchor positioning accounts for their measured heights; returning restores the source list state and scroll.

Cooperation details display invitation terms and contacts, shipment, publication, authorization, messages, stage times and before/after edit history. Consolidated originals remain inspectable.

Entering pending publication requires address, carrier and tracking number; marking published requires a valid HTTP(S) work link. Failed validation preserves input and stage, and chronological errors show the previous stage time.

Chat tabs preserve cooperation filters, pagination and selection. Changing stage clears an invisible selection instead of opening the first row.

Starting outreach opens an editable message with saved product, commission and sample terms. Successful simulated delivery records chat and advances the candidate; cancellation or delivery failure leaves the stage unchanged.

Each active store/creator/product combination has one cooperation record. Repeated invitations add chat and invitation history without resetting progress. Duplicate originals are archived during migration. Inherited work links and advertising Codes are synchronized with the primary work so note edits and restarts retain them; other works remain unchanged. Before migration stop the dev app and back up home and electron together; restore both with compatible source to undo data changes, since Git rollback only restores code.

Unsubmitted invitation edits stay in memory. Closing asks whether to discard them; reopening starts a fresh form and never restores old drafts.

Invitation selections keep row order, focus and scrolling; commission controls reserve their space and update without recreating the dialog.

Invitation expiry calendars disable dates before today in the store time zone; typed and submitted dates are also checked.

Creating cooperation from creator details fixes the creator and current store; product choices belong to that store.

Invitation forms use the store selected on the main page and cannot open without one.

The plugin provides store products, creator cooperation and native conversations for creator research. Model credentials are managed by DSH. Platform invitations and paid model workflows require separate acceptance.

`creator_recommend` defaults to filtering saved creators. After external research, use `action: state` to read the task revision, then `action: save` with `expectedRevision`, a retry-stable `requestId` and `records` to replace only this Session's recommendations. Saving preserves retained candidates and requires country, source, HTTPS evidence, sample status and metric periods; unavailable metrics remain null. Validation and revision conflicts leave previous results intact. Cancellation is checked before writing; after a write starts, a lost response may hide a committed save, so read state before retrying the same request. External records remain task candidates and require review and entry into the creator directory before invitations.

Results retain the existing task storage. Optional `periodGmv` carries the amount for `periodDays`; legacy `gmv` remains limited to 30-day amounts, so older readers show missing data for other periods. The panel shows each record's actual period. No Session persistence type, storage table version or historical record is rewritten.

The Client waits for `uiSession` and `uiConversation` before registering its native conversation panel, including page reloads and historical Session restoration.

## Table of Contents

- [Reference](#reference)

## Reference

The [full reference](reference.md) retains the supplied Chinese implementation and usage notes. Its local verification records describe the recorded environment and do not establish acceptance on another computer.
