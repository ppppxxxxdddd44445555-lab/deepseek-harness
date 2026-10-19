# 竞品与父子体销量：MCP 迁移

## 参数与字段映射

MCP 输入为 request 对象。asinList 逗号列表转 asins 数组，每批最多 40；marketplace 默认 US；matchType 显式传原默认 1（新工具默认 2 不得沿用）。showVariation="Y" → variation="N"（包含变体）；旧 N → 新 Y。dataSnapshotMonth=nearly → 不传 month，但须验证新返回实际是近 30 天；历史月份 yyyyMM 原样。page 从 1，size 原默认 50；主流程显式 100。order.desc 字符串转布尔。

实际 MCP 不接受 amz_unit、bsr_rank 排序。主流程必须先取得完整候选集，再按 amzUnit 降序，取原先要求的前 100 条，然后筛选严格 >500；不能对一页不完整数据排序来代替。候选数、分页或子体销量口径不明确时暂停变体选择。完整集合中缺失子体销量，不能当零或触发“均不超过 500”的父体回退。原始变体结构可用于核对漏项，但不得把单页当全量。

| 原逻辑字段 | 新返回字段 | 口径 |
|---|---|---|
| monthlySalesUnits | units | 父体月销量 |
| monthlySalesRevenue | revenue | 父体月销售额 |
| variant30DayUnits | amzUnit | 子体近 30 天销量，选择变体只用它 |
| variant30DayRevenue | amzSales | 子体近 30 天销售额 |
| variant30DayUpdatedAt | amzUnitDate | 子体数据时间 |
| variationNum / listingQualityScore | variations / lqs | 保留原值 |

keyword、sellerName、brand、nodeIdPath、matchType 按真实参数传递；nodeLabel 没有等价输入，须先由明确节点信息完成映射，不猜节点。父体和子体销量永远分列留存在内部。站点按实际枚举核验，旧 TR 不可自动替换。

来源：https://open.sellersprite.com/api/1
