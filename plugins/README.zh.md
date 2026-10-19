---
description: "在当前源码仓库中安装并启动经过检查的本地插件清单。"
kind: "reference"
---

# 本地插件清单

[English](README.md) | 中文

## 概要

[installation.json](installation.json) 为 DSH `0.2.1-alpha.4` 选择了 19 个插件安装包。原始安装包与[兼容副本](compatible/) 保持可用，供回退使用。清单选定的前端补丁包由[外观源码](olda-skin/README.zh.md)基于固定压缩包构建，保留 Host 代码与配置。兼容声明位于 `package.json` 中，不授予版本豁免。包内文档描述其原始发布版本。

[product-metadata.json](product-metadata.json) 固定提示词优化助手、多智能体协作和内容工作室的展示元数据输入。运行 `node plugins/scripts/repack-product-metadata.mjs` 重新打包并更新相应清单项；[product-metadata-packages.json](product-metadata-packages.json) 记录哈希及完整的元数据文件清单。Host、Client、配置、版权与许可证文件的字节保持不变。`node --test plugins/product-metadata.test.mjs` 验证文件保留及确定性输出。

OLDA AI 品牌、暖色对话首页与统一业务页面样式属于应用默认实现。[旧外观包](olda-skin/README.zh.md)仅保留无效果的兼容入口。执行 [build.ps1](build.ps1) 可以构建应用与维护中的插件前端。

## 目录

- [安装和启动](#install-and-launch)
- [管理开发实例](#managing-the-development-instance)
- [验证和限制](#verification-and-limitations)

<a id="install-and-launch"></a>
## 安装和启动

[内置 Web 清单](builtin-web.json)通过应用依赖提供当前业务插件。执行 `pnpm install --frozen-lockfile`、`pnpm run build`，再执行 `pnpm run start:web --no-open`，无需安装插件。`pnpm run start:olda --no-open` 在 `.dsh-local` 下使用相同的应用默认组合；已有配置参见[升级指南](../docs/upgrade-guide/v0.2.1-alpha.4/builtin-web-plugins/guide.zh.md)。下方安装器和 `setup:olda` 是显式的旧清单修复工具，可能安装旧版本。

安装依赖并构建源码后，在仓库根目录的 PowerShell 中执行：

```powershell
.\plugins\install.ps1
.\plugins\start.ps1 --no-open
```

安装脚本核对安装包的 SHA256 和源码版本，再通过 `dsh plugin --profile web add` 安装并选用清单中的插件。非零退出码会中止安装。启动脚本使用 `dsh web`，并输出本地浏览器地址。

两个脚本均使用仓库中的 `.dsh-local` 作为 `DSH_HOME`，退出时恢复调用者的环境。这个独立 Web 配置存放本机会话、凭据和运行数据，其 `.gitignore` 将整个运行目录排除在提交之外。普通 `pnpm start:web` 使用调用者的 home。可在此配置的插件页面启用或停用应用自带插件；需要保留数据时保留该运行目录。

内置的[平台工作台](platform-workbench/README.zh.md)提供 Amazon/TikTok Shop 导航，同时保留现有插件页面。它属于应用默认组合，不属于旧版 `installation.json`。浏览器自动化可用 `dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml` 选择页内目录选择器，不修改保存的配置。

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

检查覆盖 19 个已安装版本、安装包哈希、bundle 选用、无需豁免的兼容性，以及使用构建产物包解析器的 Host 导入。检查要求本地 Web 配置已安装，不会修改其配置。

安装、Host 加载和页面导航不能验证模型任务、第三方 API 或全部插件业务流程。请在运行中的应用里配置模型凭据和外部连接器。不要将凭据和 `.dsh-local` 提交到 Git。

广告工作台 0.1.11 兼容包另包含范围设置、表头配置、模板、预览与CSV/ZIP导出，并保留右上角唯一AI入口。
