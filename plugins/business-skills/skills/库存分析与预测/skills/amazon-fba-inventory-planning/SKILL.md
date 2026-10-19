---
name: amazon-fba-inventory-planning
description: 规划 FBA 需求预测、安全库存、补货和库存风险。支持 ASIN 加库存入口、本地 ERP 优先取数、紫鸟 API 兜底、卖家精灵 MCP 市场数据和 CSV 或手动补数；必要数据通过检查后调用本地原计算脚本并生成固定样式报告。
---

# Amazon FBA Inventory Planning

## Overview

Produces weekly or monthly FBA restock plans that balance stockout risk (and low-inventory fees), aged-inventory surcharges, peak storage costs, and cash flow. Focuses on actionable unit quantities, shipment timing, and cash impact.

本技能不绑定特定宿主（harness），在任何支持本地技能与脚本执行的宿主环境中均可运行。资源链接相对于其所在文档；脚本调用须解析为真实安装目录内的绝对路径，并以用户任务目录为工作目录。以下 `scripts/...` 仅表示本技能内相对位置。
数据来源优先级：本地 ERP → 紫鸟 API → 用户手动上传/填写；卖家精灵 MCP 仅提供商品与市场数据。默认分析范围为需求预测与基础补货，其他模块根据用户本次需求启用。
**只改变数据接入和输出依赖，原计算脚本及公式保持不变。** 本次必要数据未齐全时不进入下面的预测或补货步骤。

## Instructions

### 0. 获取数据并检查（在一切分析之前）

按 [connectors.md](references/connectors.md) 执行：

1. 接受 ASIN＋库存，明确站点、库存口径与用户要求的模块。已有上下文直接复用，内部来源元数据从工具响应整理。
2. **本地 ERP 可用：直接取数**，匹配店铺和 SKU 后获取本次所需数据，不重复要求用户上传。
3. **本地 ERP 不可用：改用紫鸟 API 取数**；紫鸟 API 也不可用、查询失败或缺字段时，强制要求用户上传 CSV 或手动输入补齐缺失数据，只索取仍缺失的部分，不把失败解释为 0。
4. 商品和历史用卖家精灵 MCP `keepa_info`；该工具不含销量，估算销量另用 `asin_prediction` / `asin_sales_trend`。直接调用宿主暴露的工具，不访问中转网关或直接连接亚马逊店铺。
5. 依据 [data-contract.md](references/data-contract.md) 及 [input-format.md](references/input-format.md) 标准化。执行 `python scripts/prepare_inputs.py --input <输入文件> [--policy <已确认配置>] [--output <校验结果>]`。
6. **整体 `READY` 才进入 Step 1**。`NEEDS_INPUT`/`INVALID` 时只给补数或修正清单，等待后重新检查，不开始模型、补货、评分或正式报告。

空白 CSV 表头见 `assets/planning-input-template.csv`。未知在途、交期等不能使用旧 CLI 默认值；冲突必须解决，不能静默省略 SKU 或用户要求的模块。
模型方法、日/月频率和历史长度仍按原预测参考选择；通过通用数据检查不代表每一种模型都适用。

### 1. Demand Forecast (before restock math)

For each FNSKU/ASIN, establish a planning demand rate \( \hat{D} \) and an uncertainty measure:

- Choose method by profile (see references/demand-forecasting.md):
  - Stable → moving average / single exponential smoothing
  - Trend → Holt
  - Strong seasonality → Holt-Winters or seasonal index (scripts/seasonal_index.py)
  - Intermittent / long-tail → Croston-style, Poisson-Gamma Bayesian, or conservative rule
  - Explicit uncertainty needed → Bayesian (scripts/forecast_bayesian.py)
  - New ASIN → analog + small test quantity; follow references/new-asin-ramp.md (TEST → LEARN → SCALE)
- Apply causal uplifts explicitly when ads, promos, or events matter (see references/promo-demand-lock.md for event multipliers, lock windows, and sellable deadlines).
- Horizon should cover lead time + review period (and peak window for seasonal builds).
- Pass `daily_sales` ≈ \( \hat{D} \) and `std_demand` (forecast error or historical σ) into the restock calculation.
- Do not skip straight to a gut-feel order quantity when history exists.
- For new ASINs still in TEST/LEARN, prefer capped test/top-up quantities over full mature safety-stock builds.

### 2. Collect required inputs for each FNSKU/ASIN

(Step 0 已提前收齐；Step 1 产生预测值。本步骤仅核对交接，发现新缺项则返回 Step 0，不带缺数继续计算。)

- Current sellable inventory + confirmed inbound
- Forecast daily demand + uncertainty (from step 1)
- Lead time in days (PO to sellable in FBA) and its variability — prefer lane P50/std from references/lead-time-decomposition.md, not a silent scalar
- Unit dimensions / cubic feet (or weight + size tier), only when the requested fee/capacity/allocation calculation needs them
- Target service level or days-of-cover preference
- Marketplace (explicit input or already confirmed task context; no silent site default)
- Optional economics: unit cost, net price, expected sell-through (for H(Q) / L(Q))

### 3. Calculate key metrics

调用原 `scripts/calculate_restock.py`，使用校验通过的输入和原预测脚本输出。下列库龄、经济性、容量、BOM 等项仅在本次启用且其输入齐备时执行；未启用的项保留输出位置并注明未执行。

- Days of cover = current inventory ÷ forecast daily demand
- Reorder point = (forecast daily demand × lead time) + safety stock
- Recommended order quantity = target cover − current − inbound, then apply supplier constraints (MOQ / multiple / max; see references/supplier-constraints.md)
- Flag items already or soon to hit aged inventory surcharge thresholds:
  - US, CA & MX ≈ 181+ days
  - UK & EU ≈ 241+ days
  - JP, AU, AE & SA ≈ 271+ days
  - IN ≈ 5 months (≈150+ days)
  - BR, SG, TR & EG ≈ 365+ days
- When cost inputs exist, estimate H(Q) holding cost and L(Q) expected unsold/liquidation loss; surface expected net profit and risk flags.
- Cap FBA inbound by IPI/storage/restock headroom (references/ipi-capacity-limits.md).
- Use sellable inventory only for cover; route returns/unfulfillable via references/returns-reverse-logistics.md.
- Explode kits through BOM before publishing ATP or buying components (references/kits-bom-inventory.md).

### 4. Apply 2026 fee awareness (see references/fba-fees.md)

费用参考保留原版内容，不代表已刷新当前费率。只有费用模块启用且输入足够时输出费用数值；具体适用费率须有本次可靠来源，缺失则补齐，不把静态示例当作已确认收费。

- Prefer more frequent smaller shipments over aging past the marketplace threshold
- Avoid Q4 peak storage when possible by timing inbound for Jan–Sep
- Watch storage utilization surcharge (weeks of supply > 22) where applicable
- Note low-inventory-level fee risk if days of cover drops too low (mainly US)
- Use correct volume unit (cu ft / m³ / liters / dm³) and local currency for cash impact

### 5. Destination allocation (FBA / AWD / hub)

基础单仓模式不擅自增加多仓或 ATP 任务；以下原规则仅在对应模块被请求且通过 Step 0 时应用。

After total quantity is set, choose **where** units should go (see references/multi-warehouse.md):

- Default stockout / lean Priority A → **FBA 100%**
- Bulk pre-peak or high-cube builds → keep FBA at policy cover (e.g. 30–45d), park remainder in **AWD or hub** (SPLIT)
- Post-peak / weak LEARN / aged risk → avoid adding FBA; upstream only or no inbound
- New ASIN TEST → **FBA only** (need Amazon velocity signal)

Record `destination`, `qty_fba`, `qty_upstream` on the plan.

When the SKU also sells outside Amazon (DTC, TikTok, eBay, wholesale, etc.), apply **multi-channel shared inventory** rules (references/multi-channel-inventory.md):

- Compute ATP = on-hand − commitments − reserves − quality hold − FBA-dedicated
- Treat FBA as a **static ring-fence**; shared pool is for hub/local/MFN/other channels only
- Publish channel qty with buffers (Amazon MFN often 10–15% holdback)
- Replenish hub from **combined** non-FBA demand; do not blindly follow Amazon restock tips for shared SKUs

### 5b. Ads–inventory linkage check

Only when ads analysis is requested and its inputs have passed Step 0, classify cover vs ads (see references/ads-inventory-linkage.md):

- **A Ads high / Cover low** → prioritize FBA inbound; flag ads throttle until ETA
- **B Cover high / Ads low** → no restock; promo/ads or hold_vs_remove
- **C Both high** → freeze extra inbound unless peak justifies it
- **D Both low** → relaunch deliberately or exit

Record `ads_inventory_pattern` and a short `ads_action_note` on the plan when relevant.

### 5c. Exception priority queue

仅对已取得所需风险数据的本次范围运行；数据待补时只报缺失，不用原评分脚本的默认值制造风险分数。

Score and rank SKUs for action (see references/exception-priority.md; scripts/priority_score.py):

- Assign exception codes (E1 stockout, E2 aged, E3/E4 ads mismatch, …)
- Compute priority_score (0–100) and severity S1–S4
- Sort queue by score; attach one next_action per SKU
- Daily: clear S1–S2; Weekly: full S1–S4 in the published plan

### 6. Output a clear plan per SKU

- Forecast daily demand used (and method)
- Recommended units to ship now (total + by destination)
- Suggested inbound date / week
- Expected days of cover after arrival (FBA-facing)
- Age risk (OK / WATCH / CRITICAL) and hold_vs_remove when near threshold
- Estimated monthly storage + aged surcharge exposure
- Cash impact (units × unit cost)
- Optional: H(Q), L(Q), expected net profit
- Priority rank (A-items / high velocity first)

For multi-SKU deliverables, use the column structure in `assets/weekly-plan-template.csv` and the narrative order in `assets/weekly-plan-output-guide.md`.

正式长报告使用随包 [inventory-report-generator](../inventory-report-generator/SKILL.md)。直接沿用原 HTML/CSS、组件、章节和图表配置，不重设计。
销量来源及估算属性、份额、已确认假设写入原 `notes` 和来源组件。未启用模块填写“未执行/不适用”，不填伪造的 0。

### 7. Multi-SKU / Portfolio

Group by urgency (stockout risk > aged risk > normal restock > dead-stock removal) and summarize total cash required. Lead with an executive summary: SKU counts by action, total units, total cash, top risks, and destination mix (FBA vs upstream).

### 8. 交付前复核

再次按 `references/data-contract.md` 确认：本次所有数据和模块就绪、估算来源已标明、无未解决冲突、没有以旧脚本默认值填未知项。
新增用户要求或数据变更须回 Step 0 重检。实际与估算口径不能混淆，未启用模块不得输出结论。
CSV 表头和顺序不变，HTML 必须经过随包原样式生成器；对话提供报告路径和简短摘要。

## Resources

- references/demand-forecasting.md — model selection, methods, metrics, and handoff to restock math
- references/data-contract.md — strict readiness, required data and conflicts
- references/input-format.md — validator JSON/CSV interfaces and module field requirements
- references/connectors.md — local ERP, Ziniao API and SellerSprite routing in any supported host
- scripts/prepare_inputs.py — local validation only; READY required before calculations
- references/lead-time-decomposition.md — LT legs, variance shares, P50/P90, σ_LT monitoring
- references/new-asin-ramp.md — new ASIN test → learn → scale inventory rules
- references/supplier-constraints.md — MOQ, order multiples, max qty, lead-time constraints
- references/multi-warehouse.md — FBA vs AWD vs hub allocation and split rules
- references/multi-channel-inventory.md — shared pool, ATP, channel buffers, FBA ring-fence, multi-platform
- references/inventory-reservation.md — reservation state machine, TTL, idempotent ledger
- references/inventory-concurrency.md — high-concurrency atomic deduct, buckets, rate limits
- references/returns-reverse-logistics.md — returns grading, unfulfillable, impact on cover/ATP
- references/ipi-capacity-limits.md — IPI bands, storage/restock capacity caps on FBA qty
- references/kits-bom-inventory.md — kit/bundle BOM, max buildable, component restock
- references/promo-demand-lock.md — event uplift, inventory lock windows, ads/capacity alignment
- references/ads-inventory-lock-linkage.md — ads↔inventory dual gates during lock/event windows
- references/ads-inventory-linkage.md — ads vs cover mismatch patterns and planner actions
- references/exception-priority.md — exception codes, severity, priority scoring, action queue
- references/fba-fees.md — 2026 storage, aged, utilization and peak rates for US, UK, EU, CA, JP, AU, MX, IN, AE, BR, SG, SA, TR and EG
- references/safety-stock.md — formulas, Z-scores, service-level guidance, and seasonal safety-stock adjustments
- references/seasonal-calendar.md — Q4 peak windows and typical category seasonality
- references/storage-optimization.md — storage fee reduction, holding cost, cash timing, turnover, slow-moving clearance
- scripts/forecast_demand.py — moving average / weighted MA / exponential smoothing → daily demand + std
- scripts/forecast_bayesian.py — Poisson-Gamma and Bayesian ES demand forecasts with posterior uncertainty
- scripts/calculate_restock.py — safety stock, reorder point, H(Q), L(Q), expected profit
- scripts/hold_vs_remove.py — near-threshold hold vs remove economic decision
- scripts/priority_score.py — exception priority score 0–100 + severity
- scripts/atp_calculate.py — ATP from on-hand/holds/FBA ring-fence + channel publish buffers
- scripts/seasonal_index.py — Ratio-to-Moving-Average seasonal index (monthly / weekly) + peak coefficient
- assets/restock-template.csv — simple input/output template
- assets/weekly-plan-template.csv — SKU-level weekly plan columns (forecast → qty → age risk → cash)
- assets/weekly-plan-output-guide.md — how to structure the planner deliverable

## Integration Notes

连接器负责取数，标准化层负责来源与口径，校验器负责阻断缺失输入，原脚本负责数值计算，本地报告生成器负责原样式输出。
本地 ERP 可用则自动取数；本地 ERP 不可用时改用紫鸟 API；两者均不可用时强制要求用户上传 CSV 或手动填写补齐。不调用直接亚马逊店铺授权或未约定数据供应商。
