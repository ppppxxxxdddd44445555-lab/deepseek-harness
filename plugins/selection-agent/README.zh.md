# 选品助手

[English](README.md) | 中文

本地 DSH 选品工作台，包名 `@local/dsh-selection-agent`，版本 `1.1.4`，面向本仓库的 DeepSeek Harness `0.2.1-alpha.4`。工作台在候选商品面板旁使用原生对话，提供类目选择、调研方法和草稿插入。内置类目目录见[数据来源](DATA-SOURCES.md)。

## 对话

插件通过 `uiWorkspace` 注册独立对话面板。每个工作区恢复最近的选品聊天；新建会话会在本插件中创建聊天。侧栏统一显示普通聊天标题，不加分类标签；点击历史记录会打开所属插件。草稿和任务随原生会话标识隔离。归属指针保存在当前浏览器；之前无归属的聊天仍为普通对话。禁用插件会保留归属，并在重新启用前阻止打开这些聊天。

## 构建与安装

在本目录执行 `npm run build`、`npm test`，然后执行 `npm pack --pack-destination ..`。构建会在需要时从已跟踪的 `../local-dsh-selection-agent-1.1.2.tgz` 恢复类目快照，请保留该原始包。生成的客户端代码和快照已由 Git 忽略。构建不需要网络。

通过 DSH 插件页或 `dsh plugin --profile web add` 安装新包，将 `DSH_HOME` 设为本仓库的 `.dsh-local`。选中 bundle 并重启 Web 服务。本版需要本仓库实现的独立会话导航 API。重新安装原始包即可回滚。

## 共用商品

共用数据组合包存在时，原生 Agent 可通过 `data_query` 只读取当前任务或 Skill 所需商品字段。“我的产品库”打开 `localData` 配置的 ERP 面板。候选入库和查重仍是独立的未接入能力，候选存储不会变成共用事实源。模拟验证使用[隔离开发配置](../data-access/development/README.zh.md)。
