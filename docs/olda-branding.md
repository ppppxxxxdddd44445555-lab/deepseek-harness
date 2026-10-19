---
description: "Default OLDA AI frontend ownership, removed upstream artwork and retained compatibility identifiers."
kind: "reference"
---

# OLDA AI product frontend

English | [中文](olda-branding.zh.md)

## Default implementation

The product identity is part of the default application. Business bundles can be disabled without changing the OLDA AI mark, welcome, document title or warm light and dark palettes. `@olda/dsh-skin` is an inert compatibility entry and is not required by a new installation.

| Surface | Source owner |
| --- | --- |
| Product mark and native welcome | `packages/client/ui-primitives`, `ui-brand-official`, `ui-sidebar`, `ui-conversation` |
| Palette, initial canvas and business styles | `packages/client/ui-theme/src/styles/`, `src/boot-theme.ts` |
| Initial document, favicon and installed Web app | `apps/web` |
| Desktop, tray, welcome, error and installer artwork | `apps/desktop` |
| Foundation enable/disable protection | `packages/boot/plugin-manager` |
| Business display names | Each maintained plugin's `locale/*.json` metadata |

The upstream whale and wordmark primitives, animated welcome and eight baked onboarding screenshots are removed from the default frontend. Desktop artwork uses the supplied OLDA orbit. A legacy isolated business page receives product tokens from the default theme rather than an optional appearance bundle. Plugin settings, model requests and stored sessions keep their existing owners.

## Compatibility and distribution

Internal package names, protocol identifiers, environment keys, data locations and historical session fields retain their compatible values. Existing conversation messages and titles are not rewritten; newly generated business drafts use OLDA AI. Actual DeepSeek model and account names remain accurate. Third-party licenses and asset attribution retain their original ownership; these records are separate from the product identity.

The default profiles disable feedback commands and controls, both Session Log upload paths, and desktop analytics. Disabled rows retain compatible ids for old settings; existing enabled preference values do not mount them. Product telemetry requires an explicit endpoint, without an upstream collector fallback. Local session persistence and manual exports remain available.

Feedback has no inherited endpoint: an administrator must set an HTTPS `contactFormUrl` to enable it. Desktop updates require an explicit `OLDA_DESKTOP_UPDATE_URL` at packaging time and reject upstream DeepSeek download hosts. Without that setting the runtime does not contact the upstream updater or apply inherited mandatory-update policy. Release signing and publication credentials are deployment configuration; local frontend builds do not publish a release.

Original plugin archives remain development inputs for the pinned preparation helper. The installation catalog selects the prepared packages; do not include the original archives or development directory in a customer release. See the [migration guide](upgrade-guide/v0.2.1-alpha.4/olda-product-brand/guide.md) for changed symbols and installer names.

## Verification

`plugins/build.ps1` builds the maintained frontends and application, including aggregate type checks, then runs `scripts/verify-product-branding.ts`. The branding gate inspects runtime copy and retired artwork identifiers, excluding comments, compatible technical identifiers and the exact recorded third-party artwork attribution. Owner-local tests cover native welcome output, theme contrast, title fallback, protected management actions, feedback configuration and updater opt-in. Browser verification covers the application without optional business bundles, both palettes and sidebar states.
