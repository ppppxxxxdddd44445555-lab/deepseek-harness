# 商品详情与变体结构：MCP 迁移

## 参数与字段映射

原 asins 逗号列表（最多 40）拆成逐 ASIN 的 asin_detail；amazonDomain 转 marketplace，默认 US。实际 MCP 支持 US/JP/UK/DE/FR/IT/ES/CA/IN/MX/BR/AU/AE，不能把不支持站点改成 US。

| 原逻辑字段 | 新返回字段 | 处理 |
|---|---|---|
| 父 ASIN | parent | 保留父体标识 |
| 子 ASIN / 变体属性 | variationList[].asin / attribute | 提取子体列表；不伪造 selected/position |
| aboutItem | features | 保留数组 |
| 产品概览 | overviews | 原值保留；只有合法 JSON 字符串才解析 |
| title / brand / rating | 同名字段 | ratings 与 reviews 分别保留，不互换 |

没有等价参数的 language、deliveryZip、device、returnBoughtTogether、returnRelatedProducts 不得静默忽略；若任务要求这些条件，说明缺口并暂停该部分。原 rawHtmlFile、页面导出、一起购买、评论摘要等字段没有证据时保持缺失。variationList 缺失不等于已确认无变体；先核实完整性后再走单 ASIN 分支。

来源：https://open.sellersprite.com/api/3
