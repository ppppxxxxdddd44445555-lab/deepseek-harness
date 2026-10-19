---
name: linkfox-sellersprite-traffic-keyword
description: 卖家精灵 ASIN 流量词。通过 SellerSprite MCP 获取真实数据，保留原采集范围、字段含义和缺失值；用于关键词挖掘主流程或用户显式的数据查询。
---

# 卖家精灵 ASIN 流量词

目录名沿用原内部引用；数据连接由目标平台管理。先读 `../../references/mcp-runtime.md` 及 `references/api.md`。

不得执行旧账号检查、充值引导或 HTTP 网关脚本。

1. 确认用户参数、站点、ASIN、时间和采样条件；沿用主流程给出的默认值。
2. 从宿主当前工具列表按供应商和真实 input schema 绑定 `traffic_keyword`。不硬编码宿主前缀，认证只由 MCP 连接管理。
3. 按 `references/api.md` 核验能力和参数；未覆盖条件明确暂停受影响步骤，不换口径。未执行查询前不得声称已取得数据。
4. 宿主调用真实 MCP，核验 isError、业务状态、页码/总数和时间范围。把原始结果保存到平台提供的会话目录；只有已确认成功的记录进入规范化。
5. 按根目录 `scripts/mcp_adapter.py` 的内部输入约定提交 kind=`traffic` 的原始业务行。该脚本只处理本地文件，不能调用 MCP，也不管理密钥。原外层结构必须先据真实响应解析，不能猜 data 嵌套。
6. 原始值、来源、单位和缺口保留；最终 Excel 表头不随接口变化。按主流程继续，或交付本次实际结果和摘要。

原字段完整对照：`references/legacy-fields.md`。它不赋予供应商未声明的能力。
