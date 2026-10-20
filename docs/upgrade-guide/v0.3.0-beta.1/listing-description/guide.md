---
kind: upgrade-guide
description: "Listing drafts support an optional product description and CSV exports append a Description column when present."
---

# Listing product descriptions

English | [中文](guide.zh.md)

## Change

Listing results and saved draft versions can contain an optional `description` string. Existing drafts remain readable without it. CSV exports with descriptions append a `Description` column after `Product Name`; consumers that require exactly eight columns must accept this additional column. Earlier plugin versions reject stored drafts containing this field.

## Migration

1. Exit Desktop and back up its Harness home and Electron user-data directory before updating. Keep the backup with the corresponding code version.
2. Rebuild and restart the development Desktop. Generate a new full-copy task and confirm that the result card includes a separate product description. Existing tasks are not regenerated automatically.
3. Update CSV consumers to read the optional `Description` column by name. Export and open a saved draft to verify the description.
4. To restore an earlier plugin version, stop Desktop and restore its matching data backup together with the code. Reverting source alone does not restore saved data.
