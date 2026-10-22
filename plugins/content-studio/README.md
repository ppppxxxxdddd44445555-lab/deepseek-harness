---
description: "Content Studio usage and reference navigation."
kind: "reference"
---

# Content Studio

English | [中文](README.zh.md)

## Summary

The plugin provides local product, brand and media management, with image and video generation through configured providers. Real provider accounts, generation costs and complete business workflows require separate acceptance.

## Table of Contents

- [Source maintenance](#source-maintenance)
- [Reference](#reference)

## Source maintenance

`node scripts/build-client.mjs` builds the browser from the prototype HTML, controller, actions, mount and entry modules in `src/client`. Branding, model packages, native selectors and shared-product transformations reuse the maintained repository patches; styles come from the application theme. Creation menus, selected options, parameter groups and the assistant strip follow light and dark appearance settings. The breadcrumb trail sits beside the identity in the top banner; the body omits the empty breadcrumb and heading rows. The build reads neither the old `client.js` nor a plugin archive, and generates the prototype module in memory. Host and storage implementations remain in `index.js` and `src`; persistence versions and table definitions are unchanged.

Run `node --test tests/*.test.mjs tests/providers/*.test.mjs tests/client/*.test.mjs` from the package directory. Tests use isolated temporary data and simulated provider responses; the source rebuild test compares the maintained client artifact and verifies that source edits change the output. Real accounts and paid generation require separate acceptance. Desktop development loads source through the builtin catalog; restart after Host or composition changes.

## Reference

Seedance 1.0 Pro Fast uses `doubao-seedance-1-0-pro-fast-251015` with 2–12 second videos, 480p/720p/1080p and one optional first-frame image. It supports text-to-video and first-frame image-to-video; multi-image, video/audio references and native audio are not enabled. The same template supports custom Endpoint IDs. The [official catalog](https://docs.volcengine.com/docs/ark/model-list?lang=zh) marks this version for retirement; catalog presence does not verify account access.

Known Ark 404 codes distinguish unopened models, unavailable or unauthorized model/endpoint IDs, accounts requiring Endpoint IDs, and missing API paths. Task errors retain the corresponding code and a localized action; raw provider messages are not displayed or stored. Unrecognized, malformed or oversized error bodies retain the HTTP-status fallback. These diagnostics do not retry generation or infer model access from catalog visibility. Code meanings follow the [Ark error reference](https://docs.volcengine.com/docs/ark/error-codes?lang=zh).

Asset cards, product selection and version controls follow the active theme. Search and filters wrap when space is limited; image and version previews contain the complete image within bounded panels. Product folders belong to one product group and are separate from the product groups themselves. A single uploaded original can appear as the current version without any edits. Saving an empty brand tagline clears the previous text.

ERP product catalog opens the enabled ERP owner's active product list. Selecting a product stores its stable ERP identity and a basic-data snapshot in Studio; selecting it again updates that snapshot. ERP owns the name, SKU, brand, material and description; Studio retains its cover, scenes, folders and media. Local groups remain separate, and existing assets move only through the explicit reassignment action. Catalog lookup and association are GUI operations; model reads retain the workspace-scoped data-query path. No storage version changes or automatic reassignment occur. Restore the matching Studio backup to undo saved associations; reverting source alone does not undo data changes.

Video creation starts with an editable script, followed by explicit confirmation to generate a storyboard, then a separate video-generation action. Text planning follows the host default model or the model chosen beside the generation action. The selector lists models advertised by providers configured in Settings, including custom presets; credentials stay in the host service. Script model selection and generation actions sit at the bottom of the left settings panel and move into the editor when expanded. Selecting another model applies to both script and storyboard generation without changing the application default. Removed selections fail without switching models. New video saves the current draft before clearing product information, references and generated content, while retaining common model and video settings. A failed save leaves the current product visible. History restores each saved project’s script and references; older records without saved references open with no reference selection. The history button opens a filterable dialog; selecting a project closes it. Compact history controls, square contained previews and equal-width actions adapt to the available panel width. Storyboards use large per-shot editing cards; Expand editing gives the editor the full content width without changing the saved script or scenes. The plugin's `planMaxTokens` (default 16384) and `planTimeoutMs` (default 120000) limit each request. Inputs and model output are recorded in a separate Harness Session with an owned persistence writer; the writer flushes before dispatch and closes before the temporary live Session detaches; the saved plan retains its `auditSessionId`. Invalid or incomplete JSON fails the task without an automatic paid retry. Reference-video analysis uses the configured vision provider; video generation and speech retain their selected media providers. Project rows and task notices follow the current theme and remain readable when the layout wraps.

The three user-supplied directing Skills are bundled under `skills/`: product videos use the ZIP version of Seedance UGC, reference adaptations use viral-video-replicate and its planning references, and talking-head videos use the separate talking-director version. Each request loads that mode's actual instructions into its recorded system message; the saved plan includes the Skill ID and SHA-256 digest. Existing settings override historical examples. The script tab exposes the current Skill document alongside the editable selected script. Script generation includes the brief, opening alternatives and script versions; storyboard generation adds detailed prompts, optional shots and an editing table after confirmation. Storyboards must retain the confirmed script. These optional saved fields preserve existing records without a storage-version change.

The bundled files contain directing instructions only. Attached credentials, binaries, form pages and execution helpers are excluded; planning cannot run them or submit media jobs. Missing parameters and unobserved product details remain pending verification. Reference adaptations require the configured visual service even at the script stage: its output is passed to DeepSeek as an approximate adaptation, not an original transcript. Original speech and unsampled actions remain unverified. Media generation still requires its separate action and configured account.

The [full reference](reference.md) retains the supplied Chinese implementation and usage notes. Its local verification records describe the recorded environment and do not establish acceptance on another computer.

New product and reference-remix videos render without automatic narration, even when storyboard dialogue and a speech provider are present. Dialogue stays editable in the saved script and storyboard; native audio is disabled on supporting models. Explicit retry of a previous missing-speech preflight switches an untouched ordinary video task to this silent workflow. Previously saved audio jobs and the dedicated talking-head workflow retain their audio handling.

Uploaded reference videos appear in the remix form with their filename, playback controls, replacement and detach actions. Detaching clears the project reference and keeps the original asset in the library. The reference-video picker accepts video files; product images use the separate product-material upload.

Ark package connections include the Doubao Seed 2.0 Mini visual-analysis template (`doubao-seed-2-0-mini-260428`). Local reference videos use eight timestamped frames; this frame workflow does not transcribe audio. The adapter uses the standard Chat API with thinking disabled and JSON output, and passes the analysis to the selected writing model with the directing Skill. New remix tasks retain their selected visual model and connection revision; disabled models or changed connections fail without selecting another account. These optional task fields need no storage migration. Credentials remain in the Host credential service. Model access and token charges depend on the account; the catalog does not establish access.

Seedance video tasks check local product-image dimensions before speech or new video submissions. Reference width and height must each be 300–6000 pixels, with a width-to-height ratio of 0.4–2.5. The check decodes one frame through local FFmpeg and reports the actual dimensions without resizing or replacing the original. Recovering already accepted video jobs or cached results does not require a new reference check.
