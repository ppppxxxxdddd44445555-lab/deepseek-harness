---
kind: upgrade-guide
description: "内容工作室纯文字视频方案改用宿主已配置的 DeepSeek 模型，不再使用 MiniMax 文本模型设置。"
---

# 内容工作室 DeepSeek 方案生成

English | [中文](guide.md)

## 变更

内容工作室先生成可编辑脚本，明确确认脚本后再生成分镜。文字策划使用宿主默认模型设置中选定的 DeepSeek。`providers.minimax.textModel` 和 `OLDAAI_MINIMAX_TEXT_MODEL` 不再决定此操作的模型。参考视频分析、视频生成和配音保留各自的媒体服务。方案新增可选的 `auditSessionId`，指向记录模型输入与输出的独立 Harness 会话；已有方案仍可读取。

参考改编在脚本阶段和分镜阶段都需要已配置的视觉分析服务，DeepSeek 接收其结果及明确的证据限制。按场景绑定的 Skill 和完整创作方案见[插件参考](../../../../plugins/content-studio/README.zh.md#reference)。已有记录仍可读取；分镜响应若改动已确认脚本，任务失败并保留已保存脚本。

## 迁移

1. 在宿主模型设置中配置 DeepSeek 提供方，并选择 DeepSeek 作为默认模型。凭据保留在宿主凭据服务中；纯文字方案不需要另配 MiniMax 文本密钥。
2. 更新插件后重启源码构建的开发版 Desktop。可选插件配置 `planMaxTokens` 接受 1024–32768（默认 16384），`planTimeoutMs` 接受 1000–600000 毫秒（默认 120000）。
3. 生成并编辑脚本，再确认生成分镜。检查可编辑分镜与任务记录保留所选总时长。已有分镜仍可从“分镜”页签查看。缺少配置、JSON 不完整或时长无效时应明确失败，不自动重新提交。“生成视频”仍是独立操作，使用所选视频模型。
