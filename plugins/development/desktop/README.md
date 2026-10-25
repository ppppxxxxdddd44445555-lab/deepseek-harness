---
description: "Run the isolated OLDA AI Windows desktop development client from checkout sources, rebuild, refresh, and back up test data."
kind: "reference"
---

# OLDA AI desktop development

English | [中文](README.zh.md)

## Run and update

The checkout is `F:/OLDA-10.20/deepseek-harness-main`, on branch `feature/olda-custom`. The desktop shortcut **OLDA AI 开发版** invokes `run.ps1` in this directory and opens the native Electron client. Keep the checkout and dependencies; this is not an installer.

From the repository root:

```powershell
.\plugins\development\desktop\run.ps1
.\plugins\development\desktop\run.ps1 -Action Plugins
.\plugins\development\desktop\run.ps1 -Action Refresh
.\plugins\development\desktop\run.ps1 -Action Build
.\plugins\development\desktop\run.ps1 -Action Restart
```

`Plugins` builds all source business plugins in the builtin catalog and verifies their resolved directories. Refresh after Client changes; restart after Host, configuration, dependency, or service changes. Framework, main-process, and preload changes require `Build`, including aggregate checks. Complete any task-related quit confirmation before restarting; the launcher never force-kills the app. Coordinate builds and restarts across chats using this instance.

Local debug ports are `19339` for the main process and `19332` for renderers. Starting a stopped client prepares its private runtime project; starting an existing client only focuses it. Build a fresh checkout first. The launcher never substitutes a downloaded npm application.

## Source and archive inventory

The [builtin catalog](../../builtin-web.json) owns dependency sources for development and later packaging. Eleven plugins load their source workspace: shared data access, Amazon Ads, Listing, market analysis, selection, mail, platform workbench, creator workbench, business skills, ERP, and Content Studio. Their checkout paths are listed in the Chinese reference and catalog. Runtime source paths are recorded in `.artifacts/desktop-dev/sources.json`; startup rejects stale archive resolution.

ERP and Content Studio build from their complete source workspaces at `plugins/erp` and `plugins/content-studio`. Mail builds from `plugins/mail`; the previous imported directory is retained for comparison. Other archive-only catalog entries remain unchanged until complete source is available.

| Status | Plugins and maintained paths |
|---|---|
| Source | Ads `plugins/amazon-ads-workbench`; Listing `plugins/listing-agent`; market analysis `plugins/market-analysis`; selection `plugins/selection-agent` |
| Source | Mail `plugins/mail`; platform `plugins/platform-workbench`; creators `plugins/creator-workbench`; business skills `plugins/business-skills` |
| Source | ERP `plugins/erp`; Content Studio `plugins/content-studio`; shared queries `plugins/data-access` |
| Recovered Host / preserved Client | MCP manager `plugins/mcp-manager`; Host sources recovered from the pinned archive source map, compiled Client retained byte for byte |
| Archive | Case Center, free research, instructions, projects, prompt optimizer, skills, teams, automation and routing retain their catalog archives until complete source is available. |

Handwritten `index.js` and `client.js` can be authoring source without `src/`. Market analysis retains its fixed category dataset from an archive while rebuilding UI and logic from `src/`. Retain original archives for comparison and rollback. Packaging still requires a separate instruction.

## Test data and recovery

### Shared mock data

The current development profile installs and selects `@local/dsh-data-access` and `@local/dsh-shared-mock-data` through the official Desktop CLI carrier. Both link to source workspaces; shared data access is also in the builtin catalog, while shared mock data remains development-only. `Build` and `Plugins` rebuild the shared query layer. Edit `plugins/shared-mock-data/data.json` and restart to reload fixed samples. Open **More features → Shared mock data**; the [mock reference](../../shared-mock-data/README.md) owns coverage and reset behavior.

Only the development instance and separate mock domains are used, with no real ERP or platform connection. Consumers share product identifiers; purchase, logistics, mail, and other uncovered functions can still be empty. Restart resets the shared mock owner, while workflow records, sessions, and settings have separate lifetimes. Disable the shared mock plugin through development plugin management before returning to non-mock operation; never copy this profile into the daily client. The cold pre-activation backup is `.artifacts/desktop-dev-backups/20261020-212516-232`.

Test configuration, credentials, databases, and settings use `.artifacts/desktop-dev/home`; Electron state uses `.artifacts/desktop-dev/electron`. The same ignored directory contains the private runtime, logs, and source inventory. Do not copy daily `.olda-desktop`, `.dsh-local`, or installed Harness data into it.

Before a data-format change:

```powershell
.\plugins\development\desktop\run.ps1 -Action Stop
.\plugins\development\desktop\run.ps1 -Action Backup
```

Backups are stored under `.artifacts/desktop-dev-backups/<timestamp>/`. To restore, stop the client, retain another backup of current data, restore `home` and `electron` together, and select source compatible with that data format. Backups may include test credentials and must not be committed or pushed. Backup refuses to copy a running client's databases.

Git rollback restores source, not databases or settings. Persistence changes must document backups, compatibility, and restoration; `git revert` is not a data rollback.

## Local commits and delivery

Inspect status and differences before each independent change, run relevant verification, and stage only files belonging to that completed change. Preserve unfinished and other-chat work. Do not push automatically. The local baseline tag is `checkpoint/desktop-dev-20261020`.

Validate functionality in the native desktop window. Local checks do not establish real shop, model-service, or clean-machine qualification. Package only after explicit completion and packaging instructions; uploads, Releases, and publication require separate instructions.

## ERP source development

The complete ERP source and archived shared-mock entry were audited. The development profile links `@local/dsh-erp` to `plugins/erp` using the desktop plugin CLI. The builtin catalog also loads ERP from this workspace. Build, Plugins and Start compile ERP source; refresh Client changes and restart for Host changes.

No persistence format changes are introduced. Stop the development app before restoring both home and electron from a cold backup. In-memory mock business resets on restart; separately exported session JSON is reference material, not an automatic import.

Cold backups omit rebuildable node_modules and directory links while retaining regular user data. backup.json records skipped paths and completion. Recreate dependency links with the desktop plugin CLI after restoration. A backup without backup.json is incomplete.
