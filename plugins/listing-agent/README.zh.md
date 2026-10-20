# Listing 编写 Agent

[English](README.md) | 中文

每个插件使用独立的原生会话。侧栏统一显示普通聊天标题，点击历史记录会恢复所属插件；新建聊天保留当前插件。归属保存在当前浏览器，之前无归属的聊天仍为普通对话。

面向 DeepSeek Harness **0.2.1-alpha.4** 的本地插件，包名 `@local/dsh-listing-agent`，版本 `0.2.9`。

DSH 原生会话工作台按 3:2 分配创作区与商品库。新对话位于顶部右侧，任务记录保留在商品面板中。空白会话保留顶部标题，创作区整块向下对齐：四大分类、场景按钮、连为一体的引导卡、原生输入框及商品库／偏好／语言工具条整体移动，使工具条靠近右侧商品库面板底边。Listing 页面隐藏通用的团队、自动化和技能快捷入口，普通聊天仍保留这些入口；已有对话保留原生滚动和输入布局。内容宽度不超过 800 px 时，通过页签切换创作对话与商品资料。商品搜索始终可见，商品库失败时提供重试和可展开的错误详情，同时保留已有商品。全案撰写、专项优化、合规检查、AI 导购共 11 个场景分别提供引导表单，生成结果在聊天中提供编辑卡。沿用宿主深浅色主题；原型的热卖榜、提示词库、词库、技能开关与商品收藏未纳入，工具箱条只保留商品库与偏好两个可用入口。

## 安装

推荐打开 DSH 的「插件」页面，从本地目录导入本包并启用：

```text
E:\deepseek-harness\plugins\listing-agent
```

也可以在 DSH 内让其 Agent 使用 `plugin_manager`，`action: install_bundle`，`target` 指向本包的绝对目录或交付的 `.tgz`。这是 DSH 内的工具，Codex 无法代替调用。

需要脚本安装时，可由操作者运行本机已核对的 CLI：

```powershell
$listingDshCli = 'C:\Users\80412\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd'
& $listingDshCli plugin --profile desktop add 'E:\deepseek-harness\plugins\local-dsh-listing-agent-0.2.9.tgz'
& $listingDshCli plugin --profile desktop list --depth 0
```

macOS / Linux：

```sh
dsh plugin --profile desktop add '/absolute/path/local-dsh-listing-agent-0.2.9.tgz'
dsh plugin --profile desktop list --depth 0
```

安装和选中是不同状态。CLI 安装后仍需在插件页确认选中、加载状态正常，并检查「Listing 创作」入口。替换已安装版本后重启 DSH，再刷新客户端；已打开页面不会自动替换旧客户端代码。

## 使用

1. 在 DSH 打开工作区和原生会话，点击「Listing 创作」入口。
2. 在右侧「我的产品库」搜索并引用产品，或导入 TXT / CSV。已引用商品可切换「自有 / 竞品」角色：自有商品是待写对象，竞品角色仅作差异参考，不会进入生成结果。
3. 在「Listing 创作」页面用分类标签和场景按钮选择场景；创作卡默认显示场景引导条，点击「填写场景信息」展开专属表单——产品资料（必填）、参考竞品（ASIN 引导或文本输入，1–20 个）、原站点文案（迁移必填）、买家问题（导购）、优化目标（诊断）、批量逐行商品（`名称 | 卖点`，最多 50 行，可上传 CSV 或下载模板）。品牌、关键词、站点与语言位于「生成偏好与输出设置」，站点和语言也可在输入框下方工具箱条的「偏好」中调整。切换「自由输入」可隐藏引导卡直接在原生输入框描述需求。可一键填入标注为演示资料的示例。
4. 检查原生草稿后，使用 DSH 原生发送按钮。模型、附件、MCP、技能、权限、流式输出和停止操作均使用当前 DSH 会话设置。
5. 完整回合结束且结构化结果校验通过后，聊天中出现可编辑结果卡。结果卡按场景展示：标题专项隐藏五点编辑区；合规与导购默认展示检查 / 买家问答页签；关键词专项默认展示关键词页签。编辑后保存，再复制或导出 TXT / CSV。

未发送的引导表单会自动保存为会话工作稿，重启后恢复正在填写的分类、场景、字段、已引用商品、角色和文本附件。生成前会保存任务与商品资料快照。准备草稿不调用模型；发送后才由 DSH 执行生成。停止、失败和不完整结果会保留原始聊天内容，不会被记为成功。可以在任务记录中恢复资料（含竞品参考与原文、问题、目标等专属字段），再发起新任务；结果卡可对单商品重新生成。选择已保存的旧版本会将其载入编辑区，确认保存后新增版本。

批量任务要求模型一次返回所有指定商品，最大 50 条。缺项或格式错误会标记为需补充，原始回复仍在聊天中；可恢复任务并缩小商品范围重试。首版不承诺无人值守的逐商品后台调度。


重复导入 CSV 时，名称、品牌、ASIN、卖点、关键词和来源与本工作稿已导入商品完全一致的行会被跳过，保留原商品 ID 与角色。资料不同的行独立保留，已有重复记录不自动删除。导入提示显示新增和跳过数量。输入框下方显示当前站点与语言，切换场景时继续保留所选偏好。

载入历史版本或编辑结果后，可点击「放弃修改，返回最新版本」恢复最新保存内容，不新增版本。导出使用已保存内容，按商品 ID 从任务快照匹配名称。TXT 包含商品名称；CSV 在原有七列后追加 `Product Name` 列。

生成的任务先显示场景、商品名、站点、语言和创作要求，再附任务标记及结果格式，供工作台关联回复与已保存任务。带标签的手填资料使用「商品」「产品」或 `Product name` 行作为商品名，并保留其余全部资料，包括使用限制。完整文案任务包含独立商品描述，结果卡支持编辑、复制和保存；TXT 包含该描述，CSV 在保存结果含有该字段时追加 `Description` 列。没有描述的旧草稿仍可读取，不会自动补写文案。

## 商品资料与能力边界

- 「我的产品库」通过 `localData` 读取选定字段。浏览只查询有限数量的商品名称，引用时读取任务相关事实并保留准确内部引用。查询不写商品；共用服务不可用时仍可手动填写或导入文件。
- TXT 导入为文本附件（同名替换、最多 10 份、可移除）并随任务完整传递；CSV 每行一个商品，UTF-8 编码，支持 BOM、引号、逗号和单元格换行。
- CSV 列为 `name,brand,features,keywords`，支持 `id,asin,source` 与对应中文表头。卖点用分号或换行分隔，关键词用逗号、分号或换行分隔。不能使用重复/同义表头或空名称。
- 只填 ASIN / 链接不会自动读取 Amazon 页面。首版没有真实榜单、价格、评分或搜索量服务，不导入原型演示商品作为真实产品。
- 合规检查输出风险、依据和待核实项；导购问答提供资料承接检查及验证方案。首版没有连接 Alexa 外部实测服务。
- 结果结构不完整时，原始回答可继续在原生对话中查看。模型输出格式也需要安装后的真实生成验收。

## 保存与迁移

原生会话记录归 DSH 管理。任务、竞品参考、编辑版本与工作区偏好存于插件的 `listing_agent` 数据域；未发送的引导表单另存为会话工作稿（每会话一份，重启后恢复）。模型运行结果与编辑版本分别保留；后续新任务可显式引用保存的版本。不同会话之间隔离任务和文案。并发保存采用版本检查，过期写入被拒绝，界面保留当前编辑。

旧 HTML 的 `127.0.0.1` 浏览器数据不会被插件自动读取。需要迁移时，可在旧页面开发者控制台把 `localStorage.getItem('dsh-listing-prototype-v1')` 的值自行保存为 `prototype-snapshot.json`，再运行：

```powershell
node scripts/migrate-prototype.mjs prototype-snapshot.json legacy-import.txt
```

将输出 TXT 在插件中显式导入。工具保留旧编辑文字，忽略图片二进制，将旧草稿和演示资料标为未经核实；不会把它们伪装成真实模型运行结果，也不会覆盖现有文件。

数据域 schema 版本为 1。升级若改变 schema，需要显式迁移；当前版本不执行自动跨版本迁移。

## 配置与依赖

使用宿主模型，不额外索取 API 密钥。运行时依赖宿主提供的 Cordis、Schemastery、Storage Domain、Tools、Sessions、Session Projections 与相关 Client UI 服务；npm 依赖仅 `zod ^4.4.3`。React 通过宿主 ModuleLoader 获取。包内不含模型 SDK、CDN、浏览器内第二个聊天输入框或 DSH 本体。

| Config 字段 | 默认值 | 用途 |
| --- | --- | --- |
| `defaultSite` | `US` | 新任务默认站点 |
| `defaultLanguage` | `en-US` | 默认输出语言 |
| `maxImportBytes` | `2097152` | TXT / CSV 字节上限，2 MiB |
| `maxBatchItems` | `50` | 每任务商品数上限，最多可配置为 50 |
| `maxTasksPerSession` | `100` | 每会话任务数上限 |
| `maxStoredBytes` | `20971520` | 插件任务、资料、版本合计上限，20 MiB |
| `maxDraftVersions` | `50` | 每条文案保留最近版本数 |

默认 patch 仅插入 `@local/dsh-listing-agent` 自己的行，不禁用或替换宿主及其他插件行。由插件管理器管理配置；若用户配置层覆盖同一行的 `config`，覆盖的是完整对象，不是深度合并。

## 开发与验证

```powershell
npm run build
npm run check
npm test
```

`build` 只把本地 CSS 内联进客户端，无构建依赖或网络资源。`test` 包括 CSV、协议匹配、会话隔离、完成状态、版本冲突和迁移测试。`node scripts/verify-runtime.mjs` 是额外离线集成检查，需提供匹配版本的 DSH 开发依赖；其使用真实 Cordis、Session、投影和 JSON 存储，Connection/Session 查找/Tools 注册使用测试边界替身，不代表已验证桌面传输或完整 ToolRuntime。`node scripts/verify-slots.mjs` 使用真实 SlotCore 验证 5 项注册与卸载清理，组件注册后不执行 React 渲染或原生编辑器操作。

结构校验、离线集成和浏览器原型测试都不能代替运行中的插件验收。安装后仍需验证：入口及原生输入框正常、控制台无槽位崩溃、真实模型生成后出现编辑卡、切换会话不串数据、复制/下载、重启恢复，以及宿主深浅色和窄窗口。

## 仓库内维护

源码位于 `plugins/listing-agent/`，由此构建、测试和打包；`client.css` 是样式源文件，`npm run build` 将它嵌入 `client.js`。`lib/` 内的 JavaScript 是本插件的业务源码，随 Git 跟踪。`.dsh-local` 与 pnpm 存储仅为运行副本，不是修改来源。

工作台使用 DSH 的公开 DOM 数据属性调整嵌入式编辑器，保留编辑器实例、模型、附件、权限与发送行为。宽屏左右分栏，窄屏通过「对话 / 商品资料」切换；搜索可展开，批量导入与任务记录位于右侧页签。管理商品通过共用 Client 服务打开已配置的 ERP 面板。原型演示商品与未接入的服务不进入运行数据。

使用[隔离开发配置](../data-access/development/README.zh.md)验证源码集成。商品资料读取需要 `@local/dsh-data-access` Web 服务和获准提供方，不要求安装旧独立商品库。正式提供方仍未接入，因此不要用本轮模拟配置替换现用实例。

## 停用与回滚

在 DSH 插件页停用或移除 `@local/dsh-listing-agent`。CLI：

```powershell
& $listingDshCli plugin --profile desktop remove '@local/dsh-listing-agent'
```

macOS / Linux：`dsh plugin --profile desktop remove '@local/dsh-listing-agent'`。移除后由插件生命周期清理入口、样式、投影和工具注册；不会主动删除原生会话或已保存的插件业务数据。

## 共用商品与成果

商品资料面板通过 `localData` 分页查询名称等选定字段，引用时再读取当前任务所需基础资料；带内部 ID 和修订号的输入快照保存在原任务中。商品页随后修改不会悄悄改变已准备任务。`listing_result` 经 Host 工作区成员校验后，仅在调用 Session 内提供已完成的保存文案、原始站点及版本；跨 Session 成果共享仍待明确任务与平台关联；读取不触发结果对账、模型调用或商品事实写入。
