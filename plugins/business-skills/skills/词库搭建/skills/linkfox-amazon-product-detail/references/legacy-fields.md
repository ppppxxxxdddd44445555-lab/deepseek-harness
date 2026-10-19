# 原业务字段对照（只作迁移参照）

以下字段表来自桌面原版，不是可调用接口。当前工具及缺口以 api.md 为准；未映射字段保持缺失或暂停依赖步骤。旧包裹、下载与平台渲染字段不代表当前能力。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| asins | string | 是 | ASIN列表，支持批量查询，最多40个ASIN。格式：`^[A-Z0-9]+(,[A-Z0-9]+){0,39}$`。示例：`B072MQ5BRX,B08N5WRWNW` |
| amazonDomain | string | 否 | 亚马逊各个国家站点，默认 `amazon.com`。可选值：`amazon.com`、`amazon.co.uk`、`amazon.de`、`amazon.fr`、`amazon.it`、`amazon.es`、`amazon.co.jp`、`amazon.ca`、`amazon.com.au`、`amazon.com.br`、`amazon.in`、`amazon.nl`、`amazon.se`、`amazon.pl`、`amazon.sg`、`amazon.sa`、`amazon.ae`、`amazon.com.tr`、`amazon.com.mx`、`amazon.eg`、`amazon.cn`、`amazon.com.be` |
| language | string | 否 | 语言。示例：`en_US`、`de_DE`、`fr_FR`、`ja_JP`、`it_IT`、`es_ES`、`pt_BR`、`en_GB`、`zh_CN` |
| deliveryZip | string | 否 | 配送邮编，用于获取配送相关定价。示例：`10001`（美国纽约）、`10115`（德国柏林）、`EC1A 1BB`（英国伦敦） |
| device | string | 否 | 设备类型：`desktop`（默认）、`mobile`、`tablet` |
| returnBoughtTogether | boolean | 否 | 是否返回经常一起购买的商品（boughtTogether），默认 `false` |
| returnRelatedProducts | boolean | 否 | 是否返回相关商品列表（relatedProducts），默认 `false` |
| returnAuthorsReviews | boolean | 否 | 是否返回作者评论列表（authorsReviews），默认 `false` |
| 字段 | 类型 | 说明 |
|------|------|------|
| total | integer | 总行数 |
| columns | array | 渲染的列 |
| type | string | 渲染的样式 |
| products | array | 产品列表（详见下方） |
| 字段 | 类型 | 说明 |
|------|------|------|
| asin | string | ASIN编码 |
| title | string | 商品标题 |
| brand | string | 品牌 |
| price | number | 价格 |
| extractedPrice | number | 提取的价格 |
| oldPrice | number | 原价 |
| extractedOldPrice | number | 提取的原价 |
| currency | string | 币种 |
| discount | string | 折扣 |
| saveWithCoupon | string | 优惠券节省金额 |
| rating | number | 评分 |
| ratings | integer | 评论数 |
| prime | boolean | 是否Prime商品 |
| stock | string | 库存状态 |
| delivery | string | 配送信息 |
| link | string | 商品链接 |
| linkClean | string | 纯净链接 |
| asinUrl | string | 链接 |
| imageUrl | string | 缩略图 |
| thumbnail | string | 缩略图 |
| productImageUrls | array | 商品图片链接列表 |
| aboutItem | array | 五点描述 |
| productDescription | string | 商品描述列表 |
| description | string | 商品描述 |
| dimension | string | 商品尺寸 |
| weight | string | 重量 |
| tags | string | 标签列表 |
| badges | string | 徽章列表 |
| climatePledgeFriendly | boolean | 是否气候友好 |
| snapEbtEligible | boolean | 是否支持SNAP EBT |
| boughtLastMonth | string | 上月购买数（字符串） |
| boughtLastMonthCount | integer | 上月购买数（数字） |
| reviewsSummary | string | 评论摘要 |
| reviewsImages | array | 评论图片列表 |
| sourceTool | string | 来源工具 |
| sourceType | string | 来源类型：amazon |
| pageFileUrl | string | 处理后的商品详情 JSON 文件 URL，非原始 HTML，不能用于提取 JSON 未包含的页面内容 |
| rawHtmlFile | string | SerpApi 原始亚马逊商品页 HTML 地址；可能为空或缺失，按同一产品对象的 `asin` 对应商品 |
| 字段 | 类型 | 说明 |
|------|------|------|
| asin | string | ASIN编码 |
| manufacturer | string | 制造商 |
| productDimensions | string | 商品尺寸 |
| upc | string | UPC编码 |
| units | string | 单位 |
| rating | number | 评分 |
| review | integer | 评论数 |
| 字段 | 类型 | 说明 |
|------|------|------|
| fiveStar | integer | 五星评论数 |
| fourStar | integer | 四星评论数 |
| threeStar | integer | 三星评论数 |
| twoStar | integer | 二星评论数 |
| oneStar | integer | 一星评论数 |
| 字段 | 类型 | 说明 |
|------|------|------|
| title | string | 变体标题（如颜色、尺寸） |
| items | array | 变体项列表，每项包含 `name`（名称）、`asin`（ASIN编码）、`position`（位置）、`selected`（是否已选择） |
| 字段 | 类型 | 说明 |
|------|------|------|
| asin | string | ASIN编码 |
| title | string | 标题 |
| price | string | 价格 |
| extractedPrice | number | 提取的价格 |
| priceUnit | string | 单价 |
| extractedPriceUnit | number | 提取的单价 |
| thumbnail | string | 缩略图 |
| link | string | 链接 |
| linkClean | string | 纯净链接 |
| stock | string | 库存状态 |
| delivery | array | 配送信息 |
| position | integer | 位置 |
| 字段 | 类型 | 说明 |
|------|------|------|
| asin | string | ASIN编码 |
| title | string | 标题 |
| price | string | 价格 |
| extractedPrice | number | 提取的价格 |
| oldPrice | string | 原价 |
| extractedOldPrice | number | 提取的原价 |
| priceUnit | string | 单价 |
| extractedPriceUnit | number | 提取的单价 |
| rating | number | 评分 |
| reviews | integer | 评论数 |
| thumbnail | string | 缩略图 |
| link | string | 链接 |
| linkClean | string | 纯净链接 |
| prime | boolean | 是否Prime商品 |
| sponsored | boolean | 是否赞助商品 |
| climatePledgeFriendly | boolean | 是否气候友好 |
| discount | string | 折扣 |
| badges | array | 徽章列表 |
| position | integer | 位置 |
| 字段 | 类型 | 说明 |
|------|------|------|
| title | string | 标题 |
| text | string | 评论内容 |
| author | string | 作者 |
| authorImage | string | 作者头像 |
| authorLink | string | 作者链接 |
| rating | integer | 评分 |
| date | string | 日期 |
| verifiedPurchase | boolean | 是否已验证购买 |
| helpfulVotes | string | 有用投票数 |
| productSize | string | 商品尺寸 |
| productFlavorName | string | 商品口味名称 |
| position | integer | 位置 |
|---------|------|----------|
| 200 | 成功 | 正常解析业务字段 |
