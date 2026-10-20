---
description: "基于保留的 ERP Host 发行包构建并安装 OLDA AI ERP 界面。"
kind: "reference"
---

# OLDA AI ERP 界面

[English](README.md) | 中文

## 界面

ERP 使用应用的深浅色主题。顶部业务导航通过原生选择控件提供产品、采购、本地与海外仓库和物流入口；下拉标签采用贴近文字的细线箭头，展开时朝上；支持的浏览器保留原生选择器、键盘选择和视口定位。本地出入库页面保持本地范围。已打开页面的标签分别保留草稿。总览筛选、销售、库存、采购、提醒、在途和日历读取现有记录；未知销售和库存显示横线，不虚构为零。搜索和时钟设置继续可用。

## 构建和安装

在 ERP 包根目录运行 `node scripts/build.mjs`，从维护源码生成 `lib/index.js`、`lib/client.js`、`lib/entry.js` 和 `lib/shared-mock.js`。`node scripts/build-client.mjs` 仅重建浏览器。自带插件清单直接解析到工作区；Host 或插件组合变更后重启桌面开发版。

保留归档用于对照和回退。`scripts/pack-ui.mjs` 与 `scripts/pack-mock.mjs` 是历史归档组装工具，正常源码构建不调用它们。

## 验证与回退

`node --test tests/*.test.mjs` 执行包测试。记录的导航输出覆盖两种语言，路由测试保留本地与海外仓库隔离。浏览器检查覆盖筛选、页面、草稿标签、搜索、时钟、深浅色和 390 px 布局，不调用连接器或修改业务记录。

打包脚本还会生成 `plugins/local-dsh-erp-1.0.0+dsh.0.2.1-alpha.4.tgz`，保留原浏览器与 Host 入口，仅补齐当前运行版本的兼容声明。用相同的插件管理命令安装此包即可恢复原界面。保留原始归档以便重复构建；包内开发数据构建是独立交付。

## 共享模拟数据

`node scripts/pack-mock.mjs` 基于保留的 olda.3 归档生成 olda.5，增加 `./mock` 和默认入口分派器，并校验原发行 Host 实现、Client 和 Cordis 补丁字节一致。[共享模拟插件](../../shared-mock-data/README.zh.md)启用时才通过 `sharedMock: true` 切换 ERP 模拟模式；模拟修改写入共享内存，不打开正式 ERP 存储，重启恢复固定样例。
