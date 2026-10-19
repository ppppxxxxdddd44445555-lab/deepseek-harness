# 必需能力核验

已确认的处理：保持原口径，不能等价满足时暂停受影响步骤，保存真实结果并说明缺口；不悄悄换排序、换周期、退成单源或使用其他来源冒名。

| 内部能力名 | 通过所需证据 | 未通过时 |
|---|---|---|
| child_sales_30d | 子体 amzUnit 为近 30 天数值，父体 units 单独保留 | 不选择变体、不视缺失为低销量 |
| candidate_scope_complete | 原父体范围完整候选及分页已核验 | 不用局部排序替代 amz_unit 全局排序 |
| star_filter / pagination | 星级过滤有效、分页连续、目标采样范围可完整取得 | 暂停评论采集依赖步骤 |
| sampling_order | 原 recent/helpful 排序在完整采样范围内等价 | 不将局部重排冒充最新评论 |
| review_variant_scope | all_formats/current_format 及父子体范围等价 | 不猜共享评论或子体归属 |
| traffic_window | 近 30 天或指定月的实际返回窗口 | 不将自然月和滚动窗口混用 |
| sif_provider / sif_window | SIF 真实工具和 ASIN、站点、时间范围 | 不由卖家精灵代替 |
| sif_global_volume_selection | 原全局按搜索量排序的前 100 词可等价取得 | 已知流量 Top300 不能通过 |
| sif_conversion_semantics | 原五类转化含义、标签共存、真实字段已核验 | 假设不能代替真实字段绑定 |
| sif_traffic_semantics | isMainKw 等四个流量标签独立核验 | 不用五类转化标签假设覆盖 |
| aba_week_scope / aba_exact_asin / aba_target_shares | 26 周及全部分页、精确目标 ASIN、目标份额 | 不用最新月、已知词趋势或 Top3 合计替代 |

当前静态核对无法证明 SIF 全局取词与流量标签、评论排序与变体范围完整等价。五类转化标签按用户假设设计；这些门槛默认仍未通过。卖家精灵 ABA 已选定作为替换方案，历史权限、真实响应和全分页留待获授权后的联调验证。

若任务给定评论文本，仍按原流程跳过评论采集分支，但 SIF/卖家精灵双源必走。单独完成的模块可以交付其真实结果；不得将阶段性结果宣称为完整词库交付。
