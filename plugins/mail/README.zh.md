---
description: "使用与维护 OLDA 邮件本地前端。"
kind: "reference"
---

# OLDA 邮件

[English](README.md) | 中文

## 概述

OLDA 邮件提供独立的 IMAP/SMTP 账号、本地邮件缓存及 Agent 工具。此工作区支持 DSH `0.2.1-alpha.4`、`0.3.0-beta.1` 和 `0.3.0-beta.2`，采用宿主主题及原生菜单和弹窗。

## 使用

在 Amazon 或 TikTok Shop 模式下打开更多功能 → 邮件，两个入口共用账号。右上角为添加邮箱入口。三栏页面优先按 Outlook、Gmail 分组，同时保留其他服务商。显示名称由用户设置；分组不会为账号分配店铺或客户用途。

全部收件箱汇总邮件并显示所属账号。选择账号会筛选其邮件，写新邮件时使用该账号；回复使用原邮件所属账号。文件夹及智能分类操作保留各自账号 id。离开含未发送内容的邮件前需要确认；发送中的邮件不能通过导航放弃。窄窗口提供邮箱切换和返回列表操作。Gmail 和 Outlook OAuth 需要配置服务商应用，见[安装说明](INSTALL.md)。

## 维护

可编辑的 Host 与 Client JavaScript 位于 `src/`；`scripts/build.mjs` 根据模块模板、账号辅助函数、字典和样式表生成 `lib`。Host 邮件服务提供独立的 Agent 只读路径。[上游说明](README.upstream.md)描述原始版本。

在本目录运行 `node scripts/build.mjs`、`node --test tests/*.test.mjs` 和 `node --check lib/client.js`。构建使用 Node 内置模块；测试使用本仓库的 React 和 Playwright。将 `MAIL_TEST_STATE` 指向开发服务器状态 JSON 可运行浏览器检查，示例账号只存在于浏览器拦截响应中；`MAIL_CAPTURE_DIR` 可指定截图目录。

## 验证

浏览器检查覆盖服务商分组、发件身份、未发送内容确认、原生弹层、两种平台入口、主题及窄窗口。真实同步、OAuth 和发送需要配置账号，模拟检查不覆盖这些集成。可通过插件设置停用或移除 `@olda/dsh-mail`，或安装保留的 `0.2.3-olda.1` 归档恢复之前的界面。

## AI 邮件访问

直接使用现有新会话，不增加邮箱选择入口。仅开启“允许 Agent 访问”的账号可见。账号列表、搜索和默认正文读取均为只读，不导入待绑定通知，也不清除新邮件计数。显式 `markSeen: true` 及 `mail_mark_email` 修改状态，需要批准；发送、移动和移入已删除同样需要批准。每次写操作均重新展示账号和具体内容，拒绝、取消或审批通道不可用时不执行；其他宿主限制继续生效。账号与分类规则管理保留在邮件页面中。
