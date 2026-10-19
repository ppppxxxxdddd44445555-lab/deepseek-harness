# 卖家精灵 ASIN 流量词：MCP 迁移

## 参数与字段映射

输入 request；asin、marketplace 原样，默认 US。主流程 page=1,size=100（单工具原默认 50）；orderField=rankPosition → order.field；orderDesc=false → order.desc=false。最近 30 天不传 month，历史 yyyyMM 原样。keyword 原样；badges、trafficKeywordTypes、conversionKeywordTypes 从逗号分隔字符串转数组，不改变枚举语义。最多 100/页、累计上限 2000，结果被截断必须说明。

| 原逻辑字段 | MCP 业务字段 | 口径 |
|---|---|---|
| data | items 中的明细 | 实际 MCP 外层结构需读取真实响应，不猜嵌套 |
| summaryList | stats | 先核验元素结构再使用 |
| 关键词/译文 | keyword / keywordCn | 原样 |
| 月搜索量 | searches | 自然月搜索量，不能当周量或 ASIN 曝光 |
| ABA 周排名 | searchesRank | 保留 searchesRankTimeFrom/To |
| 自然位/广告位 | rankPosition.position / adPosition.position | 同时保留完整排名对象和更新时间 |
| 转化标记 | conversionKeywordType | excellent/stable/lost/invalid；空值或未知不当 invalid |
| 流量标记 | trafficKeywordType | primary/precise/preciseLongTail，与转化标记分开 |
| 曝光位置 | badges | 原样数组 |

calculatedWeeklySearches 是 ASIN 预估周曝光；purchaseRate 是购买量/搜索量，不是点击购买率或目标 ASIN 转化份额。Top3 点击/转化集中度不当目标 ASIN 份额。工具对 preciseLongTail 的中文描述有误，它仍是流量类型，不映射 lost。

来源：https://open.sellersprite.com/api/14
