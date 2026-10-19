---
kind: upgrade-guide
description: "The local Amazon Ads workbench starts empty instead of loading fictional advertising records."
---

# Advertising data defaults

English | [中文](guide.zh.md)

## Change

The local Amazon Ads workbench bundle and configuration defaults use `mode: empty`. Cached sample stores, campaigns and reports are not loaded in this mode, and advertising changes are refused while unconnected. The live account storage generation is unchanged.

## Migration

Install the updated local bundle to show the unconnected empty state. Deployments with an explicit `mode: demo` override must remove that override or select `empty`. Select `live` and configure authorized account credentials to load real advertising data. No Session data conversion is required.
