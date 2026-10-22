---
kind: upgrade-guide
description: "Auto review removal returns live Auto sessions to Request approval instead of Full access."
---

# Auto review removal permissions

English | [中文](guide.zh.md)

## Change

Disabling Auto review or shutting down its plugin returns live Auto sessions to Request approval (`workspace-write` with `ask`). Earlier versions recorded Full access during removal, which persisted across restarts. Explicit Full access selections and new-session defaults are unchanged. In-flight reviews are still cancelled and drained before removal.

## Migration

1. Update and restart the application. No Session format migration or historical-log rewrite is required.
2. For an old conversation already changed to Full access by an earlier shutdown, select Request approval in its access menu. Existing Full access records cannot distinguish an earlier automatic fallback from an intentional user choice, so they are not rewritten automatically.
3. In Settings → General → Permissions, verify Request approval is the default if that is the intended behavior for new conversations. Open a new conversation to confirm it; the setting does not override old conversations.
4. After disabling Auto review or restarting with a live Auto conversation, reopen that conversation and verify its access menu says Request approval. Selecting Auto again remains an explicit user action.
