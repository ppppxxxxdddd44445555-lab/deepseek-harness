# 原业务字段对照（只作迁移参照）

以下字段表来自桌面原版，不是可调用接口。当前工具及缺口以 api.md 为准；未映射字段保持缺失或暂停依赖步骤。旧包裹、下载与平台渲染字段不代表当前能力。

| 参数 | 类型 | 必填 | 说明                                                                                                                             |
|------|------|------|--------------------------------------------------------------------------------------------------------------------------------|
| asin | string | 是 | 亚马逊商品ASIN                                                                                                                      |
| domainCode | string | 否 | 亚马逊域名代码，默认 `com`。可选值：`com`、`ca`、`co.uk`、`in`、`de`、`fr`、`it`、`es`、`co.jp`、`com.au`、`com.br`、`nl`、`se`、`com.mx`、`ae`。美国站使用 `com` |
| star1Num | integer | 否 | 1星评论数量，默认获取10条，最多100条                                                                                                          |
| star2Num | integer | 否 | 2星评论数量，默认获取10条，最多100条                                                                                                          |
| star3Num | integer | 否 | 3星评论数量，默认获取10条，最多100条                                                                                                          |
| star4Num | integer | 否 | 4星评论数量，默认获取10条，最多100条                                                                                                          |
| star5Num | integer | 否 | 5星评论数量，默认获取10条，最多100条                                                                                                          |
| filterByKeyword | string | 否 | 按关键词筛选评论，最大长度1000字符                                                                                                            |
| sortBy | string | 否 | 评论排序方式：`recent`（最新评论）或 `helpful`（最有用评论），默认 `recent`                                                                            |
| reviewerType | string | 否 | 评论者类型：`all_reviews`（所有评论）或 `avp_only_reviews`（仅认证购买），默认 `all_reviews`                                                          |
| mediaType | string | 否 | 媒体类型：`all_contents`（所有内容）或 `media_reviews_only`（仅包含媒体的评论），默认 `all_contents`                                                    |
| formatType | string | 否 | 格式类型：`all_formats`（所有格式）或 `current_format`（当前格式），默认 `all_formats`                                                           |
| 字段 | 类型 | 说明 |
|------|------|------|
| provider | string | 实际选择的供应商 |
| status | string | 初始状态，通常为 `PENDING` |
| 字段 | 类型 | 说明 |
|------|------|------|
| provider | string | 实际使用的供应商 |
| status | string | `PENDING`、`RUNNING`、`SUCCEEDED`、`FAILED` 或 `CANCELLED` |
| error | string | 任务失败原因，仅失败时存在 |
| result | object | 成功后的评论结果 |
| 字段 | 类型 | 说明 |
|------|------|------|
| total | integer | 总评论数 |
| data | array | 评论列表（详见下方评论对象） |
| columns | array | 渲染的列 |
| type | string | 渲染的样式 |
| 字段 | 类型 | 说明 |
|------|------|------|
| reviewId | string | 评论ID |
| asin | string | 产品ASIN |
| title | string | 评论标题 |
| text | string | 评论内容 |
| rating | string | 评分 |
| date | string | 评论日期 |
| userName | string | 评论者名称 |
| verified | boolean | 是否已验证购买 |
| vine | boolean | 是否Vine Voice评论 |
| numberOfHelpful | integer | 有用数量 |
| imageUrlList | array | 评论图片列表 |
| videoUrlList | array | 评论视频列表 |
| domainCode | string | 国家代码 |
| productTitle | string | 产品标题 |
| productRating | string | 产品评分 |
| countRatings | integer | 产品评分数量 |
| countReviews | integer | 产品评论数量 |
| variationId | string | 变体ID |
| variationList | array | 变体列表 |
| profilePath | string | 评论者个人资料路径 |
| currentPage | integer | 当前页码 |
| sortStrategy | string | 排序策略 |
| statusCode | integer | 状态码 |
| statusMessage | string | 状态消息 |
| locale | object | 区域信息 |
| reviewSummary | object | 评论摘要数据 |
| filters | object | 已应用的筛选条件 |
|---------|------|----------|
| 200 | 成功 | 正常解析业务字段 |
