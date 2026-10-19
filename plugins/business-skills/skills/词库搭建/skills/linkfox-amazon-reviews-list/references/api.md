# 按星级采集商品评论：MCP 迁移

## 参数与字段映射

asin 原样；domainCode 转 marketplace，默认 com → US。原单工具每星默认 10、最多 100；主流程显式每星 100，五个星级分别 starList=[1]…[5]，size=10、page 从 1 连续取页，达到该星目标或有证据确认已取尽才结束。每个 ASIN 最多 500；≥10 个高销量变体时保留 Top5/10/20/全部的用户选择。

| 原逻辑字段 | 新返回字段 | 处理 |
|---|---|---|
| text / rating / userName | content / star / author | 原值保留 |
| date | dateLong | 毫秒时间戳转 UTC ISO，同时保留原毫秒 |
| imageUrlList / videoUrlList | images / videos | 不伪造媒体分析 |
| numberOfHelpful | likes | 原值保留 |
| verified / vine | 同名字段 | 缺失不是 false |

**采样核验未通过时暂停**：旧 sortBy 默认 recent，另支持 helpful；旧 formatType 默认 all_formats，另有 current_format；reviewerType 默认 all_reviews，另有 avp_only_reviews；mediaType 默认 all_contents。新 MCP 未证明排序、父子体范围、全量覆盖等价。不能把已取到的前 100 条按时间排序冒充最新 100 条。

typeList=3 是 VP、1 图片、2 视频、4 Vine，但多条件 AND/OR 含义未核实时不能组合冒充旧过滤；filterByKeyword 只能在证明完整覆盖后本地筛选。startTimestamp/endTimestamp 可用但不能自行改变原采样时间范围。skus 不是已验证的 variationId；评论 ID 不可编造。无完整 reviewId 时只对完全相同的原始记录去重，并记录方法；不得凭父 ASIN 推定共享评论。

来源：https://open.sellersprite.com/api/25
