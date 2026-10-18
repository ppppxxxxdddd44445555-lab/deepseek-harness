# 数据与范围

平台/市场配置复用本项目已经核对的原型配置（2026-10-15）：Amazon 23 个市场；TikTok Shop 24 个销售市场。市场可选不表示商品数据已接入，也不表示商家符合该市场注册资格。

- Amazon 市场：https://developer-docs.amazon/sp-api/docs/marketplace-ids
- Amazon locale：https://affiliate-program.amazon.com/creatorsapi/docs/en-us/locale-reference/
- TikTok Shop 原有市场及新增欧盟市场的逐项出处保留在 `vendor/methods-core.cjs` 的市场对象中。
- TikTok 官方新增市场确认：https://newsroom.tiktok.com/digital-services-act-our-seventh-transparency-report-on-content-moderation-in-europe?lang=en-150

类目来自 https://www.asinspotlight.com/amazon-categories-browser 的美国公开目录快照，来源更新时间 2026-09-23T13:15:06.102047+00:00。40 个入口，54,985 个路径位置，35,450 个独立分类标识，最长 10 层。本地获取的 9,106 个需展开父节点全部完成，来源版本前后稳定。完整性仅指这份公开来源的可访问范围。

`vendor/category-snapshot.json` 包含数据及获取时间、完整性审计摘要；节点的 `pl_...` 是内部路径位置 ID，真实 `categoryId`、Amazon URL 与来源分别保存。同一分类的不同路径保留为不同位置。没有中文名称时保留英文原文。

这是第三方公开快照，不是 Amazon 官方实时目录；未提供实时商品数量。仅接入美国类目，其他 Amazon 站点显示不可用；TikTok 的目标市场可以使用 Amazon 美国类目作为方向参考，不能当作 TikTok 官方类目。

插件不附带第三方数据源凭据，不自动检索商品，不产生预测销量或假查重结果。Agent 使用已有 Skill 和工具取得证据后，可显式调用候选保存工具。商品指标缺失时保留为空。TikTok 七个未核实计价币种的市场保留空币种，价格条件不可用。
