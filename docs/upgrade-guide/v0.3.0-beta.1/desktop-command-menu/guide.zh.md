---
kind: upgrade-guide
description: 正式安装版 Desktop 移除终端命令注册的菜单入口。
---
# Desktop 命令管理菜单

[English](guide.md) | 中文

## 变更

Windows 和 macOS 的正式安装版 OLDA AI 在应用菜单中隐藏**管理 dsh 命令…**，开发模式保留该入口。内置 CLI 运行时及旧安装已创建的命令注册保持不变。

## 迁移

1. 正常使用桌面应用无需操作。升级并重启正式安装版后，确认**检查更新…**仍可使用，**管理 dsh 命令…**不再显示。
2. 如需移除旧版 Windows 注册，仅删除用户 PATH 中属于此 Desktop 安装的 `resources/runtime/cli/bin` 条目。macOS 先确认 `/usr/local/bin/dsh` 指向此 Desktop 安装，再移除该链接。不要删除其他安装的命令。
3. 打开新终端，核对剩余命令的解析位置。注册行为见 [Desktop 终端命令说明](../../../../apps/desktop/README.zh.md#terminal-command)。
