---
description: "安装与配置平台导航，同时保留现有插件页面。"
kind: "reference"
---

# 平台工作台

[English](README.md) | 中文

## 概述

这个可选组合包为 DSH 0.2.1-alpha.4 源码提供 Amazon 与 TikTok Shop 导航。两个平台分别拥有原生会话首页。现有插件页面、配置、启用状态和业务记录保持原有归属。导航筛选不提供数据隔离，也不改变工具权限。

## 目录

- [安装与使用](#install-and-use)
- [配置](#configuration)
- [开发与验证](#development-and-verification)

<a id="install-and-use"></a>
## 安装与使用

构建源码，执行 `node plugins/platform-workbench/build.mjs`，然后通过插件页面或受支持的 `dsh plugin --profile web add` 命令安装这个目录，使用本仓库的 `.dsh-local` home。安装后重启。AI 对话入口打开当前平台的原生会话首页；平台菜单切换 Amazon 与 TikTok Shop。运行中的工作保持不变。

平台选择保存在当前窗口的 session storage。浏览器存储不可用时，导航仍可在内存中使用。从历史打开已知平台专属页面时，会选中对应平台。导航将启用的页面分为商品研究、内容、广告与团队等组；未分类页面显示在更多功能中。配置页面仍可通过设置 → 连接与扩展访问。首页快捷入口仅在对应页面启用时显示。站点和店铺继续在原有业务页面中选择。

通过插件页面停用或移除这个组合包，即可恢复标准侧边栏导航。插件业务数据与原生会话历史保留。组合包使用通用插件管理图标。

<a id="configuration"></a>
## 配置

Host 将 `amazonPanels`、`tiktokPanels` 和 `sharedPanels` 校验为表示主面板 id 的字符串数组。没有活动侧边栏注册的 id 不会生成入口。这些列表仅决定导航；共享 id 优先，未分类 id 保留为通用。配置通过仅允许已认证所有者访问的 GET 路由 `/api/platform-workbench-config` 提供。配置缺失或格式错误会导致激活失败，不会显示错误的平台分类。

Amazon 和 TikTok Shop 首页使用不同的原生面板 id。业务插件保留原有 Session 与存储行为；这个组合包不会为它们的记录重新分配平台。模型选择、附件、审批、发送和停止使用原生会话工厂。侧边栏头部和导航插槽需要配套源码。

<a id="development-and-verification"></a>
## 开发与验证

新增业务插件前，先阅读[平台插件开发说明](development/README.zh.md)，了解面板分类、原生会话、数据归属、任务范围和店铺操作审核。该说明区分导航接入和需要另行实现的业务服务。

执行 `node --test plugins/platform-workbench/test/*.test.mjs`，检查导航、窗口内持久化、首页输出与卸载清理。设置 `DSH_PLATFORM_TEST_URL` 指向已认证的运行中源码实例时，浏览器组合测试会验证真实导航，不发送模型请求。Playwright 浏览器不可用时，可以用 `DSH_PLATFORM_BROWSER_CHANNEL=chrome` 选择已安装的 Chrome。浏览器自动化使用 `plugins/dev.ps1 Start -Patch apps/web/tests/pin-browse-picker.overlay.yml` 启动。构建检查与侧边栏测试验证源码扩展插槽。供应商调用与业务数据隔离需要单独集成。
