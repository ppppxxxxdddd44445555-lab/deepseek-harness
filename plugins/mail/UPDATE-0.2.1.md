# OLDA 邮件 0.2.1 更新与验收

兼容已核对的 DeepSeek Harness 0.2.0-rc.2（Cordis 4.0.4 / Loader 1.0.5），Node >=22.19.0。

## 更新并生效

本机 desktop profile 现已改为安装正式 0.2.1 归档，移除了旧的开发目录链接；开发目录仍位于 `D:\邮件\邮件2.0\dsh-mail`。桌面版中的实际运行版本已通过应用接口验证。以后更新开发文件时，请通过插件页面重新安装归档并重启 DSH；当前运行的 Host 和 Client 不会因重建文件自动更新。

如安装交付包，请通过 DSH 插件页面选择本地 bundle／归档，启用 `@olda/dsh-mail`；保留现有 `olda-mail` 行的配置和 OAuth 凭证。不要用插件模板中的空凭证覆盖已有配置。

本次未改动 profile、账号数据、邮件缓存、OAuth 凭证或 Clash 持久化配置。原插件备份：`D:\邮件\backups\dsh-mail-before-0.2.1-20261018-032748`。

## QQ 连接

新账号选择“自动”，IMAP `imap.qq.com:993`，SMTP `smtp.qq.com:587`，填写 QQ 邮箱授权码。465 TLS 也保留支持。旧账号保留原连接方式，可选择“直连”或“自动”。

已找到本机根因：Clash 系统代理端口为 7897，DNS 原始查询返回 `198.18.x.x` Fake-IP，Windows 系统解析返回真实地址。原 SMTP 库直接查询 DNS 后超时；新版本通过系统解析建立直连，再由 SMTP 库执行严格 TLS / STARTTLS。

2026-10-18 本机无凭证握手验证结果：

| 系统代理 | IMAP 993 TLS | SMTP 587 STARTTLS | SMTP 465 TLS |
| --- | --- | --- | --- |
| 开启 | 通过 | 通过 | 通过 |
| 关闭 | 通过 | 通过 | 通过 |

测试仅连接和握手，没有登录或发送邮件。关闭状态测试结束后已恢复原系统代理开关。真实账号添加、首次同步和发信仍需在重启后的插件中验证。

当前修复无需更改 Clash。若其他网络仍错误接管 QQ 流量，可通过客户端持久化覆写，把附带 `clash-qq-direct.rules.yaml` 的两条规则前置合入原规则列表；不要替换完整列表或修改订阅生成文件。Fake-IP / DNS 设置仅在诊断证明仍有需要时调整。

## Google / Outlook 后台核对

两家的 desktop 配置中客户端 ID 与密钥字段均非空。字段已填写不代表后台登记、账号范围、发布状态和有效期已经通过验证。本次没有输出、复制到交付包或更换真实凭证。

统一回调：`http://127.0.0.1:53682/callback`。插件配置 `oauth.callbackPort` 默认为 `53682`，已有配置不填也会使用此默认值。端口被占用时明确报错，不自动换端口。

### Google

1. 确认客户端类型为 Desktop；沿用已有 client ID，按后台发行信息保留可选密钥。
2. 确认同意屏幕和访问范围允许 `https://mail.google.com/`。测试状态应用应把使用的 Gmail 加入测试用户；受 Google 测试模式刷新令牌有效期限制时，需要发布或按服务商规则重新授权。
3. 在插件中选择“自动”，当前系统代理开启时自动使用 7897 的实际系统配置；也可选“指定代理”填写明确 HTTP／SOCKS 地址。
4. 点击“授权并添加”，本人在系统浏览器完成登录及同意；回到 DSH 查看 IMAP、SMTP 验证结果。

### Microsoft / Outlook

1. 确认 Entra 应用支持目标账号类型；个人 `outlook.com` 应包含个人 Microsoft 账号。
2. 配置 Mobile and desktop / 公共客户端回调为上述完整地址。若门户不接受 HTTP 的 127.0.0.1 地址，按 Microsoft 文档通过应用清单设置 native 回调。
3. 为 Office 365 Exchange Online 配置委托权限 `IMAP.AccessAsUser.All`、`SMTP.Send` 和离线访问，代码发送完整 `https://outlook.office.com/...` scope。
4. 代码按公共客户端使用 PKCE，不发送 Microsoft client_secret；旧配置保留以便回滚。
5. 组织账号还应确认邮箱启用所需协议和 SMTP AUTH，企业策略或管理员同意要求仍以后台为准。

参考：

- [Google Desktop OAuth](https://developers.google.com/identity/protocols/oauth2/native-app)
- [Microsoft 邮件 OAuth](https://learn.microsoft.com/en-us/exchange/client-developer/legacy-protocols/how-to-authenticate-an-imap-pop-smtp-application-by-using-oauth)
- [Microsoft 回调登记](https://learn.microsoft.com/en-us/entra/identity-platform/reply-url)

## 测试和诊断

开发目录：`npm test`、`npm run build`、`npm run check`。

本次最终验证：111 项测试通过、0 失败；构建、结构自检和 bundle 校验全部通过。测试输出与代理开启／关闭的真实无凭证诊断结果放在 `D:\邮件\邮件2.0\交付0.2.1`。

构建后或解压交付包后：`node lib/diagnose-network.mjs`，或安装依赖后使用 `npm run diagnose:network`。仅输出系统代理状态、脱敏代理端点、系统与原始 DNS 结果、TCP / TLS / SMTP 握手；不接收授权码、不执行 AUTH、不发送邮件。

Google / Outlook 的自动化测试覆盖真实本地回调、PKCE、授权 URL、公共客户端请求、令牌刷新、取消、超时及代理握手。云端真实授权必须由本人在浏览器确认；本次没有将模拟结果当作真实 Google / Microsoft 授权成功。

更新后验收：分别添加 QQ、Google、Outlook；检查阶段结果、首次邮件同步；本人向自己的邮箱发送一封测试邮件。OAuth 成功但邮件连接失败会保留账号并标明待处理原因，可修改连接方式或重新授权，不会误报成功。

## 回滚

1. 保存 DSH 工作并退出。
2. 用上述备份恢复插件目录中的源码、package / lock、lib 和说明文件；只恢复插件文件，不删除 DSH 邮件存储或凭证。
3. 如经插件页面安装归档，则通过同一页面安装原版本并保留原配置。
4. 启动 DSH。如另行加入过 Clash QQ 覆写规则，移除这两条规则即可恢复原路由。

新增连接模式为可选字段，旧账号缺失时沿用原行为；存储域版本仍为 1，未执行破坏性数据迁移。
