---
kind: upgrade-guide
description: Listing Agent CSV 导出追加 Product Name 列，影响按七列读取导出的使用者。
---

# Listing Agent 导出商品名称

[English](guide.md) | 中文

## 变更

本地插件 `@local/dsh-listing-agent` 的 `0.2.5` 版本将 CSV 导出从七列改为八列。`Product Name` 位于 `Missing Facts` 之后，前七列保留名称和位置。TXT 导出保留商品 ID，并补充保存的任务快照中的商品名称。

## 迁移

1. 将要求恰好七列的 CSV 读取程序调整为接受八列，建议按表头名称匹配列。
2. 导出已保存任务，确认 `Product Name` 对应任务中相同 `Product ID` 的商品。未知名称导出为空单元格。商品名称也应用电子表格公式转义。

无需迁移已保存任务或重新调用模型。
