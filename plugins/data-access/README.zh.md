---
description: "配置和扩展本地 DeepSeek Harness 插件按任务查询已保存资料的能力，涵盖字段选择、权限、提供方归属及失败处理。"
kind: "package-bundle"
---

# @local/dsh-data-access

[English](README.md) | 中文

## 概述

Agent 可以发现可用的已保存数据集，并读取当前任务所需的字段。各数据拥有者决定调用方允许使用哪些记录、字段、过滤条件及范围。本地插件包适用于 DeepSeek Harness `0.2.1-alpha.4`。默认组合没有业务提供方；显式启用的[开发配置](development/README.zh.md)将同一个模拟拥有者接入现有 ERP 商品页、原生选品 Agent 和 Listing 界面。尚未连接正式数据库或外部接口。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步阅读](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

新建 Web/Desktop 业务配置包含本只读服务。已有配置保留其插件组合，缺少时通过插件管理启用 `@local/dsh-data-access`。默认应用保护允许 `data_query`，自定义策略覆盖层必须保留此工具名。发现操作只返回已注册且已授权的提供方，结果可以为空；启用服务不会导入模拟数据、采集数据或授予新的数据集权限。

插件包包含 Host 查询服务、已认证 Web 读取适配器，以及不带页面、不自动加载数据的共用 Client 服务。[补丁](cordis.patch.yml)挂载查询与 Web 适配条目。查询需要 `tools` 和 `workspaceRegistry`，Web 适配另需 `connection`。Client 为消费者提供 `localData`。开发配置验证了实际激活和页面行为，不修改现用配置。

### 验证本地源码

在仓库根目录使用已有的 Node 依赖运行以下命令。类型检查使用仓库项目引用，需要相应的最新声明输出；源码路径映射和严格编译选项均保留。

```sh
node plugins/data-access/build.mjs
node node_modules/typescript/bin/tsc -p plugins/data-access/tsconfig.json
node --import tsx/esm --test plugins/data-access/test/*.test.mjs
```

构建会检查从 `src/` 扫描得到的模块，改写本地 TypeScript 导入扩展名，将 JavaScript 和公共类型声明输出到本包的 `lib/`。构建使用仓库现有的 TypeScript，不安装依赖。这些开发命令需要源码仓库；构建后的运行入口不需要 TypeScript 或 tsx。

### 读取所需资料

`data_query` 工具接受 `discover`、`search` 和 `get`。发现操作只返回获准能力。搜索必须提供限定文本或已登记的过滤条件，支持 `page.limit` 和 `page.cursor`。已知引用可以直接读取。搜索和读取必须提供简短用途及明确字段；各 Skill 自行选择字段，未明确时由 Agent 按任务判断。

以下是请求示例，不表示已连接数据集，也不是商品记录：

```json
{
  "action": "get",
  "dataset": "product",
  "purpose": "Read product material for this task.",
  "fields": ["material"],
  "target": { "id": "known-product" }
}
```

没有登记提供方时，指定数据集的发现和读取返回 `UNAVAILABLE`；未指定数据集的发现返回空能力列表。当前会话没有可信工作区归属时返回 `SCOPE_REQUIRED`。Host 从实际 Agent Session 和已验证的工作区成员关系取得身份。调用方自行传入身份字段属于无效请求。用途说明或平台选择均不能授予访问权限。

结果区分完整、部分和错误。缺失、过期及存在争议的值保留明确字段状态。结果只包含请求字段、所选版本及必要来源依据。隐藏引用和不存在的引用均返回 `NOT_FOUND`。普通读取不会采集最新数据、修改业务记录或启动任务。

### 资源限制

[Host Config](src/index.ts)拥有全部八项部署限制。默认分页大小不能超过最大值。字节限制针对序列化后的 UTF-8 JSON。

| 配置 | 默认值 | 含义 |
|---|---:|---|
| `defaultPageSize` | 20 | 未指定时的搜索分页大小 |
| `maxPageSize` | 100 | 搜索分页允许的最大记录数 |
| `maxFields` | 32 | 单次选择字段数上限 |
| `maxRequestBytes` | 65536 | 序列化请求字节上限 |
| `maxResultBytes` | 262144 | 序列化成功结果字节上限 |
| `timeoutMs` | 10000 | 查询协作式超时时间 |
| `cursorTtlMs` | 300000 | 分页续接有效时间 |
| `maxCursors` | 256 | 有效分页令牌数上限 |

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>提供方归属与生命周期——点击展开</summary>

Host 提供 `ctx.localDataAccess`。数据拥有者插件注入该服务，在自己的上下文 effect 内登记提供方。提供方声明支持的字段、过滤条件、范围维度和时效检查，从实际调用方解析访问权限，并提供无副作用的搜索和读取操作。访问被拒时返回 null，由查询服务报告 `FORBIDDEN`；不能依赖另一个安装副本中的异常类。字段权限与过滤权限独立；投影还会检查记录可见性，保留范围及指标周期的区别。

登记提供方会返回异步释放函数。拥有者必须等待该函数完成后，才能关闭存储或其他依赖。取消登记会立即移除发现可见性、取消在途读取、使分页续接失效，并等待实际提供方操作结束。Host 先移除工具和服务，再关闭查询拥有者。提供方必须响应或转发取消信号；查询服务不能强制终止进程内代码。

已取消或超时的读取不会补交迟到的业务结果。对于尚未结束的提供方操作，服务会持续跟踪，直到拥有者完成操作。意外提供方失败会产生安全的 `UNAVAILABLE` 结果和固定内部诊断，原始异常文本不会进入模型结果。分页令牌绑定查询、字段、调用方、实际范围和拥有者授权，本身不授予访问权限。

| 源码 | 职责 |
|---|---|
| [Host 入口](src/index.ts)和[工具适配器](src/host.ts) | 配置、真实执行身份、登记及生命周期 |
| [查询服务](src/service.ts) | 拥有者授权、投影、分页续接及在途读取 |
| [提供方类型](src/types.ts)和[JSON 解析器](src/schema.ts) | 调用方声明及严格请求校验 |
| [插件补丁](cordis.patch.yml)和[构建脚本](build.mjs) | 查询/Web 适配条目及仓库内 JavaScript 输出 |

</details>

-----

<a id="further-exploration"></a>
## 进一步阅读

[数据对齐总方案](../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-data-access.zh.md)负责全部插件范围及数据库、采集方向。[查询协议方案](../../.agents/notes/proposed/architecture/2026-10-18-local-plugin-query-protocol.zh.md)负责整体设计。当前提供方及结果声明见[类型文件](src/types.ts)；数据库技术和表结构不属于本包职责。

-----

<a id="model-experience"></a>
## 模型体验

工具登记后，其参数定义进入普通工具装配。插件不会自动注入业务资料或自定义系统指令。[适配器](src/host.ts)将获准的规范结果渲染成 JSON，普通工具结果把模型实际可见的投影保存在 Session 历史中。记录文本始终是资料，不能修改权限或指令。调用只加载选定值及解释所需依据；发现操作列出能力，不返回插件全量快照。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 默认包没有业务提供方。显式启用的开发目录从固定文件提供测试数据，重启后重置内存；生产打包不包含该目录。
- 独立的[共享模拟插件](../shared-mock-data/README.zh.md)可在本地 Web 配置中显式提供模拟资料。`./mock-owner` 导出 `MemoryProducts` 供此组合使用，不会自动启用提供方。模拟验证不能证明真实模型或真实接口行为。
- 浏览器平台导航不是可信的 Host 授权。提供方必须解析所需平台、站点、店铺及任务范围，否则返回明确失败。
- 被动查询服务不采集、不写入。独立开发拥有者负责协调模拟更新、复用核验和处理内容时间冲突；真实采集、持久更新任务和数据库结构仍后置。AI 成果保留原生归属，仅由选定结果适配器暴露。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

无。

</details>
