# Selection Agent

English | [中文](README.zh.md)

Local DSH selection workbench, package `@local/dsh-selection-agent`, version `1.1.4`, for this DeepSeek Harness `0.2.1-alpha.4` checkout. It uses native conversations beside a candidate-product panel, with category selection, research methods and draft insertion. See [data sources](DATA-SOURCES.md) for the bundled category catalog.

## Conversations

The plugin registers an independent conversation panel with `uiWorkspace`. Each Workspace restores its last selection chat; New Session creates a chat in this plugin. The shared sidebar shows ordinary chat titles without category labels, and history opens the owning plugin. Drafts and tasks follow native Session identities. Routing pointers persist in this browser; earlier unowned chats remain ordinary Conversations. Disabling this plugin preserves ownership and prevents opening its chats until it is enabled again.

## Build and install

Run `npm run build`, `npm test`, then `npm pack --pack-destination ..` in this directory. The build restores the category snapshot from the tracked `../local-dsh-selection-agent-1.1.2.tgz` when needed, so keep that archive. Generated client code and the snapshot are ignored by Git. No network is required.

Install the new archive through the DSH Plugins page or `dsh plugin --profile web add`, with `DSH_HOME` set to this checkout’s `.dsh-local`. Select the bundle and restart the Web service. This version requires the independent-conversation navigation API implemented in this checkout. Reinstall the original archive to roll back.

## Shared products

When the shared data bundle is present, the native Agent can query only the product fields required by its task or Skill through `data_query`. My product library opens the ERP panel configured by `localData`. Candidate transfer and duplicate checks remain separate and unavailable; candidate storage never becomes the shared fact source. Use the [isolated development profile](../data-access/development/README.md) for mock verification.
