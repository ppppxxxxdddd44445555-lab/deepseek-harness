# 数据与范围

平台/市场配置复用本项目已经核对的原型配置（2026-10-15）：Amazon 23 个市场；TikTok Shop 24 个销售市场。市场可选不表示商品数据已接入，也不表示商家符合该市场注册资格。

- Amazon 市场：https://developer-docs.amazon/sp-api/docs/marketplace-ids
- Amazon locale：https://affiliate-program.amazon.com/creatorsapi/docs/en-us/locale-reference/
- TikTok Shop 原有市场及新增欧盟市场的逐项出处保留在 `vendor/methods-core.cjs` 的市场对象中。
- TikTok 官方新增市场确认：https://newsroom.tiktok.com/digital-services-act-our-seventh-transparency-report-on-content-moderation-in-europe?lang=en-150

类目来自 https://www.asinspotlight.com/amazon-categories-browser 的美国公开目录快照，来源更新时间 2026-09-23T13:15:06.102047+00:00。40 个入口，54,985 个路径位置，35,450 个独立分类标识，最长 10 层。本地获取的 9,106 个需展开父节点全部完成，来源版本前后稳定。完整性仅指这份公开来源的可访问范围。

`vendor/category-snapshot.json` 包含数据及获取时间、完整性审计摘要；节点的 `pl_...` 是内部路径位置 ID，真实 `categoryId`、Amazon URL 与来源分别保存。同一分类的不同路径保留为不同位置。没有中文名称时保留来源原文。

这是第三方公开快照，不是 Amazon 官方实时目录；未提供实时商品数量。英国、德国、加拿大和阿联酋类目来自同一供应方各站点的公开目录，并由 `../amazon-category-snapshots-20261021.json.gz` 提供；构建生成 `vendor/regional-category-snapshots.json`，记录各自来源、更新时间与遍历审计。美国原快照字节保留。其他未接入类目的 Amazon 站点提供手动输入，每行一个名称、链接或 ID。内容为未核验的用户素材，单独保存在 `manualCategoryText` 中，不填入快照 `categories`，不推断分类标识或路径；TikTok 的目标市场可以使用 Amazon 美国类目作为方向参考，不能当作 TikTok 官方类目。

插件不附带第三方数据源凭据，不自动检索商品，不产生预测销量或假查重结果。Agent 使用已有 Skill 和工具取得证据后，可显式调用候选保存工具。商品指标缺失时保留为空。TikTok 七个未核实计价币种的市场保留空币种，价格条件不可用。

新增站点于 2026-10-21 从供应方各站点公开目录获取。英国、德国、加拿大来源仅提供分类 ID，依据实际返回的父子关系生成稳定的 `pl_...` 路径标识；阿联酋保留来源路径标识。来源中的循环关系记录在审计中并停止展开，不补造子类；英国、德国、加拿大标记为部分类目数据不完整。统计范围仅为本次公开来源可访问的目录，不能当作 Amazon 官方完整目录。

| 站点 | 路径位置 | 独立分类标识 | 来源更新日期 | 覆盖 |
| --- | ---: | ---: | --- | --- |
| 英国 | 31,139 | 25,685 | 2026-04-04 | 部分分支不完整 |
| 德国 | 40,885 | 31,600 | 2026-04-16 | 部分分支不完整 |
| 加拿大 | 31,565 | 28,414 | 2026-04-04 | 部分分支不完整 |
| 阿联酋 | 30,506 | 20,732 | 2026-08-02 | 与该公开来源数量一致 |
