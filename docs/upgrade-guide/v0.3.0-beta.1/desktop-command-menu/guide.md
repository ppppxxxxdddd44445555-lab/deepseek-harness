---
kind: upgrade-guide
description: Packaged Desktop removes the terminal command registration menu entry.
---
# Desktop command management menu

English | [中文](guide.zh.md)

## Change

Packaged OLDA AI on Windows and macOS hides **Manage dsh Command…** from the application menu. Development mode retains the entry. The bundled CLI runtime and registrations created by earlier installations remain unchanged.

## Migration

1. No action is required for ordinary desktop use. After upgrading and restarting the packaged application, confirm that **Check for Updates…** remains available and **Manage dsh Command…** is absent.
2. If removing an older Windows registration, remove only this Desktop installation's `resources/runtime/cli/bin` entry from the user PATH. On macOS, confirm that `/usr/local/bin/dsh` points to this Desktop installation before removing that link. Do not remove another installation's command.
3. Open a new terminal to verify the remaining command resolution. See the [Desktop terminal command documentation](../../../../apps/desktop/README.md#terminal-command) for registration behavior.
