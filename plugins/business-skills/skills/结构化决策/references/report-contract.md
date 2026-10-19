# 文件、数据与报告契约

## 两份输入

运行前由宿主按 [数据完整性与补数规则](data-completeness.md) 保存 `data-audit.json`。普通决策须先通过检查；缺关键数据则实际补数，补数失败时交付缺口说明并暂停正式判定。该记录独立于以下两份输入，Python 管线不会自动执行 MCP 查询或验证这份审查记录。历史复现保留原输入，并披露缺口。

`findings.json` 使用原 v0.2 schema。市场报告常用六维 ID：`market_potential`、`competition`、`entry_barrier`、`profitability`、`trend_momentum`、`risk`。已有历史输入的 ID 不改名。每维至少一条 `text + source` 证据。

引擎依次读取维度 score、权重、风险偏好与硬约束。**案例中的71.5分、82%只存在于 examples 和测试基线中，不是默认目标。** 实际结果完全由本次输入产生。`upstream_summary.data_completeness` 如提供，使用0–1；不提供时原引擎默认0.8，不把这个默认值描述成实测完整度。

`report-context.json` 的 `version` 固定为 `1.0`，必填 `title`、`summary`。只接受 [schema](report-context-schema.json) 声明的字段，不允许通过上下文传 `overall_score`、`verdict` 或 `confidence` 覆盖引擎。

| 字段 | 用途 |
|---|---|
| subtitle、snapshot_date、historical_decision_date、keyword | 报告说明、数据日期、可选原决策日期和关键词 |
| sample_notice | 历史复现/样例重建时的醒目标记；新业务不要复制样例说明 |
| sources | 按来源ID组织的对象；保存标签、kind、真实工具名、原始文件路径、脱敏查询、市场、日期、样本和计算方法 |
| section_sources | 按字符串章节号1–7列出来源ID；不提供时从维度证据提取 |
| source_checks | 能力、状态和具体说明；认证失败、空数据、历史不足分别标注 |
| constraint_bindings | 硬约束原文映射到 key_aggregates 的键，仅用于显示实际值；判定仍调用旧引擎 |
| supporting_evidence | 标题、正文、来源ID，展示前三项 |
| counter_evidence | 上游提供的条件、关联维度、重要度、频率和来源ID；没有时展示引擎列表 |
| actions | 优先级1–3、时间范围、具体动作与来源ID；和原引擎行动方向分别展示 |
| limitations | 局限、影响、缓解措施、来源ID；自动补上 findings 中未列出的局限和工具缺口 |
| conflicts | support、against 两组证据及 resolution 解释 |
| charts | 可选本地 Canvas 柱状/折线/环形图；指定章节、标题、来源和真实数据 |

`sources.kind` 区分 uploaded、mcp、skill、web、computed、reconstructed。历史PDF中提及某服务，不等于本次直接调用该服务；应标为 reconstructed 或 uploaded，不伪造查询参数、时间和返回记录。

上游评分属于分析判断，应写明评分出处或理由。市场数据的数值、单位、日期与样本跟随证据；用户约束与偏好跟随 business_context，不由报告模板决定。

## 输出

| 文件 | 内容 |
|---|---|
| report.html | 自包含七章报告，无外部脚本、字体或图片请求 |
| report.pdf | 同一HTML的A4浏览器打印结果 |
| decision.json | 原引擎JSON原样保存，含实际本次评分、判定、置信度与时间 |
| decision.md | 原引擎Markdown原样保存 |
| findings.json、report-context.json | 输入快照，防止后续查询污染历史结果 |
| summary.md | 对话摘要；宿主将相对文件链接转换为可访问的本地链接/附件 |
| manifest.json | 文件状态、PDF错误、校验值、数据源状态及未创建监控说明 |

报告标题和所有正文按文本转义；上下文不接受原始HTML/JS。可选图表数据以JSON传入，不执行来源中提供的脚本。可选图表使用包内原Canvas函数；不支持直接塞入ECharts配置。

常规生成只依赖Python标准库。固定引擎CLI不变，完整输出使用 `report_pipeline.py --payload ... --context ... --output-dir ...`。

## 部分成功和缺口

- `status=complete`：HTML、PDF、JSON都成功生成。它表示文件生成成功，不表示数据全部完整。
- `status=complete_without_pdf`：显式使用 `--no-pdf`，不能称作默认完整交付。
- `status=partial_pdf_failed`：PDF失败，退出码3；HTML和JSON仍可用。重新导出可调用 `export_pdf.py --html ... --pdf ... --browser-path ...`，需要重新运行完整入口才会刷新原manifest状态。
- `data_status=partial`：存在上游局限、来源缺口或未确认的在线来源执行状态。摘要和报告披露具体影响。
- 无浏览器时不联网上传报告到在线转换服务。没有MCP工具时不获取LinkFox密钥作为替代。

同名输出默认拒绝覆盖；`--overwrite` 仅清除旧的 `report.pdf` 并重写本次列明的生成文件，不处理其他文件。调用时输入文件应存放在独立位置。

## 监控

反证条件与建议频率可以生成；该Python管线从不创建定时任务，也不发送通知。后续用户要求启用监控时，由宿主使用其实际调度工具并保存成功返回的任务ID；不能复制历史截图中的“创建成功”作为当前状态。

## 样例运行

从本skill目录执行（可加浏览器绝对路径）：

```bash
python -X utf8 scripts/report_pipeline.py --payload examples/mp-players.findings.json --context examples/mp-players.report-context.json --output-dir output/mp-players
```

案例数据截止2026-08-06，原报告生成于2026-08-14。它用于展示兼容性，不是当前市场结论。对其他产品必须重新组装对应输入，不沿用案例分数、82%完整度、利润或约束。
