# 删除 DeepSeek 账号登录（Web 侧）实施方案

## Context

用户要求「把 deepseek-harness 的登录功能删除」。经确认，指的是 **DeepSeek 账号登录**（浏览器授权登录、账号设置板块、侧栏账号菜单、赠送额度提示、`deepseek-account` 模型凭据路由），而不是 Web 访问令牌。

关键结构事实（已核实）：

- 账号登录不是单一开关，而是一条横跨多包的链：`packages/credentials/deepseek-account`（Service Definition / 账号状态类型）、`packages/credentials/deepseek-account-platform`（浏览器授权、grant 存储、profile/balance/bonus）、`packages/api/account-controller`（`account` Remote namespace）、`packages/llm/llm-deepseek-account`（`deepseek-account` provider 路由）、`packages/client/ui-settings-account`（账号 UI + 桌面首次启动引导）。
- 桌面端 profile 与 Web profile 使用**同一组 bundle**（`packages/boot/app-boot/src/profile.ts:179` web = `['@deepseek-ai/dsh-base','@deepseek-ai/dsh-web-app']`；`apps/desktop/src/project-manager.ts:142,175` 复用 `WEB_PROFILE.bundles`），因此物理删包必然破坏桌面端。
- 用户决策：**只删 Web 侧**，桌面端与 CLI 的 headless/acp/sdk profile 行为完全不变；保留 API Key 方式（provider `deepseek-official`，`packages/llm/llm-deepseek-api-key`）。

因此本方案**不物理删包**，而是在组合层让 `web` profile 不再装配账号登录，并同步处理测试、文档、升级指南与本地残留数据。

预期结果：`dsh --profile web`（含 `dsh web`）不再有登录入口、账号设置、额度提示、`account` Remote 与 `deepseek-account` 路由；模型只能通过 `deepseek-official` + API Key 使用。`desktop` 与其它 profile 一行行为不变。

## 一、组合装配改动（核心，共 4 行）

守护条件统一用 `disabled: !!js "ctx.get('profileContext')?.name === 'web'"`。

**为什么用 `=== 'web'` 而不是 `!== 'desktop'`**：`apps/cli/tests/profiles/headless/tests/credentials.e2e.ts` 依赖 headless 下的账号行；`apps/web/tests/scaffold.ts:785` 的 profile 名是 `'scaffold'`，`apps/web/tests/support.ts` 的账号菜单 helper 与 desktop-onboarding / bonus-notice / cot-translation-paid / settings-appearance / focus-rings 等 e2e 都依赖该脚手架仍挂载账号 UI。用注册名做正向判断可同时保住桌面端、headless、scaffold 三类组合。

**为什么不跨层 patch 这些行**：`packages/bundle/web-app/cordis.patch.yml` 头部明确写着「A patch replaces the targeted row's whole `config`」。直接在行声明处加守护，避免为了 patch `deepseek-account` 而被迫在 web-app 里重述 base 的 `desktopPlatform` 表达式。

1. `packages/bundle/base/cordis.patch.yml`
   - `id: deepseek-account`（L119-122，`@deepseek-ai/dsh-deepseek-account-platform`）加上述 `disabled`。
   - `id: llm-deepseek-account`（L521-522，`@deepseek-ai/dsh-llm-deepseek-account`）加上述 `disabled`。
2. `packages/bundle/web-app/cordis.patch.yml`（`- insert:` 列表内）
   - `id: ui-settings-account`（L144-145）加上述 `disabled`。
   - `id: account-controller`（L147-148）加上述 `disabled`。

配套注释：在每处说明「Web profile 不提供账号登录；Desktop 与其它 profile 保留」，并在 `packages/bundle/base/README.md` / `README.zh.md`、`packages/bundle/web-app/README.md` / `README.zh.md` 用一句话记录该装配事实。

**注入安全结论**（已扫描）：硬 `inject` 账号服务的只有 `packages/api/account-controller`（`deepseekAccount`）与 `packages/client/product-analytics`（`deepseekAccount`，其行在 web 下早已 `disabled: true`）。可选读 `ctx.get('deepseekAccount')` 的 `packages/web/web-search-deepseek/src/index.ts:113`、`packages/llm/llm-deepseek-account` 均可安全退化（Web 端 web 搜索回落到 `DEEPSEEK_API_KEY`）。四行同时禁用后不会出现等待服务而永久 PENDING 的 fiber。

## 二、客户端测试适配

`packages/test-support/client-runtime/src/assembly/bundle-roster.ts:153-157` 的 `webApp` roster 用 `{ name: 'web' }` 求值 `disabled` 表达式，**被禁用的行会从 roster 中剔除**。受影响：

- `packages/client/ui-settings-account/tests/apply.client.spec.ts`（L6、L25 用 `webApp` roster 挂自身插件）：改为显式补回本行，沿用既有先例 [desktop-picker.client.spec.tsx](file:///e:/deepseek-harness/packages/client/ui-directory-picker-native/tests/desktop-picker.client.spec.tsx#L11-L18) 的
  `ClientRoster.of([...webApp.rows, { name: manifest.name, inject: manifest.dsh.client.inject, immediately: false }])` 写法（该包从 package.json 读取自身的 `dsh.client.inject`）。同包的组件级 `*.client.spec.tsx`（props 直喂）不受影响。
- `packages/client/ui-settings-general/tests/shell.client.spec.ts`（L112-125「shows Account first only while signed in…」）：该用例验证的是账号插件的贡献，而现在 Web 组合不再包含它。账号板块注册与排序已由 `ui-settings-account/tests/apply.client.spec.ts:129` 覆盖，故删除该用例。
- `packages/client/ui-renderer/tests/reconnect.client.spec.tsx`（整 roster mount）：改完先跑，若断言的 Remote 流预期（`account/watch`）不再打开，按实际行为调整。

## 三、新增回归测试（必须）

用 `apps/cli/tests/optional-bundle-transitions.e2e.ts`（L95 已用真实 `name: 'web'` 启动真实 Web 组合）新增一例，断言 Web profile **不挂载**账号登录：

- 4 个行 `ctx.loader` 中 `disabled === true`（`deepseek-account`、`llm-deepseek-account`、`ui-settings-account`、`account-controller`）；
- `ctx.get('deepseekAccount') === undefined`，`account` Remote namespace 不可达；
- `ctx.llm.listProviders()` 不含 `deepseek-account`。

同时在 `packages/bundle/web-app/tests/` 增一个轻量 spec（仿该目录既有 `product-analytics` 风格），对 `{ name: 'web' }` 与 `{ name: 'desktop' }` 两个 profileContext 断言这 4 行的 `disabled` 取值，锁定「Web 关、Desktop 开」的意图。

保持不变（不要改动）：`apps/cli/tests/profiles/headless/tests/credentials.e2e.ts`、`snapshots/sdk/account-provider-signout/*`（sdk profile）、`apps/web/tests/shipped-composition.e2e.ts` 及其它走 scaffold 的 e2e。

**删除**：`apps/web/tests/account-login.e2e.ts`、`apps/web/tests/fixtures/account-login/cordis.patch.yml` 与该场景的 expected 输出——它验证的是 Web 浏览器授权登录，而该能力在 Web 组合中已不存在；桌面端登录链路由 `apps/desktop/tests/account-backend.spec.ts`、`apps/desktop/tests/welcome-flow.e2e.ts` 继续覆盖。`bonus-notice` / `desktop-onboarding` / `focus-rings` / `settings-appearance` / `cot-translation-paid` 保留（它们覆盖的是桌面端同样挂载的共享 UI）。

## 四、旧账号授权数据清除

存储：`$DSH_HOME/.credentials.yaml`，记录键 `deepseek-account-platform/default`，`kind: grant`（`packages/credentials/credentials`，API：`readRecord` / `modifyRecord` / `deleteRecord`）。

**决策：不写运行时自动清理代码，改为一次性清除开发实例数据 + 升级指南给出人工步骤。理由**：桌面端与 Web 若共用同一个 `$DSH_HOME`（用户本机桌面版就是 `~/.dsh`），Web 启动时自动删记录会**连带把桌面端的登录状态清掉**，正好破坏本方案要保住的桌面端功能；而把凭据清理逻辑塞进通用 bundle 的 glue 插件或 `app-boot` 也违反「业务规则留在自己的包」的约定。同时提供「危险但可见」的人工步骤更符合仓库的错误处理与升级指南规则。

执行动作：

- 开发实例：检查并清除 `E:\deepseek-harness\.dsh-local\.credentials.yaml` 里的 `deepseek-account-platform/default` 记录（当前该文件只有 `client-connection/browser-session`，仍需按名复查）；同时复查 `.dsh-local\profiles\*\cordis.patch.yml` 是否残留账号行覆盖。
- 文档：升级指南说明「Web 部署若要与旧登录状态切割，请手动删除该记录；注意它作用于整个 `$DSH_HOME`，会影响共用该 home 的其它端」。

## 五、文档与升级指南

- 新增 `docs/upgrade-guide/v0.2.1-alpha.4/web-account-sign-in-removed/{guide.md,guide.zh.md,guide.i18n.yaml}`（仓库版本为 `0.2.1-alpha.4`；格式对齐 `docs/upgrade-guide/v0.2.0-rc.2/*`）。内容：Web profile 不再装配账号登录四行、模型改用 API Key、旧授权记录的人工清理步骤与影响面。
- 更新 `packages/bundle/base/README(.zh).md` 与 `packages/bundle/web-app/README(.zh).md` 的装配描述（中英对齐，遵循 `docs/AGENTS.md` 的行对齐要求）。
- 更新 `docs/subsystems/credentials.md` 中账号段落，补充「账号 provider 仅在 desktop 及其它 profile 装配，Web 不装配」。
- 新增 Agent Note `.agents/notes/implemented/architecture/2026-10-17-web-account-sign-in-removed.md`（含 `.zh.md`、`.i18n.yaml`），记录「按 profile 组合裁剪而非删包」的决策、代价（自定义 base+web-app 组合、profile 名非 `web` 时仍会挂载账号），以及为什么不自动清理旧授权。保留 `2026-09-14-deepseek-account-login.md`（功能对桌面端仍存在）。
- `docs/capability-seams.md`、`docs/config-catalog.md` 等生成物不手工改，跑生成/门禁确认是否需要同步再生。

## 六、验证阶梯

本机没有全局 pnpm，一律用 `E:\deepseek-harness\node_modules\.bin\pnpm.CMD`；PowerShell 5 不支持 `&&`，用 `;` 或逐条执行。

1. `pnpm.CMD run build:artifacts`，随后 `pnpm.CMD run build:check`（e2e 走 `lib/`）。
2. `pnpm.CMD run test` 聚焦改动面：`packages/bundle/*`、`packages/client/ui-settings-account`、`packages/client/ui-settings-general`、`packages/client/ui-renderer`。
3. `pnpm.CMD run test:gui`（客户端层全量）。
4. `$env:DSH_SNAPSHOT='replay'; pnpm.CMD run test:web`（含真实 Web 组合与重放场景；会先构建前端）。
5. `pnpm.CMD run doc-sync`，并跑升级指南/翻译配对/链接类校验（`verify-upgrade-guides`、`verify-translation-pairing`、`verify-md-links`）。
6. 手工验收：`dsh web`（开发实例走 `plugins\dev.ps1 Start`）启动后，界面无登录入口与账号设置板块，模型设置里可直接填 API Key；桌面端启动一次确认引导与账号 UI 仍在。

预期：Web 启动后上述 4 行 `disabled`、账号服务/Remote/路由/设置板块/侧栏账号菜单均不存在；`desktop` 与 `headless`/`sdk` 行为不变。

**给用户的前置提醒**：删除后 Web 端不再有账号登录，发消息必须先在模型设置页写入 DeepSeek API Key（或提供 `DEEPSEEK_API_KEY`）；当前开发实例此前因缺 `deepseek-official` 凭据报 MISSING_CREDENTIAL，删除登录后表现为「缺少 API Key」而不是登录提示。

## 七、风险与不可本机验证项

- `bundleRoster` 会真实求值 `disabled` 表达式，客户端测试少一行是最可能的爆红点（已在第二节列出改动面）；`ui-renderer/tests/reconnect.client.spec.tsx` 的连带影响需实跑确认。
- profile 名判定意味着：以 base+web-app 自建、但不叫 `web` 的组合仍会装配账号登录——这是「桌面端完全不受影响」的必然代价，写入 Agent Note。
- 本机不可验证：CI 平台矩阵、`check:windows-wine`、需要真实 key 的 `test:e2e`/`test:snapshot`、桌面端打包与签名相关 spec。
- 不物理删包，因此源码中仍存在账号实现（桌面端需要）；若后续要彻底移除，需先决定桌面端形态，属独立变更。
