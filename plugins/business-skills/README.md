---
description: "Install OLDA business workflows and native homepage shortcuts."
kind: "reference"
---

# OLDA business skills

English | [中文](README.zh.md)

This optional bundle registers five local workflows on DSH 0.2.1-alpha.4: structured decisions, keyword libraries, advertising plans, contract review, and inventory planning. Homepage buttons and inserted references show the supplied Chinese folder names. Stable English ids remain the invocation identifiers used by DSH.

## Usage

Install this directory through the Plugins page in the repository's `.dsh-local` Web instance, then enable the bundle. Amazon and TikTok Shop blank conversation homes show five shortcuts above the composer. Clicking inserts a native reference and an editable guide, preserves existing draft text and attachments, and never sends a request. Only one shortcut is active at a time; clicking another directly replaces the previous reference and its unchanged guide. The small × at the right end of the selected shortcut button cancels it. Edited guide text, other references and attachments remain when switching or cancelling. Cancelling an older draft with multiple shortcuts removes those shortcut references together. References also support native editor deletion.

Resources and scripts are packaged with each workflow. Missing business inputs or unavailable connectors must be reported by the workflow; installation does not configure credentials or guarantee access to ERP, SIF, or SellerSprite. The workflows primarily analyze Amazon data even when launched from the TikTok Shop home; the guide asks for the actual target marketplace.

## Output styles

[STYLE.md](STYLE.md) defines the orange report palette. Excel retains its original sheet names, columns and data types. Local HTML/PDF templates retain their components and calculations with adjusted colors. The contract workflow includes a Python-standard-library DOCX exporter and its [input guide](skills/合同审查助手/references/word-output.md). No original desktop skill files are modified.

## Development

Run `node plugins/business-skills/build.mjs`, `node --test plugins/business-skills/test/*.test.mjs`, and `python -X utf8 -m unittest discover -s plugins/business-skills/test -p test_word_export.py` from this checkout. The client uses host React, icons, locale, slots and native draft references. Removing the bundle disposes its skill registrations and client contributions; existing reports and conversation records remain.
