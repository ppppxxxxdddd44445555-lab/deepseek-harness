---
kind: upgrade-guide
description: "未签名 Windows 测试打包忽略发布配置，不包含更新服务。"
---

# 无需更新服务的本地 Windows 测试安装包

[English](guide.md) | 中文

## 变更

`pnpm run package:desktop:win:x64:unsigned` 不再读取 `.env.windows` 或机器 preset，使用 `com.deepseek.harness`，不包含自动更新和强制更新元数据。通过这些文件配置应用 ID 或更新策略的现有未签名打包任务将改用本地测试默认值。签名构建保留发布配置。

## 迁移

1. 手动安装的本地测试构建使用未签名命令，不依赖安装包中的 preset 值或更新服务。
2. 运行 `pnpm run package:desktop:win:x64:unsigned --check`，无需发布凭据即可校验 Windows 构建工具。
3. 签名分发按[打包指南](../../../../apps/desktop/packaging/README.zh.md)配置签名打包流程，并单独在干净的 Windows x64 电脑上验证安装和首次启动。
