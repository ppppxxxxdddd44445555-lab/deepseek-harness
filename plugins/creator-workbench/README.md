---
description: "Creator Workbench usage and reference navigation."
kind: "reference"
---

# Creator Workbench

English | [中文](README.zh.md)

## Summary

The plugin provides store products, creator cooperation and native conversations for creator research. Model credentials are managed by DSH. Platform invitations and paid model workflows require separate acceptance.

`creator_recommend` defaults to filtering saved creators. After external research, use `action: state` to read the task revision, then `action: save` with `expectedRevision`, a retry-stable `requestId` and `records` to replace only this Session's recommendations. Saving preserves retained candidates and requires country, source, HTTPS evidence, sample status and metric periods; unavailable metrics remain null. Validation and revision conflicts leave previous results intact. Cancellation is checked before writing; after a write starts, a lost response may hide a committed save, so read state before retrying the same request. External records remain task candidates and require review and entry into the creator directory before invitations.

Results retain the existing task storage. Optional `periodGmv` carries the amount for `periodDays`; legacy `gmv` remains limited to 30-day amounts, so older readers show missing data for other periods. The panel shows each record's actual period. No Session persistence type, storage table version or historical record is rewritten.

The Client waits for `uiSession` and `uiConversation` before registering its native conversation panel, including page reloads and historical Session restoration.

## Table of Contents

- [Reference](#reference)

## Reference

The [full reference](reference.md) retains the supplied Chinese implementation and usage notes. Its local verification records describe the recorded environment and do not establish acceptance on another computer.
