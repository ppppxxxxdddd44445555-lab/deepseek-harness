---
name: inventory-report-generator
description: 将已校验并完成计算的 FBA 库存计划生成原版布局的独立 HTML 报告。复用内置模板、组件及图表，不重新设计样式；支持本地保存与离线查看。
---

# 库存报告生成器

数据完整性检查通过、原预测与补货计算完成后，按本 skill 生成正式 HTML 报告。缺失数据收集、连接错误和待补项直接在对话中说明，不用占位数据生成分析报告。

资源链接相对其所在文档解析。下面的脚本路径表示本技能内的位置，执行时应解析为安装目录中的绝对路径；进程工作目录使用用户任务目录，以便报告写入任务输出目录。

## 保持原样式

先读 [references/analysis-layouts.md](references/analysis-layouts.md)。只用其中的 17 类组件与原 class，复用 `assets/template-analysis.html`，使用包内已适配的 OLDA CSS，不另做模板、替换图表库版本或改变章节顺序。保留原报告的字体、配色、间距、表格、KPI、目录、响应式断点、Canvas 函数与 ECharts 配置。

每份报告只含一个 `.report-header`；各正文章节用 `<section class="content-section"><h2>...</h2>...</section>`，子标题使用 `h3/h4`。沿用库存 skill 原有章节与字段；未启用模块在原位置标注“不适用/未执行”，不要填入推测结果。报告宽度、侧边目录、图表和窄屏行为均由原模板控制。

## 内容与来源

- 所有事实和数字来自用户确认的输入、实际工具返回或原计算脚本输出。派生汇总用 Python 全量读取和计算，不能手工挑选记录或心算。
- 每个有统计数字的章节末尾保留 `.data-source`，列明实际来源、工具短名和统计期间。本地 ERP 实际销量、卖家精灵估算销量、用户 CSV/手工数据分清口径；估算属性写入原组件与 `notes`。
- 有派生指标时保留 `.ds-computed`，说明指标及计算方法。缺失与真实零值不能混淆；数据不完整时返回上游补数，不生成结论。
- 数字使用千位分隔，百分比保留一位小数。图片只用数据中的真实地址，并含 `alt` 与 `loading="lazy"`。外部业务图片是否离线可用单独说明，不虚构图片。
- 正负维度延用原绿色/红色。标题、KPI、表格、风险标签、图表、来源、页脚均使用原组件。

## 生成步骤

1. 将 `.report-header` 至 `.report-footer` 的内容片段写入 UTF-8 文件；不写 `DOCTYPE/html/head/style/body` 外壳。`h1` 仅用于唯一报告头，其他标题遵循原组件规范。
2. 保留原图表类型和配置，ECharts 初始化放在 `<!-- ECHARTS_SCRIPTS -->` 与 `<!-- /ECHARTS_SCRIPTS -->` 之间；Canvas 初始化放在 `<!-- CANVAS_SCRIPTS -->` 与 `<!-- /CANVAS_SCRIPTS -->` 之间。不在片段内引入脚本依赖。
3. 同步运行：

```text
python scripts/inject_report.py --content-file <片段路径> --language <zh|en|ja|ko> --title <english-slug>
```

`--content-file` 和 `--language` 必填；`--title` 可选，仅接受英文字母与连字符，默认文件名前缀为 `inventory-report`。语言指报告读者语言，不按商品站点自动改成其他语言。不要将整段 HTML 放入 shell 参数。

图表色板保持 `['#b65b3b','#d58c64','#946044','#f59e0b','#10b981','#ef4444','#d6a084','#9b5a3b']`。ECharts 容器用 `width:100%;height:XXXpx`；Canvas 用原 `width="1024" height="340"` 约定。图表库固定为随包提供的 5.4.3 构建，生成器将其内联；无需 CDN 或账号。

## 输出契约

默认保存至 `<cwd>/outputs/<YYYY-MM-DD>/<运行标识>/reports/<slug>-<微秒时间戳>.html`；`INVENTORY_OUTPUT_DIR` 可指定本地输出根目录。生成器只创建自己的输出目录，不上传或修改第三方服务。

stdout 仍返回包含 `path`、`bytes`、`language`、`title` 的 JSON，随后一行 `Saved full response: <path> (<bytes> bytes)`。把可点击的本地文件路径交给用户，不把报告全文重新贴入对话。

退出码保留：参数错误 64，文件缺失 1，模板/内置图表库缺失 2，空片段 3，创建目录或写文件失败 4。

嵌入页面的“引用”按钮保留原显示条件与外观，点击复制“报告标题 · 章节标题”；剪贴板受限时提供手工复制提示。目录、图片放大、Canvas/ECharts 与表格滚动使用原行为。独立页面继续不显示引用按钮。
