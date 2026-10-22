---
kind: upgrade-guide
description: "Shipped OLDA.AI profiles restrict model execution to authorized business tools and output directories."
---

# OLDA.AI application protection

English | [中文](guide.zh.md)

## Change

Base-backed profiles and SDK minimal enable application protection. Chat, Session permission changes and approvals cannot authorize software changes. Arbitrary scripts, terminals, plugin/package management and unaudited non-MCP tools are denied. Configured MCP tools and the shared resource list, template list, and read tools remain callable without additional `allowedTools` entries, subject to existing connection and approval controls. MCP server permissions determine their effects; a local server can modify host files, so this protection does not guarantee application immutability through MCP. Filesystem writes use dedicated business/output directories instead of the Session workspace and host temp grants. Business storage and product settings retain their service-owned writes. This affects coding workflows and extensions that depended on unrestricted tools. An enabled sandbox-policy plugin must activate for startup to succeed.

The shipped allowlist includes passive `data_query` and ERP-only `erp_brand_manage`; use the latter to list and create brands through the existing ERP write service. Custom policy rows must retain these names when those business capabilities are enabled.

## Migration

1. Stop the application. Inspect the effective `sandbox-policy` row in the deployment profile and every overlay: matching rows replace the whole `config`. Retain `applicationProtection` when overriding mode or workspace settings. Custom compositions must load the policy, sandboxed filesystem and standard tool registry. Existing overrides that omit protection require an explicit configuration update; defaults do not overwrite user patches.
2. Configure absolute `applicationProtection.writableRoots` for reports and deliveries; the default is `$DSH_HOME/oldaai-data/workspace`. Set `applicationProtection.dataRoot` to the business data subtree, including when `$DSH_HOME` is inside the checkout. Writable roots inside the installation must remain within it. Additional external business workspaces must also be disjoint from program/configuration directories. Preserve `protectedRoots`, including installed packages and external plugin targets resolved by the launcher. Do not put executable plugin files in business data directories. Use product settings for supported user preferences.
3. Review each additional tool implementation before adding its exact name to `allowedTools`. Trusted business tools must own validated data inputs and confined output effects; this option is not an operating-system sandbox. Keep arbitrary code and installation tools unavailable. The current same-host sandbox cannot safely authorize them for this business policy. Use the external trusted maintenance workflow with the application stopped for software maintenance, then restart.
4. Run `pnpm install --frozen-lockfile`, `pnpm run build:artifacts`, and `pnpm run build:check`. Run `pnpm exec vitest run packages/fs/fs-sandbox/tests/application-protection.spec.ts` and `pnpm run test:snapshot -- -t olda-application-protection`. Confirm a business report saves and a program write is denied without modifying the file. Test only temporary program fixtures. Windows, macOS and Linux use the same tool-denial policy; no administrator or hostile-host protection is claimed. See [policy configuration and limitations](../../../../packages/sandbox/sandbox-policy/README.md#application-protection).
