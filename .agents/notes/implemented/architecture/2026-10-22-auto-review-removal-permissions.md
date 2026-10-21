# Agent Note: Auto review removal returns to Request approval

Status: implemented

English | [中文](2026-10-22-auto-review-removal-permissions.zh.md)

## Problem

The removal fallback in [Auto review](../feature/2026-08-28-auto-review.md) recorded Full access in live Auto sessions. Closing the application therefore removed both the reviewer and human approval, and reopening the conversation retained those permissions. A new-session default could not repair that durable state.

## Decision

When the review integration stops accepting work, live Auto sessions return to the existing workspace-write preset through the permission owner. This records the workspace sandbox and ask approval policy before the review listener and preset contribution disappear. In-flight reviews are still aborted and drained. Removing an authorization mechanism must not grant unattended access.

Only sessions currently in Auto are changed. An explicit Full access selection is preserved. Existing Full access histories cannot distinguish a user's intentional choice from an older automatic fallback, so they require an explicit user switch instead of a historical rewrite.

## Alternatives considered

Keeping Full access preserves the Auto sandbox but removes its authorization mechanism. Leaving Auto selected after removing its integration prevents restoration and leaves no functioning reviewer. Request approval provides an existing, independently enforced permission mode.

## Consequences

Disabling the plugin or restarting with live Auto sessions records Request approval. Reinstalling restores the option without selecting it. The existing Session events and format remain sufficient; the initial Auto selection still requires user confirmation.
