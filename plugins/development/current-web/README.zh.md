# 当前本地 Web 配置

[English](README.md) | 中文

此目录记录 2026-10-19 在 3211 端口运行的 Web 实例。`profile.json` 使用仓库相对路径列出已选择的组合包和十八个本地插件来源，压缩安装包附带 SHA-256 校验值。`profile.patch.yml` 记录用户配置叠加层，`launch.patch.yml` 记录额外启动叠加层。目录选择器叠加层仍位于 `apps/web/tests/pin-browse-picker.overlay.yml`。

实例使用 `.dsh-local` 作为 `DSH_HOME`，使用 `.dsh-local/oldaai-data` 作为 `OLDAAI_DATA_DIR`。项目数据、Agent 团队状态和默认工作区仍使用仓库外的原有路径，具体位置见 `profile.json`；此存档不迁移或备份这些目录。凭证、环境密钥、会话、运行数据库、缓存和已安装的 `node_modules` 均不纳入。检出仓库后仍需安装依赖、构建及设置本地 profile；这些文件是配置记录，并非已初始化的 profile 或完整数据备份。通过 `dsh plugin --profile web add` 安装所列插件来源，在插件管理器中选择记录的组合包后再应用这些叠加层。
