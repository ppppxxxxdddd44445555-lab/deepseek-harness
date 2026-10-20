---
kind: upgrade-guide
description: "随 OLDA.AI 提供的 profile 将模型执行限制在已授权业务工具及输出目录内。"
---

# OLDA.AI 应用保护

[English](guide.md) | 中文

## 变更

基于 base 的 profile 与 SDK minimal 启用应用保护。聊天、会话权限变更与审批不能授权修改软件。任意脚本、终端、插件或包管理及未经审核的非 MCP 工具均被拒绝。已配置的 MCP 工具及共享的资源列表、模板列表与读取工具无需额外加入 `allowedTools` 即可调用，仍遵守已有连接与审批控制。MCP 服务器的效果由自身权限决定；本机服务器可能修改宿主文件，因此本保护不保证经 MCP 调用时应用程序不可修改。文件写入使用专用业务或输出目录，不再使用会话工作区与宿主临时目录授权。业务存储和产品设置仍由所属服务写入。依赖不受限工具的编程工作流及扩展受到影响。已启用的 sandbox-policy 插件必须成功激活才能启动。

默认白名单包含只读的 `data_query` 与仅操作 ERP 品牌的 `erp_brand_manage`；后者通过现有 ERP 写入服务列出及新增品牌。启用相关业务能力时，自定义策略条目必须保留这些工具名。

## 迁移

1. 停止应用。检查部署 profile 与所有 overlay 中生效的 `sandbox-policy` 条目：匹配条目会替换整个 `config`。覆盖 mode 或 workspace 时必须保留 `applicationProtection`。自定义组合必须加载策略、受限文件系统与标准工具注册表。省略保护的已有覆盖层需要明确更新配置；默认值不会覆盖用户 patch。
2. 为报告及交付文件配置绝对路径 `applicationProtection.writableRoots`；默认目录为 `$DSH_HOME/oldaai-data/workspace`。将 `applicationProtection.dataRoot` 设置为业务数据子树，`$DSH_HOME` 位于源码目录内时同样需要配置。安装目录内的可写目录须位于其中。额外的外部业务工作区也须与程序或配置目录分离。保留 `protectedRoots`，包括启动器解析出的已安装程序包与外部插件目标。不要把可执行插件文件放在业务数据目录。支持的用户偏好通过产品设置入口修改。
3. 审核额外工具的实现后，才能将其确切名称加入 `allowedTools`。可信业务工具必须验证数据输入并限制输出效果；该选项不是操作系统沙箱。任意代码及安装工具保持不可用，当前共享宿主沙箱无法为本业务策略安全授权这些入口。软件维护通过应用停止后的外部可信维护流程进行，然后重启。
4. 运行 `pnpm install --frozen-lockfile`、`pnpm run build:artifacts` 与 `pnpm run build:check`。运行 `pnpm exec vitest run packages/fs/fs-sandbox/tests/application-protection.spec.ts` 和 `pnpm run test:snapshot -- -t olda-application-protection`。确认业务报告保存成功，程序写入被拒绝且文件未改变。只使用临时程序样本测试。Windows、macOS 与 Linux 使用相同的工具拒绝策略；不承诺防御管理员或恶意宿主。参见[策略配置与限制](../../../../packages/sandbox/sandbox-policy/README.zh.md#application-protection)。
