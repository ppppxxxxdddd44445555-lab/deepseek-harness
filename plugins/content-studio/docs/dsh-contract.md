# DSH 集成契约与验证边界

目标安装版：DeepSeek Harness `0.2.0-rc.2`，`dshBuildCommit=04f392c9ddd144fa426da2045178797da6db6c11`。

本记录区分安装包静态核对、插件自动测试与真实宿主运行验证。`0.1.3` 已按用户授权在本机 DSH 验证 Host bootstrap、侧栏入口和五模块总览，页面无未处理错误；数据目录为 `E:\codex项目\图片视频工作台\OLDAAI-data`。未修改 DSH 宿主源码。真实供应商账号、付费生成和完整业务流程尚未验收。

## 已核对的实际安装包契约

权威来源为 `C:/Users/80412/AppData/Local/Programs/DeepSeek Harness/resources/app.asar`。通过所用技能的只读 `dsh-inspect.mjs cat/ls --install` 读取。`E:/deepseek-harness` 源码副本仅辅助定位，已有部分 API 与安装版不同。

### 工作室面板

安装包 `dsh/node_modules/@deepseek-ai/dsh-client-ui-schedule/lib/client.js` 真实使用：

```js
ctx.slots.inject('main', () => ctx.slots.register({
  name: 'main', key: 'oldaai-content-studio', locale: 'oldaai.studio',
  inject: () => ({ /* 工作室自己的业务参数 */ }),
}, StudioPanel));
ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
  name: 'sidebar.panellist', id: 'oldaai-content-studio', order: 20,
  locale: 'oldaai.studio', label: () => t('panel'),
}, StudioIcon));
```

`main` 为 keyed slot，`sidebar.panellist` 为 list slot，同一面板的 `key` 与 `id` 必须相同。图标获得 `{size, active}`；宿主侧栏拥有按钮和点击处理。`ctx.layout.selectPanel(id)` 选中面板，传 `null` 返回会话。选择未注册 key 会抛错。

`slots.inject()` 跟随槽声明生命周期，`register()` 返回撤销函数。字典、监听器、定时器等须在 `ctx.effect` 内登记并清理。浏览器工厂通过 `window.__ModuleLoader__.load({id:'@oldaai/dsh-content-studio',factory(require){...}})` 注册，React 来自该表的 `require('react')`，禁止引入另一份 React 或运行时导入宿主 Client 实现包。

### 调用业务服务

安装包 `dsh/node_modules/@deepseek-ai/dsh-client-connection/lib/index.js` 的 exact Fetch registry 支持：

```js
ctx.connection.fetch.register({
  path: '/api/oldaai/rpc', methods: ['POST'], requestBody: 'buffered',
  fetch: async request => {
    const { operation, payload } = await request.json();
    return Response.json(await invoke(operation, payload, request.signal));
  },
});
```

本插件 Host 注入 `connection` 和业务工具使用的 `tools`，不直接登记 Web Server 路由。Connection 自己挂载 `/api` prefix route，并先执行 `admit()` 的 Host/Origin 检查与浏览器认证；`createSharedFetchHandler()` 再按完整路径与 HTTP 方法分发 exact Fetch route。exact route 先于共享 interceptor 匹配；其注册只操作 Connection 的路由表，不需要本插件注入 `webServer`。缺少必需服务的 profile 不激活本插件。

Client 使用根相对路径 `fetch('/api/oldaai/rpc', {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({operation,payload}),signal})`，直接解析 `{ok,value}` 或 `{ok:false,error}`。本插件不使用私有 `rpc.handle()` channel，也不构造 Connection RPC 信封。早期私有 channel 注册在真实宿主触发服务注入异常，`0.1.3` 以 exact route 避开了该登记路径。

**不能另外登记 `/api` interceptor。** 安装版该注册表每个 channel 只允许一个，已由 Typert Gateway 使用；源码副本的新类型不能作为追加 interceptor 的依据。本插件只注册独立 exact 路径，不替换 Gateway。

本插件 operation 白名单：`bootstrap`、`save`、`submit`、`refresh`、`taskAction`、`exportFiles`、`exportBackup`、`importData`。payload 必须为对象，错误为 `{ok:false,error:{code,message,details:{}}}`。只将业务明确标记的 `publicMessage` 暴露给界面，未分类异常统一隐藏内部详情。

### 与界面共用的 Agent 工具

`oldaai_studio({operation,payload})` 与 `POST /api/oldaai/rpc` 使用同一个 `invoke` 函数和 `service.call()`，读写结果与失败格式一致。`bootstrap` 可并行读取，其余操作按普通变更工具调度。工具参数没有密钥配置、权限变更或审批答案入口。

安装包 `dsh-tools/lib/index.js` 已确认 `ctx.tools.register()` 接受规范 `ToolDefinition`：原始 JSON Schema 的 `parameters`、`output:{schema,render}` 与 `execute(args,exec)`，返回工具撤销函数；本插件直接使用这个契约，不复制或安装另一份宿主模块。

付费生成 `submit` 和 `taskAction` 的 `retry` 在 `tools/pre-execute` 中先等待 `next()`，保留既有 deny/ask，只把 allow 提升为 `{kind:'ask',reason,displayReason:{en,zh}}`。同一个安装包的 `ToolRuntime.serviceAsk()` 通过真实 `approval.request({agent,toolName,callId,reason,displayReason,signal})` 请求批准，仅 `allowed-once` 放行，缺失 Approval、无 Agent、通道不可用、拒绝或取消全部拒绝。本插件不提交审批答案，也不接受 payload 内的 `approved` 作为授权。

### 大文件、播放与下载

除业务调用 route 外，Host 另有三条 exact Fetch route：

- `POST /api/oldaai/upload?name=...&productId=...&folderId=...`，`requestBody:'streaming'`。Host 逐块接收并校验上限，交给 `service.upload({name,mime,body,signal,productId,folderId})`。body 为 `AsyncIterable<Uint8Array>`。默认上限 2 GiB，可由 `maxUploadBytes` 修改。接口响应 `{ok:true,value}`，HTTP 201。
- `GET|HEAD /api/oldaai/file?id=文件ID`，由 `service.readFile(id)` 返回 Host 自有 `{metadata,path}`；Client 不传真实磁盘路径。`download=1` 使用附件下载。
- `POST /api/oldaai/import?name=backup.zip`，与素材上传使用不同入口，经同样的 stream 限额后交给 `service.importFile({name,mime,body,signal})`。成功响应 HTTP 200。Host 不自行解析备份或修改状态；业务层完整校验后再提交导入。

文件读取通过真实文件 stream，支持单区间 `bytes=start-end`、`bytes=start-`、`bytes=-suffix`，返回 206、`Accept-Ranges`、`Content-Range`。非法、空或多个区间、越界、零后缀返回 416 和 `bytes */总长`。HEAD 不读取文件内容。文件 MIME 白名单、`nosniff`、sandbox CSP 与安全 Content-Disposition 防止把上传文件当成同源可执行页面。

安装包 `lib/main.js` 的 `protocol.handle` 注册 `dsh-app://app`，开启 Fetch 与 stream 支持。除静态资源外的请求由 `forwardWebRequest()` 代理到已认证的 Host：保留请求 body、Range、取消信号，注入 Host cookie，流式返回。因此 Desktop 与 Web **统一使用根相对路径** `/api/oldaai/...`。不使用 `__DSH_TRANSPORT__.streamBaseUrl` 拼实际 127.0.0.1 地址；该字段用于 WebSocket。

Desktop 代理会删除响应 `content-length`，保留状态码与 `content-range`。真实视频拖动、下载名与浏览器大文件行为仍需插件安装后验证。

### Typert 与依赖选择

已读安装包 `dsh-api-gateway/README.md`：规范 Remote 方案需 Host `TypertRemoteService` + `@Remote`、生成 `./typert` / `./remote`、Client `$mount` 严格 codecs。源码副本 `dsh-typert-generator/README.md` 的构建器面向带 `packages/` 和 Host/Client 聚合 tsconfig 的工作区，不是一个随意添加 namespace 即可工作的接口。本版本通过 Connection exact Fetch route 传递业务 JSON，不引入未经安装版验证的生成器或新 namespace。

Host 入口只有 Node 内置模块依赖，无原生 npm 扩展、无额外 Cordis 实例；配置从 row 的 `config` 读取，不伪造 Schemastery API 或自动安装宿主包。具体 provider 的网络请求在业务层实现。

## 配置

`config.dataDir` 或 `OLDAAI_DATA_DIR` 必须指定业务数据目录。未设置时报清楚的配置错误。不得默认写入 `$DSH_HOME`、插件安装目录或 DSH 安装目录。Host 复制 `config.providers`，把演员与允许资产的 JSON 文本解析为数组，再作为 `providerConfig` 传给业务工厂；不修改原始 row 配置。`config.maxUploadBytes` 为正整数字节上限。密钥使用业务层规定的环境变量名，在业务层读取密钥值，不写入 patch。

视觉模型入口为 `providers.minimax.visionModel` / `OLDAAI_MINIMAX_VISION_MODEL`；已批准人物映射为 `providers.ark.avatars` / `OLDAAI_ARK_ACTORS_JSON`；允许资产清单为 `providers.ark.approvedAssets` / `OLDAAI_ARK_APPROVED_ASSETS_JSON`。人物项使用 `{index,id,name,assetId}`，最多六项，位置、ID 和 Asset ID 唯一。空配置为 `[]`，不自动填入演示人物。Host 在打开业务库前校验配置，错误不回显原始配置。FFmpeg 通过 `config.ffmpegPath` 或 `OLDAAI_FFMPEG_PATH` 传给业务服务，不随包打入本机二进制。

上述字段只验证本机配置结构，不调用账号授权接口，不证明资产已批准或模型已开通。业务层基于明确能力配置提供视觉分镜和授权人物参考调用链；`accountVerified:false` 与真实账号验收记录独立。它们仍须在安装后验证真实账号、真实费用与输出质量。

## Node 与 SQLite

安装目录 `resources/runtime/versions.json` 记录 Node `24.18.1`、pnpm `11.7.0`。但 Windows 的 `runtime/bin/node.cmd` 实际设置 `ELECTRON_RUN_AS_NODE=1`，调用 `DSH_DESKTOP_NODE_EXECUTABLE` 指定的 Electron，因此该记录不是本次实测的 Host `process.versions`。

安装包 `dsh-session-query-sqlite/lib/index.js` 自身使用 `await import('node:sqlite')` 和 `new DatabaseSync(path)`，表明这是随发行包使用的功能。本插件无需安装 `better-sqlite3`。`0.1.3` 的真实 DSH Host 已打开业务数据库并成功返回 bootstrap；该结果验证本机 Host 的 SQLite 初始化与读取，仍不等于完整业务读写流程已验收。

## 插件自动验证

`node --test tests/host.test.mjs` 验证插件登记的真实边界：operation 参数与错误脱敏、取消信号传播、文件实际内容与 Range/HEAD、流式上传与独立备份导入、完整撤销、注册失败回滚、服务关闭、工具与界面共用结果、付费请求 ask 与保留已有拒绝。它不冒充宿主认证、Cordis 装配、真实审批弹窗或 Electron 播放测试。

`src/archive.mjs` 使用 Node 内置 zlib 读写受限 ZIP32，导出 stored，导入 stored/deflate 与 data descriptor。默认限制 10000 项、解压合计 512 MiB，可通过 `readArchive(bytes,{maxEntries,maxTotalBytes})` 调整。解析前先检查大小，inflate 额外限制真实输出长度，校验 CRC、local/central 一致与记录重叠，拒绝绝对路径、父目录、空路径段、Windows 路径别名、重复/大小写冲突、符号链接、特殊文件、ZIP64、加密和分卷。只返回 `Map(name,Buffer)`，不提取到磁盘。测试包含独立 Python zipfile 创建的 stored/deflate/descriptor/符号链接/压缩炸弹样本；另以 Python zipfile 成功检查本模块导出 ZIP 的 CRC 与内容。
