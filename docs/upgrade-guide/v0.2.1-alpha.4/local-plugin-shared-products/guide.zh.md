---
description: "配置本地 Listing 和选品商品入口，使用共用数据服务。"
kind: "upgrade-guide"
---

# 本地插件共用商品读取

[English](guide.md) | 中文

## 变更

本地 Listing 资料界面改用共用 `localData` Client 服务，不再读取 `/api/product-library`。选品的商品库按钮打开该服务配置的商品面板。使用这些更新后的源码插件时，应同时包含 `@local/dsh-data-access` Web 组合包及获准商品提供方。服务缺失会明确显示不可用，不回退旧商品库；现有任务快照和原生 Session 历史格式保持不变。

## 迁移

随附提供方明确用于开发。按[隔离开发说明](../../../../plugins/data-access/development/README.zh.md)运行固定数据的 ERP/Agent 流程；它不安装到现用 Web 或桌面配置、不迁移业务数据，也不连接正式数据库。在正式提供方及迁移经过明确部署前，保留现有已安装插件版本。
