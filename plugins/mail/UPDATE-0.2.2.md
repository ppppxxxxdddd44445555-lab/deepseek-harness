# OLDA 邮件 0.2.2 更新与验收

目标环境：DeepSeek Harness 0.2.0-rc.2（Cordis 4.0.4 / Loader 1.0.5），Node >=22.19.0。

## 修复内容

0.2.1 使用 `http://127.0.0.1:53682/callback` 作为 Microsoft 回调，而当前 Entra 应用登记的是 `http://localhost`。主机名与路径不同，使浏览器在回调前提示 `redirect_uri is not valid`。

0.2.2 的 Microsoft 回调为 `http://localhost:53682/`；授权请求与令牌交换使用同一地址。Microsoft 对 localhost 桌面回调匹配忽略端口，后台登记 `http://localhost` 即可。本地服务仅绑定 IPv4 / IPv6 回环地址，端口被占用时在打开浏览器前报错。配置 `oauth.callbackPort` 仍可调整端口。

Google 保持 `http://127.0.0.1:53682/callback`。QQ、Google 的连接策略、凭证格式、邮件存储和 RPC 协议继续沿用 0.2.1。

## 用户操作

1. Azure 保留“移动和桌面应用程序”平台的 `http://localhost` 回调；账号范围应包含目标个人 Microsoft 账号。
2. 保留 `IMAP.AccessAsUser.All`、`SMTP.Send`、`offline_access` 委托权限，已有 Microsoft Graph 列表中的配置可继续使用。插件请求完整 Outlook 资源权限，不发送 Microsoft 客户端密码。
3. 更新后在插件内重新添加或重新授权 Outlook，本人在系统浏览器选择与填写邮箱一致的账号并同意权限。
4. 查看邮件连接阶段结果、首次同步，并向自己的邮箱发送测试邮件；重启后检查可继续连接。

客户端密码不参与此桌面 PKCE 流程。此前泄露到对话的密码应由应用所有者在确认无其他应用依赖后撤销；无需为此插件新建密码。

## 安装与回滚

使用 DSH 官方插件页面或 CLI 安装归档，然后完整退出并重启 DSH，以更新 Host 与 Client 缓存。直接 `add` 同名包的新归档即可替换原依赖，不先删除账号或手动覆盖 profile 配置。

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add 'D:\邮件\邮件2.0\交付0.2.2\olda-dsh-mail-0.2.2.tgz' --ignore-scripts
```

回滚时用同一官方 CLI 安装原 0.2.1 归档 `D:\邮件\邮件2.0\交付0.2.1\桌面安装包\olda-dsh-mail-0.2.1.tgz`，重启 DSH。保留已有配置、缓存和凭证；回滚后原先的 Microsoft 回调不匹配问题也会恢复。

## 验证边界

自动化验证覆盖本地 HTTP 回调、回调地址一致性、PKCE、公共客户端参数、IPv4 / IPv6、端口冲突、取消、超时和资源释放；完整测试、构建、结构检查和实际桌面加载结果另记在交付目录。

本地模拟令牌服务不代表 Microsoft 云端授权成功。真实授权、邮箱同步和发信需本人完成，不能仅凭浏览器打开或插件激活判定成功。

参考：[Microsoft 回调规则](https://learn.microsoft.com/en-us/entra/identity-platform/reply-url)、[Microsoft 邮件 OAuth](https://learn.microsoft.com/en-us/exchange/client-developer/legacy-protocols/how-to-authenticate-an-imap-pop-smtp-application-by-using-oauth)。
