---
description: "Configure the local Listing and Selection product entry points to use the shared data service."
kind: "upgrade-guide"
---

# Local plugin shared product reads

English | [中文](guide.zh.md)

## Change

The local Listing materials UI reads the shared `localData` Client service instead of `/api/product-library`. Selection's product-library button opens the product panel configured by that service. Include the `@local/dsh-data-access` Web bundle and an authorized product provider when using these updated source plugins; a missing service is reported as unavailable and does not fall back to the retired library. Existing task snapshots and native Session history keep their formats.

## Migration

The supplied provider is explicitly for development. Follow the [isolated development instructions](../../../../plugins/data-access/development/README.md) to run the fixed-data ERP/Agent flow. It does not install into the existing Web or Desktop profile, migrate business data, or connect a production database. Keep the existing installed plugin versions until a production provider and its migration are deliberately deployed.
