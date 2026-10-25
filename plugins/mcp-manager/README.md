---
description: "MCP connector recommendations and per-session selection in OLDA."
kind: "package-bundle"
---

# @orld/dsh-mcp-manager

English | [中文](README.zh.md)

## Summary

The default OLDA Web and Desktop composition includes this bundle. It adds the Connectors page and `/mcp` session selection. Research connectors use one password field, with credentials stored through DSH Credentials.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

Open Connectors → Recommended, choose a service, enter its Key, then save and test. Enable a saved connector for the current session through `/mcp`. A successful connection test checks the MCP handshake and tool discovery; it does not guarantee access to every business query.

| Recommendation | Key issuer | Authentication |
| --- | --- | --- |
| SellerSprite | [SellerSprite MCP](https://open.sellersprite.com/mcp/16) | `secret-key` |
| Zhenghe Data | [Zhenghe open platform](https://open.zhenghedata.com/) | Bearer |
| Similarweb | [Similarweb API](https://developers.similarweb.com/docs/copilot-mcp-integration) | `api-key` |
| Google Trends via SerpApi | [SerpApi](https://serpapi.com/integrations/mcp) | Bearer |

Paste the Key without an authentication prefix. The application adds the required header. Google Trends uses a SerpApi Key and the `google_trends` or `google_trends_trending_now` search engine. SerpApi validates the Key and query allowance during a query, rather than tool discovery. Subscription permissions and fees belong to each provider.

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals</summary>

[cordis.patch.yml](cordis.patch.yml) inserts the `orld-mcp-manager` row. [Research metadata](src/research-connectors.js) supplies the existing card and quick-connect components; [templates](src/recommendation-adapters.js) supply fixed endpoints and authentication headers. The `legacyHttpUrls` plugin setting defaults to the SellerSprite MCP URL and starts those HTTP connections with the legacy `initialize` handshake. Other URLs retain automatic negotiation. This setting applies to existing saved connectors without modifying their metadata. Saved server metadata contains no Key; the existing manager stores headers in DSH Credentials. Existing IDs, settings and session selection remain compatible.

The Host sources are recovered from the source map in the checksum-pinned legacy archive listed in [the builtin catalog](../builtin-web.json). `src/client.js` preserves that archive's compiled Client byte for byte; its original JSX sources are unavailable. The build bundles the Host and copies that Client. The legacy archive remains unchanged. Build with `node plugins/mcp-manager/scripts/build.mjs`; test with `node --test plugins/mcp-manager/tests/*.test.mjs` from the repository root.

</details>

<a id="model-experience"></a>
## Model Experience

Only connectors selected in the current session expose tools to the model. Recommendation cards and their examples do not send prompts. The credential value is not added to the session log or connector catalog.

<a id="known-limitations"></a>
## Known Limitations and Deferred Work

The four research templates are checked against provider documentation and tested locally with fake Keys. SellerSprite authentication and discovery have also been verified against the hosted service with 49 tools. Other providers' authentication, business permissions and billable queries require the user's own account verification. Google Trends is served through SerpApi. SSE and OAuth are outside this manager's supported connection types.

<a id="dev-note"></a>
## Dev Note

Edit the recommendation metadata and templates together. Keep Keys in headers, preserve stable service IDs and use the existing save, conflict detection and connection-test flow.
