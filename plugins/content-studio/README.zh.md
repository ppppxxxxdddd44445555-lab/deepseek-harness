---
description: "内容工作室使用与参考导航。"
kind: "reference"
---

# 内容工作室

[English](README.md) | 中文

## 概要

插件提供本机商品、品牌与素材管理，并通过已配置的供应商生成图片和视频。真实供应商账号、生成费用和完整业务流程需要单独验收。

## 目录

- [源码维护](#source-maintenance)
- [参考](#reference)

<a id="source-maintenance"></a>
## 源码维护

`node scripts/build-client.mjs` 从 `src/client` 中的原型 HTML、控制器、动作、挂载与入口模块构建浏览器。品牌、模型套餐、原生选择器和共享商品转换复用仓库中维护的补丁；样式来自应用主题。创作菜单、选中选项、参数分组和助手提示条随浅色、深色外观切换。面包屑路径显示在顶部栏的品牌信息旁，正文不保留空导航行及空标题行。构建不读取旧 `client.js` 或插件归档，生成的原型模块仅存在于内存。Host 与存储实现保留在 `index.js` 和 `src` 中；持久化版本与表定义不变。

从包目录运行 `node --test tests/*.test.mjs tests/providers/*.test.mjs tests/client/*.test.mjs`。测试使用隔离临时数据和模拟供应商响应；源码重建测试对照维护中的客户端产物，并验证修改源码后产物随之变化。真实账号和付费生成仍需单独验收。桌面开发版通过仓库自带插件清单加载源码，Host 或组合修改后重启开发版。

<a id="reference"></a>
## 参考

[完整参考](reference.md)保留所提供的中文实现与使用说明。其中本机验证记录仅描述记录时的环境，不代表另一台电脑已通过验收。
