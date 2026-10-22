---
description: "维护原生 ERP，并将现有商品页接入隔离的共用开发源。"
kind: "package-bundle"
---

# @local/dsh-erp

[English](README.md) | 中文

## 概述

此维护源码面向 DSH `0.2.1-alpha.4` 和 `0.3.0-beta.1`，包版本 `1.0.1-olda.6`，保留原生商品、采购、库存、订单、物流和日历实现。既有 wire 操作见 [API.md](API.md)，依赖保留原[许可](THIRD_PARTY_NOTICES.md)。开发配置不改变另行安装的 ERP 或其记录。


[OLDA AI 界面](ui/README.zh.md)提供顶部业务导航和共享主题。`node scripts/build.mjs` 从本仓库构建 Host、浏览器和显式启用的共享数据适配层，构建时不加载保留的运行归档。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)

<a id="use-this-package"></a>
## 使用本包

应用设置 →「店铺管理」默认使用紫鸟官方 CLI 授权。本机需安装支持 ZClaw 的紫鸟，并登录有店铺权限的账号。「连接已授权账号」复用本机当前 CLI 授权；「首次授权 / 更换账号」提供官方网页链接，人工确认后新增并切换 CLI 配置，OLDA 验证账号和店铺列表后保存连接。运行依赖 `@ziniao-open/cli` 固定为 1.2.0，官方安装脚本下载并校验对应平台的原生程序，设置界面无需填写 Node 或 CLI 路径。

CLI 模式只将配置名、企业和用户标识作为 grant 保存到 Harness 凭据记录 `local-dsh-erp/ziniao`，加密 Key 由官方 CLI 管理。每次 CLI 操作前后核对当前账号，配置或账号变化时停止。关闭设置取消其待完成授权，插件卸载中止并等待子进程退出；授权默认五分钟超时。停止等待不撤销网页批准，也不删除 CLI 已保存的配置。

高级连接保留手动 API Key 及已有连接，验证本机 Bridge 后将 Key 保存到同一凭据记录。两种方式均不向 ERP 设置、浏览器持久存储、会话或模型发送 Key。移除连接只删除此项 OLDA 凭据，保留紫鸟授权、CLI 配置、店铺窗口和回执。换电脑需在当地登录紫鸟并单独授权，不复制凭据文件。回退源码保留数据；若记录使用 CLI 模式，旧店铺管理界面需通过其 API Key 入口重新连接。

在紫鸟中打开 Amazon 美国站商品或广告的编辑表单后，可读取页面并预览商品标题、价格、广告预算、竞价或启停修改。仅处理标签、对象和唯一保存按钮可明确识别的普通文本、数字和下拉控件，不支持的布局停止。人工核对店铺、对象、字段和前后值并勾选后才允许提交；预览绑定店铺、标签页、URL、字段和原值，默认两分钟失效，确认前再次校验且仅执行一次。页面保存按钮被点击只报告「已提交，未验证保存」，不能作为亚马逊保存成功证据；结果未知时不自动重试，应到紫鸟后台核对。

修改回执保存在独立的 `local_store_management` 版本 1 存储域，默认保留最近 100 条，不修改既有 ERP 表版本。发送前写入未知结果回执，写入回执失败则停止提交；卸载等待在途操作完成后关闭存储。移除连接或回退源码均保留回执；回退源码不能撤销已提交到亚马逊的修改。此入口不向 Agent 注册写入或确认工具，也不保证账号无访问限制或关联风险。

Host 配置可调整 `storeBridgeUrl`（默认 `http://127.0.0.1:9481`，仅允许 loopback IP HTTP）、`storeTimeoutMs`（120000）、`storeProposalTtlMs`（120000）、`storeMaxStores`（1000）、`storeMaxPageChars`（20000）、`storeMaxResponseBytes`（2000000）、`storeMaxReceipts`（100）、`storeCliPath`（空值使用依赖的原生程序）、`storeAuthTimeoutMs`（300000）和 `storeAuthPollMs`（1000）。真实页面布局、店铺权限及亚马逊保存结果需逐项联调；本地表单夹具不代表真实广告或商品修改验收。

仓库根目录执行 `pnpm run test:store-management` 验证店铺授权、密钥隔离、人工确认、冲突和结果未知的处理。设置 `DSH_ERP_BROWSER=1` 时同一命令还运行隔离 Chrome 表单与设置页测试，需要本机已安装 Chrome；测试不访问真实亚马逊账户。

在本目录使用声明的依赖执行 `node scripts/build.mjs`；`DSH_PLUGIN_DEPENDENCIES` 可提供已有依赖根目录，用平台路径分隔符分开。`node --test tests/*.test.mjs` 执行原有业务/渲染测试，实际界面验证使用[隔离共用数据配置](../data-access/development/README.zh.md)。

`developmentData` 默认关闭，启用时要求 `DSH_DATA_DEVELOPMENT=1`、非生产环境和独立提供的 `localProductData` 服务。适配器不打开 ERP 存储域、采集器或同步定时器，现有页面显示测试数据提示。开发内存在进程重启后重置，单独关闭页面不重置共用拥有者。

关闭开发模式时，既有 `local_erp` 业务/缓存/设置和 `local_erp_images` 保持原有行为。Node/CLI 路径、连接器 profile 和可选同步间隔仍为明确配置。模拟验证不得启用真实连接器；现用配置的安装/升级仍是独立的插件管理器操作。

<a id="understand-the-implementation"></a>
## 理解实现

`src/host/index.mjs` 装配插件，`service.mjs` 和 `business.mjs` 保留 ERP 规则。`development.mjs` 适配同一个共用源，不重复查询或采集。商品修改保留 ERP 修订检查/校验，共用源保留稳定 ID；ERP 备注和事件保持私有。页面已定义为 cm/kg 的字段传给共用拥有者时携带明确单位。

`src/client/`、`src/client-entry.jsx` 与 `src/locale.mjs` 负责界面/文案，构建输出 `lib/index.js`、`lib/client.js`，不以安装文件维护源码。`local-erp-v100` 命名空间和协议 4 保持不变，开发模式不增加持久化 schema 或迁移。

<a id="model-experience"></a>
## 模型体验

ERP 初始化响应不会注入模型上下文。Agent 通过共用 `data_query` 从同一个商品拥有者读取选定字段，原生工具结果记录字段、修订和来源。AI 分析和生成文案不会变成共用商品事实。

Agent 还可通过 `erp_brand_manage` 列出品牌，并按用户要求以名称、所有者、说明及状态新增品牌。新增需要当前业务版本与稳定的请求标识，重试复用同一标识。缺少所有者或说明时必须向用户确认。工具复用页面的数据校验、版本检查与持久化写入，只返回品牌字段，不开放通用修改、连接设置或其他集合。写入失败返回错误，版本冲突后先刷新品牌列表。卸载会等待已接受的持久化写入完成后再关闭存储。既有存储版本与 RPC 方法不变。

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与后续工作

开发模式没有平台同步、上传图片表或正式数据库。共用平台观测及显式配对可查询，但尚未接入 ERP 的全部平台/配对界面。其他 ERP 业务页面保留既有业务实现，使用空的私有开发状态。此模拟配置不能迁移或替换现有真实记录。

普通 ERP 所有者通过 `erpProducts` 提供候选转预开发。确认操作使用内部 SKU，调研资料单独保留，新建产品状态为「开发中」。重复 SKU 需要明确关联，相同候选和目标平台的重复请求复用已有产品。另一目标平台的候选必须经明确确认才能关联该产品。只读 `product` 数据集仅向已关联来源工作区的会话开放选定的已确认字段，不复制候选调研、成本或其他 ERP 业务集合。

本地界面可通过同一所有者列出有效商品并读取基础字段。内容工作室使用此只读列表进行明确关联，不能写入 ERP 商品。列表排除已归档和停用商品；会话工具仍使用按工作区授权的数据集。

本地 `ziniaoStores` 服务向界面插件提供连接状态、已授权店铺、打开店铺和固定的广告页面只读查询。凭据保留在店铺管理内部。广告读取再次核对店铺授权，仅接收 HTTPS advertising.amazon.com 页面；登录、非支持页面和无效响应均报错。此服务不暴露修改方法，不增加存储格式。
