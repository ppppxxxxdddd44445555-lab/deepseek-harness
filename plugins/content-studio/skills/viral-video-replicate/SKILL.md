---
name: viral-video-replicate
description: 根据参考商品视频和自有商品图复刻短视频。先用一次性问卷补齐创作需求、即梦模型/VIP通道和视频参数，再由 Codex 拆解分镜、替换商品、适配口播字幕，通过官方即梦 CLI 生成并检查成片。适用于复刻带货视频、保留运镜字幕换成自有商品。
---

# 爆款视频复刻

当前 Codex 会话完成视觉分析与提示词写作；本地脚本负责素材准备和 CLI 操作。运行脚本使用技能目录的绝对路径，工作目录保持在用户项目。

## 先补齐信息

新生成任务先读 [信息补充流程](references/intake.md)，一次询问参考视频、商品主图及创作/视频设置。**不要只拿到视频和产品图就默认付费提交。**

- 汇总用户在会话中已明确提供的信息并预填，剩余问题一次展示，不逐题询问。
- “素材与商品”区域允许留空：路径从已提供附件恢复；名称、卖点、说明由 Codex 看商品图后自动补充，不再逐项询问。手填值优先，补充图只沿用实际提供的同商品图片。具体方法见信息补充流程，不影响其他创作问题的选择规则。
- 问卷包括生成平台、成片时长、声音形式、投放地区、发布平台、语言、拍摄风格、受众；另有模型/标准或VIP通道、比例、分辨率、超长参考处理及高级分组/等待设置。
- 推荐声音和拍法为“沿用参考视频”。推荐是建议，用户选择或明确说“按推荐来”才采用；已答过、已授权的事项不重复确认。
- 表单、JSON、直接聊天答案都有效。网页仅生成待复制答案或下载 JSON，不能自动提交到聊天或生成服务。
- 其他生成平台可收集相同问题并输出适配方案；本技能仅自动调用即梦，不暗改平台。

生成表单：`intake.py render --output <项目>/outputs/replica-settings.html --known <known.json> --check-cli`。没有已知信息时省略 `--known`；无 CLI 时可省略 `--check-cli` 离线填表，但提交前仍要核对实际帮助。

## 核心规则

- 默认保留参考视频的分镜、视角、运动归因、节奏、展示逻辑、字幕位置与样式。明确选择不同声音或拍法时，在替换表中单独记录用户要求的变更。
- 原始分析必须区分真实口播、画外音、字幕。默认不为原本无口播的镜头添加 Voiceover；用户明确选真人口播或旁白时可编写新增台词，但不改写原始证据。
- 主图在前，补充图只允许同商品并保持顺序。参考视频与抽帧只用于分析，不上传为生成参考，不添加素材引用头。
- 官方 CLI 用 `multimodal2video` 全能参考；旧 jimeng 用 `omni_reference`。不切换到首帧/首尾帧模式。
- 不把未验证的容量、材质、防漏、价格等移植到新商品；不从静帧猜口型或口播。只声明实际看过或转写得到的证据。
- 不执行发布或运营报告。静音时去除结果音轨；不因语义效果不足自动付费重生。

## 工作流

1. **问卷与校验**：按 [信息补充流程](references/intake.md) 收集答案并保存请求 JSON。新任务用 `cli_backend=dreamina`，参数以本机 `dreamina multimodal2video -h` 为准。运行 `intake.py validate --request <inputs.json>` 校验；不暗中截短显式时长、改分辨率或拆成多个付费任务。
2. **环境与素材**：读 [CLI 与环境](references/api.md)，用 `dreamina_generate.py check` 离线检查。运行 `prepare_replica.py --request <inputs.json>`，获得 task_dir、manifest.json。缺素材时请用户补文件/路径/直链，不假设附件下载接口；相对素材路径以请求文件为基准。
3. **分镜证据**：读 manifest、frames/index.json、analysis/transcript.json，实际查看有序帧图，按 [Step 1](references/prompts.md) 保存 `analysis/video_analysis.md`。按需用 `extract_video_frames.py --video <视频> --out-dir <task_dir>/frames-extra --at 1.2 1.5` 补帧并查看。转写失败不能当无音轨继续提交；修复或由用户提供可靠已有分析。已有 video_analysis 全文时可跳过抽帧转写，仍验证素材。
4. **商品分析**：实际查看主图，结合名称、说明及可靠卖点，按 Step 1.5 保存 `analysis/product_info.md`。不可见规格标未知。
5. **完整提示词**：读取 manifest.duration 与全部问卷字段，按 Step 2 完成产品、语言、受众及用户明确选择的声音/拍法适配，保存 `analysis/replacement_table.md` 和 `analysis/video_prompt.txt`。后者只含从 `[0-…s]` 开始的逐镜头完整提示词，真实换行，无标题/代码围栏。地区和发布平台指导措辞/版式，不代表登录区域或发布授权。
6. **提交准备**：按 [检查点](references/workflow.md) 核对参数与语义。用 `dreamina_generate.py plan --task-dir <task_dir>` 生成离线可复核计划。简短告知实际模型/通道、时长、比例、分辨率及会消耗积分；用户已要求生成且答案完整时直接继续，不重复问同一授权。
7. **生成交付**：运行 `dreamina_generate.py generate --task-dir <task_dir>`。已有任务用 `dreamina_generate.py query --task-dir <task_dir>` 查原 submit_id；用宿主异步等待并汇报。服务 success 后下载并完整解码，再抽帧检查商品、镜头、字幕，核对时长、比例、音轨；检查口播时转写成片。交付本地 MP4，明确未验证项目。

## 状态与变更

- pending 只查询原任务；submission_unknown 保留记录并核对历史，不重建绕过。
- failed 报告原因，不自动换账号/模型/文案或重提；delivery_failed 有 ID 时重查并下载原结果。
- 用户主动要求更换模型/VIP通道时，先核对是否支持修改/取消。不能修改时说明新提交会增加扣费且旧任务保留，用户明确授权后保存独立任务记录。
- 当前官方 CLI 无取消命令；停止查询、删本地记录、切换通道都不等于取消，退款只能按平台实际结果说明。
- 缺登录时遵循 CLI 帮助及可用的 dreamina-cli 技能；登录结束主动说明成功或失败。不读取/输出凭据或临时媒体 URL。

## 参考

- [信息补充流程](references/intake.md)：问题、预填、答案处理。
- [参数字段](references/data-fields.md)：模型约束与兼容字段。
- [CLI 与环境](references/api.md)：官方与旧适配器路由。
- [提示词](references/prompts.md)：分镜、商品和替换模板。
- [验收](references/workflow.md)：时间、语义、成片检查。

未指定后端和 model_version 的旧请求维持 jimeng_generate.py 兼容行为；两套 CLI 的登录态、参数、响应结构不能混用。
