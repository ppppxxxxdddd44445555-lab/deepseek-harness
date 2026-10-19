# 本地输入与执行前校验

`prepare_inputs.py` 只做字段映射、数据检查和显式口径转换；不调用网络，不运行预测，不替换原公式。ASIN＋库存足以启动取数，但不足以通过校验。

```bash
python scripts/prepare_inputs.py --input inputs.csv --policy planning-policy.json --output readiness.json
python scripts/prepare_inputs.py --input inputs.json
```

不传 `--output` 时只输出 JSON 到 stdout。指定输出时不自动创建目录，也不能覆盖输入文件。CSV/JSON 支持 UTF-8 BOM。不要直接将未校验 CSV 交给原预测脚本：原加载器会跳过无效销量行，而本校验器会阻断这些行。

## 状态与执行约束

数量、金额、天数等计算输入的绝对值上限为 1e12，避免原计算器乘方及乘积溢出；比例和服务水平另有更小范围。JSON 任意嵌套层的重复键均拒绝，不能以最后一个同名键静默覆盖库存或已要求的分析范围。

| status / 退出码 | 含义与下一步 |
|---|---|
| `READY` / `0` | 所有记录、全部启用模块已就绪；再按原逻辑选择模型 |
| `NEEDS_INPUT` / `2` | 有缺失或未解决冲突；仅向用户收集缺项 |
| `INVALID` / `1` | 文件、类型、日期、数值或模块配置无效；先纠正输入 |

结果包含 `modules`、`normalized_records`、`missing_fields`、`conflicts`、`errors`。问题项使用 `record`（从 0 开始；全局问题为 null）、`field` 和 `message`。**只有整批 READY 时才出现 `forecast_inputs`；不得对其中单条记录绕过整批状态开始分析。** `conflicts` 可在输入顶层或单记录中提供，非空即阻断；例如 ERP 与手工库存未确认冲突。用户解决冲突后提交修正记录，删除已经解决的冲突说明。

## JSON、CSV 与共同计划参数

JSON 接受单记录、记录数组或以下结构：

```json
{
  "records": [{"asin": "B012345678", "sellable_qty": 100}],
  "policy": {
    "confirmed": true,
    "modules": ["basic"],
    "parameters": {"lead_time_days": 40, "std_lead": 5, "service_level": 0.95},
    "max_age_days": 2
  }
}
```

这里的数值仅展示格式，不能当作用户默认值。`policy.parameters` 只补充记录中的空字段，不覆盖记录值，且只有 `confirmed: true` 才允许使用；该标记表示参数已在任务上下文由用户确认。`max_age_days` 是用户确认的可选新鲜度阈值，未提供时不虚构阈值。过期库存要求更新；未来日期始终阻断。独立 `--policy` 文件与嵌入 policy 同形；两者同时提供且不同会阻断，不能静默覆盖。

CSV 支持两种形态：每条商品一行汇总；或每个商品每天一行，包含 `date,sales`，相同站点、ASIN、SKU、FNSKU、店铺组成一组。每日行中的共同字段可仅首行填入，非空共同字段必须一致。不同店铺不会合并。纯汇总重复商品记录会阻断。空白行、缺列、多列、同义表头重复、坏销量行均报错，不静默丢弃。

模板见 `assets/planning-input-template.csv`、`assets/planning-policy-template.json`。CSV 模板只有表头；policy 模板的空值有意要求补齐，`confirmed` 初始为 false。原 `restock-template.csv` 的 `current_inventory`、`inbound`、`std_lead_time`、`target_service_level`、`cubic_feet` 分别映射到 `sellable_qty`、`inbound_qty`、`std_lead`、`service_level`、`unit_cube`，但该旧模板缺少的新口径字段必须补充。

## 基础必需数据

这些是内部标准字段。**ASIN 匹配、来源、口径等元数据可由工具真实响应及用户已明确的任务上下文整理，不应机械要求用户手工填写每个英文字段。** 不确定时仅询问无法推断的业务问题。

| 字段 | 规则 |
|---|---|
| `asin`, `marketplace` | ASIN 为 10 位字母/数字；站点用 US、UK 等两字母代码，不默认站点 |
| `sku`, `fnsku`, `store_id` | 可选；有多个匹配结果必须先确定店铺和 SKU，不能用省略字段隐藏歧义 |
| `inventory_scope` | 明确为 `fba_sellable`，不能把总库存直接解释为 FBA 可售 |
| `sellable_qty`, `inbound_qty`, `as_of` | 非负数量与库存快照日期 YYYY-MM-DD；未知在途不是 0 |
| `planning_scope`, `sales_scope` | 各为 `own_store` 或 `asin_market`；声明规划和需求分别覆盖什么范围 |
| `sales_source` | `actual` 或 `estimated`；实际工具/文件名可另存 `data_source`，原始备注可存 `notes` |
| `sales_asin`, `variation_scope` | sales_asin 必须等于目标 asin；variation_scope 必须为 `exact_asin`，父体或兄弟变体汇总不能直接用 |
| `market_share` | 市场销量用于 own_store 规划时必需，取值 0–1（不是百分数）；其他组合不得填写避免重复缩放 |
| `lead_time_days`, `std_lead`, `service_level` | 交期和已确认交期波动均非负；服务水平为原计算器支持的 0.90–0.99 |
| `planning_mode`, `target_cover_days` | 已填目标天数而未填模式时使用原目标覆盖模式；两者均未填时沿用原 ROP 模式。显式 `rop` 与目标天数同时出现须解决冲突；`target_cover` 模式须有非负目标天数，不默认数值 |

数量、费用、波动及比例拒绝布尔值、NaN、Infinity 和负数。`days_to_threshold` 允许有限负数，表示已经超过库龄阈值，与原脚本行为一致。真实 0 是有效输入，空值不是 0。汇总期、快照期之间冲突需解决。

需求输入二选一：

1. `daily_sales: [{"date":"2026-09-19","sales":0},{"date":"2026-09-20","sales":3}]`。至少两天，日期连续且不重复；缺天要求补齐，不自动补零；销售日期不得晚于库存日期或今天。CSV 对应用 `date,sales`。不从月销量生成虚构日序列。
2. `avg_daily_sales`、`std_daily_sales`、`sales_start`、`sales_end`。均值和标准差必须来自明确期间及口径的数据，不单凭 7/30 天总量虚构标准差。汇总值用于原补货公式，不伪装成原模型已运行的预测结果。

READY 的 `forecast_inputs` 每项包括 `record` 和 `demand_multiplier`。日序列的 `kind=daily_series`，含按日期排序的 `dates`、`values`，并提示从所选原预测模型获取标准差；汇总的 `kind=summary` 含均值、标准差。将市场需求转换为店铺需求时，显式将每日值或汇总均值、标准差乘以同一个已确认份额，原始值仍保留在 `normalized_records`，以便追溯。校验器不计算新预测或新波动模型。

常用中文表头支持：站点、库存/可售库存、在途/在途数量、库存口径、数据日期/库存日期、交期/交期天数、交期标准差、服务水平、日均销量、销量标准差、销量开始日期、销量结束日期、日期、销量/销售数量、销量来源类型、销量口径、规划口径、需求份额、销量ASIN、变体口径、目标覆盖天数、店铺、采购成本、装箱倍数。枚举值仍使用上表标准值，由 skill 根据明确的中文输入转换。

## 按本次任务启用模块

`policy.modules` 默认只有 `basic`；明确请求的模块必须加入，不能为了通过校验擅自删掉。没有启用的模块不产生结论。

含 `records` 的顶层对象仅允许 `records`、`policy`、`conflicts`；模块配置必须放 `policy.modules`，不能放顶层 `modules` 或单条记录。拼错或放错位置会报错，不静默退回基础模式。policy 仅允许 `confirmed`、`parameters`、`modules`、`max_age_days`。

| 模块 | 除基础数据外所需字段 |
|---|---|
| `aged` | oldest_age_days, aged_threshold_days, unit_cost, net_price, removal_fee, residual, holding_rate, aged_fee_per_unit；days_to_threshold 由阈值减库龄得到，显式提供时必须与两者一致；若使用促销则 promo_net_price 和 promo_lift 同时提供 |
| `economics` | unit_cost, net_price, holding_rate, sell_through, promo_loss, removal_loss, promo_share |
| `capacity` | capacity_headroom 或 asin_restock_headroom 至少一个；另一种未提供的限制不得宣称已核验 |
| `supplier` | moq, multiple（至少 1）, moq_action=`defer` 或 `raise`；max_qty 可选 |
| `ads` | ads_status=`on`/`off`, ads_spend, ads_start, ads_end, ads_intensity=`low`/`ok`/`high`, cover_low_days, cover_high_days（low 必须小于 high）；投放强度需有来源或已确认分类，不能仅凭开关猜测原 A–D 模式 |
| `atp` | on_hand, atp_inbound, inbound_alpha, committed, reserves, quality_hold, fba_dedicated, central_buffer；atp_inbound 单独描述共享仓在途，不能误用 FBA inbound_qty；发布渠道数量时须提供 channel_buffers 对象（渠道名→0–1缓冲），仅计算总 ATP 可不提供 |
| `multiwarehouse` | fba_cover_target_days 和 allocation_rule=`A`/`B`/`C`/`D`（引用原分仓规则）；warehouses 数组，每仓 warehouse_id、on_hand、inbound_qty、committed、reserves、quality_hold、fba_dedicated、transfer_lead_time_days；不可重复仓 ID；基础 as_of 为共同快照日，日期不同先对齐 |

`sell_through`、`promo_share`、`inbound_alpha` 均为 0–1。所有费用和数量字段非负，显式 0 可表示经确认无该项费用/数量。数组形态优先使用 JSON，或由 skill 将用户 CSV 整理成 JSON 后验证。

最终由 skill 检查原模型的额外条件（例如季节性历史长度、贝叶斯先验和模型适用性），保持原模型选择逻辑；READY 不是授权跳过这些条件。取得原模型预测均值和标准差后，连同校验通过的交期、库存及计划参数传给原计算脚本，不依赖其缺省库存、在途或交期波动。
