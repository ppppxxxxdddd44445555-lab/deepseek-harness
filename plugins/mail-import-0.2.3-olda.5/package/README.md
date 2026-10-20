---
description: "Use and maintain the local OLDA Mail frontend."
kind: "reference"
---

# OLDA Mail

English | [中文](README.zh.md)

## Summary

OLDA Mail provides independent IMAP/SMTP accounts, local mail caching and agent tools. Version `0.2.3-olda.5` targets DSH `0.2.1-alpha.4` and uses the host theme and native menus and dialogs.

## Use

Open More features → OLDA Mail in Amazon or TikTok Shop. Both entries share accounts. Add mailbox is at the upper right. The three-column page groups Outlook and Gmail accounts first, retaining other providers. Display names are user-owned; grouping does not assign a store or customer purpose.

All inboxes combines messages with visible account labels. Selecting an account filters its messages and selects that account for a new message. Reply uses the original message's account. Folder and smart-folder operations retain their account ids. Leaving a message with unsent content requires confirmation; a sending message cannot be discarded through navigation. Narrow layouts expose account selection and a return-to-list action. The sync-warning Dismiss button stays horizontal at the right of its banner and hides the warning when clicked. Account, smart-folder and batch-action menus open below their trigger, follow its movement while scrolling and stay within the viewport. Gmail and Outlook OAuth require provider application configuration; see [installation](INSTALL.md).

## Maintenance

The supplied release contains compiled Host code. Editable Client files were extracted from that release into `src/`; `release/client.original.js` preserves the original browser bundle in this checkout. The Host mail service retains a dedicated Agent read-only path; saved record formats are unchanged. [Upstream documentation](README.upstream.md) describes the original release.

Run `node scripts/build.mjs`, `node --test tests/*.test.mjs` and `node --check lib/client.js` in this directory. The build uses Node built-ins. Tests use the checkout's React and Playwright. Set `MAIL_TEST_STATE` to the development server state JSON to run browser checks; account examples exist only in intercepted browser responses. Set `MAIL_CAPTURE_DIR` to save screenshots.

## Verification

Browser checks cover provider groups, sending identity, unsent-content confirmation, native overlays, both platform entries, themes and narrow layouts. Real synchronization, OAuth and sending require configured accounts and are not covered by the simulated checks. Disable or remove `@olda/dsh-mail` in plugin settings, or install the retained `0.2.3-olda.1` archive to restore the earlier interface.

## AI mail access

Use existing new conversations directly; no mailbox picker is added. Only accounts with Allow agent access enabled are visible. Account listing, search and default message reads are read-only and do not import pending bindings or acknowledge new-mail counters. Explicit `markSeen: true` and `mail_mark_email` change status and require approval, as do sending, moving and moving to Trash. Each write requires a fresh approval showing the account and affected content; denial, cancellation or an unavailable channel prevents execution. Other host restrictions still apply. Account and rule administration remain in the mail page.
