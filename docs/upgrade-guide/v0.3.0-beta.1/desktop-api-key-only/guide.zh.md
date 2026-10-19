---
kind: upgrade-guide
description: Desktop 账号登录替换为仅使用 API Key 的引导和模型访问。
---
# Desktop 使用 API Key

[English](guide.md) | 中文

## 变更

发行版 Desktop profile 停用 DeepSeek 账号登录、账号设置、账号控制器和账号模型路由。欢迎窗口提供“添加 API Key”或“稍后配置”。任一提供方已配置 API Key 时跳过欢迎窗口。CLI profile 保留账号能力。

现有 profile patch、凭据、会话和工作区保留在磁盘上。本地启动 token 和会话 cookie 鉴权保持启用。

## 迁移

1. 使用 `pnpm run build` 构建更新后的仓库，再以 `pnpm run start:desktop` 重启 Desktop。正在运行的 Electron 进程在重启前仍使用已加载的主进程。
2. 如果此前只使用账号凭据，请通过 Welcome 或模型设置添加提供方 API Key。现有提供方密钥继续可用。“稍后配置”打开工作区，不写入密钥或完成标记。
3. 确认账号登录入口和账号设置已消失。已配置提供方密钥时，下次启动直接打开工作区；未配置时，Welcome 提供 API Key 设置。无需手动删除凭据或迁移 profile。
