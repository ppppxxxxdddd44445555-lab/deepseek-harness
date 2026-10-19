---
description: "Install and launch the checked local plugin catalog with this source checkout."
kind: "reference"
---

# Local plugin catalog

English | [中文](README.zh.md)

## Summary

[installation.json](installation.json) selects 19 plugin archives for DSH `0.2.1-alpha.4`. Original archives and [compatibility copies](compatible/) remain available for rollback. The catalog’s frontend overlays are built from pinned archives by the [appearance sources](olda-skin/README.md), retaining Host code and configuration. Compatibility declarations live in `package.json`; no version exemptions are granted. Archive documentation describes its original release.

[product-metadata.json](product-metadata.json) pins the display-metadata inputs for Prompt Optimizer, Agent Teams and Content Studio. Run `node plugins/scripts/repack-product-metadata.mjs` to rebuild their archives and refresh their catalog entries; [product-metadata-packages.json](product-metadata-packages.json) records hashes and the complete metadata file inventory. Host, Client, configuration, copyright and license file bytes remain unchanged. `node --test plugins/product-metadata.test.mjs` verifies preservation and deterministic output.

OLDA AI branding, the warm conversation home and consistent business-page styling belong to the default application. The [retired appearance bundle](olda-skin/README.md) is an inert compatibility entry. Run [build.ps1](build.ps1) to build the application and maintained plugin frontends.

## Table of Contents

- [Install and launch](#install-and-launch)
- [Managing the development instance](#managing-the-development-instance)
- [Verification and limitations](#verification-and-limitations)

<a id="install-and-launch"></a>
## Install and launch

The [builtin Web catalog](builtin-web.json) supplies the current business plugins through application dependencies. Run `pnpm install --frozen-lockfile`, `pnpm run build`, then `pnpm run start:web --no-open`; no plugin-install step is required. `pnpm run start:olda --no-open` uses the same application defaults under `.dsh-local`. The [upgrade guide](../docs/upgrade-guide/v0.2.1-alpha.4/builtin-web-plugins/guide.md) covers existing configurations. The installer below and `setup:olda` are explicit legacy-catalog repair tools and can install older versions.

From the repository root in PowerShell, after installing dependencies and building the checkout:

```powershell
.\plugins\install.ps1
.\plugins\start.ps1 --no-open
```

The installer verifies archive SHA256 values and the checkout version, then uses `dsh plugin --profile web add` to install and select the catalog. A nonzero exit stops installation. Launch uses `dsh web` and prints the local browser address.

Both scripts select the repository's `.dsh-local` as `DSH_HOME` and restore the caller's environment on exit. This independent Web profile contains local sessions, credentials and runtime data; its `.gitignore` excludes the entire home from commits. A normal `pnpm start:web` uses the caller's home instead. Enable or disable application-owned plugins from this profile's Plugins page; retain the home when preserving its data.

The built-in [platform workbench](platform-workbench/README.md) adds Amazon/TikTok Shop navigation while preserving existing plugin pages. It is part of the application defaults and is not part of legacy `installation.json`. For browser automation, `dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml` selects the in-page directory picker without changing the saved profile.

For new Amazon, TikTok Shop or shared business plugins, read the [platform plugin development reference](platform-workbench/development/README.md) before defining navigation, conversation owners, business data scope or store operations.

<a id="managing-the-development-instance"></a>
## Managing the development instance

[dev.ps1](dev.ps1) starts, stops, and reports on the isolated instance in the background:

```powershell
.\plugins\dev.ps1 Start
.\plugins\dev.ps1 Status
.\plugins\dev.ps1 Stop
```

Start launches the instance in the background, or reports the already-running one instead of starting a second (port 3210 by default). Status shows the recorded PID, port, and URL. Stop terminates only this instance's process tree.

Start refuses to launch when the recorded instance is already running or when another process owns the port; pass `-Port <n>` for a different port. The script records the PID, port, and URL in `.dsh-local\dev-server.json` and writes process output to `.dsh-local\dev-server.log`. The printed URL carries a per-launch process token; every Start issues a new one and expires the old one. Besides `DSH_HOME`, Start overrides `OLDAAI_DATA_DIR` to `.dsh-local\oldaai-data` so `@oldaai/dsh-content-studio` never inherits the machine-wide directory owned by the installed instance.

Plugin code reaches the instance through the archives installed into the profile. After rebuilding a plugin archive, reinstall the catalog and restart:

```powershell
.\plugins\dev.ps1 Stop
.\plugins\install.ps1
.\plugins\dev.ps1 Start
```

<a id="verification-and-limitations"></a>
## Verification and limitations

After `pnpm run build` and installation, run:

```powershell
node --test plugins/compatibility.test.mjs
```

The check covers the 19 installed versions, archive hashes, bundle selection, compatibility without exemptions, and Host imports using the built runtime's package resolver. It requires the installed local Web profile and does not modify its configuration.

Installation, Host loading and page navigation do not verify model-driven tasks, third-party APIs or every plugin workflow. Configure model credentials and external connectors through the running application. Keep credentials and `.dsh-local` out of Git.
