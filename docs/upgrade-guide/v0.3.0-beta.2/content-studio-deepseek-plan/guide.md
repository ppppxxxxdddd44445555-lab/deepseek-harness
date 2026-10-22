---
kind: upgrade-guide
description: "Content Studio text-only video plans require the host's configured DeepSeek model instead of a MiniMax text-model setting."
---

# Content Studio DeepSeek planning

English | [中文](guide.zh.md)

## Change

Content Studio's text-only Generate plan action uses the DeepSeek model selected in the host default model settings. `providers.minimax.textModel` and `OLDAAI_MINIMAX_TEXT_MODEL` no longer select this action's model. Reference-video analysis, video generation and speech keep their media providers. Plans add an optional `auditSessionId` referring to a separate Harness Session containing the model input and output; existing plans remain readable.

## Migration

1. Configure a DeepSeek provider in the host model settings and select a DeepSeek model as the default. Credentials remain in the host credential service; no duplicate MiniMax text key is needed for text planning.
2. Restart the source-built development Desktop after updating the plugin. Optional plugin configuration `planMaxTokens` accepts 1024–32768 (default 8192), and `planTimeoutMs` accepts 1000–600000 milliseconds (default 120000).
3. Generate a short video plan and check that editable scenes and task history retain the requested total duration. Missing configuration, incomplete JSON or an invalid duration must fail visibly without automatic resubmission. Generate video remains a separate action using the selected video model.
