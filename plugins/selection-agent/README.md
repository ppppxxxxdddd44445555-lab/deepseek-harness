# Selection Agent

English | [中文](README.zh.md)

OLDA AI selection workbench, package `@local/dsh-selection-agent`, version `1.1.8`, for this DeepSeek Harness `0.2.1-alpha.4` checkout. It uses native conversations beside a candidate-product panel, with category selection, research methods and draft insertion. See [data sources](DATA-SOURCES.md) for the bundled category catalog.

The workbench inherits the application’s light or dark theme. Research starts in the left 44% of the page, with candidates on the right; pointer and keyboard resizing preserve at least 520px for research and 480px for candidates. Workbenches at most 1040px wide use Research chat and Candidate products tabs. Search, date, status and platform filters remain available alongside advanced filters and column settings. Candidate counts describe stored records; refresh and expansion share the statistics row. Narrow candidate panels show product cards instead of overlapping fixed columns.

The page banner contains New chat. The candidate panel keeps its refresh and expansion controls without a separate empty header row. Thumbnails open a larger preview and distinguish missing URLs from load failures. Research forms follow the sidebar platform, retain a marketplace selector, and insert drafts without a success banner; failures remain visible.

## Conversations

Research tools, Benchmark and Methods sit above the composer and share the market-analysis shortcut style: 30px buttons, 12px text, 14px icons and a transparent background. No resource row sits below it, so the native layout places the composer near the bottom of the research pane.

The plugin registers an independent conversation panel with `uiWorkspace`. Each Workspace restores its last selection chat; New Session creates a chat in this plugin. The shared sidebar shows ordinary chat titles without category labels, and history opens the owning plugin. Drafts and tasks follow native Session identities. Routing pointers persist in this browser; earlier unowned chats remain ordinary Conversations. Disabling this plugin preserves ownership and prevents opening its chats until it is enabled again.

## Build and install

Run `npm run build`, `npm test`, then `npm pack --pack-destination ..` in this directory. The build restores the category snapshot from the tracked `../local-dsh-selection-agent-1.1.2.tgz` when needed, so keep that archive. Generated client code and the snapshot are ignored by Git. No network is required.

Install the new archive through the DSH Plugins page or `dsh plugin --profile web add`, with `DSH_HOME` set to this checkout’s `.dsh-local`. Select the bundle and restart the Web service. This version requires the independent-conversation navigation API implemented in this checkout. Reinstall the original archive to roll back.

## Shared products

When the shared data bundle is present, the native Agent can query only the product fields required by its task or Skill through `data_query`. With ERP enabled, candidate rows offer **Add to development**. Confirm an internal SKU and product name, or check duplicates and explicitly link an existing product. Repeated transfers reuse the same product; candidate association failures report the committed product and allow a safe retry. The candidate remains separate from the ERP product. New ERP products use the In development status and retain the candidate identity and research separately from confirmed product specifications. Shared product reads expose selected ERP fields to Sessions in an associated workspace; unassociated legacy products are not shared by this adapter. Use the [isolated development profile](../data-access/development/README.md) for mock verification.

Candidate saves accept `image` / `imageUrl` / `cover_url` and `category` / `category_name`. Monthly `sales` and `revenue` must not contain cumulative totals; `metricsNote` records the source interval. Candidate searches return filtered `total` and pre-filter `workspaceTotal` for the selected scope. Existing image URLs require an explicit repair from matching source records; missing images are never inferred from product titles.
