# 输入与视频参数

## 官方 dreamina

新问卷使用 cli_backend=dreamina、multimodal2video 全能参考。2026-09-11 本机帮助核实的快照如下；新任务先读 `dreamina multimodal2video -h`，统一维护 scripts/video_options.py。

| model_version | 单次时长 | resolution | 商品图上限 |
|---|---|---|---|
| seedance2.0 | 4–15 秒 | 720p | 9 |
| seedance2.0fast | 4–15 秒 | 720p | 9 |
| seedance2.0_vip | 4–15 秒 | 720p、1080p、4k | 9 |
| seedance2.0fast_vip | 4–15 秒 | 720p | 9 |
| seedance2.0mini | 4–15 秒 | 720p | 9 |
| seedance2.5 | 4–30 秒 | 480p、720p、1080p；需 VIP 权限 | 30 |

推荐 model_version 为官方默认 seedance2.0_vip；用户选择优先。不推测队列时间、权限或固定积分费用；没有 is_pro 开关。

| 字段 | 格式/映射 |
|---|---|
| reference_video | 必需，本地路径或 HTTP(S) 直链；只分析，不上传 |
| product_image | 必需，路径/直链；转换后第一个 --image |
| extra_product_images | 同商品路径数组，顺序不变，重复 --image；数量看模型 |
| product_name / product_desc / usp | 可选文本，商品信息与可靠卖点 |
| generation_platform | Seedance（即梦）才自动提交，其他平台只输出方案 |
| target_duration | Auto、整数秒数、15S 等字符串；解析后传 --duration |
| voice_mode / voice_notes | 声音形式/语气，写入 prompt，不是音色克隆或原生 flag |
| sales_country | 地区描述或沿用参考；不是登录区 |
| publish_platform | 内容适配，不执行发布 |
| target_language | 语言和口音描述或沿用参考；统一口播字幕 |
| shooting_style | 沿用参考或用户明确拍法；变更记替换表 |
| target_audience | 自动判断或具体受众；指导用词信息量 |
| model_version | 上表模型，映射 --model_version |
| ratio | 1:1 / 3:4 / 16:9 / 4:3 / 9:16 / 21:9；--ratio，推荐 9:16 |
| resolution | 必须与模型兼容；--video_resolution，允许同名别名但不可冲突 |
| duration_mode | auto / proportional_compress / first_n_truncate；用户选前段才截前段 |
| generate_audio | 布尔值，默认 true，静音为 false；生成后去音轨，不伪造原生 flag |
| session_id | 非负整数，默认 0；--session |
| poll_seconds | 整数 0–60，默认 0；--poll，60 是本技能单次等待限制，不是生成时长 |
| video_analysis | 可选可靠已有分镜全文，跳过抽帧转写仍验证素材 |

Auto 向上选 5/10/15 秒，2.5 增加 30 秒档并受上限约束。显式 45/60 秒对即梦单次任务非法；其他平台只做方案时可收集长时长。不能自动截短或拆成多个付费任务。

CLI 虽有 --video/--audio，本复刻流程只上传商品图，因此不提供参考视频或分析音频上传选项。--prompt 取已完成的分析文件，不允许外部 prompt 绕过分析。

## 兼容

reference_video_url/product_image_url/extra_product_image_urls 保留，与新字段同传不可冲突。videoType 可作官方 model_version 别名，也不可冲突。is_pro/isPro 仍拒绝，应选择精确模型值。官方不支持旧 region，投放地区用 sales_country。

未给后端且无 model_version 的旧请求维持 jimeng 路径：videoType 仅 seedance2.0/seedance2.0fast，时长 Auto/5S/10S/15S，旧市场/分辨率枚举维持实现；新问卷明确给 cli_backend=dreamina，不混用接口。

## 产物与状态

manifest.json 保存输入与时长；source/ 保存素材；frames/index.json 保存帧索引。analysis/ 中 video_analysis.md、product_info.md、replacement_table.md、video_prompt.txt 必须均有真实内容，transcript.json 记录转写状态。

requests/plan.json 为离线计划，响应脱敏保存。generation.json 保存账号标识、model、submit_id、积分返回值、media_paths。服务 gen_status=success 后，下载且解码通过才标本地 success。其他状态为 pending、submission_unknown、failed、delivery_failed；不将下载失败重提，也不把转写失败当无音轨。
