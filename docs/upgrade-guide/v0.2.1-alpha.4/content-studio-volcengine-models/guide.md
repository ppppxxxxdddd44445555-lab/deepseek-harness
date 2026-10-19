---
kind: upgrade-guide
description: "Content Studio replaces fixed composer parameters with Volcengine model capabilities and adds persisted audio generation tasks."
---

# Content Studio Volcengine models

English | [中文](guide.zh.md)

## Change

The overview composer selects Volcengine models for video, images and audio. Each model restricts its output parameters; switching models replaces unsupported values. Media types retain separate model selections. Independent audio uses MediaKit and creates audio.generate records in the existing task store. Add package in Models settings adds credential-backed Ark and Alibaba Cloud image/video connections alongside the original two provider forms. Tasks may contain connection-qualified model IDs, connection revisions and `aliyun` output descriptors. Older plugin versions cannot read these records. Existing image/video tasks and media remain available.

## Migration

1. Configure ARK_API_KEY for Ark image/video models and MEDIAKIT_API_KEY for MediaKit audio in the Host environment, and restart the application. Open the model picker to check credential status; account model permissions still require confirmation in Volcengine.
2. Select a model and review its output parameters before generating. Audio currently supports MP3/48kHz with duration determined by content.
3. Export a complete Content Studio backup before creating audio tasks if a rollback is planned. Do not open a store containing audio.generate tasks with an older plugin. Restore a pre-upgrade backup into a separate data directory for rollback.
4. Package connections store versioned metadata in the business database and keys in the Host credential service. Business backups omit both connection settings and credentials; retain both stores when moving installations. Select the subscription service explicitly to use its dedicated endpoint. Removing a connection retains generated works. Roll back using the pre-upgrade database rather than opening package-backed tasks with an older plugin.
