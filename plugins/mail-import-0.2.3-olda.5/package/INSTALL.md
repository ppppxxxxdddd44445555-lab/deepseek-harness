# 安装 / 激活 / 回滚 OLDA 邮件插件 v0.2.3

已有用户优先阅读 [0.2.3 更新与验收](UPDATE-0.2.3.md)，保留现有 profile 配置和 OAuth 凭证，更新归档后完整退出并重启 DSH。

目标环境：DeepSeek Harness **0.2.0-rc.2**（cordis 4.0.4），Windows 桌面端。

## 一、安装

```bat
cd /d D:\邮件\邮件2.0\dsh-mail
npm install
npm run build
```

方式一（界面）：DSH → **Plugins** 页面 → 添加本地 bundle → 选 `D:\邮件\邮件2.0\dsh-mail` → 启用。

方式二（命令行）：

```bat
"%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "D:\邮件\邮件2.0\dsh-mail"
```

## 二、激活（修复 404 的关键步骤）

通过 DSH 插件页面安装并启用 bundle，确认 `olda-mail` 行已加载。下面为插件默认配置参考，应通过插件管理界面管理；已有配置中的凭证和其他字段须保留。插件目录 `cordis.patch.yml` 中的空凭证用于分发模板。

```yaml
- insert:
    - id: olda-mail
      name: '@olda/dsh-mail'
      config:
        smartFolderTemplate:
          - name: 亚马逊邮件
            match:
              senderInc: ['@amazon.', 'amazon.com', 'amazon.cn']
        syncIntervalSeconds: 300
        pageSize: 20
        initialSyncCount: 50
        maxCachedPerFolder: 2000
        idleEnabled: true
        oauth:
          callbackPort: 53682
          google: {clientId: '', clientSecret: ''}
          microsoft: {clientId: '', clientSecret: '', tenant: consumers}
```

重启 DSH。仍 404 时查 `.plugin-manager/logs`：补丁未合并（上面块没生效）还是 host 加载报错（看具体异常）。

## 三、OAuth 前置（仅 Gmail / Outlook 一键授权需要）

当前私有演示仓库已在插件 `cordis.patch.yml` 中配置演示用 Google、Microsoft OAuth 应用。安装和源码加载均使用这份默认配置；若 profile 已有 `olda-mail.config` 覆盖，需通过插件管理器保留其他设置并核对 OAuth 配置。演示配置不代表应用已通过正式发布审核，后续正式交付前需替换并核对账号范围、回调和邮件权限。客户端 ID、密钥不应写入日志或测试报告；客户账号和令牌继续独立保存在各自本机。本次不迁移旧客户端的邮箱账号、密码或令牌。

- **Google**：Google Cloud Console → Desktop 类型 OAuth Client → 插件配置 `oauth.google`。处于测试状态时添加测试用户，确认 Gmail 邮件范围可用。
- **Microsoft**：Entra 移动和桌面公共客户端 → 允许目标账号类型 → 委托权限 `IMAP.AccessAsUser.All`、`SMTP.Send`、`offline_access` → 插件配置 `oauth.microsoft.clientId`。已有 Microsoft Graph 列表中的上述委托权限可保留，实际请求使用完整 Outlook 资源前缀。公共客户端不发送密钥。
- Microsoft 回调为 `http://localhost:53682/`，后台在“移动和桌面应用程序”平台登记 `http://localhost` 即可；Google 保持 `http://127.0.0.1:53682/callback`。端口可通过 `oauth.callbackPort` 配置，详见更新说明。
- Microsoft 账号入口须与后台范围一致：`oauth.microsoft.tenant` 默认 `consumers`，用于仅个人账号的应用；同时支持组织和个人账号的应用可设 `common`，仅组织账号应用可设 `organizations`。授权、换取和刷新令牌统一使用该入口。
- Gmail 也可在账号策略允许时开启两步验证后使用应用专用密码，添加弹窗选择“手动配置服务器”。Outlook 请使用 OAuth。
- 企业网络可能封本地回环端口，OAuth 回调受阻时换网络验证。

## 四、店铺绑定开放接口（G 块）

- 格式冻结 v1：`{"source":"erp","storeName":"亚马逊-美国站","email":"seller@qq.com","ts":"…"}`，必填仅 `email`，按 email 幂等去重。
- 通道 1（约定目录）：任何软件把上述 JSON 写到 `<DSH_HOME>/storages/olda_mail/inbound/`，插件面板打开/轮询时收件并归档。
- 通道 2（DSH service）：其他插件 `inject: ['oldaMail']` 后调 `ctx.oldaMail.notifyStoreBound(payload)`。
- 提示只出现在邮件插件自身侧栏「待完善账号」区块；ERP 不在时插件照常工作。

## 五、回滚 / 卸载

- 临时停用：Plugins 页面置 disabled，数据保留。
- 卸载插件：Plugins 页面移除 bundle，或通过官方 CLI 执行以下命令。替换或回滚版本时重新 `add` 对应归档，无需删除账号或缓存。

```bat
dsh.cmd plugin --profile desktop remove @olda/dsh-mail
```

## 六、安全边界（一期承诺延续）

- 授权码 / refresh_token 均 AES-256-GCM 加密入库，密钥由本机 Windows MachineGuid 派生，密文拷走解不开。
- 邮件全文只存本机存储域；删除只进「已删除」文件夹，写死在代码里，绝不 EXPUNGE。
- 附件本体落盘 `storages/olda_mail/attachments/`，文件名清洗防目录穿越。
