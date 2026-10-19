---
kind: upgrade-guide
description: "Sidebar New Session opens an ordinary conversation from plugin conversation panels."
---

# Global and panel conversations

English | [中文](guide.zh.md)

## Change

Sidebar and resident header New Session actions open an ordinary Conversation, including from a plugin conversation panel. Existing conversations retain their owners and remain accessible from history.

## Migration

Use panel-local New chat controls to start another conversation in that panel. `uiWorkspace.startSession()` keeps the active panel; `uiWorkspace.startSession(undefined, { conversation: 'ordinary' })` opens the ordinary home. No Session data conversion is required. The platform workbench provides local controls for Listing creation, Product Research and Market Analysis.
