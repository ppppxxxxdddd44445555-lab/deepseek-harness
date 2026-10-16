---
kind: upgrade-guide
description: "Web profile 不再装配 DeepSeek 账号登录；Desktop 与 CLI profile 不受影响。"
---

# 移除 Web profile 的账号登录

[English](guide.md) | 中文

## 变更

`dsh --profile web`（`dsh web`）不再装配 DeepSeek 账号登录。在该 profile 中，`deepseek-account`（账号 provider）、`llm-deepseek-account`（`deepseek-account` 模型路由）、`ui-settings-account`（登录弹窗、账号设置板块、账号菜单）与 `account-controller`（`account` Remote namespace）四行均被禁用，因此 Web GUI 启动后没有登录入口、没有账号设置板块、没有赠送额度提示，也没有 Session 能选择 `deepseek-account` provider。Web 部署只能通过 API Key 路由 `deepseek-official` 访问 DeepSeek 模型。`desktop` profile 与各 CLI profile 保留全部四行：桌面端登录、其首次启动引导与账号状态流均不变。

## 迁移

1. 配置 API Key 路由：在模型设置页写入 `llm-deepseek:` 配置段，或为进程提供 `DEEPSEEK_API_KEY`。确认一次消息请求能够完成。
2. 若该安装此前登录过，删除已废弃记录：从 `$DSH_HOME/.credentials.yaml` 移除 `deepseek-account-platform/default` 记录。在账号行被禁用的组合中没有任何 provider 读取该记录；该文件被共用同一 home 的所有产品共享，因此删除它也会让桌面端退出登录，直到其再次登录。
3. 重启 profile 使新组合生效：重启 `dsh web`，确认界面没有登录入口，且模型设置页提供 `deepseek-official`。
4. 若你以 `@deepseek-ai/dsh-base` 加 `@deepseek-ai/dsh-web-app` 自建 profile 且名称不是 `web`，无需任何操作：四行仍会装配。若要在 `web` profile 内重新启用登录，为该 profile 的 `cordis.patch.yml` 中四个行 id 各加一条 `disabled: false` 覆盖。
