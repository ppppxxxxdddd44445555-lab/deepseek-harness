# 按 ASIN 查询历史 ABA 上榜词：MCP 迁移

## 已确认的替换方案

主流程采用卖家精灵 MCP keyword_order。输入 request：asins=[目标 ASIN]、marketplace=US（或用户指定且支持站点）、reverseType='W'、date=该周周六 yyyyMMdd、variation='Y'（排除扩展变体，保持 clickedAsin 精确范围）、page=1,size=50、order.field=searchRank/order.desc=false；不加 conversionType 过滤。

以请求时间和站点时区明确过去 26 个完整周，逐周取尽所有页。已结束但尚未发布的周记为缺失，不用更老周顶替、最新月代替或少算一周。日期、总数、页码、重复页、错误和截断状态都记录。完整性未通过则暂停依赖 ABA 完整结果的步骤。

| 原字段 | 新字段 | 处理 |
|---|---|---|
| searchTerm | keyword | 原样 |
| searchFrequencyRank | searchRank | 搜索频率排名，不当搜索量 |
| reportStartDate | 查询周六减 6 天 | 周日开始，保留请求日期 |
| region | marketplace | 原站点 |
| clickedAsin / clickedItemName | monopolyAsinDtos 中 asin=目标的 asin/title | 不用外层可能为 null 的 asin 代替 |
| clickShare | 目标元素 clickRate | 0–1 比例；8% 比较为 0.08 |
| conversionShare | 目标元素 conversionShareRate | 转化份额，不是购买率 |

目标不在明细数组时保留未知并标记缺口，不能取 Top3 合计或其他 ASIN。上榜周数按不同周计数；平均值的分母、跨周 SFR 汇总口径原文件未唯一规定，列入既有冲突，按任务已确认规则处理，不自行选 min/mean/latest 或把缺周填零。

aba_research_weekly/monthly 可辅助已知词核验，但没有 ASIN 过滤，不能替代目标 ASIN 发现词；实际 weekly MCP 没有 exactFlag，不传该字段。aba_research_trend 是已知词趋势，不替代 26 周 ASIN 全部上榜词。

旧自然语言任意 ABA 泛查询、原 15 站点和供应商下载 URL 并非全部等价。先将具体意图映射到真实工具能力，不支持的条件明确暂停；不伪造下载链接。内部保留原查询意图；可用已取数据本地生成用户要求的文件，但不新增上传服务。

来源：https://open.sellersprite.com/api/24 、https://open.sellersprite.com/api/19
