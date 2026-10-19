# 数据与业务接口说明

本文件对应本包的 `src/storage.mjs`、`src/tasks.mjs`、`src/service.mjs` 和 `index.js`，用于维护与集成。它描述已实现的数据结构，不代表通用第三方 HTTP API 或真实账号验收通过。DSH 集成及认证前提见 [dsh-contract.md](dsh-contract.md)，配置见 [README](../README.md)。

## 本机持久化

业务根目录由 `OLDAAI_DATA_DIR` 或 Host `dataDir` 指定。`studio.sqlite` 使用 Node 内置 `node:sqlite`，开启 WAL、外键与 5000 ms busy timeout；`files/<sha256>` 保存实际文件。SQLite 的 WAL/SHM 辅助文件由 SQLite 管理，不能在运行时只复制一个数据库文件代替完整备份。

当前数据库采用“业务状态 JSON + 文件表 + 权威任务 JSON”，没有独立的产品、品牌、文件夹或项目关系表。

| 表 | 实际列与用途 |
|---|---|
| `studio_state` | `id` 固定为 1，`revision` 整数，`payload` 为完整业务状态 JSON；每次成功写入 revision 加一 |
| `files` | `id,name,mime,size,sha256,storage_key,created_at`；文件 ID 为 UUID，磁盘内容按 SHA-256 复用，多个文件元数据可引用相同内容 |
| `tasks` | `id,idempotency_key UNIQUE,payload,updated_at`；`idempotency_key` 对应 requestId，payload 为完整任务 JSON |
| `task_items` | `id,task_id,payload`，有 tasks 外键；当前仅建表与导入时清空，任务 items 实际保存在 `tasks.payload`，没有逐项写入此表 |
| `studio_settings` | `key,payload`；目前记录导入前备份 `lastImportBackup` |

文件元数据的 JS 表示为 `{id,name,mime,size,sha256,storageKey,createdAt}`。Client 读取文件使用 `/api/oldaai/file?id=<fileId>`；文件 ID、素材 ID、产品 ID 是不同标识。Client 不提供或取得磁盘任意路径。业务层内部 `readFile(id)` 返回 `{metadata,path}` 供 Host 流式响应。

`studio_state.payload` 默认有 `schemaVersion:1`、`productSchemaVersion:2`。主要字段如下；表内可选字段是现有界面或任务生成的常见字段，并非数据库已做完整逐字段强类型约束。

| 位置 | 字段与关系 |
|---|---|
| `assetProducts[]` | `id,name` 为必需且产品 ID 唯一，名称去除首尾空白后不能为空；常见可选字段为 `sku,spec,desc,scenes,cover` |
| `brand` | 当前品牌对象；默认 `name,tagline,primary,secondary,language`；界面还保存 `font,fontMode,fontCustom,tone,toneMode,toneCustom,preferredTerms,avoidedTerms,country,markets,platforms,logo` 等 |
| `brandProfiles[]` | 保存的品牌资料对象数组，沿用品牌字段；当前后端只要求它是数组，没有独立品牌主键表 |
| `assetFolders` | `{[productId]:[{id,name}]}`；同产品内文件夹 ID 唯一且名称非空；不存在的产品键在规范化时移除 |
| `assets[]` | `id` 唯一；真实文件使用 `fileId`，常见字段为 `name,type,mime,size,byteSize,image,url,source,status,favorite,productId,folderId,origin,createdAt` |
| 生成素材扩展 | `taskId` 归属任务，图片修改用 `parentAssetId` 连接原素材；成片可有 `duration`。`origin` 常见为 `uploaded/generated/imported/prototype` |
| 缺文件或示例素材 | 可有 `demo:true,fileMissing:true`，不能视为真实下载或生成参考文件 |
| `videoProjects[]` | 常见为 `id,name,status,mode,source,duration,video,script,productId,resultAssetId,resultUrl`；`video` 是该项目的视频配置快照，`script` 是镜头数组 |
| `video`、`script` | 当前编辑的视频配置与镜头；镜头常见字段为 `title,time,duration,text,desc,image,origin`。后台方案任务同时保存自己的 `plan.script` |
| `tasks[]` | 返回给界面的任务投影；真实任务权威来源是 `tasks` 表，前端 save 不能替换这些任务 |
| 其他界面状态 | `context:{region,platform,brand}`、`selectedAssets,generated,options,editor,assetQuery` 等；原型支持的其他 JSON 字段也可随状态保存 |

素材的产品不存在时 `productId` 归为 `null`；文件夹不属于该产品或已删除时 `folderId` 归为 `null`。删除文件夹不删除素材文件。状态序列化最多 16×1024×1024 个 JavaScript 字符，禁止 `__proto__`、`prototype`、`constructor` 字段；文件内容应通过上传入口传输。

## RPC 封装与返回

DSH Client 通过 Connection 管理的 exact Fetch route 调用，JSON 请求体为 `{operation,payload}`：

```js
const response = await fetch('/api/oldaai/rpc', {
  method: 'POST', credentials: 'same-origin',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ operation, payload }), signal,
});
if (!response.ok) throw new Error(`工作室连接失败 (${response.status})`);
const reply = await response.json();
// 成功：{ ok: true, value: 业务返回 }
// 失败：{ ok: false, error: { code, message, details: {} } }
```

`payload` 必须为对象，包括不需要参数的操作也传 `{}`。返回值是上述业务封装，不含 Connection RPC 的 `rpcId` 或 `server-response` 信封；业务失败也须检查 `reply.ok`。非 JSON 请求体返回 HTTP 400，Host 认证或信任校验失败可返回 HTTP 401/403。

Host 注入 `connection` 与 `tools`，只登记自己的 exact Fetch route，复用 Connection 已挂载的 `/api` 认证与 Host/Origin 检查。没有额外 `/api` interceptor 或产品 CRUD URL。工具 `oldaai_studio({operation,payload})` 与界面通过同一个 `invoke` 调用 `service.call()`；Agent 的 `submit` 和 `taskAction/retry` 通过 DSH 宿主审批，不能在参数中加入“已批准”绕过。

包装错误 code 使用 `oldaai/` 前缀，只向 Client 暴露明确的 `publicMessage`；未分类异常返回通用错误。任务内部的 `items[].error` / `composition.error` 则有 `{code,message,ambiguous}`，可能保留供应商错误代码，例如 `DOWNLOAD_FAILED`。这两层错误不要混为一谈。

| operation | payload | 成功时的 value |
|---|---|---|
| `bootstrap` | `{}` | 下文 Snapshot |
| `refresh` | `{}` | 同 bootstrap，读取现有任务最新投影；不表示重新提交生成 |
| `save` | `{base: 原读取的state,next: 修改后的state}` | Snapshot |
| `submit` | `{requestId,kind,productId?,title?,referenceAssetIds?,params?}` | `{task,...Snapshot}`；返回入队状态，结果需随后查询 |
| `taskAction` | `{taskId,action:'cancel' 或 'retry'}` | `{task,...Snapshot}` |
| `exportFiles` | `{assetIds:[素材ID,...]}` | 一项为 `{url,name}`；多项为 `{url,name,fileId}`，对应本机 ZIP |
| `exportBackup` | `{}` | `{url,name,fileId}`，完整备份 ZIP 下载地址 |
| `importData` | `{state:旧JSON业务状态}` | Snapshot；兼容原型 JSON，不是完整 ZIP 导入接口 |

Snapshot 实际结构为：

```js
{
  revision, state, schemaVersion: 1, cursor,
  capabilities: {
    models, actors, digitalHuman, referenceVideoAnalysis,
    independentAudio: false, videoNarration
  },
  settings: {
    storageDir, minimaxConfigured, seedanceConfigured, seedreamConfigured,
    videoCompositionConfigured, maxFileBytes,
    lastImportBackup // 如有导入前备份：{url,name,fileId,createdAt}
  }
}
```

`models[]` 为 `{id,provider,kind,configured,accountVerified:false,capabilities}`；kind 可为 `image,text,vision,video,speech`。`actors[]` 为已配置映射 `{index,id,name,assetUrl}`。配置状态不证明账号权限、模型余额、人物授权有效或真实输出质量。`cursor` 是 revision 与任务更新时间组合，可用于判断是否有新状态，不是分页游标。

save 使用 base / next / 当前状态三方合并；不同字段的修改尽量合并，同字段冲突返回 `oldaai/state-conflict`。调用方应保留未保存输入并重新核对。Client 现有的 `baseRevision` 不是后端 save 的必需字段，也不能替代 base。服务将 base 与 next 中的 tasks 换为服务端状态，防止前端覆盖真实任务；其他服务生成资料也应以最新 Snapshot 为基础修改。

## 任务、冻结输入与重试

支持的 kind 为 `image.batch,image.edit,video.plan,video.render,video.remix,video.avatar`。`requestId` 是 1–150 字符的幂等键。相同键与相同请求返回原任务；同键但 `kind/productId/title/params/referenceAssetIds` 内容不同，返回 `oldaai/request-id-conflict`。改变资料后确实要重新生成，应创建新 requestId，不要复用旧键。

任务的输入在 `task.snapshot`：`product,brand,context,params,referenceFiles,videoProjectId`，口播还保存选定 `actor`。其中 `params` 是提交时复制并经服务规范化的参数；后续编辑产品或品牌不会改写已提交任务。`referenceFiles[]` 为 `{assetId,fileId,mime}`，从真实素材解析；只传 `imageConfig.referenceImages` 不能绕过真实文件校验。

任务常见字段为 `id,requestId,requestFingerprint,kind,type,title,productId,status,phase,progress,createdAt,updatedAt,snapshot,items,outputs,failed`。`status` 为 `等待中/生成中/已完成/部分失败/失败/已取消`；progress 可能为 null，不是假造的供应商进度。`items[]` 包含 `id,index,label,spec,state,attempts,outputs`，执行时可增加 `provider,providerJobId,resultDescriptor,error`。`state` 为 `queued/running/succeeded/failed/cancelled`。方案任务增加 `plan:{title,script}`；分镜成片增加 `composition`。

普通视频的 composition 使用 `audioSegments[]` 保存逐场景配音，项为 `{text,start,duration,audioFileId,audioDurationMs,speechPending,audioInspected}`：start 与 duration 的单位是秒，audioDurationMs 是实测音频毫秒数，speechPending 记录请求是否未明确完成，audioInspected 表示已检查真实音轨。每段在对应镜头的时间位置播放，配音长于该场景时先报错；一个长场景拆成多个供应商片段时，仍对应一个场景配音段，不重复朗读。合成器接收的音频段为 `{path,start,duration}`。

为兼容旧记录，composition 仍可使用整段 `audioFileId,audioDurationMs,speechPending,audioInspected`；同时还有 `finalFileId,finalAssetId,error` 等。授权演员口播按镜头保存 `narrationFileId,narrationDurationMs,speechPending,audioInspected`，由视频模型生成带原生同步声音的镜头并保留该音轨。配音文件可能没有单独的素材卡片，仍是任务所需的真实文件，audioSegments 中的 audioFileId 也纳入完整备份与恢复重映射。

`retry` 只允许失败或部分失败的任务，保留已完成项。上游已成功但下载失败时使用持久化 resultDescriptor 重新下载，不再 POST 生成；已有视频 providerJobId 则查询原任务。无法确定是否已付费的错误标记 ambiguous，普通重试被阻止，需先核对供应商，再明确创建新任务。取消是本地终止与阻止晚到作品写入，不能承诺供应商退款或云端任务已终止。停止 RPC 等待不会等同于 taskAction/cancel。

## 调用示例

以下是在 DSH 已认证 Client 页面中使用的例子，不会自动运行。先从真实配置与真实素材选择对象；没有模型或素材时停止。示例中的创作要求需按产品事实修改。submit 会产生供应商请求，实际执行前应核对数量与费用。

```js
async function studio(operation, payload = {}, signal) {
  const response = await fetch('/api/oldaai/rpc', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation, payload }), signal,
  });
  if (!response.ok) throw new Error(`工作室连接失败 (${response.status})`);
  const reply = await response.json();
  if (!reply.ok) throw new Error(reply.error.message);
  return reply.value;
}
let snapshot = await studio('bootstrap');
const product = snapshot.state.assetProducts[0]; // 实际界面选中的产品
const reference = snapshot.state.assets.find(a =>
  a.productId === product?.id && a.fileId && a.mime?.startsWith('image/'));
if (!product || !reference) throw new Error('先创建产品并上传真实图片。');
```

商品图一张：使用已配置且支持商品参考的图像模型；所选模型还须支持示例比例与 2K 档位。

```js
const imageModel = snapshot.capabilities.models.find(m =>
  m.kind === 'image' && m.configured && m.capabilities.productReference);
if (!imageModel) throw new Error('先配置已开通的 Seedream 模型。');
const imageSubmission = await studio('submit', {
  requestId: crypto.randomUUID(), kind: 'image.batch', productId: product.id,
  referenceAssetIds: [reference.id],
  params: {
    provider: imageModel.provider, model: imageModel.id,
    productInfo: '依据产品真实资料制作白底商品图，保留外观与结构。',
    context: snapshot.state.context,
    imageConfig: {
      productInfo: '依据产品真实资料制作白底商品图，保留外观与结构。',
      referenceImages: [reference.image || reference.url],
      ratio: '1:1', resolution: '2K', language: '英文', countWhite: 1
    },
    outputSpecs: [{label:'白底图 1',kind:'countWhite',ratio:'1:1'}]
  }
});
// imageSubmission.task.id 用于随后查找任务。
```

生成可编辑商品视频方案：文本模型来自本机真实配置，不把显示名称作为 API 模型 ID。该流程通常创建或更新视频项目。

```js
const textModel = snapshot.capabilities.models.find(m => m.kind === 'text' && m.configured);
if (!textModel) throw new Error('先配置已开通的文本模型。');
const planSubmission = await studio('submit', {
  requestId: crypto.randomUUID(), kind:'video.plan', productId:product.id,
  params: {
    provider:textModel.provider, model:textModel.id, mode:'amazon',
    video:{productId:product.id,productInfo:product.desc || product.name,
      request:'依据真实商品特点设计短视频，不编造性能数据。',
      duration:25,ratio:'16:9',language:'英文'}
  }
});
// 反复读取 refresh，直到该任务终止；成功方案在 task.plan.script。
snapshot = await studio('refresh');
const plannedTask = snapshot.state.tasks.find(t => t.id === planSubmission.task.id);
```

确认并编辑方案后生成成片：以下示例要求方案任务已完成、FFmpeg 与配音配置可用。scenes 的 text 为旁白，desc 为画面要求；总时长与镜头拆分仍受所选视频模型能力限制。

```js
if (plannedTask?.status !== '已完成' || !plannedTask.plan?.script?.length)
  throw new Error('先等待方案完成并确认镜头。');
const videoModel = snapshot.capabilities.models.find(m =>
  m.kind === 'video' && m.configured && m.provider === 'seedance');
if (!videoModel || !snapshot.settings.videoCompositionConfigured || !snapshot.capabilities.videoNarration)
  throw new Error('先配置视频、配音与 FFmpeg。');
const renderSubmission = await studio('submit', {
  requestId:crypto.randomUUID(),kind:'video.render',productId:product.id,
  referenceAssetIds:[reference.id],
  params:{provider:videoModel.provider,model:videoModel.id,mode:'amazon',
    video:{projectId:plannedTask.snapshot.videoProjectId,productId:product.id,
      ratio:'16:9',resolution:'720p',language:'英文'},
    scenes:plannedTask.plan.script.map(shot => ({...shot}))}
});
```

示例 16:9 / 720p 也须属于所配模型支持范围。完成后从该任务 outputs 或素材 taskId 找真实成片。需要视觉分析时，`video.plan` 使用 `mode:'remix'`、配置的 vision 模型，并在 video 中提供 `refAsset`（同时加入 referenceAssetIds）或可访问的 `refUrl`；上传视频抽帧需要 FFmpeg。授权演员使用 Host 映射和支持人物参考的模型，不接受调用方编造 actor Asset ID。完整能力条件见 README。

## 上传、导出与导入

大文件通过独立 Fetch route，不把字节装进 RPC JSON：

| 路由 | 输入与成功响应 |
|---|---|
| `POST /api/oldaai/upload?name=...&productId=...&folderId=...` | 请求体为文件原始字节，Content-Type 为 MIME；201 `{ok:true,value:{asset,...Snapshot}}` |
| `GET /api/oldaai/file?id=...` | 返回真实字节；`download=1` 附件下载；支持 HEAD 和单区间 Range |
| `POST /api/oldaai/import?name=backup.zip` | 请求体为 ZIP/JSON 原始字节；200 `{ok:true,value:Snapshot}` |

这些路由沿 DSH Connection 认证，Desktop/Web 都用根相对 URL。upload 不因 ZIP 扩展名自动导入，import 不作为普通素材上传。失败为安全错误封装及相应 HTTP 状态；未认证行为由宿主管理。

普通上传限 200 MiB；单个普通实体文件也限 200 MiB。导入备份请求体及 ZIP 实际解压总量各限 512 MiB，最多 10000 项；完整 ZIP 导出也受 512 MiB 限制，收集文件阶段预留 16 MiB 给清单及结构。素材批量导出合计超过 512 MiB 时需分批，ZIP 结构开销也可能触发最终上限。Host 的默认 2 GiB 流量守卫只是额外传输限制，不提高业务层上限。当前业务层在限额内收集字节到内存，不能按“无限流式文件系统”估算内存。

完整 ZIP 有 `manifest.json` 与 `files/<原文件ID>`。manifest 为 `{format:'oldaai-studio-backup',version:1,createdAt,state,files,tasks}`；files 项为 `{id,entry,name,mime,size,sha256}`。备份收集 state 及真实任务引用的 `fileId/audioFileId/narrationFileId/finalFileId` 和本机文件 URL，包含没有素材卡片的缓存配音。它备份当前资料引用的文件，不枚举整个文件表或数据目录，不包含密钥与 Host 环境配置。

ZIP 导入验证清单、任务 DTO、ID 唯一、文件大小、SHA-256、ZIP CRC、路径及解压上限后执行事务；新文件 ID 会重映射，相关素材、任务快照、缓存音频与文件 URL 一并改写。事务失败回滚数据库与本次新增的实体文件，已有同 hash 文件保留。有效旧资料存在时会先生成完整本机备份，其信息由 settings.lastImportBackup 返回。

导入要求没有等待/执行中的任务；接收并验证后、提交事务前再次检查。备份中的活动任务恢复为失败，phase 为 restore-review，未完成项标记 ambiguous，**不会自动重新付费提交**；存在这些不明结果标记时普通 retry 被阻止，要求先核对供应商。已完成项与缓存仍保留。这与普通进程重启时查询已知供应商任务、恢复已生成结果下载的行为不同。

旧 JSON importData 只恢复业务状态；可解码的 data URL 素材写为真实文件，缺少真实文件的示例继续标记缺失。旧任务被标记 prototype/demo，不恢复为可执行任务。完整备份恢复应使用 ZIP 导入，不以手工修改 SQLite 或调用未实现接口代替。
