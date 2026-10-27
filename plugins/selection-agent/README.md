# Selection Agent

English | [中文](README.zh.md)

OLDA AI selection workbench, package `@local/dsh-selection-agent`, version `1.1.8`, for this DeepSeek Harness `0.2.1-alpha.4` checkout. It uses native conversations beside a candidate-product panel, with category selection, research methods and draft insertion. Offline category trees cover the US, UK, Germany, Canada and the UAE. UK, German and Canadian source trees have incomplete branches, which are labelled in the selector; UAE coverage matches its public source. Tree navigation, search, multiselect and category-record fields stay the same across marketplaces; marketplaces without a catalog accept manually entered category names, links or IDs without borrowing US nodes. Manual entries are unverified user material, stored separately from snapshot records, limited to 20 lines of 500 characters each, retained in method preferences and cleared when the marketplace changes. See [data sources](DATA-SOURCES.md) for the bundled category catalog.

The workbench inherits the application’s light or dark theme. Research starts in the left 44% of the page, with candidates on the right; pointer and keyboard resizing preserve at least 520px for research and 480px for candidates. Workbenches at most 1040px wide use Research chat and Candidate products tabs. Search, date, status and platform filters remain available alongside advanced filters and column settings. Candidate counts describe stored records; refresh and expansion share the statistics row. Narrow candidate panels show product cards instead of overlapping fixed columns.

The page banner contains New chat. The candidate panel keeps its refresh and expansion controls without a separate empty header row. Thumbnails open a larger preview and distinguish missing URLs from load failures. Research forms follow the sidebar platform, retain a marketplace selector, and insert drafts without a success banner; failures remain visible.

## Conversations

The workbench uses the shared conversation header for chat titles.

Research tools, Benchmark and Methods sit above the composer and share the market-analysis shortcut style: 30px buttons, 12px text, 14px icons and a transparent background. No resource row sits below it, so the native layout places the composer near the bottom of the research pane.

The plugin registers an independent conversation panel with `uiWorkspace`. Each Workspace restores its last selection chat; New Session creates a chat in this plugin. The shared sidebar shows ordinary chat titles without category labels, and history opens the owning plugin. Drafts and tasks follow native Session identities. Routing pointers persist in this browser; earlier unowned chats remain ordinary Conversations. Disabling this plugin preserves ownership and prevents opening its chats until it is enabled again.

The selected workbench tab, expansion and split width are remembered per conversation on this device. Candidate range and current-chat filtering are remembered per conversation, workspace and target platform. A new blank conversation first opens Candidate products with Ownership to confirm; later choices survive sending messages, switching conversations and reloading. Existing conversations restore saved positions; without a saved position they retain the research-chat and active-candidate defaults. Loading conversations do not overwrite saved preferences. These preferences do not move candidates or retain selected rows.

## Build and install

Run `npm run build`, `npm test`, then `npm pack --pack-destination ..` in this directory. The build restores the category snapshot from the tracked `../local-dsh-selection-agent-1.1.2.tgz` when needed, so keep that archive. Additional marketplace trees use the shared `../amazon-category-snapshots-20261021.json.gz` archive, which must also be retained. Generated client code and the snapshot are ignored by Git. No network is required.

Install the new archive through the DSH Plugins page or `dsh plugin --profile web add`, with `DSH_HOME` set to this checkout’s `.dsh-local`. Select the bundle and restart the Web service. This version requires the independent-conversation navigation API implemented in this checkout. Reinstall the original archive to roll back.

## Shared products

When the shared data bundle is present, the native Agent can query only the product fields required by its task or Skill through `data_query`. With ERP enabled, candidate rows offer **Add to development**. Confirm an internal SKU and product name, or check duplicates and explicitly link an existing product. Repeated transfers reuse the same product; candidate association failures report the committed product and allow a safe retry. The candidate remains separate from the ERP product. New ERP products use the In development status and retain the candidate identity and research separately from confirmed product specifications. Shared product reads expose selected ERP fields to Sessions in an associated workspace; unassociated legacy products are not shared by this adapter. Use the [isolated development profile](../data-access/development/README.md) for mock verification.

Candidate saves accept `image` / `imageUrl` / `cover_url` and `category` / `category_name`. Monthly `sales` and `revenue` must not contain cumulative totals; `metricsNote` records the source interval. Candidate searches return filtered `total` and pre-filter `workspaceTotal` for the selected scope. Existing image URLs require an explicit repair from matching source records; missing images are never inferred from product titles.

## Candidate ownership

Libraries belong to one workspace and target platform, independently of source platform and marketplace. The sidebar selects the viewed target; source filters never move candidates. The default view contains all untransferred candidates in that workspace and target, with an optional current-chat filter. Successful ERP saving and candidate association move a record to Transferred to ERP without deleting it. Paused and abandoned evaluations remain in the default view.

New candidates require a real HTTP/HTTPS product-image URL and start Pending evaluation. Supported image aliases preserve source URLs; later load failures retain the record. Target marketplaces remain Undecided until explicitly provided. External tools expose only addition and necessary duplicate checks, bind workspace membership to the executing Session, and require an explicit target platform. Duplicate additions return the existing identifier and view location without modifying fields, evidence, status or revision. Editing, bulk marking, deletion and ERP transfer are UI-only, with Host ownership checks. Delete removes selected candidates only, retaining ERP products, chats and reports.

Candidate state version 2 retains existing workspace and source records. Version 1 records enter Ownership to confirm with no guessed target platform or marketplace; the UI can explicitly assign selected records to the current workspace and target. An empty target library names the retained legacy count and provides View candidates awaiting ownership, which clears session and source filters before showing those records. Assignment collisions fail atomically and retain all records. The storage-domain envelope stays version 1; older candidate readers reject state version 2. Back up before upgrading and restore the matching data backup before running older code; see the [upgrade guide](../../docs/upgrade-guide/v0.3.0-beta.1/selection-development-products/guide.md).
