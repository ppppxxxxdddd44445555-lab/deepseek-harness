# 当前本地 Web 配置

[English](README.md) | 中文

此目录记录 2026-10-19 在 3211 端口运行的 Web 实例。`profile.json` 使用仓库相对路径列出已选择的组合包和十八个本地插件来源，压缩安装包附带 SHA-256 校验值。`profile.patch.yml` 记录用户配置叠加层，`launch.patch.yml` 记录额外启动叠加层。目录选择器叠加层仍位于 `apps/web/tests/pin-browse-picker.overlay.yml`。

执行 `pnpm install` 和 `pnpm run build` 后，在仓库根目录运行 `pnpm run start:olda --port 3211 --no-open`。首次创建配置时，通过 `dsh plugin --profile web add` 安装全部十八个来源，核对安装包哈希，并通过 `dsh plugin --profile web pkg set` 恢复记录的组合包选择；后续启动复用该配置。已有配置可运行 `pnpm run setup:olda` 更新到记录的插件版本并启用记录的组合包，其他已选择的组合包会保留。安装插件依赖需要访问包注册表。两个命令均支持 `--home <directory>` 来创建隔离实例。普通 `pnpm start:web` 使用调用者的 home，不会恢复这些插件。

启动器使用 `.dsh-local` 作为 `DSH_HOME`，使用 `.dsh-local/oldaai-data` 作为 `OLDAAI_DATA_DIR`。它保留已有配置，不会自动应用含模型偏好的已保存配置叠加层。项目数据、Agent 团队状态和默认工作区仍使用仓库外的原有路径，具体位置见 `profile.json`；此存档不迁移或备份这些目录。凭证、环境密钥、会话、运行数据库、缓存和已安装的 `node_modules` 均不纳入。安装后需在新实例中配置模型与凭据。
