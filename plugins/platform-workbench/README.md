---
description: "Install and configure platform navigation without changing existing plugin pages."
kind: "reference"
---

# Platform workbench

English | [中文](README.zh.md)

## Summary

This optional bundle adds Amazon and TikTok Shop navigation to this DSH 0.2.1-alpha.4 checkout. Each platform has its own native conversation home. Existing plugin pages, configuration, activation and business records retain their owners. Navigation filtering does not provide data isolation or change tool permissions.

## Table of Contents

- [Install and use](#install-and-use)
- [Configuration](#configuration)
- [Development and verification](#development-and-verification)

## Install and use

Build the checkout, run `node plugins/platform-workbench/build.mjs`, then install this directory through the Plugins page or the supported `dsh plugin --profile web add` command with this checkout's `.dsh-local` home. Restart after installation. The AI chat entry opens the current platform's native conversation home; the platform menu switches between Amazon and TikTok Shop. Running work is preserved.

The platform choice is stored in this window's session storage. Unavailable browser storage leaves navigation usable in memory. Opening a known platform-specific page from history selects its platform. Navigation groups enabled pages by research, content, advertising and teamwork; unclassified pages remain visible under More. Configuration pages remain reachable through Settings → Connections & extensions. Homepage shortcuts appear only for enabled pages. Markets and stores remain inside their existing business pages.

Disable or remove this bundle through Plugins to restore the standard sidebar navigation. Plugin business data and native conversation histories are retained. The bundle uses generic inventory artwork.

## Configuration

The Host validates `amazonPanels`, `tiktokPanels` and `sharedPanels` as arrays of strings naming main-panel ids. An id without an active sidebar registration creates no entry. These lists determine navigation only; shared ids take precedence, and unclassified ids remain common. Configuration is delivered through an authenticated owner-only GET route at `/api/platform-workbench-config`. Missing or malformed configuration fails activation rather than showing an incorrect platform classification.

Home conversations use separate native panel ids for Amazon and TikTok Shop. Business plugins retain their existing Session and storage behavior; their records are not assigned a new platform by this bundle. Model selection, attachments, approval, sending and stopping use the native conversation factory. The sidebar header and navigation slots require the matching source checkout.

## Development and verification

Before adding a business plugin, read the [platform plugin development reference](development/README.md) for panel classification, native conversations, data ownership, task scope and store-operation review. It distinguishes the navigation integration from business services that require separate implementation.

Run `node --test plugins/platform-workbench/test/*.test.mjs` for navigation, window-local persistence, home output and disposal. The browser-composition test runs when `DSH_PLATFORM_TEST_URL` names an authenticated running source instance; it exercises real navigation without a model request. `DSH_PLATFORM_BROWSER_CHANNEL=chrome` selects an installed Chrome when the Playwright browser is unavailable. For browser automation, start with `plugins/dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml`. Build checks and the sidebar suites validate the source extension slots. Provider calls and business-data isolation require separate integration work.
