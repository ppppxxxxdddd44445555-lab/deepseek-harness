---
kind: upgrade-guide
description: Desktop account sign-in is replaced by API-key-only onboarding and model access.
---
# Desktop uses API keys

English | [中文](guide.zh.md)

## Change

The shipped Desktop profile disables DeepSeek account sign-in, account settings, the account controller, and the account model route. Its welcome window offers Add API Key or Set up later. Any configured provider API key bypasses the welcome window. CLI profiles retain account support.

Existing profile patches, credentials, Sessions, and workspaces remain on disk. Local launch-token and session-cookie authentication remains enabled.

## Migration

1. Rebuild the updated checkout with `pnpm run build`, then restart Desktop with `pnpm run start:desktop`. A running Electron process retains its loaded main process until restart.
2. If you used only account credentials, add a provider API key through Welcome or Models settings. Existing provider keys continue to work. Set up later opens the workspace without writing a key or completion flag.
3. Confirm that account sign-in and Account settings are absent. With a configured provider key, the next launch opens the workspace directly; without one, Welcome offers API-key setup. No manual credential deletion or profile migration is required.
