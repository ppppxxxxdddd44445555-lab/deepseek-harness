# 项目交接记录

最近更新：2026-10-22。此文件保存用户确认的本地工作方式和交付记录；当前操作以本节开发流程为准，运行行为以源码和配置为准。

## 紫鸟店铺管理（2026-10-22）

源码开发版设置增加「店铺管理」，直接输入紫鸟 API Key 连接本机 Bridge，无需配置 Node 或 CLI 路径。Key 验证通过后由 Harness 凭据服务保存在 `local-dsh-erp/ziniao`，不写入 ERP 设置、浏览器持久存储或模型上下文；测试 CLI 的独立 `boss` 配置不自动导入。列表显示已授权的亚马逊店铺，可打开对应紫鸟窗口并查询当前 Amazon 美国站或广告页面。

商品标题、价格和广告预算、竞价、启停仅支持可明确识别的普通编辑表单。修改先预览店铺、对象、字段及前后值，人工勾选后才提交；Host 再核对授权、标签页、URL、字段和原值，令牌仅用一次。未知结果不重试；点击保存只记为已提交，必须到亚马逊核对。新建独立 `local_store_management` 版本 1 回执域，不改变现有 ERP 表或 Session 格式。移除连接或回退源码均不能撤销亚马逊修改；回执保留供核对。

已执行 ERP 包测试、根目录店铺管理定向测试、三项隔离 Chrome 测试、源码构建、build:check 和定向 lint。真实源码 Desktop 核对了设置入口、暗色布局、空连接状态、无效 Key 拒绝及输入清空；未在开发版保存真实 Key。官方 CLI 已验证真实店铺列表和李中活页面只读检查脚本，仍受亚马逊付款方式无效限制；真实商品和广告修改均未提交，尚未完成真实表单逐项验收。doc-sync 为 42 项通过、1 项失败，失败来自未改动业务技能文件的既有禁用术语。未打包、推送或发布。

## 候选库归属与流转（2026-10-21）

候选库按工作区和目标平台隔离，来源平台与目标站点分别保留。默认查看该目标库的全部未流转记录，「本次会话」仅进一步筛选；来源平台筛选不改变归属。其他模块通过候选工具只能新增和必要查重，目标平台必须明确，新增图片必填且默认待评估；重复新增不覆盖或追加已有资料。编辑、删除、批量标记和 ERP 流转仅由界面确认，Host 校验范围。两目标平台可分别评估相同来源商品，经确认可关联同一 ERP 产品；成功保存并完成关联后移入「已转入预开发」。

候选状态从版本 1 升为 2，存储域封装仍为版本 1。停机备份位于 `.dsh-build/candidate-library-20261021/` 的 `home-backup`、`electron-backup` 和 `code-version.txt`。旧候选不推断目标平台或站点，保留在「待确认归属」，由用户选中后明确分配。开发版实际迁移保留 8 条候选，旧字段与备份逐项一致；没有代用户分配目标，没有删除记录。恢复旧代码前先停机并恢复配套数据；仅回退源码无法还原状态版本。完整说明见[升级指南](docs/upgrade-guide/v0.3.0-beta.1/selection-development-products/guide.zh.md)。

定向自动化覆盖归属隔离、外部调用权限、图片必填与别名、重复新增、两平台关联同一 ERP 产品、失败重试和持久化重读；候选工具的正式 headless 会话回放通过。源码构建开发版核对了两个平台默认范围、8 条待确认记录、5 张正常图片和 3 条缺图提示，以及删除和归属确认弹窗、390px 容器布局；弹窗仅查看和取消。全仓 doc-sync 为 42 项通过、1 项失败，失败是未修改的业务技能文件中已有的禁用术语；不宣称全仓检查通过。未打包或推送。

## 选品工作台修复（2026-10-21）

本轮范围为选品工作台，以及入库必需的 ERP 产品写入与共用读取接口。调研表单跟随侧栏平台；候选可确认内部 SKU 后保存为 ERP 开发中产品，或明确关联已有产品；重复提交和候选关联失败后的重试复用原产品。调研资料与确认规格分开保存。候选顶部操作并入统计栏，窄容器使用卡片列表，图片可放大查看。

开发版停机备份保存在 `.dsh-build/selection-fix-20261021/` 的 `home-backup`、`electron-backup` 和 `code-version.txt`。按原调研会话的平台、美国站和商品编号补齐了 5 条候选的图片与类目，保留全部 6 条候选，手动记录“111”未修改。恢复方法与适配器范围见[升级指南](docs/upgrade-guide/v0.3.0-beta.1/selection-development-products/guide.zh.md)。备份不随 Git 克隆交付。

自动化验证覆盖 ERP 持久化、重复 SKU、关联冲突、提交后候选写入失败的恢复、磁盘保存后重建两个服务，以及工作区读取隔离。选品候选查询通过正式 headless profile 的无密钥会话回放。开发版中核对了 5 张图片加载、平台只读展示、入库确认卡，以及 1034、620、390 像素候选容器的统计栏与卡片布局。未在用户商品库实际新建测试产品，完整界面入库与整个 Desktop 重启验收留待下一次用户实测；全仓文档检查仍有其他改动引起的问题，不宣称全仓检查通过。未生成安装包或推送。

## 当前工作方式：桌面开发测试

功能测试统一使用连接本仓库的桌面“OLDA AI 开发版”快捷方式。入口为 `apps/desktop/scripts/start-development.ps1`：使用仓库锁定的 pnpm，构建当前源码后启动 Electron；已运行时只激活现有窗口。整仓构建、Host、插件组合或启动代码修改前先退出开发版，再通过快捷方式构建重启；仅修改单个 Client 时可定向构建该插件后重新加载窗口。测试完成且用户明确要求后再生成安装包；推送 GitHub、上传和发布分别等待指令。

开发版显式使用 `apps/desktop/.desktop-build/development/home` 保存 Harness 配置与会话，使用其 `oldaai-data` 子目录保存业务数据；Electron 配置和浏览器状态位于 `apps/desktop/.desktop-build/development/electron-user-data`。启动入口覆盖同名的继承环境变量，避免使用日常配置。需要测试凭据时在开发版中单独配置。

以下业务插件由工作区源码构建，并通过应用依赖直接解析到这些目录。`plugins/data-access` 在业务插件之前构建，新建配置默认启用其只读查询，已有配置的插件选择保留。

| 插件 | 源码目录 |
| --- | --- |
| 市场分析 | `plugins/market-analysis` |
| 选品工作台 | `plugins/selection-agent` |
| Listing 创作 | `plugins/listing-agent` |
| 亚马逊广告工作台 | `plugins/amazon-ads-workbench` |
| 邮件 | `plugins/mail` |
| 平台工作台 | `plugins/platform-workbench` |
| 达人合作 | `plugins/creator-workbench` |
| 业务技能 | `plugins/business-skills` |
| 跨境 ERP | `plugins/erp` |
| 内容工作室 | `plugins/content-studio` |

邮件的完整 JavaScript 模块模板、样式、Host 源码和测试保存在 `plugins/mail`，构建输出写入被 Git 忽略的 `lib`。ERP 的 Host、浏览器和共享适配入口已由维护源码构建，保持持久化表定义。内容工作室从恢复的前端模块和原型源文件重建，结合仓库现有模型、原生控件与共享商品补丁；重建界面与保留归档逐字节一致。其余尚未确认完整源码的插件继续使用已核对归档。

本地回退基准为分支 `codex/baseline-desktop-dev-20261020`，保留接入前的本地提交。当时的未提交补丁与新增文件另保存在 `.dsh-build/desktop-dev-baseline-20261020/`。每完成一项独立修改，运行相关验证，仅提交本项完整修改；其他对话或未完成的工作保留在原工作区。本地提交不触发推送。

Git 回退只恢复代码，不恢复数据库和设置。涉及数据格式变化时，先停止开发版，备份其 Harness home、业务数据与 Electron 配置，记录对应代码版本和恢复步骤；恢复旧代码前核对它能读取的数据版本。日常数据不用于开发版的数据迁移测试。

## Listing 修改撤销需求（2026-10-21，待实施）

用户要求先记录，暂不修改代码或已有数据。已确认的方向：文案只保留当前内容与修改前一版，修改后不满意可以撤销上次修改；不再让用户从不断累积的版本列表中选择、恢复并另存重复版本。

现有实现仍使用版本记录，选择旧版本会载入编辑区，保存后新增版本；本需求尚未实施，也未进行新的撤销测试。重启回读测试已确认导购方案、单品描述的 `TEST03` 和批量第二个商品的 `BATCH02` 保留，不能将该结果记为新撤销功能通过。

实施时需处理未保存修改的放弃、保存内容未变化、并发保存冲突、批量商品之间的隔离与重启后的前一版恢复。撤销后是否支持重做、已有多版本记录如何保留或清理尚未确认；不得据此直接删除历史数据。任何持久化调整前按本文流程停止开发版并备份，保留可恢复的数据与代码对应关系。

## Windows beta.2 发布（2026-10-21）

本次发布版本为 `0.3.0-beta.2`，沿用 Windows x64 未签名测试包及同一私有 GitHub 更新仓库。在独立发布工作区构建，不包含日常工作区尚未提交的桌面菜单修改。DSH 家族版本统一更新；应用自带的 11 个归档生成保留旧归档的兼容后继，逐文件确认只有清单版本与引擎声明变化，22 个内置插件的默认组合保留。源码业务插件增加 beta.2 兼容声明，存储格式不变。

发布附件为版本一致的 EXE、blockmap 和 `latest.yml`，预览版本标记 prerelease。已安装 beta.1 的目标电脑需要可访问该私有仓库且配置专用更新令牌；实际跨电脑升级须另行验收，推送源码或构建成功均不代表该验收完成。

## ERP 品牌业务工具（2026-10-21）

默认保护允许只读 `data_query` 与 `erp_brand_manage`。品牌工具仅开放列表与新增，复用 ERP 的业务校验、版本冲突检查及持久化服务；所有者与说明必须来自用户，重复请求复用请求标识。ERP 异步入口由 Cordis 等待，卸载先等待已有写入再关闭存储。既有存储域、表版本及 RPC 方法不变，无数据格式迁移。

内置清单增加 `@local/dsh-data-access`，新建业务配置默认启用；已有配置保留插件选择，通过原生插件管理启用即可。隔离 Desktop 已验证查询 discover、品牌新增、重启回读及 ERP 品牌页面显示，测试记录仅保存在开发版。未生成安装包、推送或发布。

## 当前方案：22 个应用自带业务插件

普通 Web 启动直接加载应用依赖中的业务插件，不再依赖恢复运行目录中的插件安装状态。清单为 [plugins/builtin-web.json](plugins/builtin-web.json)：11 个固定版本本地压缩包、11 个工作区源码包。插件保留独立 Host、Client、配置和存储，继续通过原生机制启停。

清单统一维护仓库相对路径、版本、压缩包 SHA-256、默认组合及顺序、源码构建入口和新配置数据目录；生成与检查工具同步应用依赖和启动清单。维护入口为 `pnpm run sync:builtins` 与 `pnpm run verify:builtins`。后续维护以这份清单为准，不把此前19个插件的旧存档恢复方案当作普通启动前置条件。

新电脑的正常流程：

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run start:web --no-open
```

依赖安装包含业务插件；启动阶段不下载或安装插件。`start:web` 使用正常 Harness home，`dev:web` 使用同一默认组合，`start:olda` 仅选择仓库内 `.dsh-local`，`setup:olda` 保留为显式的旧存档修复工具。

## 已有配置与数据

新配置的数据目录位于 `<Harness home>/oldaai-data`，项目和调度器分别位于其 `projects`、`agent-router` 子目录。已有配置、外部数据路径、自定义组合、停用选择、额外依赖和用户补丁保留，不自动搬迁个人数据。与旧基础 Web 默认组合完全一致的配置只采用新默认组合一次，通过迁移记录保留之后的停用选择。模型和账号凭据、会话及业务数据库不随 Git 传输。

重复副本迁移先使用 `pnpm run migrate:builtins --home "E:\deepseek-harness\.dsh-local"` 检查。停止对应实例后，加 `--apply` 才执行迁移；工具逐字节核验版本和内容，链接包须指向同一源码目录，并通过原生包管理操作移除副本。不同版本或有本地修改的副本拒绝自动迁移。

## 本次交接时的状态

- 用户报告本地实施完成，尚未提交或推送，未迁移当前运行实例；继续发布或迁移前，应重新核对当时的 Git、进程及配置状态。
- 已有验证记录报告：冻结锁文件安装、最终11个构建与类型检查步骤、空白配置的源码版与构建版启动、Host 激活与 Client 交付、停用重启、副本迁移及不同版本拒绝、定向 lint 通过；移除 `OLDAAI_DATA_DIR` 后也完成启动验证。
- 全仓文档和 lint 检查没有全部通过；详细失败与范围见验证记录，不能概括成“全仓检查全部通过”。尚未在另一台电脑实际克隆验证，也未进行 Desktop 打包或真实店铺、模型 API 验收。

行为与迁移说明以[升级指南](docs/upgrade-guide/v0.2.1-alpha.4/builtin-web-plugins/guide.zh.md)为准。详细执行证据见[本机验证记录](.dsh-build/builtin-web/verification.md)；后者位于本机构建目录，不应假定会随 Git 克隆存在。

## 历史桌面交付安排（2026-10-19）

当时用户仍在修改项目，仅授权准备依赖、Windows 构建工具及可复用运行资源。2026-10-20 已授权按本文顶部流程构建和启动桌面开发版；生成安装包仍等待用户明确要求，不根据聊天间隔推定测试已经完成，不覆盖并行修改。

交付顺序为：完成用户要求的修改 → 运行受影响的检查与构建（最终产物构建后运行 `build:check`）→ 验证内置插件和独立运行资源 → 生成 Windows x64 测试安装包 → 在干净、受支持的 Windows 系统上验证安装、首次启动及业务页面。目标电脑无需预装 Node、pnpm、Python 或开发工具；联网模型及外部服务仍需网络和账号配置。没有干净系统的验收证据时，不宣称任意新电脑均已验证可用。

首个测试包版本由用户确定为 `0.3.0-beta.1`，首个支持 GitHub 更新的安装包需要手动安装，后续按私有 GitHub Releases 自动检查更新。后续版本按实际阶段推进至 `0.3.0-beta.2`、`0.3.0-rc.1`、`0.3.0`；公共 API 稳定并决定承诺兼容性后再考虑 `1.0.0`。不因每次修改或打包自动晋级版本。包内版本不带 `v`，发布标题或 Git 标签可带 `v`；创建标签、上传和公开发布均需另外获得用户指令。

本轮环境准备已安装锁定的 pnpm 11.28.5 依赖、修复 Electron 44.7.0 Windows 程序下载，并安装 Microsoft Visual C++ Build Tools 2022 与 Windows SDK。执行 `package:desktop:win:x64:unsigned --check` 已通过工具链预检；系统 PATH 中原有 pnpm 仍报告 11.25.0，本轮通过 `npm exec --yes --package=pnpm@11.28.5 -- pnpm ...` 使用项目指定版本。

本轮用户要求等待前，已同步 346 个 DSH 家族 manifest 的版本字段为 `0.3.0-beta.1`，并为 18 个业务插件生成保留运行文件原字节的后继归档；原归档未覆盖。三个源码插件已更新版本和兼容声明。桌面本地未签名模式已调整为不要求更新服务，内置插件收集和 Desktop 默认组合适配也已修改。相关变更尚未提交，最终构建和安装验收尚未完成，后续必须与用户继续修改后的代码一并验证。

先前一次完整打包在 `prepare:runtime` 的 Electron 资源下载阶段失败，没有生成 EXE。诊断目录为 `apps/desktop/.desktop-build/packaging-runs/2026-10-19T12-49-04.341Z-HJgVMJ/`。不要把该失败记录或此前通过的构建当作最终版本的打包证据。插件源码测试已通过 8 项，桌面局部测试有分阶段通过记录；最后一次插件源码版本调整后已完成安装锁文件同步。

用户要求等待后，仅执行环境准备：Windows 工具链探针返回空失败列表，Electron 程序存在；Electron ZIP 与官方随包校验值已验证并缓存，按原打包下载 API 读取缓存成功。独立运行资源准备到 `apps/desktop/.desktop-build/prepared-environment/win-x64/`，复用下载缓存位于 `apps/desktop/.desktop-build/downloads/`。该资源的依赖检查、Office 文档读写 smoke 和内置 pnpm 11.28.5 检查通过；这属于第三方环境准备，不是用户当前应用源码的最终构建或安装验收。收到用户打包指令后，应根据最终源码及运行资源锁重新核对缓存，不能直接分发旧的应用构建产物。

## GitHub 更新准备

用户随后要求接入 GitHub 自动更新，并说明仅在自己的电脑上使用自己的账号。已按私有仓库方式准备 Windows 更新支持，目标沿用当前 origin：`ppppxxxxdddd44445555-lab/deepseek-harness`；未更改远端仓库设置，未验证其公开性或实际访问权限。将来用户明确完成修改后，使用 `pnpm run package:desktop:win:x64:unsigned --github-repository ppppxxxxdddd44445555-lab/deepseek-harness --github-private` 打包。加 `--check` 仅执行配置和工具预检，不构建。签名版本可使用同一仓库参数，但仍需签名凭据。

目标电脑通过专用环境变量 `OLDA_DESKTOP_GITHUB_TOKEN` 提供仅限该仓库、Contents 读取权限的令牌；令牌不写入源码、打包配置或安装包，也不要让用户发送到聊天中。主进程启动时取走变量，避免 Host 与工具进程继承它。缺失或失效的令牌仅使更新检查失败。客户端自动检查，下载和安装仍需用户确认，不自动强制重启。推送源码不等于发布更新：最终验收后还需显式授权，将 EXE、blockmap 和 `latest.yml` 放入同一版本的已发布 GitHub Release。

此次仅调整更新代码、文档并执行定向测试及不生成代码的桌面 Host 类型检查；没有重新构建当前业务代码、生成安装包、设置令牌或发布 Release。真实私有仓库下载、安装升级、干净 Windows 验收及最终完整构建仍待用户完成修改后执行。操作说明见 [GitHub 更新](apps/desktop/packaging/README.zh.md#github-updates)。

## Desktop 仅 API Key（2026-10-19，本仓库已实施）

`E:/deepseek-harness` 的 Web 和 Desktop 默认组合均停用 `deepseek-account`、`llm-deepseek-account`、`ui-settings-account`、`account-controller`；CLI profile 保留账号能力。Desktop Welcome 只提供添加 API Key、稍后配置、保存和返回；主进程、preload 和欢迎后端不再订阅或调用账号登录。启动检查所有可配置提供方的密钥元数据，保留原生凭据服务写入、本地 token/cookie 鉴权、`dsh://open` 以及现有凭据和工作区。

回归覆盖：默认组合表达式、主进程不订阅账号或打开授权链接、中英文欢迎页快照、窗口所属 frame 校验、编译后的 preload，以及实际构建版 Desktop Host 的空白配置、旧账号配置补丁和 API Key 保存重启。新增升级指南为 [Desktop 使用 API Key](docs/upgrade-guide/v0.3.0-beta.1/desktop-api-key-only/guide.zh.md)。构建同时修复了更新器脚本在 `lib/types` 下解析路径不正确的问题。

本轮实测：`build:artifacts` 9 步通过，随后 `build:check` 2 步通过；9 个定向测试文件 192 项通过，构建版 preload 2 项和 Host 启动持久化 1 项通过；定向 oxlint、文档配对、升级指南、Model Experience 检查通过。全仓 doc-sync 未全通过，其他插件双语、生成目录、既有 README、持久化目录和 Windows 符号链接权限等问题仍需独立处理。未做安装包或另一台机器验收。

本轮未提交、未推送、未重启用户实例。后续发布必须包含本次源码、bundle、测试、欢迎页期望文件删除和升级指南，并重新核对当时工作区。远端旧提交和既有安装包不会因本地修改自动改变；新仓库需安装依赖并构建后启动，已运行的 Desktop 需重启。

## 本次 Windows 安装包交付（2026-10-19）

用户已明确要求继续打包并推送远端源码，本节取代前面的等待打包安排。版本保持 `0.3.0-beta.1`，Windows x64 未签名模式，更新仓库为 `ppppxxxxdddd44445555-lab/deepseek-harness`，私有 GitHub 更新元数据已核对；未创建标签、上传安装包或发布 Release。

安装包位于 `apps/desktop/.desktop-build/targets/win-x64/unsigned-artifacts/olda-ai-0.3.0-beta.1-win-x64-unsigned.exe`，大小 311697542 字节，SHA-256 为 `d4c0799502cb0e3c79860ec510a50610a593d8a23a3459756e392a717406a92c`。同目录包含 blockmap 与 `latest.yml`，更新文件的 SHA-512 和大小已与 EXE 核对。安装包及诊断属于被 Git 忽略的本地产物，不随源码推送。

完整构建 11 步及最终 `build:check` 两步通过；空白 Web/Desktop 组合、源码版与构建版 Web、API Key 保存重启、应用目录保护快照及定向回归通过。成品运行时 smoke 通过，包含 Node、Python、pnpm、原生模块、离线插件安装移除、Office 文档转换和技能发现。干净 Windows 安装及真实私有 Release 更新仍未验收。

首轮因 Electron 校验文件直连超时失败；使用系统已有的本地代理访问官方校验文件后，运行资源准备通过。后续修复 Windows 系统 tar 读取中文 PAX 路径失败，以及内置归档文件名中加号不符合描述文件规则的问题；使用 JavaScript tar 解析器读取元数据，复制资源包时规范文件名，不改变归档字节或版本。修复含真实归档与重复 manifest 的回归测试。

最终恢复记录为 `apps/desktop/.desktop-build/packaging-runs/2026-10-19T14-19-10.759Z-psmqRp/`，`result.json` 的 `success` 为 true；它复用上一轮已成功的构建、包归档和运行资源，重新执行资源包收集、dsh 安装、electron-builder 与成品 smoke。恢复日志为 `.dsh-build/desktop/package-recovery.log`。原始导入副本保留在 `.dsh-build/creator-workbench-import-20261019/`，维护中的源码位于 `plugins/creator-workbench/`。

全仓检查不能概括为全部通过：doc-sync 42 项通过后，引用检查的数值误报已单独修复复验；完整 lint 的 8 项错误位于未修改文件，定向及暂存 lint 通过。hygiene 首次 16 项通过、5 项失败；工作区 peer 声明与 Windows NodeNext junction 已修复，349 个包声明消费检查通过，仍有既有 vendor 映射、产品包分类及 Windows 物化符号链接配置检查问题。详细日志在 `.dsh-build/desktop/`，不随 Git 克隆传输。
