# 跨平台运行与内部数据约定

本包保留原关键词业务方法，采集由目标平台 MCP 调用完成，本地脚本只做字段映射、格式导出和原有搜索建议采集。子目录中的历史名称是兼容标识，不表示依赖原账号或平台服务。

## 最低要求

- 平台能够读取 skill 及相对资源，发现并调用已连接的 SellerSprite、SIF MCP，执行 Python 3.10+，读写会话文件，并向用户展示可用的文件链接。
- 最终词库模板/导出及 MCP 适配只需 Python 标准库。原 Amazon 建议采集仍需要 requests、openpyxl；可选自动翻译才需要 googletrans，主流程默认不启用。
- 当前模型能理解中文指令、使用工具并处理保存到文件的分页结果。上下文不足时分批读取真实文件，不能截短来源词表后冒充全量；不要求特定模型品牌。
- 图片、视频理解是可选能力，不支持就说明实际缺口。平台不提供原生表单或卡片时，普通文字保留全部问题、选项、建议和上下文。
- `SKILL_OUTPUT_DIR` 可由宿主设置为允许写入的会话目录；默认当前目录的 outputs。技能资源按 `__file__`/SKILL.md 所在目录定位，不采用固定机器路径。脚本例子里的相对路径均以所属子 skill 目录为基准。

## 运行顺序与绑定

1. 按根 SKILL.md 收集 ASIN 和评论输入；先对必需连接做工具说明检查，此检查不能代替业务步骤，也不提前查询后续数据。
2. 用当前平台的工具发现方式读取真实供应商、工具说明、参数、返回说明。将逻辑工具 `asin_detail`、`competitor_lookup`、`review`、`traffic_keyword`、`keyword_order` 绑定到该平台实际工具 ID。不要靠后缀相似推断能力，不写死 `mcp__某宿主__` 前缀。
3. SIF 根据已验证能力绑定，执行 `capability-gates.md`。五类转化标签可用是已确认的设计假设，仍须把真实字段映射写清；公开候选工具的局限仍存在。
4. 按原业务顺序调用；认证由平台的 MCP 连接管理。调用失败说明连接或供应商返回的真实问题，本包不登录、不检查自有密钥、不引导充值。
5. 保存未经改写的响应和请求参数。先判断 MCP isError 和供应商业务码，再从实际响应提取业务对象；文字 JSON 只按有效 JSON 解析，禁止把错误文本当业务行。不假定所有 MCP 的 `data` 包裹一样。
6. 原始结果同一请求、供应商、时间窗口且仍在原 24 小时缓存有效期内可复用；保留查询时间、全部分页、原始文件及精确请求，不跨来源/窗口复用，不缓存失败作成功，不隐瞒数据时间。窗口边界变化时缓存失效。
7. 调用 `scripts/mcp_adapter.py --input <内部输入.json> --output <规范化.json>`。门槛不通过退出码 2，不能继续依赖该数据的判断。该脚本没有 MCP 客户端、网络调用或认证功能，真正查询必须由平台调用已绑定的 MCP。

## 内部输入（不是供应商接口）

JSON 根字段：`kind`（detail/sales/reviews/traffic/sif/aba）、`provider`（SellerSprite/SIF）、`tool`（实际 ID）、`marketplace`、`asin`、`period`、`retrieved_at`、`raw_file`、`status`（已验证成功才填 success）、`rows`（真实业务对象数组）、`checks`。统计、指标、接口响应不由模型编造。

`period` 明确 type/value/start/end/timezone；ABA 周 value 为周六 yyyyMMdd，SIF lately value 为 '7'/'30'。每一个 `checks.<能力>` 是 `{verified: true, evidence: "真实说明或原始文件位置及验证依据"}`。不要为了让脚本通过而填 true；没有证据就保留未验证。

SIF 还需要 `binding`：

- `evidence`：实际工具说明/响应的来源。
- `fields`：内部逻辑字段到真实行字段路径的映射，如 keyword、searchVolume、trafficShare；路径使用点分隔字符串或路径数组。这些内部名字不声称是 SIF 返回名。
- `units`：涉及数值的已核验单位，number/ratio/percent；比例和百分数不能靠数值大小猜测。
- `search_volume_period`：week/month，只能依据真实周期说明设置。
- `conversion_flags`：五个原标签分别映射到真实布尔字段；或用 `conversion_markers` 指向已证明完整的标签数组，再用 `conversion_values` 明确实际枚举到五个内部标签的映射。不能同时混用不同时间或 ASIN 的标签。
- `traffic_flags` 或 `traffic_markers`+`traffic_values` 同样单独映射四个原流量标签；不可使用健康度、词组或排名趋势冒充。

正常输出的每行保留 `_raw` 和 `_source`，缺失指标为 null；原零值仍保留零。值为 null、未知枚举、空标签不等于无转化。两个供应商的值分别保存，合并时不互相覆盖。

## 分页与 ABA

`verify_pages` 接收由真实返回解析的 page/total/status/truncated/rows，只能用于已核实总数语义的接口；检查连续页、稳定总数、唯一标识和完整条数。原默认仅取前 100 词的步骤不擅自改成全量业务输出；为等价实现服务端排序而获取完整候选后仍按原范围截取。

`aba_requests` 只生成 26 周第一页的请求规划，不调用工具；宿主必须按每周真实总数继续取所有页，再用 `verify_aba_window` 核验。最新完整周由站点时间和实际发布情况确定，缺周不能换老周凑数。原文未明确的跨周汇总口径见 `original-conflicts.md`。

## 文件与交互

直接生成 Excel、HTML，在对话中给出平台支持的文件链接和摘要。平台链接语法由宿主适配，不增加上传服务或公网存储。不能生成可用链接的平台不满足完整交付要求，明确说明实际保存路径及限制，不虚构 URL。

问题内容、选择分支、3 条后续建议、0–3 个专业方向和 80–180 字上下文沿用原规则。JSON 是内部内容模型，不作为某宿主 API 参数；渲染时按实际组件适配，无法渲染则文字展示。专业方向标识只区分选品、市场、Listing、图片、视频，不代表已安装或能自动切换专家。
