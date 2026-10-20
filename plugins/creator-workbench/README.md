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

Each active store/creator/product combination has one cooperation record. Repeated invitations add chat and invitation history without resetting progress. Duplicate originals are archived during migration. Before migration stop the dev app and back up home and electron together; restore both with compatible source to undo data changes, since Git rollback only restores code.

Unsubmitted invitation edits stay in memory. Closing asks whether to discard them; reopening starts a fresh form and never restores old drafts.

Invitation selections keep row order, focus and scrolling; commission controls reserve their space and update without recreating the dialog.

Invitation expiry calendars disable dates before today in the store time zone; typed and submitted dates are also checked.

Creating cooperation from creator details fixes the creator and current store; product choices belong to that store.

Invitation forms use the store selected on the main page and cannot open without one.

The plugin provides store products, creator cooperation and native conversations for creator research. Model credentials are managed by DSH. Platform invitations and paid model workflows require separate acceptance.

## Table of Contents

- [Reference](#reference)

## Reference

The [full reference](reference.md) retains the supplied Chinese implementation and usage notes. Its local verification records describe the recorded environment and do not establish acceptance on another computer.
