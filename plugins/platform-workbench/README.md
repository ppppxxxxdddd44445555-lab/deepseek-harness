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

Build the checkout, run `node plugins/platform-workbench/build.mjs`, then install this directory through the Plugins page or the supported `dsh plugin --profile web add` command with this checkout's `.dsh-local` home. Restart after installation. Use the sidebar's New session button to start a conversation; the platform menu switches between Amazon and TikTok Shop. Running work is preserved.

The platform choice is stored in this window's session storage. Unavailable browser storage leaves navigation usable in memory. Opening a known platform-specific page from history selects its platform. Navigation groups enabled pages by research, content, advertising and teamwork; unclassified pages remain visible under More. Configuration pages remain reachable through Settings → Connections & extensions. Markets and stores remain inside their existing business pages.

Projects, cases, skills, connectors, plugins and advertising use matching line icons. Market analysis uses a trend chart, distinct from the ERP database. Skills and connectors share their glyphs across Settings and the Add menu; icon colors follow the active theme and selection state.

More opens a rounded 176px menu beside the sidebar, with 36px rows, matching icon spacing, and the sidebar's surface and hover colors. The menu remains inside the viewport and supports keyboard navigation and dismissal.

Creator Collaboration appears directly in the teamwork sidebar group when its plugin is enabled for the selected platform.

The switcher shows each platform's brand icon and seller or merchant mode. Its menu marks the selected platform with a tinted row and circular check. Local SVG artwork is adapted from [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2/svgs/brands), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); paths retain their attribution in `src/brands/`. Brand colors remain fixed while icon ink, cards and selection colors follow the light or dark theme.

The platform trigger uses a compact card beneath the application identity; dropdown choices use matching compact artwork and labels. Compact platform and navigation controls follow the sidebar's actual collapsed state, including manual collapse on desktop. They use the native rail's inset and center their icons inside the available control width.

The composer's Add menu groups files, plan mode, skills and configured MCP connectors. Skills and connectors have searchable catalogs read through the resource service; only installed management pages expose their corresponding entries. Skill selection inserts the existing `/name` reference at the captured selection and refuses a changed draft. Plan and connector changes use their existing Session commands.

Wide windows show independent cards: a compact category menu and a submenu beside the selected row. Each card sizes to its own content and stays within the viewport. Narrow windows show one level with a Back control. Catalog failures offer Retry, and failed writes retain the menu. The independent typed `/` command list remains available.

Disable or remove this bundle through Plugins to restore the standard sidebar navigation. Plugin business data and native conversation histories are retained. The bundle uses generic inventory artwork.

Navigation uses compact rows, separators between business groups and a theme-colored selection; its scroll area leaves space for recent sessions and Settings.

Listing creation, Product Research and Market Analysis each show a compact New chat button at the upper right of their conversation heading. It creates a fresh conversation in that panel and retains earlier conversations in history. The sidebar's New session button opens the ordinary conversation home.

The Listing panel omits the product-library, preferences and language footer below its composer. The composer extends downward into the released space; the product library remains in its own pane.

## Configuration

The Host validates `amazonPanels`, `tiktokPanels` and `sharedPanels` as arrays of strings naming main-panel ids. An id without an active sidebar registration creates no entry. These lists determine navigation only; shared ids take precedence, and unclassified ids remain common. Configuration is delivered through an authenticated owner-only GET route at `/api/platform-workbench-config`. Missing or malformed configuration fails activation rather than showing an incorrect platform classification.

Home conversations use separate native panel ids for Amazon and TikTok Shop. Business plugins retain their existing Session and storage behavior; their records are not assigned a new platform by this bundle. Model selection, attachments, approval, sending and stopping use the native conversation factory. The sidebar header and navigation slots require the matching source checkout.

## Development and verification

Before adding a business plugin, read the [platform plugin development reference](development/README.md) for panel classification, native conversations, data ownership, task scope and store-operation review. It distinguishes the navigation integration from business services that require separate implementation.

Run `node --test plugins/platform-workbench/test/*.test.mjs` for navigation, window-local persistence, home output and disposal. The browser-composition test runs when `DSH_PLATFORM_TEST_URL` names an authenticated running source instance; it exercises real navigation without a model request. `DSH_PLATFORM_BROWSER_CHANNEL=chrome` selects an installed Chrome when the Playwright browser is unavailable. For browser automation, start with `plugins/dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml`. Build checks and the sidebar suites validate the source extension slots. Provider calls and business-data isolation require separate integration work.

The Client provides a read-only `businessPlatform` snapshot service for business forms. It exposes the same selection as the sidebar through `getSnapshot` and `subscribe`; consumers cannot change it through this service.
