# 供应商适配器验证记录

核对日期：2026-10-16。这里记录接口依据和本地验证边界，不能替代账户开通、额度或真实生成质量验收。

## 已实现并经本机测试的协议

下表表示代码实现及官方协议依据；没有执行供应商账户鉴权、付费生成或真实演员资产查询，不能据此声称当前账户已经可用。

| 功能 | 实际接口 | 说明 |
|---|---|---|
| MiniMax 文生图 | `POST /v1/image_generation` | `image-01` / `image-01-live`，按模型 ID 配置；商品参考与商品图编辑明确拒绝 |
| MiniMax 视频 | `POST /v1/video_generation` | Hailuo v1 文生视频或首帧图生视频；严格检查分辨率与时长组合 |
| MiniMax 查询和下载地址 | `GET /v1/query/video_generation?task_id=...`，`GET /v1/files/retrieve?file_id=...` | 任务 ID 与文件 ID 分开保存 |
| 视频口播配音 | `POST /v1/t2a_v2` | 非流式、hex 音频；必须配置音色；由 Host 合成入视频 |
| 可编辑分镜规划 | `POST /v1/chat/completions` | 文本规划；M3 家族视觉规划接收时间戳图片帧或明确的视频输入，只接受结构校验通过的模型 JSON 回复 |
| Seedance 视频 | `POST /api/v3/contents/generations/tasks` | 文本、图片、视频及音频 content；模型支持时可引用已批准人物资产 |
| Seedance 查询 | `GET /api/v3/contents/generations/tasks/{id}` | 重启后查询原 ID，无自动重新生成 |
| Seedream 图片 | `POST /api/v3/images/generations` | 支持商品参考图、原图编辑、尺寸及模型允许的组图模式 |

MiniMax 默认中国端点为 `https://api.minimax.cn`，与当日中国官方文档一致。`minimax.region = "global"` 选择 `https://api.minimax.io`；显式 `baseUrl` 只接受已核实的 MiniMax 官方地址。火山方舟固定为 `https://ark.cn-beijing.volces.com`。禁止将浏览器传入的任意地址作为 API 基址。

官方依据：

- [MiniMax 中国文生图](https://platform.minimax.cn/docs/api-reference/image-generation-t2i)
- [MiniMax 图生图的角色参考协议](https://platform.minimax.io/docs/api-reference/image-generation-i2i)
- [MiniMax 视频创建](https://platform.minimax.io/docs/api-reference/video-generation-t2v)、[图生视频](https://platform.minimax.io/docs/api-reference/video-generation-i2v)、[查询](https://platform.minimax.io/docs/api-reference/video-generation-query)、[取回文件地址](https://platform.minimax.io/docs/api-reference/video-generation-download)
- [MiniMax TTS](https://platform.minimax.io/docs/api-reference/speech-t2a-http)、[中国文本与视觉接口](https://platform.minimax.cn/docs/api-reference/text-openai-api)、[国际文本与视觉接口](https://platform.minimax.io/docs/api-reference/text-openai-api)
- [Seedance 创建任务](https://docs.volcengine.com/docs/ark/create-video-generation-task-api?lang=zh)、[查询任务](https://docs.volcengine.com/docs/ark/get-video-generation-task-api?lang=zh)
- [Seedance 2.0](https://docs.volcengine.com/docs/ark/seedance-2-0?lang=zh)、[Seedance 2.5](https://docs.volcengine.com/docs/ark/seedance-2-5?lang=zh)、[人物资产使用指南](https://docs.volcengine.com/docs/ark/seedance-portrait-asset-guide?lang=zh)
- [Seedream 图片 API](https://docs.volcengine.com/docs/ark/image-generation-api?lang=zh)

## Host 使用约定

```js
import { createProviderRegistry } from './index.js';

const providers = createProviderRegistry({
  minimax: {
    enabled: true,
    keyEnv: 'MINIMAX_API_KEY',
    imageModel: '<已开通的 image 模型>',
    textModel: '<已开通的文本模型>',
    visionModel: '<当前地区及账户已开通的 MiniMax-M3 家族模型>',
    videoModel: '<已开通的 Hailuo v1 模型>',
    speechModel: '<已开通的 speech 模型>',
    voiceId: '<真实可调用的音色 ID>',
  },
  ark: {
    enabled: true,
    keyEnv: 'ARK_API_KEY',
    imageModel: '<已开通的 Seedream 完整模型 ID>',
    videoModel: '<已开通的 Seedance 完整模型 ID>',
    avatars: [
      // 仅填写已批准、当前项目有权调用的真实人物资产；不配置时不提供演员。
      { index: 0, id: 'presenter', name: '主持人', assetId: 'asset-<已批准的真实 ID>' },
    ],
  },
});
```

未提供模型 ID、未启用或未配置环境变量时不会生成。`listModels()` 的 `configured` 表示本地配置齐备，`accountVerified: false` 明确表示没有核实供应商账户权限。配置及环境变量属于 Host，不能发给客户端；列表中不返回密钥。`seedance` 和 `seedream` 可分别覆盖共享 `ark` 设置。

Seedream Endpoint ID 无法从名字判断模型版本时，须配置 `imageProfile`：`4.0`、`4.5`、`5-lite` 或 `5-pro`。Seedance Endpoint ID 的超出保守模式的能力须通过 `videoCapabilities` 显式配置。没有默认已开通的模型。

所有异步请求支持 `signal`。请求发送前取消返回 `ABORTED`；付费提交发送后遇到连接错误、取消、5xx 或无法取回任务 ID，返回 `AMBIGUOUS_SUBMISSION`，禁止自动重复提交。供应商未明确保证本接口幂等，因此不会伪造 `Idempotency-Key` 来声称重复提交安全。

异步任务返回供应商任务 ID 后，Host 必须立即持久化。重启后仅调用 `pollVideo`。图片/TTS 是同步返回，Host 需要先保存结果再宣布完成；同步请求结果丢失时应标记需核对，不能自动再次付费。

`downloadOutput` 仅允许下载同一 registry 实例从供应商响应中确认过且符合域名白名单的产物 URL，不携带供应商 API 密钥，禁止跳转。重启后的云端视频先查询原任务，再下载。本地已保存作品不依赖这些临时 URL。供应商新增输出域名会明确报错，需核对官方依据后扩展白名单。

同步图片在生成成功后、下载失败前，Host 应持久化真实供应商响应中的产物描述。重启后可通过仅供 Host 的 `restoreOutput({provider,url,kind})` 对可信任务数据库中的描述重新校验官方 HTTPS 域名并登记，然后只重试下载。这个恢复方法不能暴露为接受客户端任意 URL 的 RPC 或工具。

下载返回 `{bytes, kind, mimeType, extension}`。文件大小在读取过程中受限，媒体签名不符拒绝入库；Host 仍须执行完整媒体解码或 ffprobe 检验。适配器不把签名检查等同于文件完整可播放。

## 视觉规划与人物口播约定

`planVideo({prompt,frames:[{url,time?}],signal})` 将实际帧及秒级时间戳提交到配置的 `visionModel`；`referenceImages: [url]` 和 `referenceVideo: url` 也是可选输入，但三种表示不能混用。内联图片只接受 JPEG、PNG、GIF、WEBP，每张不超过 10 MB；内联视频不超过 50 MB，整个请求不超过 64 MB。Host 的本机抽帧最多 12 张。大视频 Files API 和 `mm_file://` 尚未接入。

视觉模型只接受已核实的 `MiniMax-M3` 或 `MiniMax-M3.1-Flash-Preview`。中国与国际站文档分别提供地区基址，模型、套餐和密钥权限必须按用户实际账户核对；不能用中国文档推定国际账户权限，或反向推定。目前官方明确 `MiniMax-M3.1-Flash-Preview` 暂时仅通过 M Plan 和 MiniMax Code 提供。配置模型名字不会验证套餐权限。原生视觉接口不接收音频，抽帧也不包含声音，本模块没有语音识别或原声转写能力。

文本和视觉规划均可传入 `duration`：显式提供时须为 1–300 的整数秒，系统和用户规划要求会写明目标，并校验全部镜头时长严格相加等于该目标。供应商返回错误合计会明确失败，不自动再次付费生成或擅自更改镜头。未提供时长时保留独立规划行为。

`listActors()` 只从 Host 的 `ark.avatars` 返回最多 6 个唯一映射：`{index,id,name,assetUrl:'asset://asset-...'}`。位置为 0–5；没有配置时返回空数组。这里只验证配置格式，不查询供应商的资产状态、人物授权、项目权限或到期时间，不上传、注册或审核人像。原型中的示范人像不代表可调用演员。

人物口播调用使用 `submitVideo({provider:'seedance',mode:'digital-human',actorAssetUrl,images:[{url:actorAssetUrl,role:'reference_image'},...],audios:[{url,role:'reference_audio',duration}],generateAudio:true,...})`。人物 URL 必须与已配置映射一致，并在图片内容块明确引用；普通人脸 data URL 不能替代该身份。其他 `asset://` 输入也必须由 Host 明确列入 `ark.approvedAssets:[{assetId,kind}]`，不会将任意资产字符串视为已批准。

视频参考只能是公网 HTTPS URL 或已配置批准资产，不能提交本机路径或视频 data URL；音频支持 WAV/MP3 data URL、HTTPS URL 或批准资产。`videos`、`audios` 必须提供经 Host 核实的实际 `duration` 秒数；该元数据仅用于付费前校验，不会作为供应商未定义字段发送。全模态参考与首尾帧模式互斥。普通公网素材由供应商获取，本模块不代为下载任意用户输入 URL；HTTPS 格式校验不代表插件已验证远端素材内容、时长或人物授权。

MiniMax TTS 返回的标准 MP3 MIME 为 `audio/mpeg`；Host 以该 MIME 组成的 data URL 会在适配器规范成官方文件格式写法 `data:audio/mp3;base64,...`，编码后的音频字节保持不变。不是音频转码，也不是重新合成。

已识别 Seedance 2.0 模型的视频生成范围为 4–15 秒，图片最多 9 张，参考视频和音频各最多 3 条，各类总时长分别不超过 15 秒，单条最短 2 秒；音频参考须同时提供图片或视频。标准版分辨率为 480p/720p/1080p/4k，Fast/Mini 为 480p/720p。已识别 2.5 为 4–30 秒，图片最多 30 张，参考视频和音频各最多 10 条，各类总时长分别不超过 30 秒，支持纯音频参考；分辨率为 480p/720p/1080p，首帧或首尾帧只接受 `adaptive` 比例。具体边界由 `listModels().capabilities` 与同一校验函数提供。Endpoint ID 需 Host 显式核对并配置对应能力；官方的自动时长 `-1`、2.5 专门的视频编辑/延长模式尚未接入。

Seedance 原生音频支持台词和音画联合生成，参考配音可以影响结果，但不能承诺逐字、音色完全一致或每个口型精确同步。因此 `preciseLipSync:false`，`lipSync:true` 请求明确拒绝。人物成片应保留供应商生成的原生音轨并人工复核，不能靠最后替换一条 TTS 音轨声称已保证口型。`fixedDigitalHuman` 只表示模型及本地演员映射支持上述流程，仍受 `configured`、`accountVerified:false` 和真实资产权限约束。

## 其他能力边界

- MiniMax image-01 文档展示的是角色参考，不能保证商品忠实还原。商品参考和编辑使用已授权新增的 Seedream；生成结果仍需用户验收。
- 当前 MiniMax 视频采用 Hailuo v1，未接入 H3 v2。v1 的比例参数和原生配音不会静默丢弃，遇到相关请求会明确反馈。Hailuo 配音可通过 TTS 与 Host 的视频合成完成。
- Seedance 的 `referenceVideoAnalysis:false` 表示生成接口不返回可编辑分析；参考视频分析走 MiniMax 的 `kind:'vision'`、`referenceVideoAnalysis:true`。后者也不代表已完成真实账户验证、逐镜复现、字幕识别或带货表现判断。
- 本模块不会读取本机参考文件，也不会下载任意用户输入链接。图片必须由 Host 验证后以 data URL 或公网 HTTPS URL 提交。真实人像素材还受到供应商当时的人像资产规则限制。
- Seedream 组图参数指定的是最多输出数量，少于请求数量时保留真实结果并返回 `partial`，不补假图，也不自动额外付费补图。
- 独立音频生成没有提供用户入口，TTS 仅供视频工作流调用。

## 本机媒体处理

`createVideoRenderer({ffmpegPath,workDir})` 只使用显式路径、`OLDAAI_FFMPEG_PATH` 或系统 `ffmpeg`；不会默认引用其他应用安装目录，也不会安装或下载 FFmpeg。运行所需的授权、发行方式及本机可用性须在交付时核实。

- `check({signal}={})` 实际编码并解码 H.264/AAC 测试片，通过后才能接受付费视频工作。支持 `libx264`，Windows 可回退到经实际检查可用的 `h264_mf`；不靠编码器列表声称可用。
- `probeDuration({path,signal})` 返回 `{durationMs,hasAudio,hasVideo}`，来自实际本机文件的 FFmpeg 时长与音轨信息，约为容器报告的 10 ms 精度。仅接受非空、最大 512 MB、最长 30 分钟的本机媒体，不能替代字句对齐或转写。MiniMax 正有限数 `audio_length` 作为毫秒元数据保留，缺失或无效时不估算；Host 应缓存音频后用本方法检测并确认有音轨。
- `extractFrames({path,count=8,signal})` 从实际视频时长等间隔取最多 12 张真实 JPEG，返回 `{bytes,mimeType:'image/jpeg',time}`。不会从音轨推断台词。
- `compose({clips:[{path,duration}],audioPath?,audioSegments?,width?,height?,signal})` 顺序合成、统一尺寸和 25 fps，输出 H.264/AAC MP4；无替换配音时保留原片音轨。全段配音 `audioPath` 与逐镜头配音 `audioSegments` 互斥。后者为 1–64 段 `{path,start,duration}`，时间单位为秒，按开始时间定位本机真实音频，段内剩余时间和时间线空隙补静音，最终片长不变。时间段不可重叠、为负或越过片尾，输入数组不被排序修改。短镜头报 `CLIP_TOO_SHORT`；实际配音超过全片或对应时间段报 `AUDIO_TOO_LONG`，不静默截断。Host 应在付费生成镜头前逐镜头缓存 TTS、验证实际时长并让用户修改超长台词或延长分镜，合成时仍会再次校验。

所有操作使用进程参数数组、`shell:false`、`windowsHide:true`，只清理已验证归属的自建工作子目录，限制错误输出和超时时间，取消时停止子进程。合成结果会实际完整解码；下载后的原始云端素材仍需 Host 验证。

## 自动验证

测试文件为 `tests/providers/providers.test.mjs` 和 `tests/media.test.mjs`。供应商测试使用真实 Node HTTP 本机服务器检查请求方法、端点、认证、字段、错误处理、任务恢复、视觉输入、人物资产边界与下载；供应商网络由依赖注入重定向到该本机服务器。媒体测试使用真实 FFmpeg 生成小样本，并解码验证画面顺序、时长、声音、抽帧、取消和目录清理。逐镜头配音测试将两段 440 Hz / 880 Hz 音频放入不同时间段，实际采样验证对应频率、段内及段间静音、原音轨被替换和片长不变；另验证重叠、越界、模式冲突及实际音频过长均明确拒绝。

新增能力和修复先观察针对性测试失败，再实施并通过；最近时长检测、无效 TTS 时长元数据与预检取消均按此流程验证。没有调用真实付费接口或资产注册接口，没有读取实际密钥值；供应商测试仅使用固定虚构凭据。

沙盒默认禁止连接 `127.0.0.1`（`EACCES`），因此本机 HTTP 测试需在允许本机连接的执行环境运行。该限制不说明供应商 API 是否可达。

媒体测试通过 `FFMPEG_PATH` 或 `OLDAAI_FFMPEG_PATH` 指定可用程序，否则检查系统 `ffmpeg`。未配置且系统程序不可用时会明确跳过真实媒体测试；缺失程序、取消处理的无依赖测试仍执行。明确配置的无效路径不会被跳过。本机实际执行时显式设置路径，测试文件没有绑定用户其他应用的默认路径。

执行：`node --test tests/providers/providers.test.mjs tests/media.test.mjs`。完整项目还需执行 `npm test`。真实供应商账户权限、额度、演员资产批准及授权状态、生成结果质量、口播字句/声音/口型、不同地区网络可达性以及 DSH 端到端运行均未由这些自动测试证明，仍需用户决定付费试验后逐项验收。
