---
description: "按实际源码区分本地插件的数据拥有者、浏览器状态、标识差异与接入进度。"
kind: "reference"
---

# 本地业务插件数据盘点

[English](README.md) | 中文

## 概述

范围是安装清单的 18 项，加上实际配置中的 ERP 和平台工作台。下表依据清单选中安装包、维护源码及现用配置元数据进行静态盘点，不表示已在正式实例启用。共用查询基础设施 `data-access` 不另算业务插件。商品库、选品、Listing 的模拟运行证据与未完成项目见[开发说明](../README.zh.md)。

## 目录

- [拥有者与接入范围](#owners-and-integration)
- [标识和范围差异](#identity-differences)

<a id="owners-and-integration"></a>
## 拥有者与接入范围

| 插件 | 来源、存储与读取依据 | 当前接入范围或缺口 |
|---|---|---|
| ERP / `@local/dsh-erp` | ERP 全部维护源码位于 `plugins/erp`；业务、平台缓存、设置和图片各有原生存储；入口为 `read/mutate/sync/media`。 | 现有 ERP 商品页使用共用模拟基础资料；宽泛 read 不作为 Agent 商品接口。 |
| Selection / `@local/dsh-selection-agent` | `src/service.js` 的 `selection_agent` 保存候选与偏好，聊天归原生 Session；浏览器另存列布局和草稿状态。 | 原生 Agent 使用 data_query，商品入口使用 localData；候选查重和入库仍未接入。 |
| Listing / `@local/dsh-listing-agent` | `lib/host.js` 的 `listing_agent` 保存任务、文案版本；Session 投影保留原生成果；所选商品是任务快照。 | 浏览器使用共用商品查询；listing_result 只在调用 Session 内读取已完成保存文案，不在读取时触发状态写入；跨任务平台关联待接。 |
| Market / `@local/dsh-market-analysis` | `src/report-projection.cjs` 从原生事件投影报告；关注市场和任务索引仍在浏览器。 | market_report 仅在调用 Session 内提供已完成报告的选定字段、原始请求及覆盖限制，跨任务平台关联待接；原生 Agent 可使用 data_query，不共享聊天正文。 |
| Platforms / `@local/dsh-platform-workbench` | Host 配置 GET、`src/client.js`；平台选择是窗口 session storage，首页聊天由原生面板归属。 | 沿用导航；开发 Host 独立固定 Amazon/US/test-amazon，不读取页签授权；尚未实现通用持久任务范围服务。 |
| Ads / `@local/dsh-amazon-ads-workbench` | `plugins/amazon-ads-workbench`：演示存储、按范围 query/draft 工具及临时模型侧聊；未验证真实 Ads API。 | 待接商品配对和临时侧聊；us 等演示店铺 ID 不是共用店铺授权；本批未改广告运行代码。 |
| Studio / `@oldaai/dsh-content-studio` | `src/storage.mjs` 的独立 SQLite/文件保存 assetProducts、素材、任务和视频；bootstrap 为宽泛状态。 | 待接稳定商品引用及素材/成果选定读取；不导入原型页面状态，模拟配置不启用生成接口。 |
| Cases / `@local/dsh-case-center` | `index.js` 的 local_case_center 与 caseCenter 拥有者保存模板、版本与运行；未保存草稿另在 localStorage。 | 待接选定模板/结果适配；模板指令不是商品事实，不自动注入。 |
| Research / `@local/dsh-free-research` | `lib/router.js` 通过 research_search/fetch 调用外部提供方，research_status 为原有能力。 | 真实采集适配待接；模拟更新已统一协调；发现已有资料不会调用研究工具。 |
| Instructions / `@local/dsh-global-instructions` | 偏好归 Settings，记忆归独立后端；pre-step 可检索，automatic-memory.js 有自动记忆提升路径。 | 指令/记忆与事实分开；data-access 不注入业务记录或新记忆；提案中的提取模式开关本批尚未实现。 |
| Projects / `@local/dsh-project-center` | local_project_center 与项目文档/文件；project_workspace 分派；已有项目/工作区映射。 | 待按原映射接入选定文档/结果；不猜测 projectId 等于 WorkspaceId。 |
| Router / `ecommerce-agent-router` | src/dsh-plugin.mjs 工具；src/state-store.mjs 按 projectId 保存文件；打标和规划属于操作。 | 待以明确项目映射提供被动摘要；查询不能运行规划或打标。 |
| Teams / `@nanmicoder/dsh-agent-teams` | lib/state.js 文件状态保存任务、成员、邮箱和成果；agent_teams_status 可能调用 scheduler.kickTeam。 | 待接被动且鉴权的状态/结果读取；发现时不调用该 status 工具；保留角色工具限制。 |
| Teams / `@orld/dsh-agent-team` | 原生存储管理器和委派 Session；catalog/history/detail，另有角色与能力快照。 | 待按参与者范围接运行成果；查询不委派任务或暴露角色指令。 |
| Automation / `@orld/dsh-automation` | 原生自动化管理器提供 catalog/history 与显式 run/save；编辑草稿另有 sessionStorage 恢复。 | 待按既有执行范围接被动计划/运行摘要；本批不启动计划。 |
| Legacy library / `@local/dsh-product-library` | installation.json 中的旧安装包；核查的现用配置未安装它；自有 product_library 与 Amazon 导入。 | 不作为安装前提；当前商品页为 ERP，不自动迁移旧 ID。 |
| Skills / `@local/dsh-skill-manager` | 托管 Skill 注册表与设置；projects/catalog/detail。 | 沿用原生 Skill 加载和各 Skill 信息需求，不虚构业务事实集。 |
| Optimizer / `@local/dsh-prompt-optimizer` | optimize_prompt、临时模型 Session 与取消 RPC；没有持久事实目录。 | 操作型能力，不自动查询业务资料或转发完整历史。 |
| MCP / `@orld/dsh-mcp-manager` | Settings/Credentials 管理器；catalog 与 Session 选择；select 会改变启用集合。 | 配置型职责，保留原生连接选择；凭据、请求头及环境变量值不进入共享事实。 |
| Skin / `@olda/dsh-skin` | Host 无业务实现；Client 提供外观及布局。 | 无需业务数据适配，不提供商品或报告上下文。 |

<a id="identity-differences"></a>
## 标识和范围差异

ERP 内部 id/SKU、平台商品 ID/店铺配对、选品候选 id/itemId、Listing 任务商品 id 和工作室 assetProducts id 原本分别维护。共用模拟源将内部商品与平台观测分开，以显式 productId 关联；名称相同不建立配对，平台价格与库存不合并。品牌、素材和旧任务的关联仍由原拥有者负责；未接入项不推断旧记录归属。

Host WorkspaceId 不等于项目路径、项目 id、前端 workspaceId 字段或浏览器平台分区。Listing 旧任务仍保留原来的工作目录键；新商品读取使用 Host 的当前 Session 成员关系。模拟源固定开发任务的默认范围，并不代表全体插件已具备持久任务范围服务。统计周期指标集、真实采集和正式数据库均尚未接入。
