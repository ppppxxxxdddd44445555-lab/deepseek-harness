---
description: "Check local dependency inputs before sharing a Git checkout."
kind: "reference"
---

# Clone input checks

English | [中文](README.zh.md)

## Summary

Run `node plugins/scripts/verify-clone-inputs.mjs` from the repository root to check lockfile importers, their `file:` and `link:` dependencies, and builtin plugin archive, workspace build and legacy archive inputs. Inputs must exist inside the repository and be tracked or eligible for Git inclusion. The command reports uncommitted entries separately; eligible files do not reach a remote clone until committed and pushed.

## Table of contents

- [Checks and limits](#checks-and-limits)

## Checks and limits

Run `node plugins/scripts/verify-clone-inputs.mjs --committed` before cloning a completed revision elsewhere. This mode also rejects any staged, unstaged or untracked Git entries. It reads the working tree and Git status without changing the index, profiles or plugin installation. It does not verify that the remote branch matches the local commit.

Run `node --test plugins/scripts/verify-clone-inputs.test.mjs` for isolated regression checks. Each test creates and removes its own temporary Git repository.

This check does not compare archive contents with plugin source, validate lockfile freshness, install dependencies, build the application or verify startup. Use `node plugins/builtin-web.mjs --check` for catalog versions, hashes and generated declarations, then perform the repository's build and startup checks. Accounts, credentials, business databases and external services require separate configuration on the target computer.
