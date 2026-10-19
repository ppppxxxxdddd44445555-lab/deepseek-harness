# Changelog

## 0.2.3（Microsoft 账号范围与授权诊断修复）

- 修复仅支持个人 Microsoft 账号的应用被硬编码 `/common/` 入口拒绝的问题；授权、令牌交换和刷新默认统一使用 `/consumers/`。
- 新增 `oauth.microsoft.tenant`，允许显式选择 `consumers`、`common`、`organizations`，严格校验并与应用登记范围保持一致。
- 回调失败区分安全的 OAuth 错误标识和 AADSTS 编号，不再把所有请求参数或应用配置错误统一解释为拒绝授权；不回显原始错误描述、完整 URL 或授权凭证。
- 保留 0.2.2 的 localhost 双回环回调和 Google 原回调，沿用原账号及缓存。

## 0.2.2（Outlook 桌面回调修复）

- Microsoft 授权回调改为 `http://localhost:<端口>/`，匹配 Entra 中现有 `http://localhost` 移动和桌面应用登记；授权请求与令牌交换保持一致。
- Microsoft 本地回调分别监听 IPv4 / IPv6 回环地址，处理端口冲突并在授权结束、失败、取消和超时时释放监听及连接；Google 保留原回调。
- 保留公共客户端 PKCE 和完整 Outlook 邮件权限；不发送 Microsoft 客户端密钥，不改变已有账号、凭证与邮件缓存。
- 更新回调配置与升级说明，新增本地真实 HTTP 回调及资源释放回归测试。

## 0.2.1（连接与 OAuth 修复）

- QQ / Foxmail 默认 SMTP 587，强制 STARTTLS；直连使用 Windows 系统解析，修复 Clash Fake-IP 引发的 SMTP 超时，保留 465 TLS。
- 自动／直连／指定代理统一应用到 IMAP、SMTP、OAuth 换取和刷新令牌；支持 HTTP CONNECT、HTTPS、SOCKS5，每次新连接重新读取系统代理。
- IMAP 993、143 与 SMTP 465、587 分别决定加密方式，修复 Outlook 共用 secure 导致的 IMAP 失败。
- Windows 授权链接改为通过环境变量传入固定 PowerShell 脚本，完整保留查询参数；启动失败立即报错。
- Microsoft 完整 Outlook 委托权限与公共客户端 PKCE；固定可配置回调端口 53682，Google 保留离线授权。
- 授权等待 300 秒，可取消且只允许一个活动流程；刷新令牌轮换保留并发账号编辑，旧授权刷新不会覆盖新授权。
- 账号弹窗增加连接方式、测试连接和分阶段结果；授权后邮件连接失败如实显示；新账号及重新授权成功后立即后台同步。
- 增加无凭证网络诊断命令、回归与本地代理集成测试，修复异常令牌响应和挂起代理握手的资源清理问题。

真实验证范围与尚需本人登录的项目见 UPDATE-0.2.1.md。未更改用户的账号、凭证或 Clash 配置。

## 0.2.0（二期实装）

**修复**
- 插件激活 404：补丁行须合入 profile `cordis.patch.yml`（见 INSTALL.md「激活」节）。

**新增**
- 附件：读信下载到 `storages/olda_mail/attachments/<账号>/<uid>/`（>20MB 提示、可取消）；写信可附多附件（总量 25MB 上限，host 校验）。
- 删除 / 移动：批量条与读信页转正，只进「已删除」文件夹，绝不 EXPUNGE；移动目标收件箱/发件箱。
- 已读/星标回写：账号级开关（默认关），失败记日志不回滚本地。
- 签名档：账号级设置，写信右栏预览并随发件账号联动，发送自动附加。
- IMAP IDLE 即时推送：每账号常驻连接（仅 INBOX），指数退避重连（上限 10 分钟），与轮询共存。
- 侧栏新邮件气泡：面板后台时 `sidebar.panellist` 图标显示未读计数，激活面板即清除。
- OAuth2 一键授权（授权码 + PKCE）：Gmail / Outlook；添加弹窗按邮箱域名就地识别；refresh_token 加密入库、access_token 自动刷新滚动；令牌失效可一键重新授权。
- agent 每账号访问开关（默认开）：关闭的账号对 agent 工具完全不可见。
- agent 新工具 `mail_move_emails` / `mail_trash_emails`，与 `mail_send_email` 同级人工确认；`mail_send_email` 支持附件。
- 全文检索做实：主题/发件人/收件人/正文四字段，按日期倒序。
- G. 店铺绑定开放接口：`ingestStoreBinding()` 统一入口（格式冻结 v1，必填仅 email，幂等去重）；约定目录 `storages/olda_mail/inbound/` 收件 + DSH service `oldaMail.notifyStoreBound()` 双通道；提示只出现在插件自身侧栏「待完善账号」区块。

**界面修订**
- 添加账号弹窗重做：删除顶部 OAuth 按钮行，地址即时解析（OAuth 模式 / 自动预填 / 手动）。
- 弹窗关闭行为统一：仅 ×、取消、提交成功三个出口；遮罩点击与 ESC 不关闭。
- 添加入口方案 A：「邮箱列表」标题行常驻 "+" 按钮，"⋮" 只留「同步全部账号」。
- 域名表收敛为 `src/shared/providers.mjs` 唯一来源（双端防漂移）。
- PROTOCOL_VERSION 1 → 2，旧 client 缓存自动刷新。

**不做**：POP3、INBOX+发件箱以外文件夹同步、归档/标签、2.4 进阶规则、本地 HTTP 回环 API（预留格式，不实装）。

### 已验证

- `node --test`：规则匹配 + 服务行为 + OAuth/PKCE 单元测试全过。
- `npm run build` / `npm run check` / validate-bundle 结构校验通过。

### 未验证（需真机联调，见方案 V1–V16）

- OAuth 实网授权流（需先填 client_id）、IDLE 长连接稳定性、各家邮箱 Trash/Sent 文件夹探测、附件下载落盘、气泡实机效果。

## 0.1.0（一期）

- 账号面板录入管理：IMAP/SMTP 试连验证、授权码 AES-256-GCM 本地加密、secretEnv 环境变量模式。
- 邮件本地全文缓存：收件箱分页列表、本地搜索、未读/星标（仅本地）。
- 智能分类栏：按账号独立规则，保存即重打标签，新账号自带亚马逊样板栏。
- 右栏内嵌写信/回复/转发，SMTP 发送成功写入本地发件箱并按 messageId 去重。
- agent 工具五个；发信经 tools/pre-execute 人工确认。
