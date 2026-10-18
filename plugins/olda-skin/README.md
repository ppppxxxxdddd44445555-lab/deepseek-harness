---
description: "Build and install the OLDA AI conversation-home appearance."
kind: "reference"
---

# OLDA AI appearance

English | [中文](README.zh.md)

## Summary

This frontend-only bundle supplies the OLDA AI mark and conversation welcome, warm ivory backgrounds, neutral sidebar selection and terracotta actions. The native conversation owns workspace selection, modes, attachments, model selection, sending and approvals. Existing business-page adapters are retained; this bundle adds no business operations or data migration.

## Build and install

From the repository root, run `plugins/build.ps1` to build the homepage bundles and the application with the browser title `OLDA AI`. Install `plugins/olda-skin` and `plugins/platform-workbench` through the local Web profile's plugin manager, then restart. The profile home is `.dsh-local`; an installed Desktop application has its own profile.

The appearance follows the application's light or dark preference. Select Light in Settings → Appearance for the approved ivory design. Dark mode uses warm charcoal with matching readable text and actions. Disabling the bundle removes its theme layer, brand slots and style contribution without changing conversations or plugin data.

## Sources and verification

`src/palette.json` owns both color schemes, `src/skin.css` owns the sidebar and conversation-home styles, and `src/compatibility.css` retains the existing business-page adapters. `icon.svg` contains the circular OLDA mark. `build.mjs` emits `client.js`; edit sources before rebuilding.

Run `node --test plugins/olda-skin/test/*.test.mjs` from the repository root for theme contrast and contribution cleanup. Validate the actual profile in a browser at desktop width and 390 CSS pixels; compilation and bundle metadata checks do not verify layout or model execution.
