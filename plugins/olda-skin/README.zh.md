---
description: "构建并安装 OLDA AI 对话首页外观。"
kind: "reference"
---

# OLDA AI 外观

[English](README.md) | 中文

## 概述

这个纯前端组合包提供 OLDA AI 标识、对话欢迎区、暖白背景、米灰侧栏选中态和陶土橙按钮。工作区选择、模式、附件、模型选择、发送和审批由原生会话负责。已有业务页面的适配样式保持保留；这个组合包不增加业务操作或数据迁移。

## 构建与安装

在仓库根目录执行 `plugins/build.ps1`，构建首页组合包及浏览器标题为 `OLDA AI` 的应用。通过本地 Web profile 的插件管理器安装 `plugins/olda-skin` 和 `plugins/platform-workbench`，然后重启。这个 profile 使用 `.dsh-local` home；已安装的桌面应用使用自己的 profile。

外观跟随应用的浅色或深色偏好。在设置 → 外观中选择浅色，显示已确认的暖白设计。深色模式使用暖炭灰，并配有清晰的文字与按钮。停用组合包会移除主题覆盖、品牌插槽和样式贡献，保留会话与插件数据。

## 源码与验证

`src/palette.json` 定义两种配色，`src/skin.css` 定义侧栏与对话首页样式，`src/compatibility.css` 保留已有业务页面的适配样式。`icon.svg` 包含圆形 OLDA 标识。`build.mjs` 生成 `client.js`；修改源码后重新构建。

在仓库根目录运行 `node --test plugins/olda-skin/test/*.test.mjs`，检查主题对比度与贡献清理。在浏览器中以桌面宽度和 390 CSS 像素验证实际 profile；编译及组合包元数据检查不能验证布局或模型执行。
