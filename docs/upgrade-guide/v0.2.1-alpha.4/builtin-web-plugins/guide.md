---
kind: upgrade-guide
description: "The Web application supplies OLDA plugins without restoring profile package installations."
---

# Application-owned Web plugins

English | [中文](guide.zh.md)

## Change

The Web application carries the OLDA business plugins as application dependencies. New Web profiles select them by default. Startup does not install packages. Existing custom selections, disabled choices and dependencies are retained. User patches retain final precedence; an exact legacy base-plus-Web selection adopts the new defaults once, with initial data settings below existing overrides. The profile receipt `.olda-web-defaults-v1` prevents subsequent launches from undoing disabled selections.

New business profiles include `@local/dsh-data-access` for passive `data_query`. Existing profiles retain their selections: enable this application-provided bundle through Plugins if the query tool is absent. This does not install mock providers or collect new data.

## Migration

1. From the checkout root, run `pnpm install --frozen-lockfile`, then `pnpm run build`. Start with `pnpm run start:web --no-open`. `pnpm run dev:web --no-open` uses the same default composition. The caller's normal `DSH_HOME` rules still apply; `pnpm run start:olda --no-open` selects the checkout's `.dsh-local` home without installing plugins.
2. Check the Plugins page. Application-owned business plugins can be enabled or disabled; updating their code requires updating this checkout's dependencies and rebuilding. Existing profile-installed copies remain on disk and may still supply Host modules until duplicate dependencies are removed. Run `pnpm run migrate:builtins --home <directory>` to inspect them; stop that Web instance and add `--apply` to remove byte-verified duplicates through native package operations. The tool retains selection order, disabled choices and user patches, and refuses different or modified copies.
3. Configure models and external account credentials on the new machine. Git does not transfer sessions, secrets or business databases. New Web profiles place project and scheduler data under their Harness home. Existing user configuration and external data folders are retained; back them up separately before moving machines. `setup:olda` remains an explicit legacy snapshot repair that installs packages and enables its recorded selection; normal startup does not require it.
4. For catalog maintenance, use [the builtin catalog](../../../../plugins/builtin-web.json). After deliberate changes, run `pnpm run sync:builtins`, update the lockfile and rebuild. `pnpm run verify:builtins` rejects stale declarations and changed archives. This change verifies Web delivery only.
