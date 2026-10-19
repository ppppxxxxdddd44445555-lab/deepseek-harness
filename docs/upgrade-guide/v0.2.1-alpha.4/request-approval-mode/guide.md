---
kind: upgrade-guide
description: "Workspace Write requires approval before file changes and command execution, and the Web pickers omit Read Only."
---

# Request approval mode

English | [中文](guide.zh.md)

## Change

The Web label for `workspace-write` is Request approval. Its configured file and command tools require approval before execution, including operations inside the workspace. Rejection, cancellation, and an unavailable approval interface prevent execution. Full access and Auto review retain their own behavior. The composer, General settings and `/permission` picker omit Read Only; existing read-only sessions and explicit commands remain supported without changing their permissions.

## Migration

1. Keep the existing `workspace-write` preset and saved settings; no Session data conversion is needed.
2. Run interactive work in the Web app so pending approvals can be answered. Unattended callers using this preset must supply an approval answerer or select an explicitly authorized permission mode.
3. Deployments with additional file or command tools should extend `approvalTools` in the `@deepseek-ai/dsh-permission-presets` row. Each rule names `tool`; optional `commands` limits the rule to those editor `command` values. An omitted or empty list covers every call of that tool.
4. Confirm that the picker offers Request approval and that a file change waits for approval before it executes. Existing workspace sandbox restrictions still apply after approval.
