# Agent Note: Web profile account sign-in removed

Status: implemented

English | [中文](2026-10-17-web-account-sign-in-removed.zh.md)

The `web` profile ships no DeepSeek account sign-in; the `desktop` and CLI profiles keep it.

## Problem

The Desktop profile and the Web profile compose the same bundles (`dsh-base` plus `dsh-web-app`), and `apps/desktop` imports the account packages directly, so physically removing the account packages breaks the packaged Desktop application. Removing sign-in from the harness as a whole therefore cannot be separated from changing Desktop, which this change must not do.

## Decision

The four account rows stay declared in the shared bundles, and the `web` profile disables them by profile name: `deepseek-account` (the account provider) and `llm-deepseek-account` (its `deepseek-account` model route) in `dsh-base`, and `ui-settings-account` (the sign-in dialog, Account settings, account menu, and Desktop onboarding) plus `account-controller` (the `account` Remote namespace) in `dsh-web-app`. Each guard is `disabled: !!js "ctx.get('profileContext')?.name === 'web'"`.

The rows disable together, so nothing waits on an absent service: the account controller injects `deepseekAccount`, and the Web already disabled `product-analytics`, its other hard consumer. Consumers that read the service optionally — `web-search-deepseek` and the account route plugin — fall back to `DEEPSEEK_API_KEY`.

A Web deployment consequently stores no account credential and reaches DeepSeek models through `deepseek-official` alone. No runtime code removes a previously stored grant: `$DSH_HOME/.credentials.yaml` is shared with Desktop, so a Web boot that deleted the `deepseek-account-platform/default` record would sign Desktop out. The [upgrade guide](../../../../docs/upgrade-guide/v0.2.1-alpha.4/web-account-sign-in-removed/guide.md) names that record for manual removal instead.

## Alternatives considered

**Delete the account packages.** This is the direct reading of "remove sign-in", and it is what the packages' shared ownership forbids: Desktop composes the same bundles and imports `@deepseek-ai/dsh-deepseek-account` for its native bridge, so the deletion would break the Desktop build and its profile composition rather than remove a Web surface.

**`disabled: profileContext?.name !== 'desktop'`.** Guarding on every non-Desktop profile also disables sign-in for `headless`, `sdk`, and `acp`, whose suites exercise the account provider ([credentials e2e](../../../../apps/cli/tests/profiles/headless/tests/credentials.e2e.ts)). Naming `web` positively keeps those compositions exactly as they were.

**Delete the stored grant at Web startup.** A one-shot cleanup in the Web composition would satisfy "remove the old login", but the credential document is per `$DSH_HOME`, not per profile, so the first Web boot would silently sign out a Desktop installation that shares the home — the same Desktop behavior this change protects.

**Cover the composition by test scaffolding instead of the shipped profile.** The Web e2e scaffold boots the bundles under the profile name `scaffold`, so its account scenarios keep working; only the shipped `web` profile changes, and the new assertions therefore run against a real `web` boot.

## Consequences

Sign-in, its onboarding, and the account stream remain fully usable in Desktop and the CLI profiles; only the guard expression's profile name decides. A profile built from the two bundles under a name other than `web` still mounts sign-in, and a `cordis.patch.yml` can re-enable the rows in `web` itself. The account implementation stays in the source packages for those profiles, so the Web surface no longer exercises the browser sign-in carrier: its coverage is Desktop-side (`apps/desktop/tests/account-backend.spec.ts`, `welcome-flow.e2e.ts`).

Web UI surfaces that depended on the account plugin — the settings section, the account launcher, the quota notice entry, and the model-onboarding sign-in step — simply have no registrant, and each of them already renders nothing without one.

## Verification

`packages/bundle/web-app/tests/account-sign-in.spec.ts` evaluates the four disable expressions under the `web`, `desktop`, and `headless` profile names. `apps/cli/tests/optional-bundle-transitions.e2e.ts` boots the shipped `web` profile and asserts the four rows are disabled, `deepseekAccount` is absent, and the provider list carries `deepseek-official` without `deepseek-account`.

## Related

The [login decision](2026-09-14-deepseek-account-login.md) keeps owning the sign-in flow, its cancellation, and its credential storage for the profiles that mount it.
