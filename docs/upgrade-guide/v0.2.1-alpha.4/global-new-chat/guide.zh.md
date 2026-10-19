---
kind: upgrade-guide
description: "从插件会话面板点击侧栏新会话会打开通用对话。"
---

# 通用与板块对话

[English](guide.md) | 中文

## 变更

侧栏和常驻头部的新建会话操作会打开通用 Conversation，即使当前位于插件会话面板。已有对话保留各自归属，仍可从历史访问。

## 迁移

使用面板内的「新对话」控件新建该板块对话。`uiWorkspace.startSession()` 保留当前面板；`uiWorkspace.startSession(undefined, { conversation: 'ordinary' })` 打开通用首页。无需转换 Session 数据。平台工作台为 Listing 创作、选品工作台和市场分析提供板块内入口。
