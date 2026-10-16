# Agent Note: Web profile account sign-in removed

Status: implemented

[English](2026-10-17-web-account-sign-in-removed.md) | 中文

`web` profile 不装配 DeepSeek 账号登录；`desktop` 与各 CLI profile 保留。

## Problem

Desktop profile 与 Web profile 装配同一组 bundle（`dsh-base` 加 `dsh-web-app`），且 `apps/desktop` 直接导入账号包，因此物理删除账号包会破坏打包后的桌面应用。整体移除登录功能因此无法与改动桌面端解耦，而本次变更不得改动桌面端。

## Decision

四条账号行仍声明在共享 bundle 中，由 `web` profile 按 profile 名禁用：`dsh-base` 中的 `deepseek-account`（账号 provider）与 `llm-deepseek-account`（其 `deepseek-account` 模型路由），以及 `dsh-web-app` 中的 `ui-settings-account`（登录弹窗、账号设置、账号菜单与桌面端引导）和 `account-controller`（`account` Remote 命名空间）。每处守护都是 `disabled: !!js "ctx.get('profileContext')?.name === 'web'"`。

四行同时禁用，因此没有插件会等待缺失的服务：账号控制器注入 `deepseekAccount`，而其在 Web 上的另一个硬性使用方 `product-analytics` 早已被禁用。以可选方式读取该服务的使用方 —— `web-search-deepseek` 与账号路由插件 —— 退回到 `DEEPSEEK_API_KEY`。

Web 部署因此不存储账号凭证，只通过 `deepseek-official` 访问 DeepSeek 模型。没有任何运行时代码清除已保存的授权：`$DSH_HOME/.credentials.yaml` 被桌面端共享，Web 启动时删除 `deepseek-account-platform/default` 记录会让桌面端退出登录。[升级指南](../../../../docs/upgrade-guide/v0.2.1-alpha.4/web-account-sign-in-removed/guide.zh.md)改为指明该记录供人工删除。

## Alternatives considered

**物理删除账号包。** 这是「删除登录功能」最直接的读法，也是这些包共享归属所不允许的：桌面端装配同一组 bundle，并为原生桥接导入 `@deepseek-ai/dsh-deepseek-account`，删除会破坏桌面端构建与其 profile 组合，而不是移除某个 Web 界面。

**`disabled: profileContext?.name !== 'desktop'`。** 对所有非 Desktop profile 施加守护，会同时禁用 `headless`、`sdk`、`acp` 的登录，而这些组合的测试会实际使用账号 provider（[credentials e2e](../../../../apps/cli/tests/profiles/headless/tests/credentials.e2e.ts)）。正向判定 `web` 使这些组合保持原状。

**Web 启动时删除已存授权记录。** 在 Web 组合里做一次性清理可以满足「清掉旧登录」，但凭据文档按 `$DSH_HOME` 存放而非按 profile，因此 Web 首次启动会静默让共用同一 home 的桌面端退出登录 —— 正是本次变更要保护的桌面端行为。

**用测试脚手架而非发布 profile 覆盖该组合。** Web e2e 脚手架以 profile 名 `scaffold` 启动 bundle，其账号场景仍可用；只有发布的 `web` profile 发生变化，因此新增断言针对真实的 `web` 启动运行。

## Consequences

登录、其引导与账号状态流在 Desktop 与各 CLI profile 中完全可用，只有守护表达式中的 profile 名决定装配与否。以其它名称自建的、由这两个 bundle 组成的 profile 仍会装配登录，`cordis.patch.yml` 也可以在 `web` 中重新启用这些行。账号实现在源码包中为这些 profile 保留，因此 Web 界面不再覆盖浏览器登录载体：该覆盖由桌面端承担（`apps/desktop/tests/account-backend.spec.ts`、`welcome-flow.e2e.ts`）。

此前依赖账号插件的 Web 界面 —— 设置板块、账号入口、额度提示条目与模型引导的登录步骤 —— 现在没有注册者，而它们本就在无注册者时不渲染任何内容。

## Verification

`packages/bundle/web-app/tests/account-sign-in.spec.ts` 在 `web`、`desktop`、`headless` 三个 profile 名下求值这四条禁用表达式。`apps/cli/tests/optional-bundle-transitions.e2e.ts` 启动发布的 `web` profile，断言四行被禁用、`deepseekAccount` 缺失，且 provider 列表包含 `deepseek-official` 而不含 `deepseek-account`。

## Related

[登录决策](2026-09-14-deepseek-account-login.zh.md)继续负责所装配 profile 的登录流程、取消与凭证存储。
