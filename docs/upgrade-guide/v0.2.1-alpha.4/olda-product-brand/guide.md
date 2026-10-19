---
kind: upgrade-guide
description: "OLDA AI becomes the default product identity and replaces the upstream branding primitive exports."
---

# OLDA AI product branding

English | [中文](guide.zh.md)

## Change

The default Web and Desktop frontend uses OLDA AI branding and warm palettes without an optional appearance bundle. The retired `@olda/dsh-skin` entry has no effects. The public primitives `FishLogo`, `FISH_LOGO_PATH`, `FISH_LOGO_VIEWBOX`, `BrandWordmark` and `BrandWordmarkProps` are removed; `OldaLogo` supplies the product mark. The common locale key `brand.localBuild` becomes `brand.name`. The brand, theme and sidebar foundations cannot be disabled through plugin management. Feedback is hidden until an explicit HTTPS `contactFormUrl` is configured; the default is empty. Package identifiers, model providers, existing profiles and stored sessions retain their technical identities.

## Migration

The default OLDA profiles disable the feedback command and UI, Session Log upload setting, model-request Session Log contributor, feedback OTel uploader, and desktop analytics. Existing enabled preference values do not activate disabled rows. Local sessions, historical feedback records, and manual exports remain available. An explicitly installed product telemetry provider now requires its own `endpoint`; the upstream collector fallback is removed. Custom profile patches that explicitly re-enable these rows must be removed to use the default no-upload composition.

1. Replace imports of the removed primitives with `OldaLogo` and use localized `common.brand.name` for the product name. Do not embed a previous brand fallback.
2. Rebuild the default client and Web assets with `plugins/build.ps1`. New profiles do not need `@olda/dsh-skin`; existing profiles can remove it through plugin management after updating the application.
3. Configure product-owned feedback and update services explicitly before distributing Desktop releases. Online updates require `OLDA_DESKTOP_UPDATE_URL`; there is no inherited upstream feed. Packaged applications display `OLDA AI`, and installer filenames begin with `olda-ai-`; update any deployment scripts that match the previous executable or installer names. Existing application data and protocol identifiers retain their compatible locations and values.
4. Confirm the sidebar, welcome, document title and warm palettes remain OLDA AI with all optional business bundles disabled, then restart and repeat. Verify old sessions still open and the selected model retains its actual provider name.
