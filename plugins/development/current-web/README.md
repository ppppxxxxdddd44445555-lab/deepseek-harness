# Current local Web configuration

English | [中文](README.zh.md)

This directory records the Web instance running on port 3211 on 2026-10-19. `profile.json` lists the selected bundles and the eighteen local plugin sources, using repository-relative paths and SHA-256 digests for archives. `profile.patch.yml` records the user configuration overlay; `launch.patch.yml` records the additional launch overlay. The directory-picker overlay remains at `apps/web/tests/pin-browse-picker.overlay.yml`.

The instance uses `.dsh-local` as `DSH_HOME` and `.dsh-local/oldaai-data` as `OLDAAI_DATA_DIR`. Configuration paths to existing project data, Agent Team state and the default workspace remain outside the repository as listed in `profile.json`; this checkpoint does not relocate or back up those directories. Credentials, environment secrets, sessions, runtime databases, caches and installed `node_modules` are excluded. A checkout requires dependency installation, a build and local profile setup; these files are a configuration record, not an initialized profile or a complete data backup. Install the listed plugin sources through `dsh plugin --profile web add`; select the recorded bundles through the plugin manager before applying these overlays.
