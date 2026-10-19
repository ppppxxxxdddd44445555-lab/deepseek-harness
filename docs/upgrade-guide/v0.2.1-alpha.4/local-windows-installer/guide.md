---
kind: upgrade-guide
description: "Unsigned Windows test packaging ignores release configuration and omits update services."
---

# Local Windows test installers without update services

English | [中文](guide.zh.md)

## Change

`pnpm run package:desktop:win:x64:unsigned` no longer reads `.env.windows` or machine presets. It uses `com.deepseek.harness` and omits automatic-update and mandatory-update metadata. Existing unsigned packaging jobs that configure an application ID or update policy through those files receive the local test defaults instead. Signed builds retain their release configuration.

## Migration

1. Use the unsigned command for manually installed local test builds. Do not rely on preset values or update services in these installers.
2. Run `pnpm run package:desktop:win:x64:unsigned --check` to validate the Windows build tools without release credentials.
3. For signed distribution, configure the signed packaging path described in the [packaging guide](../../../../apps/desktop/packaging/README.md). Validate installation and first launch on a clean Windows x64 machine separately.
