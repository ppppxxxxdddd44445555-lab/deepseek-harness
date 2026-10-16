---
kind: upgrade-guide
description: "The Web profile no longer mounts DeepSeek account sign-in; the Desktop and CLI profiles are unchanged."
---

# Web profile account sign-in removed

English | [中文](guide.zh.md)

## Change

`dsh --profile web` (`dsh web`) no longer mounts DeepSeek account sign-in. The rows `deepseek-account` (the account provider), `llm-deepseek-account` (the `deepseek-account` model route), `ui-settings-account` (the sign-in dialog, Account settings, and account menu), and `account-controller` (the `account` Remote namespace) are disabled in that profile, so the Web GUI starts with no sign-in entry, no Account settings section, and no account bonus notice, and no Session can select the `deepseek-account` provider. Web deployments reach DeepSeek models through the API-key route `deepseek-official` alone. The `desktop` profile and the CLI profiles keep all four rows: Desktop sign-in, its first-run onboarding, and the account snapshot stream are unchanged.

## Migration

1. Configure the API-key route: write the key into the `llm-deepseek:` section on the Models settings page, or provide `DEEPSEEK_API_KEY` to the process. Confirm that a message request completes.
2. Delete the retired record if the installation signed in before: remove the `deepseek-account-platform/default` record from `$DSH_HOME/.credentials.yaml`. No provider reads that record where the account rows are disabled, and the file is shared by every product using that home, so removing it also signs Desktop out until it signs in again.
3. Reload the profile so the new composition applies: restart `dsh web`, then confirm the GUI shows no sign-in entry and the Models page offers `deepseek-official`.
4. No action is needed for a profile you build from `@deepseek-ai/dsh-base` plus `@deepseek-ai/dsh-web-app` under a name other than `web`: the rows stay mounted there. To re-enable sign-in inside the `web` profile itself, add one disable override per row id with `disabled: false` to that profile's `cordis.patch.yml`.
