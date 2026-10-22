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

Video creation starts with an editable script, followed by explicit confirmation to generate a storyboard, then a separate video-generation action. Text planning uses the DeepSeek model selected in the host's default model settings, including its credentials and reasoning selection. Configure and select DeepSeek before generating a script. The plugin's `planMaxTokens` (default 8192) and `planTimeoutMs` (default 120000) limit each request. Inputs and model output are recorded in a separate Harness Session; the saved plan retains its `auditSessionId`. Invalid or incomplete JSON fails the task without an automatic paid retry. Reference-video analysis uses the configured vision provider; video generation and speech retain their selected media providers. Project rows and task notices follow the current theme and remain readable when the layout wraps.

The [full reference](reference.md) retains the supplied Chinese implementation and usage notes. Its local verification records describe the recorded environment and do not establish acceptance on another computer.
