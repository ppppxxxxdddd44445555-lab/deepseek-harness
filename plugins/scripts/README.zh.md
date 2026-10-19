---
description: "共享 Git 仓库前检查本地依赖输入。"
kind: "reference"
---

# 克隆输入检查

[English](README.md) | 中文

## 概要

在仓库根目录执行 `node plugins/scripts/verify-clone-inputs.mjs`，检查锁文件中的工作区项目、其中的 `file:` 和 `link:` 依赖，以及内置插件压缩包、源码构建入口和旧版压缩包输入。输入必须位于仓库内、实际存在，并且已被 Git 跟踪或可被 Git 收录。命令单独报告未提交条目；可收录文件仍须提交并推送，才能出现在远程克隆中。

## 目录

- [检查与限制](#checks-and-limits)

<a id="checks-and-limits"></a>
## 检查与限制

在其他电脑克隆已完成的版本前，执行 `node plugins/scripts/verify-clone-inputs.mjs --committed`。此模式还会拒绝任何已暂存、未暂存或未跟踪的 Git 条目。它只读取工作区和 Git 状态，不修改索引、配置或插件安装。它不核对远程分支与本地提交是否一致。

执行 `node --test plugins/scripts/verify-clone-inputs.test.mjs` 运行独立的回归检查。每个测试都会创建并移除自己的临时 Git 仓库。

此检查不比较压缩包与插件源码、不验证锁文件是否最新，也不安装依赖、构建应用或验证启动。使用 `node plugins/builtin-web.mjs --check` 检查清单版本、哈希和生成声明，再执行仓库要求的构建与启动检查。账号、凭据、业务数据库和外部服务需要在目标电脑上单独配置。
