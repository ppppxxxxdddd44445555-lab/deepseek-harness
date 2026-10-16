---
description: "Install and launch the checked local plugin catalog with this source checkout."
kind: "reference"
---

# Local plugin catalog

English | [中文](README.zh.md)

## Summary

[installation.json](installation.json) selects 18 plugin archives for DSH `0.2.1-alpha.4`. Original archives remain in this directory; [compatible](compatible/) contains 15 copies with exact runtime and DSH peer declarations. Their only changed file is `package.json`; no version exemptions are granted. Archive documentation describes its original release.

## Table of Contents

- [Install and launch](#install-and-launch)
- [Verification and limitations](#verification-and-limitations)

<a id="install-and-launch"></a>
## Install and launch

From the repository root in PowerShell, after installing dependencies and building the checkout:

```powershell
.\plugins\install.ps1
.\plugins\start.ps1 --no-open
```

The installer verifies archive SHA256 values and the checkout version, then uses `dsh plugin --profile web add` to install and select the catalog. A nonzero exit stops installation. Launch uses `dsh web` and prints the local browser address.

Both scripts select the repository's `.dsh-local` as `DSH_HOME` and restore the caller's environment on exit. This independent Web profile contains local sessions, credentials and runtime data; its `.gitignore` excludes the entire home from commits. A normal `pnpm start:web` uses the caller's home instead. Remove individual plugins from this profile's Plugins page; retain the home when preserving its data.

<a id="verification-and-limitations"></a>
## Verification and limitations

After `pnpm run build` and installation, run:

```powershell
node --test plugins/compatibility.test.mjs
```

The check covers the 18 installed versions, archive hashes, bundle selection, compatibility without exemptions, and Host imports using the built runtime's package resolver. It requires the installed local Web profile and does not modify its configuration.

Installation, Host loading and page navigation do not verify model-driven tasks, third-party APIs or every plugin workflow. Configure model credentials and external connectors through the running application. Keep credentials and `.dsh-local` out of Git.
