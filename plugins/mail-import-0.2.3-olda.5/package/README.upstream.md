# OLDA 邮件（@olda/dsh-mail）v0.2.3

Outlook 个人账号授权修复版：Microsoft 默认使用与个人账号应用一致的 `/consumers/` 授权、换取和刷新令牌入口，保留 `http://localhost:53682/` 桌面回调。支持显式配置其他账号范围，授权失败显示安全的服务商错误码。升级说明见 [UPDATE-0.2.3.md](UPDATE-0.2.3.md)，此前连接修复见 [UPDATE-0.2.1.md](UPDATE-0.2.1.md)。

DeepSeek Harness 原生插件：多账号 IMAP/SMTP 邮件收发、本地全文缓存、按账号独立的智能分类栏，以及一组带人工确认的 agent 邮件工具。UI 基准为 `../邮件插件原型.html`。

## 能力总览（一期全部保留 + 二期实装）

- **账号**：QQ / 163 / 126 / 新浪 / 搜狐 / iCloud 等授权码模式 + **Gmail / Outlook OAuth2 一键授权**（授权码 + PKCE，refresh_token 加密入库、自动刷新）；保存前试连验证；secretEnv 环境变量模式；每账号 agent 访问开关。
- **收发**：收件箱分页列表、全文检索（主题/发件人/收件人/正文）、未读与星标（可选回写服务器）、签名档、**附件下载与发送**（下载落盘 attachments/，发送总量 25MB）、**删除/移动**（只进已删除文件夹，绝不 EXPUNGE）。
- **实时性**：**IMAP IDLE 即时推送**（断线指数退避）+ 轮询兜底；**侧栏新邮件气泡**。
- **智能分类栏**：规则行间"且"、数组内"或"，保存即重打标签；新账号自带亚马逊样板栏。
- **agent 工具**：list_accounts / list_emails / read_email / search_emails / send_email（支持附件）/ move_emails / trash_emails；三个写操作全部经 tools/pre-execute 人工确认。
- **G. 店铺绑定开放接口**：inbound 约定目录 + DSH service 双通道，格式冻结 v1，提示只在插件自身侧栏。
- **安全边界**：授权码/令牌 AES-256-GCM 机器绑定加密；邮件全文只存本机。

## 目录结构

```
dsh-mail/
├── package.json          # DSH bundle 清单（manifestVersion 1）
├── cordis.patch.yml      # 补丁行：olda-mail + 默认配置 + oauth 占位
├── icon.svg / locale/
├── src/
│   ├── shared/           # runtime 常量 + 规则匹配 + providers 域名表（双端唯一来源）
│   ├── host/             # 存储域 / IMAP 同步+IDLE / SMTP / OAuth / 密钥 / RPC / agent 工具
│   └── client/           # 三栏邮件面板（React）
├── scripts/              # build.mjs + check.mjs
└── tests/                # node --test 回归与本地连接集成测试
```

## 开发

```bash
npm install
npm run build    # lib/index.js + lib/client.js
npm test         # 全部回归与本地连接集成测试
npm run check    # 结构自检
```

安装、激活（404 修复）、OAuth 前置、店铺绑定接口与回滚见 [INSTALL.md](INSTALL.md)。
