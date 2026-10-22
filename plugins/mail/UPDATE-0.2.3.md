# OLDA 邮件 0.2.3 更新与验收

本次基于用户提供的 Microsoft 实际回调错误定位：`invalid_request`，应用的 userAudience 是 Consumer，不能使用 `/common/` 入口。Azure 已登记为仅支持个人 Microsoft 账号，插件旧版本却硬编码 common。之前的回调地址修复已生效，此次修复的是另一处独立的账号范围不匹配。

## 修改

- `oauth.microsoft.tenant` 缺省为 `consumers`；Microsoft 浏览器授权、授权码交换和刷新令牌全部使用 `https://login.microsoftonline.com/consumers/oauth2/v2.0/...`。
- 已有配置无需增加字段即可使用个人账号入口；允许通过插件配置显式选择 `common`（组织和个人）或 `organizations`（仅组织），须与该应用后台登记一致。仅允许这三个固定值，不接受自定义 URL。
- 回调保持 `http://localhost:53682/`，可继续使用后台已有的 `http://localhost` 桌面应用登记。Google 回调、QQ 连接策略、密文格式与账号存储不变。
- 回调错误保留安全的服务商错误标识、AADSTS 编号和格式正确的诊断 UUID；不回显原始描述、完整授权链接、code、state 或令牌。

## 用户操作

当前应用仅支持个人账号，后台账号范围、权限及回调均可保留。新版本安装并重启后，在插件内重新发起 Outlook 授权，在浏览器选择填写的个人账号并同意所需权限。之后检查首次同步，并向自己发送一封测试邮件。真实云端授权及邮箱收发仍以本人完成后的结果为准。

## 安装与回滚

目标 DSH：0.2.0-rc.2（Cordis 4.0.4 / Loader 1.0.5），Node >=22.19.0。通过 DSH 官方 CLI 安装归档：

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add 'D:\邮件\邮件2.0\交付0.2.3\olda-dsh-mail-0.2.3.tgz' --ignore-scripts
```

完整退出并重启 DSH。保留已有配置、账号及邮件存储；同名包的新归档替换旧依赖。

回滚时用同一命令安装原 0.2.2 归档 `D:\邮件\邮件2.0\交付0.2.2\olda-dsh-mail-0.2.2.tgz` 并重启；回滚会恢复旧版 /common/ 入口问题。

参考：[Microsoft 客户端账号范围与入口](https://learn.microsoft.com/en-us/entra/identity-platform/msal-client-application-configuration)、[授权码流程及错误参数](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow)。
