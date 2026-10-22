---
kind: upgrade-guide
description: "Listing 草稿支持可选商品描述，含描述的 CSV 导出追加 Description 列。"
---

# Listing 商品描述

[English](guide.md) | 中文

## 变更

Listing 结果与已保存草稿版本可包含可选的 `description` 字符串。没有该字段的旧草稿仍可读取。含描述的 CSV 在 `Product Name` 后追加 `Description` 列；要求恰好八列的消费方需要接受新增列。旧版插件会拒绝包含该字段的草稿数据。

## 迁移

1. 退出 Desktop，更新前备份其 Harness home 与 Electron 用户数据目录，并记录对应代码版本。
2. 重新构建并启动桌面开发版。新建完整文案任务，确认结果卡包含独立商品描述。旧任务不会自动重新生成。
3. CSV 消费方按列名读取可选的 `Description` 列，导出并打开已保存草稿，核对描述内容。
4. 恢复旧版插件时，停止 Desktop，将匹配的数据备份与代码一起恢复。仅回退源码不会恢复保存数据。
