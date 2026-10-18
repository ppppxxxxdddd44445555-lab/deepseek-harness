---
description: "用隔离固定数据运行现有 ERP、选品和 Listing 页面，并检查模拟更新的计数和日志。"
kind: "reference"
---

# 共用商品开发配置

[English](README.md) | 中文

## 概述

此配置将[固定测试数据](products.json)加载到一个 Host 拥有的内存源。现有 ERP 商品页面和 `data_query` 读取同一个商品拥有者，页面打开或关闭不会创建或销毁它。配置生成在 `.artifacts/data-interconnect/home`，不修改 `.dsh-local` 或已安装桌面实例配置。全部覆盖范围和待接适配器见[插件盘点](inventory/README.zh.md)。

## 目录

- [运行](#run)
- [数据与归属](#data-and-ownership)
- [读取与更新](#read-and-update)
- [验证证据](#verification-evidence)
- [限制](#limits)

<a id="run"></a>
## 运行

使用仓库支持的 Node 版本和最新 `pnpm run build` 产物。在仓库根目录构建共用组合包和现有选品客户端：

```powershell
node plugins/data-access/build.mjs
node plugins/selection-agent/build.mjs
```

恢复的 ERP 维护源码使用其声明的构建依赖。可在 `plugins/erp` 安装依赖，或通过 `DSH_PLUGIN_DEPENDENCIES` 提供已有依赖根目录，用当前平台的路径分隔符分开。构建从该目录运行：

```powershell
Push-Location plugins/erp
node scripts/build.mjs
Pop-Location
```

在当前终端启动隔离组合，或执行实际浏览器检查并在结束后停止测试进程：

```powershell
.\plugins\data-access\development\run.ps1
.\plugins\data-access\development\run.ps1 -Verify
```

脚本只准备自己的私有配置，设置 `DSH_DATA_DEVELOPMENT=1`，通过正常的已构建 `dsh web` CLI 和页内目录选择器启动。端口 `0` 由操作系统分配，也可用 `-Port` 指定。退出时恢复调用者环境变量。不要同时启动另一个使用相同开发 home 的进程。`-Verify` 默认使用已安装 Chrome，`DSH_PLATFORM_BROWSER_CHANNEL` 可选择其他 Playwright 浏览器通道。

在界面选择 TEST DATA 工作区，在目标插件内创建对话。离线脚本模型通过真实 Agent、工具和 Session 路径执行 `TEST_QUERY` 后面的查询。它是受控模型替代，不代表验证了真实模型的 Skill 选择或推理能力：

```text
TEST_QUERY {"action":"get","dataset":"product","purpose":"Read the material needed by this task","fields":["name","material"],"target":{"id":"test-flask"}}
```

<a id="data-and-ownership"></a>
## 数据与归属

默认组合包补丁不登记样例提供方。开发激活须同时满足三项：配置条目明确设置 `enabled: true`、`DSH_DATA_DEVELOPMENT` 为 `1`、`NODE_ENV` 不是 `production`。明确配置的样例路径须包含 `testData: true`。生产组合包不包含开发目录和样例文件。样例通过 TEST 名称/ID、数据集说明和 `DEVELOPMENT_TEST_DATA` 来源依据标识，ERP 页面另显示测试数据提示。

每次重启重新加载固定文件，丢弃内存中的商品修改、修订历史、查询缓存、任务默认范围、核验记录和采集日志。同一 Host 运行期间，关闭、重新打开页面会保留这些数据。原生 Session 历史及其他插件的结果存储保持原有持久化，因此历史测试工具结果可能比已重置的数据源保留更久。不导入或重新归属正式记录。

内部商品 ID 在编辑后保持稳定，不要求平台 ID。平台观测有独立 ID、平台/站点/店铺范围及币种，只有显式 `productId` 才建立商品配对，null 保持未配对。名称相同不会建立关联，也不会合并库存和价格。页面修改经过现有 ERP 业务校验。共用源只接纳已登记的基础属性，ERP 备注和事件留在自己的开发内存中，AI 成果仍归原生成果存储。

Host 校验当前 Session 是所配置开发工作区的直接成员。任务默认范围固定为 Amazon/US/test-amazon，与浏览器导航无关。提供的配置未授权 TikTok 或其他店铺。这是开发策略，不是提案中的通用持久任务范围服务。不依据当前平台猜测旧记录归属。

<a id="read-and-update"></a>
## 读取与更新

`data_query` 与已认证 Client 适配器使用同一查询服务。共用 Client 服务为 `localData`，提供 `query(sessionId, request, signal)`、`capabilities(signal)` 和 `openProducts(signal)`。这些方法不会注入商品事实或发送模型提示词。界面导航配置只选择商品面板，不授予数据访问权。Listing 界面引用的商品资料是带版本的任务快照，后续商品页修改需要重新选择才能替换该快照。

已有资料查询不采集、不写入、不同步、不调度。获准读取在配置的 TTL 和当前源版本内复用投影，商品修改同步使其失效。每次查询重新检查权限、范围及字段。缺失值保留 missing 状态，不补零或空字符串。历史修订在配置的每条记录保留数量内可读取。当前查询的完整、部分、错误结果，以及过期和冲突字段，保留原有协议区分。

显式启用的 `data_refresh` 工具和开发 RPC 只模拟平台商品观测核验。兼容的在途请求共用一次采集，稍晚到达的兼容请求复用已满足其时效要求的成功核验并返回 `current`。更严格的时效要求、不同拥有者权限、字段或店铺范围不能复用不兼容请求。Listing 属性不接受统计周期，周期指标采集尚未实现。取消只影响对应消费者，没有消费者后才取消共用采集。超时停止消费者交付，卸载仍等待实际采集操作结束。

`updated` 表示模拟响应已校验并提交，`current` 表示已有核验满足要求。`UPDATE_FAILED`、`TIMEOUT`、`CANCELLED`、权限和参数错误，与查询字段过期分别表示。更新失败保留原数据。同一身份、范围和单位下，仅可信且较新的内容修改时间才能替换字段；时间不可靠或同时间异值时保留现值及冲突依据。读取和核验时间不充当内容修改时间。

开发提供方配置拥有 `seedPath`、`workspacePath`、`defaultScope`、`allowedScopes`、`allowedFields`、`cacheTtlMs`、`maxRefreshes`、`maxHistory`、`refreshTimeoutMs` 和 `simulatedDelayMs`。生成的夹具明确提供路径和授权。`maxHistory` 限制每条记录历史、更新日志事件和核验记录数量。查询资源上限仍由[主组合包](../README.zh.md)负责。

<a id="verification-evidence"></a>
## 验证证据

真实浏览器测试生成 `.artifacts/data-interconnect/browser-evidence.json` 及现有 ERP、选品和 Listing 页面截图，检查页面/Agent 字段一致、页面卸载后修改失效重读、平台/店铺/字段拒绝、缺失字段、原生商品入口和 Listing 引用。它比较 20 次已有读取与 20 次刷新请求前后的采集计数及有限日志。单元测试通过不能代替这些界面结果，离线模型也不验证商业模型的判断。

分别执行定向行为测试及无密钥原生 Session 回放：

```powershell
node --import tsx/esm --test plugins/data-access/test/*.test.mjs
node --test plugins/data-access/test/package.built.mjs
pnpm run test:snapshot snapshots/session/headless.snapshot.ts -t local-data-query
```

回放使用同一个内存拥有者、严格服务和真实工具适配器，日志区分选定事实、缺失字段、被禁止成本及伪造身份。市场分析与 Listing 成果适配器校验当前工作区成员关系，仅使用已完成原生成果，保留原始请求/站点；在明确跨任务平台关联前，限调用 Session 内读取，不读取聊天正文，也不将生成结论写成商品事实。

<a id="limits"></a>
## 限制

没有 MySQL 表结构、真实或付费连接器、正式安装、数据库迁移或持久更新队列。样例采集器只重新核验固定观测，开发 ERP 适配器不可执行平台同步。候选入库、更广的拥有者适配、素材商品关联、记忆提取模式开关、通用跨账号授权及持久任务范围恢复，仍按盘点清单待接。现有插件工具保持自己的行为和权限，本包不会悄悄替换全部旧 bootstrap 或管理操作。
