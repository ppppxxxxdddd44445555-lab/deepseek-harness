# SIF ASIN 关键词明细：MCP 迁移

## 参数与字段映射及能力门槛

按用户确认假设五类转化标签可以获得；这不是当前真实 MCP 字段已获验证的声明。运行前由宿主发现 SIF 连接和真实工具说明，记录工具 ID、schema 来源、时间口径、字段路径及证据，再绑定。禁止猜工具、字段，禁止用卖家精灵数据代替 SIF。

原默认：asin 单个、country=US、timePieceType=latelyDay/timePieceValue=7、sortBy=estSearchesNum、desc=true、pageNum=1/pageSize=100。支持近 30 天、历史周/月时仍保留相应口径。

| 已核对候选 | 参数转换 | 能力差异 |
|---|---|---|
| market_get_asin_keyword_signals | country 原样；latelyDay→time_type=lately,time_value='7'/'30'；month→YYYY-MM-01；week→周日 YYYY-MM-DD | topN 最大 300，按流量贡献截取；没有全局搜索量排序和分页，不能直接当原默认前 100 词 |
| ops_get_asin_traffic_trend_detail | country/asin；granularity=day/week/month；endDay 是周期首日；pageNum/pageSize/desc | 有真实分页明细，但日历周/月不等于滚动近 7/30 天；支持的 sortBy 不含全局搜索量排序 |

周起点不是周日时须确认原时间范围，不自行挪一天。只能对同口径、经证据确认完整的候选集本地按搜索量排序，再截原页；不能把流量 Top300 局部排序当全局 Top100。原 conditions、keyword、排序和分页都须核验，不得静默丢弃参数。

内部沿用 conversionPerformanceMarkers 的五个值：isPurchaseKw / isQualityKw / isStableKw / isLossKw / isInvalidKw；允许多个同时命中，尤其 purchase+loss。真实路径通过 binding.conversion_flags 提供且附 evidence，未返回的值为 null/未知，不自动 false。trafficCharacteristicMarkers 的 isMainKw/isAccurateKw/isAccurateAboveKw/isAccurateTailKw 另行验证，五类转化假设不覆盖它们。

| 已知返回字段 | 可用含义 | 不可混淆 |
|---|---|---|
| keyword / translateKeyword | 关键词/翻译 | 明细必须来自 SIF |
| search_volume | 近7天/周时周量，近30天/月时月量 | 月量不写 weeklySearchVolume |
| aba_rank | 搜索排名，实际周期另核验 | 不是搜索量 |
| traffic_share | 曝光流量占比，先确认比例/百分数单位 | 不是 ABA 点击份额 |
| natural_ratio | 自然流量比例 | 不是转化率 |
| organic_rank / sp_rank | 返回结构及最新位次路径核验后映射 | 不能把周期平均位次当最新位次 |
| top3_click_share / top3_conversion_share | Top3 集中度 | 不是目标 ASIN 的份额 |

keyword_health、rank_evolution、流量增减、用户词组 groups 都不能代替五类转化标记。缺少原 clickToPurchaseConversionRate 时保留缺失，不用市场购买率填补。

任一原必需范围或标签核验不通过：保存已取得的原始信息，在 Notes/Source/摘要说明，暂停依赖该信号的完整流程，不继续伪称双源完整。

来源：https://www.sif.com/mcp?country=US 及公开 tool-schema；核对日期 2026-09-21。随包 contract 记录的是内部字段，不代表供应商新增了接口。
