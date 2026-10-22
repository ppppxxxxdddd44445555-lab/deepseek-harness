---
kind: upgrade-guide
description: "Content Studio text-only video plans require the host's configured DeepSeek model instead of a MiniMax text-model setting."
---

# Content Studio DeepSeek planning

English | [中文](guide.zh.md)

## Change

Content Studio generates an editable script first, then a storyboard after explicit script confirmation. Text planning uses the DeepSeek model selected in the host default model settings. `providers.minimax.textModel` and `OLDAAI_MINIMAX_TEXT_MODEL` no longer select this action's model. Reference-video analysis, video generation and speech keep their media providers. Plans add an optional `auditSessionId` referring to a separate Harness Session containing the model input and output; existing plans remain readable.

Reference adaptation now requires a configured visual-analysis service at the script stage as well as storyboard generation. DeepSeek receives its output with explicit evidence limits. The mode-bound Skills and complete generated planning documents are described in the [plugin reference](../../../../plugins/content-studio/README.md#reference). Existing records remain readable; a storyboard response that changes the confirmed script fails without replacing the saved script.

## Migration

1. Configure a DeepSeek provider in the host model settings and select a DeepSeek model as the default. Credentials remain in the host credential service; no duplicate MiniMax text key is needed for text planning.
2. Restart the source-built development Desktop after updating the plugin. Optional plugin configuration `planMaxTokens` accepts 1024–32768 (default 16384), and `planTimeoutMs` accepts 1000–600000 milliseconds (default 120000).
3. Generate a script, edit it, then confirm storyboard generation. Check that editable scenes and task history retain the requested total duration. Existing storyboards remain available under the Storyboard tab. Missing configuration, incomplete JSON or an invalid duration must fail visibly without automatic resubmission. Generate video remains a separate action using the selected video model.
