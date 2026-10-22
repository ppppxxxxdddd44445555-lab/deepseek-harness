# 本地环境与即梦 CLI

## 官方 dreamina（新问卷默认路径）

使用已经安装的官方 `dreamina` 可执行程序与当前 OAuth 登录。开始先读 `dreamina -h`，实际使用各子命令前读对应 `-h`；可用时同时遵循 dreamina-cli 技能。账号能力和积分由真实返回决定，不能把选中 VIP 当作已经取得权限。

新入口：`dreamina_generate.py check`（离线环境检查）、`plan --task-dir ...`（离线生成参数计划）、`generate --task-dir ...`（真实提交）、`query --task-dir ...`（查询并下载原任务）。`DREAMINA_EXE` 可指定实际可执行文件；脚本不使用 shell 拼接提示词。

生成参数按问卷透传：`multimodal2video --image <主图> [--image <同商品细节图>] --prompt <完整文本> --model_version <模型> --duration <整数秒> --ratio <画幅> --video_resolution <分辨率> --session <分组> --poll <等待秒数>`。不传分析视频/音频，不传旧 region/is_pro。声音形式、受众、语言、拍法通过 prompt 实现；静音生成后另存去音轨 MP4。

脚本先确认当前登录账号，后续查询固定同一账号、submit_id。只记录用户 ID，不读取 token。返回 `submit_id` 且 `gen_status=querying` 只是受理；查询 `query_result --submit_id ... --download_dir <task_dir>/media` 后，只有 `gen_status=success` 且本地视频解码通过才交付。`gen_status=fail` 报告 fail_reason，不自动换通道或重提。

新问卷的模型/时长/分辨率以 [字段说明](data-fields.md) 与本机帮助为准。旧文档下方 0.3.9、--wait、--json、token 池、模型名称前缀只适用于兼容 jimeng 路径，不能套到官方 dreamina。

## 旧 jimeng 兼容路径

适配基线：Algovate/jimeng-cli 0.3.9。适配器仅执行其公开命令；图片上传、登录态和生成请求由 CLI 负责。

权威来源：
- https://github.com/Algovate/jimeng-cli
- https://github.com/Algovate/jimeng-cli/blob/main/src/cli/commands/media.ts
- https://github.com/Algovate/jimeng-cli/blob/main/src/cli/commands/query.ts
- https://github.com/SYSTRAN/faster-whisper

## 环境准备（由使用者另行执行）

建议 Python 3.11 的独立虚拟环境。要求 FFmpeg 与 ffprobe 可从 PATH 调用；建议 Node.js 当前 LTS，最低 18。

~~~powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm install -g jimeng-cli@0.3.9
jimeng login
~~~

本技能不自动运行上述安装命令或替用户登录。FFmpeg 使用可信发行包，解压后将 bin 目录加入 PATH，确认 ffmpeg -version 和 ffprobe -version 可用。

faster-whisper 默认 small 多语言模型，CPU/INT8/VAD，第一次需要下载模型；可通过准备脚本 --asr-model 指向已下载模型目录。转写失败不能当作无口播。

离线环境检查：
~~~text
python scripts/jimeng_generate.py check
~~~
该检查不联网、不会初始化模型、调用即梦或创建配置；它检查依赖存在性，不能证明账号或模型可用。

Windows 适配器直接用 node.exe 执行 CLI 的 dist/cli/index.js，不调用 npm shim 执行含提示词的 shell 命令。可指定 NODE_EXE 和 JIMENG_CLI_ENTRY；两者需为实际可执行文件和 CLI JavaScript 入口。适配器检查邻近 package.json 的包名和 0.3.9 版本，其他版本需单独适配验证。

## 账号与区域

- region 显式输入优先，否则读取 jimeng get region --json，空值回退 cn。不修改全局默认值。
- 支持 JIMENG_API_TOKEN；否则读取 TOKEN_POOL_FILE 或 ~/.jimeng/token-pool.json。
- 选择目标区域第一个启用且未标记失效的账号，显式传给 CLI；本任务记录 SHA-256 指纹，恢复时必须找到同一账号，不自动换号。
- 生成前使用 token check 和 models list 检查选定账号；该检查可能更新 CLI 自有状态，是生成流程的一部分，不属于离线 check。
- 不显示 token 池或完整 token，不将 token 写入任务文件。CLI 调用按自身要求以内存参数传递凭证，不把完整命令写到日志。
- 缺少登录时由用户使用 jimeng login；积分、VIP、权限或审核问题直接报告，不包含充值和绕路逻辑。

## 生成命令映射

~~~text
jimeng video generate --mode omni_reference
  --model jimeng-video-seedance-2.0
  --prompt <完整提示词>
  --duration 15 --ratio 9:16 --resolution 720p
  --image-file <商品主图> --image-file <商品细节图>
  --region cn --wait --wait-timeout-seconds 1200
  --poll-interval-ms 10000 --output <任务目录>/media/generated.mp4 --json
~~~

上面只说明参数，实际由适配器构造参数数组。模型、时长、比例和分辨率来自归一化输入；不使用 CLI 的视频默认模型。不传 reference video，不额外注入引用头。主图与细节图会复制为安全命名的 PNG，避免 CLI 把路径中的逗号当成多素材分隔符。

不设 2000 字符业务上限。Windows 进程参数仍有系统长度限制；超长或 CLI 拒绝参数时返回错误，不自动裁掉提示词。

CLI JSON 外层为 object=jimeng_cli_result，command 标识命令，data 保存任务或结果：
- 生成完成：data.files 是本地路径列表，data.data[].url 是远端结果。
- 未完成：data.task_id、data.status；10=PENDING，20=PROCESSING，40=FAILED，50=COMPLETED。
- CLI 错误：command=error、data.message，通常非零退出。
- query 使用 task get --task-id ... --type video --response-format url --json；完成时可返回结果 URL，由适配器下载原任务结果。
- status=40 或 fail_code 有值时是终态失败，绝不能仅因进程退出码为 0 就判成功。

生成过程硬超时为 1500 秒（CLI 等待为 1200 秒），中断时保留 submitting/unknown 状态。重复 generate 被阻止。query 只查询一次；Codex 可隔十秒查询，超过本轮等待窗口后交付待完成状态，不重新生成。kill 或系统崩溃可能留下 .generation.lock；先检查原进程已退出并核对 generation.json，才清除锁用于查询，不能靠清锁重提交。

## 视频交付校验

先检查文件存在且非空，再用 ffprobe 检查视频流/时长，并以 FFmpeg 完整解码确认可读。原结果不是 MP4 容器时报告交付失败，不仅重命名伪装成 MP4。

静音采用 -map 0:v:0 -c:v copy -an，另存 result-muted.mp4，验证无音轨。默认保留生成模型输出的声音，不保证模型一定产生音轨或准确朗读提示词。

环境缺失、转写质量、账号授权和模型实际内容生成属于不同验证层次；没有真实生成素材与可用账号时，不声明端到端已通过。
