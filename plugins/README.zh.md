---
description: "在当前源码仓库中安装并启动经过检查的本地插件清单。"
kind: "reference"
---

# 本地插件清单

[English](README.md) | 中文

## 概要

[installation.json](installation.json) 为 DSH `0.2.1-alpha.4` 选择了 18 个插件安装包。原始安装包保留在当前目录；[compatible](compatible/) 包含 15 个声明精确运行版本和 DSH peer 版本的副本。副本仅修改 `package.json`，不授予版本豁免。包内文档描述其原始发布版本。

## 目录

- [安装和启动](#install-and-launch)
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

<a id="verification-and-limitations"></a>
## 验证和限制

执行 `pnpm run build` 并安装插件后，运行：

```powershell
node --test plugins/compatibility.test.mjs
```

检查覆盖 18 个已安装版本、安装包哈希、bundle 选用、无需豁免的兼容性，以及使用构建产物包解析器的 Host 导入。检查要求本地 Web 配置已安装，不会修改其配置。

安装、Host 加载和页面导航不能验证模型任务、第三方 API 或全部插件业务流程。请在运行中的应用里配置模型凭据和外部连接器。不要将凭据和 `.dsh-local` 提交到 Git。
