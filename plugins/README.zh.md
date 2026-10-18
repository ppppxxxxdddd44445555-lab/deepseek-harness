---
description: "在当前源码仓库中安装并启动经过检查的本地插件清单。"
kind: "reference"
---

# 本地插件清单

[English](README.md) | 中文

## 概要

[installation.json](installation.json) 为 DSH `0.2.1-alpha.4` 选择了 18 个插件安装包。原始安装包保留在当前目录；[compatible](compatible/) 包含 15 个声明精确运行版本和 DSH peer 版本的副本。兼容声明位于 `package.json` 中，不授予版本豁免。包内文档描述其原始发布版本。

[OLDA AI 首页皮肤](olda-skin/README.zh.md) 提供暖色对话首页与品牌图形。执行 [build.ps1](build.ps1) 可以构建浏览器标题为 OLDA AI 的本地版本。

## 目录

- [安装和启动](#install-and-launch)
- [管理开发实例](#managing-the-development-instance)
- [验证和限制](#verification-and-limitations)

<a id="install-and-launch"></a>
## 安装和启动

安装依赖并构建源码后，在仓库根目录的 PowerShell 中执行：

```powershell
.\plugins\install.ps1
.\plugins\start.ps1 --no-open
```

安装脚本核对安装包的 SHA256 和源码版本，再通过 `dsh plugin --profile web add` 安装并选用清单中的插件。非零退出码会中止安装。启动脚本使用 `dsh web`，并输出本地浏览器地址。

两个脚本均使用仓库中的 `.dsh-local` 作为 `DSH_HOME`，退出时恢复调用者的环境。这个独立 Web 配置存放本机会话、凭据和运行数据，其 `.gitignore` 将整个运行目录排除在提交之外。普通 `pnpm start:web` 使用调用者的 home。可在此配置的插件页面移除单个插件；需要保留数据时保留该运行目录。

可选的[平台工作台](platform-workbench/README.zh.md)提供 Amazon/TikTok Shop 导航，同时保留现有插件页面。它不属于 `installation.json`，需要单独安装到同一配置。浏览器自动化可用 `dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml` 选择页内目录选择器，不修改保存的配置。

新增 Amazon、TikTok Shop 或共享业务插件时，先阅读[平台插件开发说明](platform-workbench/development/README.zh.md)，再确定导航、会话归属、业务数据范围和店铺操作。

<a id="managing-the-development-instance"></a>
## 管理开发实例

[dev.ps1](dev.ps1) 在后台启动、停止和查询隔离实例：

```powershell
.\plugins\dev.ps1 Start
.\plugins\dev.ps1 Status
.\plugins\dev.ps1 Stop
```

Start 在后台启动实例；实例已在运行时直接报告，不会启动第二个实例（默认端口 3210）。Status 显示记录的 PID、端口和 URL。Stop 只停止本实例的进程树。

Start 在记录的实例已运行、或端口被其他进程占用时拒绝启动；可用 `-Port <n>` 指定其他端口。脚本把 PID、端口和 URL 记录到 `.dsh-local\dev-server.json`，进程输出写入 `.dsh-local\dev-server.log`。输出的 URL 携带本次启动的进程令牌；每次 Start 都会签发新令牌并使旧令牌失效。除 `DSH_HOME` 外，Start 还会把 `OLDAAI_DATA_DIR` 覆盖为 `.dsh-local\oldaai-data`，避免 `@oldaai/dsh-content-studio` 继承属于已安装实例的机器级目录。

插件代码通过安装到配置中的安装包进入实例。重新构建插件安装包后，重新安装清单并重启：

```powershell
.\plugins\dev.ps1 Stop
.\plugins\install.ps1
.\plugins\dev.ps1 Start
```

<a id="verification-and-limitations"></a>
## 验证和限制

执行 `pnpm run build` 并安装插件后，运行：

```powershell
node --test plugins/compatibility.test.mjs
```

检查覆盖 18 个已安装版本、安装包哈希、bundle 选用、无需豁免的兼容性，以及使用构建产物包解析器的 Host 导入。检查要求本地 Web 配置已安装，不会修改其配置。

安装、Host 加载和页面导航不能验证模型任务、第三方 API 或全部插件业务流程。请在运行中的应用里配置模型凭据和外部连接器。不要将凭据和 `.dsh-local` 提交到 Git。

广告工作台 0.1.11 兼容包另包含范围设置、表头配置、模板、预览与CSV/ZIP导出，并保留右上角唯一AI入口。
