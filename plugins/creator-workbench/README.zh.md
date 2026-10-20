---
description: "达人合作使用与参考导航。"
kind: "reference"
---

# 达人合作

[English](README.md) | 中文

## 概要

插件提供店铺商品、达人合作和使用原生会话的选达人功能。模型凭据由 DSH 管理。平台邀请与付费模型流程需要单独验收。

`creator_recommend` 默认筛选已保存达人。外部调研后，先用 `action: state` 读取任务版本，再用 `action: save`、`expectedRevision`、重试时复用的 `requestId` 和 `records`，仅替换当前会话的推荐结果。保存保留已收藏候选，要求国家、来源、HTTPS 证据、模拟标记及指标周期；未知指标为 null。校验失败和版本冲突保留原结果。写入前检查取消；写入开始后，响应丢失可能掩盖已完成的保存，重试相同请求前先读取状态核对。外部记录只作为任务候选，邀约前需要核对并录入达人资料。

结果沿用既有任务存储。可选 `periodGmv` 保存 `periodDays` 对应的金额；旧字段 `gmv` 仍只保存 30 天金额，使旧版读取其他周期时显示缺失数据。推荐区展示每条记录的实际周期。不改写 Session 持久化类型、存储表版本或历史记录。

Client 等待 `uiSession` 和 `uiConversation` 就绪后才注册原生对话面板，包括页面刷新与历史会话恢复。

## 目录

- [参考](#reference)

<a id="reference"></a>
## 参考

[完整参考](reference.md)保留所提供的中文实现与使用说明。其中本机验证记录仅描述记录时的环境，不代表另一台电脑已通过验收。
