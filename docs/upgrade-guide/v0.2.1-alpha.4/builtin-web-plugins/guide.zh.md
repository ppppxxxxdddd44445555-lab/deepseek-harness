---
kind: upgrade-guide
description: "Web 应用自带 OLDA 插件，无需恢复配置目录中的插件安装状态。"
---

# 应用自带 Web 插件

[English](guide.md) | 中文

## 变更

Web 应用通过应用依赖携带 OLDA 业务插件，新建 Web 配置默认选择这些插件，启动时不安装软件包。已有自定义组合、停用状态和依赖保留；用户叠加层保持最终优先级。与旧版基础加 Web 默认组合完全一致的配置仅迁移一次，初始数据设置放在已有覆盖配置下方。配置目录中的 `.olda-web-defaults-v1` 记录防止后续启动撤销用户的停用选择。

新建业务配置包含 `@local/dsh-data-access`，提供只读 `data_query`。已有配置保留原组合：查询工具缺失时，通过插件管理启用此应用自带插件。此操作不会安装模拟提供方或采集新数据。

## 迁移

1. 在仓库根目录执行 `pnpm install --frozen-lockfile`，再执行 `pnpm run build`，使用 `pnpm run start:web --no-open` 启动。`pnpm run dev:web --no-open` 使用同一默认组合，继续遵守调用者正常的 `DSH_HOME` 规则；`pnpm run start:olda --no-open` 选择仓库中的 `.dsh-local`，不会安装插件。
2. 检查插件页面。应用自带的业务插件可以启用或停用；更新代码需要更新本仓库的依赖并重新构建。已有配置中的安装副本保留在磁盘上，移除重复依赖前仍可能提供 Host 模块。运行 `pnpm run migrate:builtins --home <directory>` 检查副本；停止该 Web 实例后，加上 `--apply`，通过原生包管理操作移除逐字节核验的重复副本。工具保留组合顺序、停用选择与用户补丁，遇到不同版本或本地修改时拒绝迁移。
3. 在新电脑配置模型与外部账号凭据。Git 不传输会话、密钥或业务数据库。新建 Web 配置将项目和调度器数据放在自己的 Harness home 下；已有用户配置和外部数据目录保留，换电脑前需单独备份。`setup:olda` 保留为显式的旧版存档修复命令，会安装软件包并启用记录的组合；正常启动无需执行。
4. 维护插件时，修改[内置清单](../../../../plugins/builtin-web.json)，运行 `pnpm run sync:builtins`，更新锁文件并重新构建。`pnpm run verify:builtins` 会拒绝过期的声明和已变化的安装包。本次只验证 Web 分发。
