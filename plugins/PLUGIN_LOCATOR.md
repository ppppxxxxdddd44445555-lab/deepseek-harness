# DeepSeek Harness 本地插件修改位置索引

## 用途

供 AI 按需求定位本仓库 `plugins/` 中的 19 个本地插件，区分插件业务、Host、Client、装配配置与 DSH 宿主代码。安装清单以 [installation.json](installation.json) 为准；本文根据该清单选中的安装包内容核对，适配目标为 DSH `0.2.1-alpha.4`。

## 快速定位顺序

1. 用下表的中文功能和 npm 包名匹配需求，先确认具体插件；两个团队插件分别是 `@nanmicoder/dsh-agent-teams` 和 `@orld/dsh-agent-team`。
2. 读取对应安装包中的 `package.json`、`README.md`、`cordis.patch.yml`，确认导出入口、配置和注入依赖。下表中的内部路径均相对于压缩包的 `package/`，不是仓库中已展开的源码目录。
3. 页面和交互先查 Client，业务规则和存储先查业务模块，工具注册和 RPC 先查 Host。实际加载入口由 `package.json` 的 `exports`、`dsh.client` 和 bundle patch 共同决定。
4. 修改前阅读根 [AGENTS.md](../AGENTS.md)；涉及宿主 `packages/` 时先读 [架构](../docs/architecture.zh.md)、适用的子目录指令和 [防御模式](../docs/defensive-patterns/README.zh.md)。

## 插件功能与包内入口

下表是修改起点，不代表业务流程已验收。`lib/`、顶层 `client.js` 等可能是构建产物；优先寻找原始项目及其构建脚本，不能把入口文件存在当作源码齐全。

| 想修改的功能 | npm 包名 | Host / 业务起点 | Client / 样式起点 |
| --- | --- | --- | --- |
| 电商任务路由、标签、Ollama、调度 | `ecommerce-agent-router` | `src/dsh-plugin.mjs`；`src/router.mjs`、`src/pipeline.mjs`、`src/ollama-labeler.mjs`、`src/live-scheduler.mjs`、`src/state-store.mjs`；配置模板在 `config/` | 无 Client 声明；工具输入另查 `src/dsh-task-schema.mjs`、`contracts/` |
| 亚马逊广告工作台 | `@local/dsh-amazon-ads-workbench` | `index.js`；`core/index.mjs`、`core/demo.mjs`、`lib/service.mjs`、`lib/bridge.mjs` | [源码](amazon-ads-workbench/)；`ui/entry.jsx` 构建为 `client.js`；0.2.0-olda.1 保留下载中心目录与配置页签，并接入SP广告管理、账户同步、报表与执行计划；AI复用DSH原装model.selection模型/推理菜单，关闭即清空临时侧聊，Host见`lib/temporary-assistant.mjs`；patch 中 `mode: demo` |
| 案例库、案例编辑与运行 | `@local/dsh-case-center` | `index.js`；`core.js`、`runtime.js`、`seeds.js` | `client.js`；`locale/zh.json`、`locale/en.json` |
| 免费研究、搜索抓取、供应商选择 | `@local/dsh-free-research` | `index.js`；`lib/providers.js`、`lib/router.js`；`examples/paid-fallback.yml` | 无 Client 声明；本地化文件在 `locale/` |
| 全局指令、偏好、自动记忆 | `@local/dsh-global-instructions` | `index.js`；`src/preferences.js`、`src/automatic-memory.js`、`src/host-memory.js`、`src/memory-backend.js`、`scripts/memory-worker.py` | `client.js`；同时含 `src/client.js`、`locale/`，需核对构建关系 |
| Listing 工作台、生成和结果投影 | `@local/dsh-listing-agent` | `index.js`；`lib/core.js`、`lib/host.js`、`lib/projection.js`、`lib/legacy.js` | `client.js`、`client.css`、`locale/`；附 `scripts/build.mjs`、`test/` |
| 跨境 ERP、经营总览、产品与仓库导航 | `@local/dsh-erp` | `lib/index.js` 保留原发行 Host；[界面交付](erp/ui/README.zh.md) | [维护源码](erp/README.zh.md)：`src/client/App.jsx`、`BusinessNavigation.jsx`、`HomeSettings.jsx`、`olda.css` |
| 市场分析、类目多选、报告展示 | `@local/dsh-market-analysis` | `index.js`；`src/report-projection.cjs`、`src/category-selection.cjs`、`src/amazon-category-data.cjs`；类目数据在 `data/category-snapshot.json` | `client.js`、`src/category-multiselect.cjs`、`src/category-multiselect.css`、`src/styles.css`、`src/workbench.css` |
| 商品库、Amazon 商品数据 | `@local/dsh-product-library` | `index.js`；`lib/model.js`、`lib/amazon.js`、`lib/service.js`、`lib/bridge.js` | `client.js`、`locale/` |
| 项目中心、工作空间与宿主连接 | `@local/dsh-project-center` | `index.js`；`lib/service.js`、`lib/bridge.js`、`lib/native.js` | `client.js`、`locale/`；另有 `VERIFICATION.md` |
| 提示词优化 | `@local/dsh-prompt-optimizer` | `lib/index.js`；附 `lib/index.js.map`、`API.md` | `lib/client.js`、`locale/` |
| 选品、候选商品、方法界面 | `@local/dsh-selection-agent` | `index.js`；`src/service.js`、`src/rpc.js`、`src/draft.js` | `client.js`；`src/client.js`、`src/candidates-ui.js`、`src/methods-ui.js`、`src/*.css`、`src/*-locales.json`；附 `build.mjs`、`test/` |
| Skill 管理、注册表、状态 | `@local/dsh-skill-manager` | `lib/index.js`、`lib/registry.js`、`lib/state.js`；各有 `.map`，另见 `API.md` | `lib/client.js`、`locale/` |
| nanmicoder 多 Agent 团队、调度、成员和质量检查 | `@nanmicoder/dsh-agent-teams` | `lib/index.js`；`lib/scheduler.js`、`lib/members.js`、`lib/mailbox.js`、`lib/quality-gates.js`、`lib/tools.js`、`lib/state.js`、`lib/web-routes.js` | 加载入口 `lib/client.js`；另含 `lib/client/AgentTeamsCard.js`、`lib/client/ActivityPanel.js`、`lib/client/StagingPlanEditor.js`、`lib/client/locales.js`；类型在 `lib/types/` |
| OLDA AI 默认品牌、主题与业务外观 | 应用默认实现 | packages/client/ui-brand-official 与 ui-theme | 默认品牌、侧栏与首页直接使用 OLDA；业务样式在 packages/client/ui-theme/src/styles/product/；olda-skin 仅保留无效果的兼容入口 |
| OLDAAI 内容工作室、图片视频、素材和生成任务 | `@oldaai/dsh-content-studio` | `index.js`；`src/service.mjs`、`src/storage.mjs`、`src/tasks.mjs`、`src/media.mjs`、`src/archive.mjs`、`src/providers/index.js` | `client.js`；模型选择与视频参数适配源码在 `olda-skin/src/content-models/`，构建入口为 `olda-skin/scripts/repack-business-ui.mjs`；数据接口说明在 `docs/data-api.md`，供应商说明在 `src/providers/VERIFICATION.md` |
| ORLD Agent 团队、角色与委派 | `@orld/dsh-agent-team` | `lib/index.js`；`API.md` | `lib/client.js`；`INSTALL.md`、`verification/VERIFY.md` |
| ORLD 自动化任务、触发与执行历史 | `@orld/dsh-automation` | `lib/index.js`；`API.md` | `lib/client.js`；其 patch 禁用官方 `ui-schedule`，入口冲突先查该 patch |
| ORLD MCP 管理、连接器、服务导入 | `@orld/dsh-mcp-manager` | `lib/index.js`；`API.md`；配置示例 `examples/http-fields.json`、`examples/stdio-fields.json` | `lib/client.js`；`lib/build.json`、`verification/VERIFY.md` |

## 安装包、源码与运行目录

| 位置 | 定位用途 |
| --- | --- |
| [installation.json](installation.json) | 当前选中的精确包名、版本、安装包相对路径和 SHA256；从这里查实际使用哪一个 `.tgz` |
| 当前目录的 `.tgz` | 原始发布包；市场分析、项目中心、选品插件由清单直接选中原始包 |
| [compatible/](compatible/) | 另外 15 个插件的兼容副本；现有副本仅修改 `package.json`，包内 README 仍可能写原始目标版本 |
| [install.ps1](install.ps1) | 校验清单和哈希，通过 DSH 插件管理命令安装到本仓库独立 Web profile |
| [start.ps1](start.ps1)、[dev.ps1](dev.ps1) | 前台启动或管理后台开发实例；端口、环境变量、进程和日志问题先看这里 |
| [compatibility.test.mjs](compatibility.test.mjs) | 已安装版本、bundle 选用、兼容性、哈希及 Host 导入检查的实现 |
| `.dsh-local/profiles/web/node_modules/<npm包名>/` | 本地 profile 的已安装副本；可用于核对当前加载代码，不作为长期修改来源 |
| `.dsh-local/profiles/web/package.json`、`cordis.patch.yml` | 运行时 bundle 选用与用户 patch；修改应通过插件管理流程完成 |
| `.dsh-local/dev-server.log`、`.dsh-local/dev-server-error.log` | 开发实例标准输出和错误输出；可能含带令牌的 URL，分享时去掉令牌 |
| `.dsh-local/oldaai-data/` | 开发脚本为内容工作室设置的数据目录，属于运行数据 |

当前 `plugins/` 交付安装包和管理脚本，其中 Listing 插件源码位于 [listing-agent/](listing-agent/README.md)，市场分析插件源码位于 [market-analysis/](market-analysis/README.md)，选品插件源码位于 [selection-agent/](selection-agent/README.md)，其余插件没有统一展开的源码工作区。外观修改涉及的发行包前端补丁与固定输入由 [OLDA 外观源码](olda-skin/README.zh.md)维护，原始压缩包保留供回退。某包的 `package.json` 声明构建或测试命令，并不表示对应脚本和测试已随包交付。例如提示词优化、Skill 管理、ORLD 团队、自动化和 MCP 管理主要提供 `lib/`；源码映射存在也不保证可以恢复完整项目。需要持续维护时先找到原始项目；若只能修改发布包，应明确记录该限制并在独立工作目录操作。

不要直接编辑 pnpm 安装存储中的文件。发布包有变化时，需要重新打包、同步清单中的版本及 SHA256，并经插件管理流程安装和重启验证；仅修改根目录原始包，而清单仍指向 `compatible/` 的旧包，不会替换运行中的插件。安装和启动的具体操作见 [本地插件清单](README.zh.md)。

## 只有涉及 DSH 宿主时才查这些位置

插件自己的页面、提示词和业务规则先查上面的包内文件。多个插件共有的加载、渲染或协议问题，再沿下表定位到宿主的对应职责。

| 问题 | 宿主源码入口 |
| --- | --- |
| 安装、移除、启停、安装失败 | [packages/boot/plugin-manager/src/](../packages/boot/plugin-manager/src/)，重点 `index.ts`、`operations.ts`、`patch.ts`、`install-failure.ts` |
| profile、bundle patch、版本兼容和依赖解析 | [packages/boot/app-boot/src/](../packages/boot/app-boot/src/)，重点 `profile.ts`、`profile-plugins.ts`、`plugin-compatibility.ts`、`profile-resolution/` |
| 默认启用哪些宿主插件 | [base/cordis.patch.yml](../packages/bundle/base/cordis.patch.yml)、[web-app/cordis.patch.yml](../packages/bundle/web-app/cordis.patch.yml) |
| 插件管理页面和客户端模块加载 | [ui-plugin-manager/src/](../packages/client/ui-plugin-manager/src/)、[modules/src/](../packages/client/modules/src/) |
| 插件 UI 挂载、布局、侧栏、主题、通用控件 | [ui-slots](../packages/client/ui-slots/)、[ui-layout](../packages/client/ui-layout/)、[ui-sidebar](../packages/client/ui-sidebar/)、[ui-theme](../packages/client/ui-theme/)、[ui-primitives](../packages/client/ui-primitives/) |
| 中文英文、客户端通信 | [locale](../packages/client/locale/)、[connection](../packages/client/connection/)、[packages/api/](../packages/api/) |
| 工具注册、提示词、会话事件 | [tools](../packages/core/tools/)、[system-prompt](../packages/core/system-prompt/)、[session](../packages/core/session/)；扩展方式先读 [扩展指南](../docs/cookbook/extension-cookbook.zh.md) |
| 模型供应商、MCP、Skill、调度 | [packages/llm/](../packages/llm/)、[packages/mcp/](../packages/mcp/)、[packages/skill/](../packages/skill/)、[packages/schedule/](../packages/schedule/) |
| 插件开发说明与模板 | [cordis-plugin-development/SKILL.md](../packages/preset/agent-preset/skills/cordis-plugin-development/SKILL.md) |

## AI 搜索起点

从仓库根目录运行；这些命令只读文件。先查清单得到包路径，再列包内文件，避免全仓库搜索压缩包内容。

```powershell
rg -n 'dsh-global-instructions|dsh-selection-agent|dsh-content-studio' plugins/installation.json
tar -tf plugins/compatible/local-dsh-global-instructions-0.2.0-dsh-0.2.1-alpha.4.tgz
```

`rg` 不会直接搜索 `.tgz` 内的源码。包内路径在表中使用 `package/` 相对路径；检查压缩包时，完整成员名称通常以 `package/` 开头。要搜索业务标识，应先在独立目录安全展开目标包，再搜索选中的 Host、Client 或业务模块。

## 修改后的验证位置

按 [测试规范](../docs/testing.zh.md) 和 [推送前检查](../.agents/skills/dsh-pre-push-checks/SKILL.md) 选择检查；插件源码的业务测试应在拥有该源码的项目运行。现有兼容性检查依赖构建产物和已安装的本地 profile，不能替代浏览器交互、模型任务、第三方 API 或真实广告业务验收。修改 UI 时在实际 DSH 页面验证入口、状态和错误；修改包时同时确认清单选中并加载的是新包。

本文只记录定位关系，不包含凭据、运行时令牌或业务数据。新增插件、替换安装包或移动模块后，依据 `installation.json` 和新包的实际文件更新对应行。
