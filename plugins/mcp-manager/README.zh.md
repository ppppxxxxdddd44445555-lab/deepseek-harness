---
description: "OLDA 的 MCP 连接器推荐与按会话选择。"
kind: "package-bundle"
---

# @orld/dsh-mcp-manager

[English](README.md) | 中文

## 摘要

OLDA 的 Web 与 Desktop 默认组合包含此 Bundle，提供连接器页面和 `/mcp` 会话选择。研究连接器只需填写一个密码字段，凭据通过 DSH Credentials 保存。

## 目录

- [使用本包](#use-this-package)
- [实现说明](#understand-the-implementation)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations)
- [开发说明](#dev-note)

<a id="use-this-package"></a>
## 使用本包

打开“连接器 → 推荐”，选择服务、填写 Key，然后保存并测试。通过 `/mcp` 为当前会话启用已保存的连接器。连接测试成功表示 MCP 握手和工具发现完成，不保证所有业务查询均有权限。

| 推荐连接器 | Key 提供方 | 认证方式 |
| --- | --- | --- |
| 卖家精灵 | [卖家精灵 MCP](https://open.sellersprite.com/mcp/16) | `secret-key` |
| 郑和数据 | [郑和开放平台](https://open.zhenghedata.com/) | Bearer |
| Similarweb | [Similarweb API](https://developers.similarweb.com/docs/copilot-mcp-integration) | `api-key` |
| 通过 SerpApi 接入谷歌趋势 | [SerpApi](https://serpapi.com/integrations/mcp) | Bearer |

填写 Key 本身，无需认证前缀，应用自动生成所需请求头。谷歌趋势使用 SerpApi Key，以及 `google_trends` 或 `google_trends_trending_now` 搜索引擎。SerpApi 在查询时校验 Key 和查询额度，工具发现时不校验。订阅权限和计费由各服务商管理。

<a id="understand-the-implementation"></a>
## 实现说明

<details>
<summary>实现细节</summary>

[cordis.patch.yml](cordis.patch.yml) 插入 `orld-mcp-manager` 行。[研究连接器资料](src/research-connectors.js)供现有卡片和快捷连接组件展示，[模板](src/recommendation-adapters.js)提供固定地址和认证头。插件设置 `legacyHttpUrls` 默认包含卖家精灵 MCP 地址，对这些 HTTP 连接直接使用旧版 `initialize` 握手；其他地址仍自动协商。该设置适用于既有连接器，不修改其元数据。保存的服务元数据不包含 Key，现有管理器将请求头存入 DSH Credentials。既有 ID、设置与会话选择保持兼容。

Host 源码从[内置清单](../builtin-web.json)中按校验和固定的旧归档 source map 恢复。`src/client.js` 逐字节保留该归档编译后的 Client，原始 JSX 源码缺失。构建会打包 Host 并复制该 Client，旧归档保持原样。在仓库根目录运行 `node plugins/mcp-manager/scripts/build.mjs` 构建，运行 `node --test plugins/mcp-manager/tests/*.test.mjs` 测试。

</details>

<a id="model-experience"></a>
## 模型体验

只有当前会话选中的连接器向模型提供工具。推荐卡片和使用示例不会发送提示词。凭据值不会加入会话日志或连接器目录。

<a id="known-limitations"></a>
## 已知限制与后续工作

四个研究模板依据服务商文档核实，并使用假 Key 进行本地测试。卖家精灵认证和工具发现已通过托管服务实测，发现 49 个工具。其他服务商的账号认证、业务权限和付费查询需要用户使用自己的账号验收。谷歌趋势通过 SerpApi 提供。管理器不支持 SSE 和 OAuth 连接。

<a id="dev-note"></a>
## 开发说明

同时维护推荐资料和模板。Key 只放请求头，保留稳定服务 ID，并复用现有保存、冲突检测和连接测试流程。
