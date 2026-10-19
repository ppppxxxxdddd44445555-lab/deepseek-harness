---
kind: upgrade-guide
description: "Web 与 Desktop 仅提供标准模式，合并直接调用和程序化工具调用，并隐藏预设入口。"
---

# 标准模式合并直接调用与程序化工具调用

[English](guide.md) | 中文

## 变更

Web 与 Desktop 共用的 Web bundle 仅提供 `standard`。其 `hybrid` 工具呈现同时提供原生工具、`run_code` 和生成的 SDK。独立的 PTC、极简、创造预设声明及其补丁文件已移除。输入框的预设选择器、Agent 预设设置页与创造模式快捷入口均隐藏。仅有一个预设时，内置插件清单也不显示预设选择器。

注册表通过显式 `aliases` 将 `ptc`、`minimal`、`cordis` 映射到 `standard`。已保存的默认项和恢复的会话使用标准模式当前的能力。历史 Session 头部和事件保留原始 id；恢复创造模式会话不会获得修改运行时的工具。

## 迁移

移除自定义 profile 中针对 `preset-ptc`、`preset-minimal`、`preset-cordis` 的补丁，将所需且受支持的定制应用到 `preset-standard`。对已移除 `presets/*.patch.yml` 文件的导入改为 `presets/standard.patch.yml`。

如果 profile 覆盖完整的 `agent-preset-registry.config`，保留 `default: standard`，并添加 `aliases: { ptc: standard, minimal: standard, cordis: standard }`。这样，已保存的旧 `selectedDefault` 会解析为标准模式，无须重写 Session 文件。保持 `ui-agent-preset.config.showControls: false`，以隐藏全部预设入口并保留共享显示字典。

确认预设列表中只有标记为默认的 `standard`，其模型工具目录同时包含直接调用工具和 `run_code`。
