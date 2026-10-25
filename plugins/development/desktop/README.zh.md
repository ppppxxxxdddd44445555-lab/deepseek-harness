---
description: "使用仓库源码运行隔离的 OLDA AI Windows 桌面开发版，构建、刷新和备份测试数据。"
kind: "reference"
---

# OLDA AI 桌面开发版

[English](README.md) | 中文

## 运行与更新

源码仓库为 `F:/OLDA-10.20/deepseek-harness-main`，开发分支为 `feature/olda-custom`。桌面快捷方式“OLDA AI 开发版”调用本目录的 `run.ps1`，运行原生 Electron 客户端。它不是安装包；保留仓库及其依赖目录。

在仓库根目录运行以下命令，也可直接双击桌面快捷方式启动：

```powershell
.\plugins\development\desktop\run.ps1
.\plugins\development\desktop\run.ps1 -Action Plugins
.\plugins\development\desktop\run.ps1 -Action Refresh
.\plugins\development\desktop\run.ps1 -Action Build
.\plugins\development\desktop\run.ps1 -Action Restart
```

`Plugins` 构建当前内置清单中的全部源码业务插件，并验证解析路径。仅改 Client 时，构建后执行 `Refresh`；修改 Host、插件配置、依赖或服务时，构建后执行 `Restart`。框架、桌面主进程或 preload 修改使用 `Build`，它包含完整构建和 `build:check`。退出确认中如有任务提示，先处理确认再重启；脚本不会强杀实例。不要同时从其他对话重建或重启同一实例。

开发版调试端口仅监听本机，主进程为 `19339`，页面为 `19332`。第一次运行及关闭后的再次启动会重建私有运行目录；已经运行时双击快捷方式只聚焦窗口。启动前先构建新克隆的源码；此入口不会悄悄替换成 npm 下载的软件。

## 源码与归档清单

[内置清单](../../builtin-web.json)决定插件来源。完整源码通过工作区依赖加载；保留的旧归档用于对照和回退。运行时实际路径记录在 `.artifacts/desktop-dev/sources.json`，启动前核对源码目录，发现旧归档替代时失败。

| 状态 | 插件与维护位置 |
|---|---|
| 源码构建 | 广告 `plugins/amazon-ads-workbench`；Listing `plugins/listing-agent`；市场分析 `plugins/market-analysis`；选品 `plugins/selection-agent` |
| 源码构建 | 邮件 `plugins/mail`；平台工作台 `plugins/platform-workbench`；达人合作 `plugins/creator-workbench`；业务技能 `plugins/business-skills` |
| 源码构建 | ERP `plugins/erp`；内容工作室 `plugins/content-studio`；共享数据查询 `plugins/data-access` |
| 恢复 Host / 保留 Client | MCP 管理器 `plugins/mcp-manager`；Host 源码从固定归档的 source map 恢复，编译后的 Client 逐字节保留 |
| 暂留归档 | 案例、免费研究、全局指令、项目中心、提示词优化、技能管理、团队、自动化及路由等其余归档项：尚未找到可完整重建的对应源码，不自动解包冒充完整源码 |

`index.js`、`client.js` 等手写 JavaScript 本身可以是维护源码；并非所有插件都有 `src/`。市场分析保留旧归档中的固定类目数据集，界面和逻辑从 `src/` 构建。未来正式打包也使用同一内置清单，避免测试源码与交付插件来源再次分离；打包仍需另行指令。

## 配置、数据与恢复

### 共享模拟数据

当前开发实例通过桌面版原生插件管理 CLI 安装并选中了 `@local/dsh-data-access` 和 `@local/dsh-shared-mock-data`，两者链接到本仓库工作区源码；公共查询层已纳入内置清单，共享模拟插件仅供开发使用。`Build` 和 `Plugins` 都会重新构建公共查询层；修改 `plugins/shared-mock-data/data.json` 的固定样例后重启开发版生效。界面入口是“更多功能 → 共享模拟数据”。[模拟层说明](../../shared-mock-data/README.zh.md)维护覆盖范围和重置行为。

模拟模式只写开发实例及其独立模拟域，不接入真实 ERP 或平台接口。Listing 商品库、ERP 商品列表、广告、达人合作与内容工作室读取共享商品编号；未模拟的采购、物流、邮箱等功能仍可能显示空数据。重启恢复固定样例，业务流程记录、会话和设置不随模拟拥有者一起清空。停用时先在开发版插件管理中停用共享模拟插件；不要将这份测试配置复制到日常客户端。启用前的离线备份位于 `.artifacts/desktop-dev-backups/20261020-212516-232`。

开发 home、业务数据库和设置位于 `.artifacts/desktop-dev/home`，Electron 状态位于 `.artifacts/desktop-dev/electron`。私有运行目录、日志和来源清单也在 `.artifacts/desktop-dev`。它们被 Git 忽略，不复制旧 `.olda-desktop`、`.dsh-local` 或已安装 DeepSeek Harness 的账号、凭据、数据库和设置。

数据格式变化前，先停止开发版并执行离线备份：

```powershell
.\plugins\development\desktop\run.ps1 -Action Stop
.\plugins\development\desktop\run.ps1 -Action Backup
```

备份保存在 `.artifacts/desktop-dev-backups/<时间戳>/`。恢复时先停止开发版，保留当前数据的另一份备份，再将所选备份的 `home`、`electron` 成对恢复到测试目录，并切回与其格式兼容的源码后启动。备份可能包含测试凭据，不提交或推送。运行中的数据库不复制；备份命令发现实例仍在运行时拒绝执行。

Git 回退只恢复源码，不恢复数据库或设置。涉及持久化格式变化，提交说明必须记录备份、兼容范围和恢复步骤；不能把 `git revert` 描述为数据回滚。

## 本地提交与交付

每项独立修改先核对 `git status` 和差异，运行受影响验证，再只暂存属于该项的文件并提交；不得混入未完成或其他对话的工作。不自动推送。本地基准标记为 `checkpoint/desktop-dev-20261020`。

当前阶段以真实桌面窗口功能测试为准；测试通过不等于真实店铺、模型服务或跨机器安装已经验收。用户确认测试完成并明确要求后再打包；上传、创建 Release 和发布各需独立指令。

## ERP 源码开发

ERP 已核对完整业务源码及归档的共享模拟入口，开发版通过插件管理 CLI 将 `@local/dsh-erp` 链接到 `plugins/erp`。内置清单也从该工作区加载 ERP；开发版的 Build、Plugins、Start 会构建 ERP 源码。刷新 Client 修改即可生效，Host 修改需要重启开发版。

本轮不修改持久化格式。恢复数据前先停止开发版，并将冷备份中的 home、electron 成对恢复；重启会清空内存模拟业务，因此另存的会话 JSON 仅供查阅，不自动导入。

冷备份排除可重建的 node_modules 和目录链接，完整保存其他实际数据；backup.json 记录跳过项及完成时间。恢复后用桌面插件管理 CLI 重建依赖链接。没有 backup.json 的备份视为未完成。
