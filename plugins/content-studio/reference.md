# OLDAAI 内容工作室 DSH 插件

本插件将已确认的 OLDAAI 交互原型接入 DSH 原生工作区，保留五个模块、11 个页面。Host 负责本机产品资料、品牌、素材文件、任务与备份；Client 通过 DSH 的主面板和侧栏入口打开工作室。

当前兼容 **DeepSeek Harness 0.3.0-beta.1**，包名 `@oldaai/dsh-content-studio`。`0.1.3` 已在本机 DSH 验证 Host bootstrap、侧栏入口与五模块总览，页面未出现未处理错误；业务目录为 `E:\codex项目\图片视频工作台\OLDAAI-data`。**真实供应商账号、付费生成和完整业务流程仍未验收。** 自动检查、接口样本验证与真实宿主验证分别记录，验收步骤见 [docs/acceptance.md](docs/acceptance.md)。

## 共享模拟商品

启用共享模拟插件后，`sharedMock: true` 将工作室切换到业务数据目录下独立的 `shared-mock` 子目录，原有素材与任务保持原目录。商品选择读取共享层的统一编号、名称、SKU、品牌、材质和描述；ERP 修改后刷新可见。商品基础资料由 ERP 维护，工作室只保存素材、文件夹和该商品的封面/场景，不复制商品事实。模拟模式不允许新增独立商品或导入其他商品编号；停用共享插件可恢复原库。

本次不创建示例素材文件、图片、视频或生成任务。模型生成仍取决于真实配置和用户提交；只读联调不调用生成接口。

## 功能范围

| 功能 | 当前实现与条件 |
|---|---|
| 产品、品牌、素材与文件夹 | SQLite + 实际文件存储；保存冲突检查，删除文件夹保留素材，按产品归组 |
| 商品图片与原图修改 | 使用已配置的 Seedream；提交真实产品参考文件、生成批次与新版本 |
| MiniMax 图片 | 支持当前适配器核实的文生图；商品参考与商品原图编辑应选择 Seedream |
| A+ 内容 | 从现有页面提交图片需求；生成结果仍需按实际平台要求检查文字、尺寸和商品细节 |
| 视频方案 | 使用宿主默认设置中的 DeepSeek 生成可编辑文字分镜；参考视频分析仍使用已配置的视觉模型 |
| TK 参考分析 | MiniMax M3 视觉分析接入；上传的视频由 FFmpeg 抽取真实帧，也可提交供应商能访问的视频 HTTPS 直链 |
| 视频制作 | Seedance 或 MiniMax 生成；多镜头、配音和合成需要配置 FFmpeg 与相应模型 |
| 视频配音 | MiniMax TTS 作为视频制作环节；声音 ID 由已开通账号配置 |
| 授权演员口播 | Seedance 的已批准人物资产、逐镜头 MiniMax 配音与本机合成；需要明确配置演员映射与支持的模型 |
| 任务 | 保留输入快照、状态与供应商任务 ID；支持取消和受限制的失败重试 |
| 下载与备份 | 单文件下载、素材 ZIP、含原始文件的完整 ZIP 备份；兼容旧原型 JSON 导入 |
| DSH 对话工具 | `oldaai_studio` 与界面共用业务方法；Agent 提交和重试生成走 DSH 审批 |

高级视觉分析与授权演员口播已有调用链实现，仍须以真实账号验收权限、费用和生成质量。视觉分析生成可编辑分镜，不保证逐帧还原原片；抽帧不能证明原声内容，本版不提供原音转写。链接须是供应商可访问的视频文件直链，不能直接解析 TikTok 商品页或短链。人物与参考音频联合生成不承诺逐字精确口型；独立音频生成入口仍未接入。旧原型的示例素材带来源标记，不能作为真实文件下载。

供应商配置只是本机调用设置，不能证明账号已有模型权限或余额。使用供应商控制台实际开通的模型 ID 或 Endpoint ID；不要把界面里的显示名称直接当成 API 模型 ID。

## 运行条件与本机数据

- 使用目标 DSH 版本及其 Node Host；开发检查需要 Node 22.13+，本次开发环境为 Node 24。数据层使用内置 `node:sqlite`，出现 `ExperimentalWarning` 是所用 Node 版本的模块提示，应与实际测试失败分开判断。
- `OLDAAI_DATA_DIR` 指向独立业务目录，例如 `E:\OLDAAI-data`。其中 `studio.sqlite` 保存资料与任务，`files/` 保存真实文件；目录不放在插件包、DSH 安装目录或 `$DSH_HOME` 内。
- 未设置数据目录会阻止 Host 激活并显示清楚的配置错误。未配置生成模型时仍可管理本机资料，对应生成能力不可用。
- 单个普通文件上限为 200 MiB；单包完整备份上限为 512 MiB。ZIP 解压同时限制条目与实际输出体积，拒绝路径穿越、重复路径、符号链接、损坏 CRC、加密及 ZIP64。
- FFmpeg 是用户提供的独立可执行程序。通过 `OLDAAI_FFMPEG_PATH` 或 Host `ffmpegPath` 指定，不随插件打包，也不依赖剪映或其他软件的固定安装路径。视频处理会检查 H.264/AAC 编解码能力；供应商模型本身的比例、分辨率和单镜头时长限制仍然适用。

数据保存在电脑上。提交生成时，相关提示词、产品资料和参考素材会发送给所选供应商；生成结果下载到本机。此版本没有云端账号同步或多人共享数据库。

Client 通过 exact `POST /api/oldaai/rpc` 发送 `{operation,payload}`，Host 注入 `connection` 与 `tools`。该路由沿用 DSH Connection 的认证与 Host/Origin 检查；界面和 `oldaai_studio` 工具共用同一个业务调用函数，Agent 生成与重试仍须经过宿主审批。接口详情见 [docs/data-api.md](docs/data-api.md)。

## 配置环境变量

`cordis.patch.yml` 只读取下表中的非密钥配置；`keyEnv` 保存的是密钥**变量名**。真实密钥仅由 Host 在运行时读取，不写入 patch、前端或备份。

| 变量 | 用途 |
|---|---|
| `OLDAAI_DATA_DIR` | 必填，本机业务数据目录 |
| `MINIMAX_API_KEY` | MiniMax API 密钥，仅 Host 读取 |
| `ARK_API_KEY` | 火山方舟 API 密钥，Seedream 与 Seedance 共用 |
| `OLDAAI_MINIMAX_IMAGE_MODEL` | MiniMax 文生图模型 ID；当前适配 `image-01` / `image-01-live` |
| `OLDAAI_MINIMAX_TEXT_MODEL` | 独立 MiniMax 适配器的文本模型 ID；工作室文字视频方案使用宿主 DeepSeek 设置 |
| `OLDAAI_MINIMAX_VISION_MODEL` | 参考视频视觉分析；当前适配 `MiniMax-M3` / `MiniMax-M3.1-Flash-Preview`，须先开通 |
| `OLDAAI_MINIMAX_SPEECH_MODEL` | TTS 模型 ID |
| `OLDAAI_MINIMAX_VOICE_ID` | 账号可调用的声音 ID |
| `OLDAAI_MINIMAX_VIDEO_MODEL` | 可选 MiniMax 视频模型 ID |
| `OLDAAI_SEEDREAM_MODEL` | Seedream 模型 ID 或 Endpoint ID |
| `OLDAAI_SEEDREAM_PROFILE` | Seedream 能力档位：`4.0`、`4.5`、`5-lite` 或 `5-pro`；Endpoint ID 需明确填写 |
| `OLDAAI_SEEDANCE_MODEL` | Seedance 模型 ID 或 Endpoint ID |
| `OLDAAI_ARK_ACTORS_JSON` | 可选，最多六位已批准人物资产的 JSON 映射，结构见下文 |
| `OLDAAI_ARK_APPROVED_ASSETS_JSON` | 可选，允许适配器引用的已批准图片、视频、音频资产清单 |
| `OLDAAI_FFMPEG_PATH` | 需要本机视频合成时指定 FFmpeg 可执行文件路径 |

只填写实际需要且已开通的模型，空值不会自动替换成一个默认付费模型。MiniMax 的默认区域为中国区；全球区账号需要在工作区 bundle 配置 `providers.minimax.region: global`，并保留该 providers 的其他必要配置。修改 Host 配置或环境变量后应完整重启 DSH。Loader 对同一行的 `config` 是整体替换，不做深合并。

Windows 非密钥设置示例，路径按本机实际情况修改。下面仅是文档示例，本轮未执行：

```powershell
[Environment]::SetEnvironmentVariable('OLDAAI_DATA_DIR', 'E:\OLDAAI-data', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_FFMPEG_PATH', 'C:\Tools\ffmpeg\bin\ffmpeg.exe', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_SEEDREAM_MODEL', '<已开通的Seedream模型或Endpoint ID>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_SEEDREAM_PROFILE', '<4.0、4.5、5-lite或5-pro之一>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_SEEDANCE_MODEL', '<已开通的Seedance模型或Endpoint ID>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_MINIMAX_TEXT_MODEL', '<已开通的MiniMax文本模型ID>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_MINIMAX_VISION_MODEL', '<已开通的MiniMax-M3视觉模型ID>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_MINIMAX_SPEECH_MODEL', '<已开通的MiniMax语音模型ID>', 'User')
[Environment]::SetEnvironmentVariable('OLDAAI_MINIMAX_VOICE_ID', '<账号可调用的声音ID>', 'User')
```

密钥占位示例。尖括号内容必须在本机替换；不要把真实密钥发到聊天中，也不要原样保存占位文字：

```powershell
[Environment]::SetEnvironmentVariable('MINIMAX_API_KEY', '<仅在本机填入MiniMax密钥>', 'User')
[Environment]::SetEnvironmentVariable('ARK_API_KEY', '<仅在本机填入方舟密钥>', 'User')
```

User 环境变量要由新进程继承。完整退出 DSH 后，从已取得新环境的终端重新启动；必要时重新登录 Windows。当前 PowerShell 的 `$env:变量名` 不会自动随上述 User 设置更新。模型设置界面只显示可调用配置与能力状态，不显示密钥。

演员映射从自己的方舟账号复制已批准 Asset ID；插件不创建、猜测或授权人物资产，也不会把普通上传照片当成已批准人物。`index` 对应现有演员位置 `0`–`5`；`id`、位置和 Asset ID 各自唯一。下面的尖括号为结构占位，必须替换后才可使用；未配置时保持空值或 `[]`，口播生成不可用：

```powershell
$actors = ConvertTo-Json -Compress -InputObject @(
  @{ index = 0; id = 'presenter-1'; name = '我的授权演员'; assetId = '<从方舟控制台复制已批准的Asset ID>' }
)
[Environment]::SetEnvironmentVariable('OLDAAI_ARK_ACTORS_JSON', $actors, 'User')

$approvedAssets = ConvertTo-Json -Compress -InputObject @(
  @{ kind = 'image'; assetId = '<从控制台复制已批准的图片Asset ID>' }
)
[Environment]::SetEnvironmentVariable('OLDAAI_ARK_APPROVED_ASSETS_JSON', $approvedAssets, 'User')
```

`approvedAssets.kind` 只接受 `image`、`video`、`audio`；该清单是调用许可范围，不是自动导入素材库，也不保证账号侧资产仍有效。人物资产无需重复加入图片清单。Loader 的对应字段为 `providers.minimax.visionModel`、`providers.ark.avatars` 与 `providers.ark.approvedAssets`，可直接提供数组；环境变量用 JSON 文本。配置无效时阻止 Host 激活，不回显密钥或整段原始配置。

“已配置”表示本机具备模型、密钥变量和所需能力配置，**不等于真实账号已验证**；模型列表的 `accountVerified` 保持 `false`，由验收记录另行记录真实结果。上传视频的视觉分析还需要可用的 FFmpeg；授权演员成片需要 FFmpeg、MiniMax 配音模型/声音及支持已批准人物与音频参考的 Seedance 模型。Endpoint ID 无法表明视频能力时，应在完整 bundle 配置中据实际模型明确设置 `providers.ark.videoCapabilities`，不能凭空打开能力。

## 检查与打包

以下命令用于含 `scripts/`、`tests/` 与锁文件的**完整源码目录**。DSH 安装包使用已经构建的 `client.js`，安装时无需执行开发命令：

```powershell
npm ci --legacy-peer-deps --ignore-scripts
npm run build
npm test
npm run check:bundle
npm pack --dry-run
npm run package:release
```

该 `npm ci` 命令跳过由已安装 DSH 提供的宿主 peer，只安装锁定的开发依赖 Acorn；Host 运行时没有额外 npm 依赖或原生 SQLite 扩展。已构建的 `client.js` 可直接随包交付。构建输入是包内保留的最终原型，改动交互时先维护该原型与对应适配，再重新构建。

`check:bundle` 校验 manifest、包内路径、入口与 Client factory 名称、patch 形状、分发清单以及 `node --check` 语法；不执行 Host 或 patch 表达式，不安装插件，不改 profile。它不替代 DSH Composer、真实 UI、真实审批与供应商账号验收。部分测试使用本机 HTTP 样本；如果运行环境禁止本机网络，需要在允许回环网络的开发环境运行，不能据此声称真实供应商已通过。

`package:release` 在检查通过后生成 `release/` 下的安装 `.tgz`、完整源码 `-source.zip` 和 `SHA256SUMS.txt`。安装包含已构建 Client 与运行所需源码，不带测试、构建工具或原始交互 HTML；源码包保留锁文件、原型、脚本和测试，供重新构建与检查。两包均不包含本机依赖、缓存、测试临时目录与截图产物，也不包含业务数据或密钥配置。打包不会安装、发布或启用插件。

## 安装、升级与移除

本机已按用户授权安装并验证 `0.1.3`。在其他机器安装时，正常路径是在 DSH 的 Plugins 页面选择交付 bundle，安装并选中启用，然后重启或按 DSH 提示重载。安装与选中启用是两个动作。入口应出现在侧栏的“OLDAAI 内容工作室”，不得通过直接编辑 profile 或复制文件进 `$DSH_HOME` 代替插件管理器。

如果用户明确选择 CLI 路线，Windows 对应命令如下，`<bundle绝对目录>` 是包含本文件与 `package.json` 的目录；此命令本身不代表已选中启用：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add '<bundle绝对目录>'
```

macOS / Linux 对应 `dsh plugin --profile <目标profile> add '<bundle绝对目录>'`；桌面 profile 以实际安装提供的名称为准，随后通过 Plugins 检查选择状态。不同版本的菜单或 CLI 参数应以该安装版的帮助为准。

升级前导出完整备份；通过 Plugins 更新 bundle 后完整重启，让 Host 与 Client 加载同一版构建产物。替换目录里的 JavaScript 不会自动替换已加载模块。

回滚时在 Plugins 页面取消选中或移除 `@oldaai/dsh-content-studio`，按提示重载。插件只追加自己的行、主面板和路由，不覆盖宿主插件。**取消启用或卸载保留 `OLDAAI_DATA_DIR` 的资料**，之后重新安装仍可使用同一目录。删除业务数据是独立动作，本包不会自动执行。

数据结构、真实 RPC DTO、调用示例与备份格式见 [docs/data-api.md](docs/data-api.md)。更多安装版源码依据和未验证部分见 [docs/dsh-contract.md](docs/dsh-contract.md)。第三方组件说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
