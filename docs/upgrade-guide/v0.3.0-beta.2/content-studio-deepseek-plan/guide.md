---
kind: upgrade-guide
description: "Content Studio text plans use Settings models instead of a separate MiniMax text-model setting."
---

# Content Studio planning models

English | [中文](guide.zh.md)

## Change

Content Studio generates an editable script first, then a storyboard after explicit script confirmation. Text planning follows the host default model or an explicit model selected beside the generation action from the Settings catalog. The selection applies to scripts and storyboards, is saved with the video draft and does not change the application default. Removed selections fail without fallback. `providers.minimax.textModel` and `OLDAAI_MINIMAX_TEXT_MODEL` no longer select this action's model. Reference-video analysis, video generation and speech keep their media providers. Plans add an optional `auditSessionId` referring to a separate Harness Session containing the model input and output; existing plans remain readable.

Reference adaptation now requires a configured visual-analysis service at the script stage as well as storyboard generation. The selected text model receives its output with explicit evidence limits. The mode-bound Skills and complete generated planning documents are described in the [plugin reference](../../../../plugins/content-studio/README.md#reference). Existing records remain readable; a storyboard response that changes the confirmed script fails without replacing the saved script.

## Migration

1. Configure a provider and its model presets in host Settings, then choose a text model beside Generate script or keep Follow default. Credentials remain in the host credential service; no duplicate MiniMax text key is needed for text planning.
2. Restart the source-built development Desktop after updating the plugin. Optional plugin configuration `planMaxTokens` accepts 1024–32768 (default 16384), and `planTimeoutMs` accepts 1000–600000 milliseconds (default 120000).
3. Generate a script, edit it, then confirm storyboard generation. Check that editable scenes and task history retain the requested total duration. Existing storyboards remain available under the Storyboard tab. Missing configuration, incomplete JSON or an invalid duration must fail visibly without automatic resubmission. Generate video remains a separate action using the selected video model.
