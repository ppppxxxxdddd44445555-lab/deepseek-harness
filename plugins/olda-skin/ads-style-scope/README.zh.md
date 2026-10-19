---
description: "应用 OLDA AI 样式前，对照亚马逊广告 HTML 原型与当前已安装的示例插件。"
kind: "reference"
---

# 亚马逊广告样式范围

[English](README.md) | 中文

## 概述

OLDA AI 样式调整配色、字体、对齐和可见应用品牌。保留当前工作台的导航、表格、结构树、弹窗和示例行为，不增加 Amazon Ads API 调用，不操作真实广告账户。

## 核对依据

核对基线为[安装目录](../../installation.json)中的 `@local/dsh-amazon-ads-workbench@0.1.11+dsh.0.2.1-alpha.4`。已安装浏览器入口与源码构建的 `client.js` 一致；现有行为由[界面入口](../../amazon-ads-workbench/ui/entry.jsx)、[词典](../../amazon-ads-workbench/ui/locale.js)和 [Host](../../amazon-ads-workbench/index.js) 定义。配置及限制以[插件说明](../../amazon-ads-workbench/README.zh.md)为准。

另行读取的 HTML 为 `E:/codex项目/广告/output/amazon-ads-prototype/广告工作台-可交互原型.html`。它默认进入广告活动，包含广告位导航和额外的管理、复核弹窗。已安装插件默认进入全局看板，包含授权和下载导航。样式以已安装版本为准，不引入 HTML 中额外的操作流程。

## 功能对照

官方文档核对日期为 2026-10-19。API 一栏记录文档能力或明确的待核验项，不代表插件已完成接入。下表涉及的广告记录、指标、修改和平台历史均继续使用模拟数据。

| 广告后台功能区 | 已读取的 HTML 原型 | 已安装插件基线 | Amazon Ads API 能力与本次范围 |
| --- | --- | --- | --- |
| 账户授权与同步 | 未连接的 `Connection` 分支；离线示例数据 | 授权导航显示未连接、未同步 | [授权流程][auth]要求广告主同意；当前插件没有真实授权或同步实现。 |
| 经营表现看板 | 八类可配置的示例模块 | 同类模块、范围筛选及示例指标汇总 | 官方提供[效果数据集][performance]；本次不增加报表请求，不验证真实指标。 |
| 商品推广 SP 结构 | SP 结构树、活动／组／实体表及管理弹窗 | SP 结构树和按范围展示的实体表 | [Global SP][sp]提供活动、组、广告和投放操作，并有独立的账户及站点规则；当前均未接入。 |
| 品牌推广 SB 结构 | SB 示例分支与表格 | SB 示例分支与表格 | [SB v4][sb]有独立的广告组及报表模型；SP 配置不能证明 SB 支持，本次不实现 SB 请求。 |
| 展示型推广 SD 结构 | SD 示例分支与表格 | SD 示例分支与表格 | [SD][sd]区分情境／受众投放及竞价优化；SP 配置不能证明 SD 支持，本次不实现 SD 请求。 |
| 关键词、商品、否定投放及搜索词 | 表格及新建、批量管理弹窗 | 现有实体表、筛选与详情 | 需按 [SP][sp]、[SB][sb] 和 [SD][sd] 分别核验投放及报表能力；不移植仅在 HTML 中提供的管理操作。 |
| 广告位表现及竞价 | 独立广告位导航与编辑流程 | 从结构树进入广告位子视图 | [Global SP][sp]文档包含广告位竞价调整；当前示例视图不增加广告位 API 读写。 |
| 预算与策略 | 额外的复核／设置弹窗及模拟修改 | 活动预算／状态草案确认后模拟执行；分时策略为说明 | 各广告产品具有对应活动接口；本次不增加调度器、策略执行器或账户修改。 |
| 变更历史 | 示例合并／原始证据及额外的复核、回退操作 | 示例合并／原始日志、发起人筛选和证据详情 | 后台历史覆盖、保留期限、操作者字段及跨来源标识仍待核验；不宣称日志完整或支持回退 API。 |
| 商品诊断 | 示例库存及广告指标 | 示例库存、销售和广告诊断 | 本次未核验库存、成本及投放资格来源；示例值不证明 Ads API 提供对应字段。 |
| 下载 | 原有表格 CSV 导出；没有 `Downloads` 组件 | 独立下载中心，含 14 类本地示例报表 | 本地 CSV／ZIP 生成不等于接入报表；报告维度取决于广告产品及报表类型，见[效果数据][performance]。 |
| AI 助理 | 离线演示回答，不调用模型 | 现有 Host 模型基于示例上下文进行临时问答 | 本次样式修改不调用模型或广告 API，保留原有临时助理行为。 |

## 验收与待验证项

以下清单适用于样式交付，本文不将其记录为已经完成。

- 保留固定基线的 Host、配置、RPC 操作、存储字段和技术标识；只调整浏览器样式及可见品牌文案。
- 浅色和深色主题下，示例／未连接标识、禁用操作、选中状态及警告／成功颜色均可辨认。
- 在桌面宽度和 390 CSS 像素下检查原有结构树、看板、表格、下载、日志及弹窗，保留操作入口与草稿行为。
- 校验浏览器产物及安装包文件保留情况；检查工作台时不发送模型请求，不应用模拟修改。
- 广告主授权、真实账户读写、报表任务、分页、配额、错误响应、写入回执及策略调度均保留为未验证。

## 开发备注

本文仅定义样式范围。真实亚马逊接入及 HTML 额外流程的移植均需要独立的实现范围和验证。

[auth]: https://advertising.amazon.com/API/docs/en-us/guides/account-management/authorization/authorization-grants
[performance]: https://advertising.amazon.com/API/docs/en-us/guides/amazon-marketing-stream/v2/datasets/ads-performance
[sp]: https://advertising.amazon.com/API/docs/en-us/guides/campaign-management/global-campaigns
[sb]: https://advertising.amazon.com/API/docs/en-us/sponsored-brands/v4-migration-guide
[sd]: https://advertising.amazon.com/API/docs/en-us/guides/sponsored-display/overview
