---
description: "安装 OLDA 业务技能与原生首页快捷入口。"
kind: "reference"
---

# OLDA 业务技能

[English](README.md) | 中文

这个可选组合包为 DSH 0.2.1-alpha.4 注册五项本地技能：结构化决策、词库搭建、广告优化和搭建、合同审查助手、库存分析与预测。首页按钮与插入的引用使用用户提供的中文目录名称。稳定的英文 id 继续用于 DSH 内部调用。

## 使用

在本仓库 `.dsh-local` Web 实例的插件页面安装本目录并启用。Amazon 和 TikTok Shop 的空白会话首页在输入框上方显示五个快捷入口。点击后插入原生引用和可编辑引导词，保留已有草稿和附件，不发送请求。一次只激活一个快捷技能，点击其他技能会直接替换原技能引用和未修改的引导词。已选技能按钮右端的小 × 用于取消该技能。切换和取消时，编辑过的引导词、其他引用和附件保留。旧草稿中已累积的多个快捷技能引用会一起取消。也可以使用原生编辑器删除引用。

每个技能的资源和脚本随包提供。缺少业务输入或连接器不可用时，由技能明确报告；安装不配置凭据，也不保证 ERP、SIF 或卖家精灵可访问。技能主要分析 Amazon 数据，即使从 TikTok Shop 首页启动，引导词仍要求明确实际目标站点。

## 输出样式

[STYLE.md](STYLE.md) 定义橙色报告配色。Excel 保留原工作表名称、列序和数据类型。本地 HTML/PDF 模板保留组件与计算逻辑并调整配色。合同技能包含仅依赖 Python 标准库的 DOCX 导出器及其[输入说明](skills/合同审查助手/references/word-output.md)。桌面的原始技能文件保持不变。

## 开发

在本仓库运行 `node plugins/business-skills/build.mjs`、`node --test plugins/business-skills/test/*.test.mjs` 和 `python -X utf8 -m unittest discover -s plugins/business-skills/test -p test_word_export.py`。客户端复用宿主 React、图标、语言字典、插槽与原生草稿引用。移除组合包时清理技能注册与客户端贡献，已有报告及会话记录保留。
