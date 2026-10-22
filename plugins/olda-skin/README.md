---
description: "Compatibility entry for profiles that still select the retired OLDA appearance bundle."
kind: "reference"
---

# OLDA AI appearance compatibility

English | [中文](README.zh.md)

## Summary

OLDA AI branding and the warm light and dark palettes belong to the default application. This bundle is an inert compatibility entry for existing profiles: enabling, disabling or removing it does not change the product identity, theme, document title or conversation welcome. It registers no services, slots, document effects or theme overrides.

## Build and verification

Run `node plugins/olda-skin/build.mjs` and `node --test plugins/olda-skin/test/skin.test.mjs` from the repository root. New installations do not need this bundle. Existing profiles may remove it through the plugin manager after updating the application.

The pinned business-package preparation helper remains at `scripts/repack-business-ui.mjs`. It preserves unlisted files while updating frontend copy, the isolated Content Studio stylesheet and the automation empty list and Agent Team layout. Agent Team keeps workspace switching in the top bar, displays status counts and offers AI creation or manual configuration from its empty state. Automation uses a height-adaptive 3:2 list/detail layout; narrow content stacks both panels. Three localized examples open separate, recoverable drafts with instructions and a suggested schedule. They do not create tasks, select skills or connectors, or replace the ordinary new-task draft. Its styling source belongs to `packages/client/ui-theme/src/styles/product/`; it does not depend on this bundle being active. Original archives are development inputs and must not be selected for a product release. On the product-image, video and assets pages, Content Studio omits the entire region/platform/brand toolbar; the brand page retains its region and platform controls. Product-image titles and descriptions use the same responsive font sizes as the video page. Content Studio hides the prototype footer navigation, header feature/settings buttons and studio-status badge, including their reserved footer space. The standalone single-image/A+ page and its form are removed. Its old links open product-image creation. The shared New content button and dialog are removed from overview, product-image creation, video creation, branding/localization and assets/works; use each page’s existing creation and upload controls. Stored drafts, assets and works remain intact. Talking-head avatar cards preserve the full portrait aspect ratio, and their full-width upload control follows the active theme.

Content Studio's isolated banner uses the shared advertising-workbench dimensions for its icon, title, subtitle and controls. Its overview, product-image, video, brand/localization and assets/works pages omit repeated body titles and descriptions while retaining breadcrumbs and feature tabs. Only the embedded stylesheet changes; model selections, saved drafts and generation actions retain their existing behavior.

## Case Center gallery

Case Center displays report thumbnails, category and status filters, search, and a three-page output guide. Market research, competitor analysis, content creation and advertising each have their own illustrative report structure; custom categories use the case's execution steps. Every generated chart is labeled as illustrative, rather than a task result. User-provided cover images remain supported. The detail view includes a full report structure, its saved output description and a standalone report window; blocked pop-ups produce a visible recovery message.

**Copy to workbench** saves an independent editable draft using the library revision. A packaged case copies its stable configuration, including its capability references; an unpackaged case copies its current draft. The source case, versions and test records remain intact. Saving failures remain on the detail page and expose the existing error. Copying does not launch a task, package a preset or install dependencies. The ordinary editor, import/export, test records and packaged-case launch controls retain their behavior. Run `node --test plugins/olda-skin/test/case-gallery.test.mjs` for gallery, report navigation, copy, failure and narrow-layout checks.

## App-local skill isolation

`node scripts/repack-skill-isolation.mjs` prepares the pinned skill manager with `includeOriginalSkills: false` on its registry row. This profile omits inherited filesystem, shared and bundled skills from both catalogs and direct loading; shared files remain unchanged. The registry flag defaults to `true` for other compositions. Managed project imports remain available, so the empty skill manager can accept new skills later. Existing managed skills are not deleted by this setting. Run `node --test test/skill-isolation.test.mjs` to verify isolation and managed imports.

## Ecommerce project templates

`node scripts/repack-project-templates.mjs` prepares the pinned project plugin with five templates: Product Research and Validation, New Product Launch, Advertising and Optimization, TikTok Content and Commerce, and Store Operations and Replenishment. The adapter source is `src/project-templates.mjs`. Selecting a card opens an editable project name and goal brief, with a preview of stages, folders and deliverables; cancelling creates nothing. Saving creates five pending tasks with requirements and acceptance conditions, four asset folders, a project-goals document containing the submitted brief, and a delivery checklist. Template content follows the interface language. Existing projects and blank-project creation retain their behavior. Template creation does not launch agents, enable schedules, connect services or publish content. An existing file or folder with a seed name blocks creation without overwriting it. Run `node --test test/project-templates.test.mjs` to verify creation, stored assets and collision handling.

## Content Studio model controls

The overview image composer offers batch sizes from one to four, including models that return one image per API request. Each image is submitted and saved as a separate task item; the model's single-request output limit remains unchanged. Saved drafts retain the batch size.

The video page selects a model on first entry and groups its ratio, resolution and duration controls directly below the model selector. Duration uses a slider with a synchronized numeric input; dragging and keyboard adjustments follow the model's range or fixed duration steps. Platform and language remain in video requirements. Model changes preserve supported values and adjust incompatible values to the selected model's capabilities, including discrete durations by resolution. Saved drafts retain these choices; generation requires the selected model's credentials. Parameter changes retain the current form scroll position.

Content Studio dropdowns use one themed, rounded listbox treatment, including image/video models, resolutions, languages and A+ options. Model rows show the name above the connection/provider and credential status. Menus render in the browser top layer to escape scrolling panels, fit the viewport, close on outside click or Escape, and support arrows, Home/End, typing and Enter. Selection retains the existing model/parameter save path and returns keyboard focus to the corresponding control after rendering. Disposing the studio removes its menus and listeners.

Switching image models or adjusting A+ settings retains the product-image page, settings column, result panel and product-information text scroll positions after the updated controls mount. Navigation between modules does not transfer the image column’s scroll position.

Settings → Models → Add custom endpoint retains the third-party provider and custom model API forms and adds an **Add package** tab. A Volcengine Ark or Alibaba Cloud Model Studio connection shares one Host credential among multiple enabled image/video models. Multiple connections may select the same upstream model; the workbench picker identifies each connection separately. Save a connection, close Settings and select its model in Content Studio. The next refresh exposes enabled models without restarting. Product-image creation, image editing and video creation pass the selected model to the task engine; the overview composer adjusts output parameters to its capabilities.

Choose standard API, Ark Agent Plan or Alibaba Token Plan and its region to select the corresponding official endpoint; subscription connections never fall back to standard billing. Model templates describe implemented API capabilities, not account entitlements. Custom Endpoint IDs require an explicit compatible capability template. Connection verification reads the provider model list without submitting generation. Unsupported listing endpoints leave saved connections usable and models may be entered manually.

Connection metadata is versioned under `model-packages-v1` in the Content Studio settings table; credentials are separate Host references and are absent from task payloads and business backups. Keep the Host credential store and business database together when moving installations. Conflicting edits and changes to connections with active jobs are refused. Removing a connection retains works and Host-managed credential references. Existing environment-based providers and both original settings forms keep their own configuration.

The overview composer lists Volcengine Seedance video, Seedream image and Seed-Audio audio models. The selected model supplies the available resolutions, ratios, output count and video duration; changing media type preserves its separate model selection. Unsupported parameters are replaced with supported values. Unconfigured presets remain selectable for planning, but generation requires the corresponding credential and account access.

Set `ARK_API_KEY` for Ark image/video generation and `MEDIAKIT_API_KEY` for MediaKit audio generation in the Host environment, then restart the application. Credentials stay on the Host. Audio currently exposes MP3/48kHz and derives duration from the content. Uploaded references are rejected for this audio entry. Audio tasks retain their upstream ID, save verified output in the library and reject retries after an uncertain submission. No paid account capability is implied by credential presence.

Deployment overrides use `providers.ark.modelPresets` (descriptor array with official `id`, `name`, `provider` and `kind`) and `providers.mediakit` (`enabled`, `keyEnv`, `requestTimeoutMs`). The timeout defaults to 120000ms. Existing custom Ark Endpoint IDs remain listed through the original provider configuration.

Ark package connections include the Doubao Seed 2.0 Mini visual-analysis template (`doubao-seed-2-0-mini-260428`). Local reference videos use eight timestamped frames; this frame workflow does not transcribe audio. The adapter uses the standard Chat API with thinking disabled and JSON output, and passes the analysis to the selected writing model with the directing Skill. New remix tasks retain their selected visual model and connection revision; disabled models or changed connections fail without selecting another account. These optional task fields need no storage migration. Credentials remain in the Host credential service. Model access and token charges depend on the account; the catalog does not establish access.

Seedance video tasks check local product-image dimensions before speech or new video submissions. Reference width and height must each be 300–6000 pixels, with a width-to-height ratio of 0.4–2.5. The check decodes one frame through local FFmpeg and reports the actual dimensions without resizing or replacing the original. Recovering already accepted video jobs or cached results does not require a new reference check.
