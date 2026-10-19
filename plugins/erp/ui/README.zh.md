---
description: "基于保留的 ERP Host 发行包构建并安装 OLDA AI ERP 界面。"
kind: "reference"
---

# OLDA AI ERP 界面

[English](README.md) | 中文

## 界面

ERP 使用应用的深浅色主题。顶部业务导航通过原生选择控件提供产品、采购、本地与海外仓库和物流入口；本地出入库页面保持本地范围。已打开页面的标签分别保留草稿。总览筛选、销售、库存、采购、提醒、在途和日历读取现有记录；未知销售和库存显示横线，不虚构为零。搜索和时钟设置继续可用。

## 构建和安装

在 ERP 包根目录使用声明的依赖运行 `node scripts/build-client.mjs`，仅构建 `lib/client.js`。`DSH_PLUGIN_DEPENDENCIES` 可指定已有依赖根目录。仓库的 `plugins/build.ps1` 提供工作区依赖路径，并与其他维护界面一同构建此入口。

`node scripts/pack-ui.mjs` 生成 `plugins/local-dsh-erp-1.0.1-olda.2.tgz`：校验保留的 `plugins/local-dsh-erp-1.0.0.tgz`，替换浏览器入口，并为 DSH `0.2.1-alpha.4` 更新包兼容声明。Host 字节、Cordis 配置、RPC 命名空间和持久化 schema 沿用保留的发行包，不安装另行维护的共用数据开发 Host。

在仓库根目录将 `DSH_HOME` 指向本仓库 `.dsh-local`，然后通过 `pnpm dsh plugin --profile web add E:/deepseek-harness/plugins/local-dsh-erp-1.0.1-olda.2.tgz` 安装，确认选用后重新加载 Web profile。本地插件清单选用同一安装包并核对 SHA256。

## 验证与回退

`node --test tests/*.test.mjs` 执行包测试。记录的导航输出覆盖两种语言，路由测试保留本地与海外仓库隔离。浏览器检查覆盖筛选、页面、草稿标签、搜索、时钟、深浅色和 390 px 布局，不调用连接器或修改业务记录。

打包脚本还会生成 `plugins/local-dsh-erp-1.0.0+dsh.0.2.1-alpha.4.tgz`，保留原浏览器与 Host 入口，仅补齐当前运行版本的兼容声明。用相同的插件管理命令安装此包即可恢复原界面。保留原始归档以便重复构建；包内开发数据构建是独立交付。

## 共享模拟数据

`node scripts/pack-mock.mjs` 基于保留的 olda.3 归档生成 olda.5，增加 `./mock` 和默认入口分派器，并校验原发行 Host 实现、Client 和 Cordis 补丁字节一致。[共享模拟插件](../../shared-mock-data/README.zh.md)启用时才通过 `sharedMock: true` 切换 ERP 模拟模式；模拟修改写入共享内存，不打开正式 ERP 存储，重启恢复固定样例。
