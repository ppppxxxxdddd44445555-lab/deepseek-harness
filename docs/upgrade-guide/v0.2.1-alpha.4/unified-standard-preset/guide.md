---
kind: upgrade-guide
description: "Web and Desktop ship only Standard, with direct and programmatic tool calls and hidden preset controls."
---

# Standard combines direct and programmatic tool calls

English | [中文](guide.zh.md)

## Change

The Web bundle used by Web and Desktop ships only `standard`. Its `hybrid` tool presentation exposes native tools alongside `run_code` and the generated SDK. Separate PTC, Minimal and Creator declarations and their patch files are removed. The composer preset picker, Agent presets settings page and Creator shortcuts are hidden. The built-in plugin inventory omits its preset picker when only one preset exists.

The registry maps `ptc`, `minimal` and `cordis` to `standard` through explicit `aliases`. Saved defaults and resumed sessions use Standard's current capabilities. Historical Session headers and events retain their original ids; resuming a Creator session grants no runtime-editing tools.

## Migration

Remove custom profile patches targeting `preset-ptc`, `preset-minimal` or `preset-cordis`. Apply any required supported customization to `preset-standard`. Replace imports of their removed `presets/*.patch.yml` files with `presets/standard.patch.yml`.

If a profile overrides the complete `agent-preset-registry.config`, retain `default: standard` and add `aliases: { ptc: standard, minimal: standard, cordis: standard }`. A saved `selectedDefault` using a retired id then resolves to Standard without rewriting Session files. Keep `ui-agent-preset.config.showControls: false` to hide all preset controls while preserving shared display dictionaries.

Confirm that the preset roster contains only `standard`, marked as default, and that its model tool catalog includes direct tools and `run_code`.
