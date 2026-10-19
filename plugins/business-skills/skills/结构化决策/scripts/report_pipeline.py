"""Frozen decision engine -> one local HTML -> PDF; preserves the original decision JSON."""
import argparse
from copy import deepcopy
from datetime import datetime
import hashlib
import html
import json
from pathlib import Path
import re
import sys

import decision_block
from contracts import ContractError, read_json, validate_inputs
from export_pdf import PDFExportError, export_pdf

ROOT = Path(__file__).resolve().parents[1]
HEADINGS = ["最终判定", "维度得分表", "主要支持证据（Top 3）", "反证条件（结论会失效的情况）",
            "推荐动作（已排序）", "数据质量与局限", "决策冲突分析"]
STATUS = {"ok": "已取得", "unavailable": "工具不可用", "empty": "返回空数据",
          "auth_failed": "认证失败", "partial": "数据不完整", "historical": "历史材料",
          "not_requested": "本次未查询"}
GAPS = {"unavailable", "empty", "auth_failed", "partial"}
GENERATED_FILES = ("report.html", "report.pdf", "decision.json", "decision.md", "findings.json",
                   "report-context.json", "summary.md", "manifest.json")


def esc(value):
    return html.escape(str(value), quote=True)


def fmt(value, decimals=None):
    if value is None:
        return "数据未提供"
    if type(value) in (int, float):
        return f"{value:,.{decimals}f}" if decimals is not None else f"{value:,g}"
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def value_unit(value, unit):
    return fmt(value) + (f" {unit}" if value is not None and unit else "")


def badge(emoji, text=""):
    color = {"🟢": "green", "🟡": "yellow", "🔴": "red"}.get(emoji, "yellow")
    return f'<span class="verdict-dot verdict-{color}" aria-label="{color}"></span><span class="verdict-label">{esc(text)}</span>'


def table(headers, rows, css=""):
    return ('<div class="data-table-wrapper"><table class="data-table ' + css + '"><thead><tr>'
            + ''.join(f'<th>{esc(h)}</th>' for h in headers) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{cell}</td>' for cell in row) + '</tr>' for row in rows)
            + '</tbody></table></div>')


def list_html(items):
    return '<ul>' + ''.join(f'<li>{esc(item)}</li>' for item in items) + '</ul>'


def source_label(ref, context):
    return context.get("sources", {}).get(ref, {}).get("label", ref)


def citation(section, payload, context, formula=""):
    refs = context.get("section_sources", {}).get(str(section))
    if refs is None:
        refs = list(dict.fromkeys(e["source"] for d in payload["dimensions"] for e in d["evidence"]))
    parts = []
    for ref in refs:
        source = context.get("sources", {}).get(ref, {})
        detail = " · ".join(source[k] for k in ("data_date", "marketplace", "sample_scope", "method") if source.get(k))
        parts.append(f'<span class="ds-tool">{esc(source_label(ref, context))}</span>'
                     + (f'<span class="source-detail">{esc(detail)}</span>' if detail else ''))
    if not parts:
        parts.append('数据未提供')
    result = '<div class="data-source"><span class="ds-label">数据源：</span>' + ' '.join(parts)
    if formula:
        result += f'<div class="ds-computed">计算说明：{esc(formula)}</div>'
    return result + '</div>'


def constraint_rows(payload, context):
    rows = []
    for rule in payload["business_context"].get("hard_constraints", []):
        key = context.get("constraint_bindings", {}).get(rule)
        aggregate = payload.get("key_aggregates", {})
        if key is None:
            if "净利润率" in rule or "profit" in rule.lower():
                key = "top_asin_net_profit_rate_zero_ad" if "top_asin_net_profit_rate_zero_ad" in aggregate else "avg_profit_margin"
            elif "cr3" in rule.lower() or "集中度" in rule:
                key = "cr3"
        actual = aggregate.get(key) if key else None
        single = deepcopy(payload)
        single["business_context"]["hard_constraints"] = [rule]
        passed = decision_block.check_hard_constraints(single)
        # Threshold is displayed literally; the legacy parser alone decides the result.
        threshold = re.search(r'(?:>=|<=|>|<|==|≥|≤)\s*([-+]?\d+(?:\.\d+)?\s*%?)', rule)
        rows.append({"rule": rule, "threshold": threshold.group(1) if threshold else "未识别",
                     "actual": actual, "passed": passed,
                     "status": ("通过" if passed else "未通过") if actual is not None else "待核验（缺数据）"})
    return rows


def collect_limitations(payload, context):
    rows = deepcopy(context.get("limitations", []))
    issues = {r["issue"] for r in rows}
    for issue in payload.get("upstream_limitations", []):
        if issue not in issues:
            rows.append({"issue": issue, "impact": "见上游说明", "mitigation": "补齐证据后复评", "source": "上游 findings"})
    for check in context.get("source_checks", []):
        if check["status"] in GAPS:
            rows.append({"issue": f'{check["capability"]}：{STATUS[check["status"]]}',
                         "impact": check["detail"], "mitigation": "补齐连接、权限或数据后再评估", "source": "本次能力检查"})
    return rows


def make_section(number, body, payload, context, formula=""):
    for index, chart in enumerate(context.get("charts", [])):
        if chart["section"] == number:
            body += (f'<div class="chart-container"><h3>{esc(chart["title"])}</h3>'
                     f'<canvas id="chart-{index}" width="1024" height="340"></canvas>'
                     f'<span class="source-detail">来源：{esc(source_label(chart["source"], context))}</span></div>')
    return (f'<section class="content-section" id="section-{number}"><h2>{number}. {HEADINGS[number - 1]}</h2>'
            + body + citation(number, payload, context, formula) + '</section>')


def render_html(payload, context, result):
    decision = result["json"]
    bc = payload["business_context"]
    meta = payload["metadata"]
    confidence = round(decision["confidence"] * 100)
    dims = decision["dimensions"]
    rows = constraint_rows(payload, context)
    title = context["title"]
    subtitle = context.get("subtitle", f'多维决策合成 · {bc["risk_preference"]}型 · {bc["primary_goal"]}')
    metadata = [f'数据快照日期: {context.get("snapshot_date") or meta["timestamp"]}',
                f'站点: {meta["platform"]} {meta.get("site", "未指定")}',
                f'本次生成时间: {decision["generated_at"]}']
    if context.get("historical_decision_date"):
        metadata.append('原决策日期: ' + context["historical_decision_date"])
    if context.get("keyword"):
        metadata.append('种子词: ' + context["keyword"])
    body = (f'<div class="report-header"><h1>{esc(title)}</h1><div class="report-subtitle">{esc(subtitle)}</div>'
            f'<div class="report-meta">{esc(" · ".join(metadata))}</div></div>')
    if context.get("sample_notice"):
        body += f'<div class="sample-notice">{esc(context["sample_notice"])}</div>'
    body += '<div class="kpi-grid cols-4">'
    body += f'<div class="kpi-card"><span class="kpi-label">最终判定</span>{badge(decision["verdict"], decision["verdict_text"])}</div>'
    body += (f'<div class="kpi-card"><span class="kpi-label">综合得分</span><span class="kpi-value">{fmt(decision["overall_score"], 1)}</span>'
             f'<span class="kpi-change flat">置信度 {confidence}%</span></div>')
    for label, key in (("Top ASIN 净利润率", "top_asin_net_profit_rate_zero_ad"), ("CR3 集中度", "cr3")):
        number = payload.get("key_aggregates", {}).get(key)
        body += f'<div class="kpi-card"><span class="kpi-label">{label}</span><span class="kpi-value">{esc(fmt(number, 1))}{"%" if number is not None else ""}</span></div>'
    body += '</div>'

    section = (f'<div class="summary-box"><h4>{badge(decision["verdict"], decision["verdict_text"])}'
               f'（综合得分 {fmt(decision["overall_score"], 1)} / 100，置信度 {confidence}%）</h4><p>{esc(context["summary"])}</p></div>'
               '<h3>硬约束检查（一票否决）</h3>')
    if rows:
        cells = [[esc(r["rule"]), esc(r["threshold"]), esc(fmt(r["actual"])) + ("%" if r["actual"] is not None and "%" in r["rule"] else ""),
                  f'<span class="tag {"tag-positive" if r["passed"] and r["actual"] is not None else "tag-neutral" if r["actual"] is None else "tag-negative"}">{esc(r["status"])}</span>'] for r in rows]
        section += table(["硬约束", "文本阈值", "实际值", "旧引擎结果"], cells)
    else:
        section += '<p>本次输入未提供硬约束。</p>'
    section += '<p class="constraint-note">严格兼容模式：沿用原引擎字符串解析，已知阈值及边界问题未修复。缺数据不代表已经通过核验。</p>'
    body += make_section(1, section, payload, context, "最终分数与判定直接读取本地旧引擎 JSON。")

    cells = []
    for i, dim in enumerate(dims):
        original = payload["dimensions"][i]
        evidence = '<br>'.join(esc(e["text"]) + f'<span class="source-detail">{esc(source_label(e["source"], context))}</span>' for e in original["evidence"])
        cells.append([esc(dim["name"]), esc(value_unit(dim["value"], original.get("unit", ""))),
                      fmt(dim["score"], 1), fmt(dim["weight"], 1), badge(dim["verdict"]), evidence])
    section = table(["维度", "当前值", "评分(0–10)", "权重", "档位", "主要驱动证据"], cells, "score-table")
    adjustment = {"稳健": "稳健型不作额外调整", "保守": "保守型每维扣减0.8并限制在0–10", "激进": "激进型每维增加0.6并限制在0–10"}[bc["risk_preference"]]
    formula = f'加权总分 = Σ(最终维度评分 × 权重) / Σ(权重) × 10 = {fmt(decision["overall_score"], 1)}；{adjustment}。基础阈值：≥78 推荐进入，≥58 谨慎进入，<58 不推荐；风险偏好与硬约束按原引擎执行。'
    section += f'<p class="small-note">{esc(formula)}</p>'
    body += make_section(2, section, payload, context, formula)

    support = context.get("supporting_evidence", [])[:3]
    if not support:
        support = [{"title": d["name"], "text": d["evidence"][0]["text"], "source": d["evidence"][0]["source"]} for d in payload["dimensions"][:3]]
    section = '<div class="comparison-grid cols-3">' + ''.join(
        f'<div class="comparison-card"><div class="card-title">{esc(item["title"])}</div><p>{esc(item["text"])}</p><span class="source-detail">来源: {esc(source_label(item["source"], context))}</span></div>' for item in support) + '</div>'
    body += make_section(3, section, payload, context)

    counters = context.get("counter_evidence", [])
    if counters:
        cells = [[str(i + 1), esc(c["condition"]) + f'<span class="source-detail">{esc(source_label(c["source"], context))}</span>', esc(c["dimension"]), c["importance"].title(), esc(c["frequency"])] for i, c in enumerate(counters)]
        section = table(["#", "反证条件", "关联维度", "优先级", "监控频率"], cells, "counter-table")
        section += '<p class="small-note">下表条件来自上游材料；决策 JSON 单独保留原引擎最多六条的反证列表。</p>'
    else:
        section = list_html(decision["counter_evidence"])
    section += '<div class="summary-box"><h4>反证条件使用说明</h4><p>这里提供监控条件与频率建议。本次报告生成没有创建定时任务；启用监控需由宿主调度器实际执行并返回任务标识。</p></div>'
    body += make_section(4, section, payload, context)

    section = '<p class="small-note">旧引擎给出的行动方向：</p><ol class="engine-actions">' + ''.join(f'<li>{esc(a["action"])}</li>' for a in decision["recommended_actions"]) + '</ol>'
    for priority in (1, 2, 3):
        actions = [a for a in context.get("actions", []) if a["priority"] == priority]
        if actions:
            timeframe = ' / '.join(dict.fromkeys(a["timeframe"] for a in actions))
            section += f'<div class="action-group"><h3>优先级 {priority} — {esc(timeframe)}</h3><ul class="insight-list">'
            section += ''.join(f'<li>{esc(a["text"])}<span class="source-detail">{esc(source_label(a["source"], context))}</span></li>' for a in actions) + '</ul></div>'
    body += make_section(5, section, payload, context)

    limitations = collect_limitations(payload, context)
    section = table(["局限项", "影响", "缓解措施"], [[esc(r["issue"]), esc(r["impact"]), esc(r["mitigation"])] for r in limitations]) if limitations else '<p>上游未列出数据局限；这不代表数据已全面核验。</p>'
    checks = context.get("source_checks", [])
    if checks:
        section += '<h3>数据源执行状态</h3>' + table(["能力", "本次状态", "说明"], [[esc(c["capability"]), STATUS[c["status"]], esc(c["detail"])] for c in checks])
    elif any(s["kind"] in ("mcp", "skill", "web") for s in context.get("sources", {}).values()):
        section += '<p class="small-note">在线来源未提供执行状态，连接与数据获取情况待核验。</p>'
    section += (f'<p class="small-note">置信度：{confidence}%（沿用原引擎的数据完整度口径，非成功概率；'
                + ('本次输入提供完整度。' if "data_completeness" in payload.get("upstream_summary", {}) else '本次未提供完整度，使用旧引擎默认值80%。') + '）</p>')
    body += make_section(6, section, payload, context)

    conflict = context.get("conflicts", {})
    pros = conflict.get("support", payload.get("positive_signals", []))
    cons = conflict.get("against", [r.get("text", "") for r in payload.get("key_risks", []) if isinstance(r, dict)])
    section = '<div class="comparison-grid cols-2">'
    for label, items, css in (("支持进入", pros, "support-card"), ("阻碍进入", cons, "against-card")):
        section += f'<div class="comparison-card {css}"><div class="card-title">{label}</div>' + (list_html(items) if items else '<p>上游未提供对应证据。</p>') + '</div>'
    section += '</div><div class="summary-box"><h4>冲突处理说明</h4><p>' + esc(conflict.get("resolution", "上游未提供冲突分析；最终判定以上述冻结引擎输出为准。")) + '</p></div>'
    body += make_section(7, section, payload, context)
    body += '<div class="report-footer">结构化决策专家 · 本地生成 · 严格兼容旧引擎 · 数据截止 ' + esc(context.get("snapshot_date", meta["timestamp"])) + '</div>'

    assets = ROOT / "assets"
    replacements = {
        "TITLE": esc(title), "CONTENT": body,
        "COMPONENT_CSS": (assets / "original-components.css").read_text(encoding="utf-8"),
        "PRINT_CSS": (assets / "print.css").read_text(encoding="utf-8"),
        "LOCAL_CHARTS": (assets / "charts.js").read_text(encoding="utf-8"),
        "CHART_DATA": json.dumps(context.get("charts", []), ensure_ascii=False, allow_nan=False).replace("<", "\\u003c"),
    }
    template = (assets / "template-analysis.html").read_text(encoding="utf-8")
    return re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: replacements[m.group(1)], template)


def markdown_text(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def render_summary(payload, context, result, pdf_status="pending"):
    decision = result["json"]
    lines = [f'**{markdown_text(context["title"])}** — {decision["verdict"]} {decision["verdict_text"]}'
             f'（综合得分 {decision["overall_score"]}/100，置信度 {round(decision["confidence"] * 100)}%）',
             "", context["summary"], "", "| 维度 | 评分 | 档位 | 当前值 |", "|---|---:|---|---|"]
    for i, d in enumerate(decision["dimensions"]):
        value = value_unit(d["value"], payload["dimensions"][i].get("unit", ""))
        lines.append(f'| {markdown_text(d["name"])} | {d["score"]} | {d["verdict"]} | {markdown_text(value)} |')
    lines += ["", "硬约束（旧引擎）："]
    for row in constraint_rows(payload, context):
        lines.append(f'- {row["rule"]}；实际值 {fmt(row["actual"])}；{row["status"]}。')
    lines += ["", "完整报告：[HTML](report.html) · [JSON](decision.json)" + (" · [PDF](report.pdf)" if pdf_status == "success" else ""), ""]
    if pdf_status != "success":
        lines.append("PDF " + ("按选项未导出。" if pdf_status == "skipped" else "未成功导出；请查看 manifest.json。"))
    if context.get("sample_notice"):
        lines += ["", context["sample_notice"]]
    limitations = collect_limitations(payload, context)
    if limitations:
        lines += ["", "主要数据局限："] + [f'- {r["issue"]}：{r["impact"]}' for r in limitations[:3]]
    for check in context.get("source_checks", []):
        if check["status"] in GAPS:
            lines.append(f'- {check["capability"]}：{STATUS[check["status"]]}，{check["detail"]}')
    lines += ["", "严格兼容模式保留原引擎已知限制；置信度沿用完整度口径。本次没有创建监控任务。"]
    return "\n".join(lines) + "\n"


def write_json(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")


def run_pipeline(payload, context, output_dir, browser_path=None, no_pdf=False, overwrite=False):
    validate_inputs(payload, context, ROOT / "references")
    expected = read_json(ROOT / "references/compatibility-manifest.json")["engine_sha256"]
    digest = hashlib.sha256((ROOT / "scripts/decision_block.py").read_bytes()).hexdigest()
    if digest != expected:
        raise ContractError("冻结引擎校验失败；不能声明与旧行为一致。")
    output = Path(output_dir).resolve()
    if not overwrite and any((output / filename).exists() for filename in GENERATED_FILES):
        raise ContractError("输出目录已有生成文件；使用新目录或明确指定 --overwrite。")
    output.mkdir(parents=True, exist_ok=True)
    if overwrite and (output / "report.pdf").exists():
        (output / "report.pdf").unlink()  # Only this explicitly selected generated artifact.
    result = decision_block.process(deepcopy(payload))
    rendered = render_html(payload, context, result)
    write_json(output / "findings.json", payload)
    write_json(output / "report-context.json", context)
    write_json(output / "decision.json", result["json"])
    (output / "decision.md").write_text(result["markdown"], encoding="utf-8")
    (output / "report.html").write_text(rendered, encoding="utf-8")
    checks = context.get("source_checks", [])
    partial = bool(payload.get("upstream_limitations") or context.get("limitations") or any(c["status"] in GAPS for c in checks))
    if not checks and any(s["kind"] in ("mcp", "skill", "web") for s in context.get("sources", {}).values()):
        partial = True
    manifest = {"profile": "legacy-strict", "engine_sha256": digest,
                "status": "exporting", "data_status": "partial" if partial else "provided",
                "generated_at": datetime.now().astimezone().isoformat(),
                "pdf": {"status": "pending"}, "monitoring": "not_created",
                "source_checks": checks, "files": {}}
    write_json(output / "manifest.json", manifest)
    exit_code = 0
    if no_pdf:
        manifest["pdf"] = {"status": "skipped", "detail": "--no-pdf explicitly selected"}
        manifest["status"] = "complete_without_pdf"
    else:
        try:
            pdf_result = export_pdf(output / "report.html", output / "report.pdf", browser_path)
            manifest["pdf"] = {"status": "success", **pdf_result}
            manifest["status"] = "complete"
        except (PDFExportError, OSError) as exc:
            manifest["pdf"] = {"status": "failed", "detail": str(exc)}
            manifest["status"] = "partial_pdf_failed"
            exit_code = 3
    (output / "summary.md").write_text(render_summary(payload, context, result, manifest["pdf"]["status"]), encoding="utf-8")
    manifest["files"] = {filename: {"path": str(output / filename), "bytes": (output / filename).stat().st_size,
                                    "sha256": hashlib.sha256((output / filename).read_bytes()).hexdigest()}
                         for filename in GENERATED_FILES if filename != "manifest.json" and (output / filename).is_file()}
    write_json(output / "manifest.json", manifest)
    return manifest, exit_code


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--payload", required=True)
    parser.add_argument("--context", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--browser-path")
    parser.add_argument("--no-pdf", action="store_true")
    parser.add_argument("--overwrite", action="store_true")
    args = parser.parse_args()
    try:
        manifest, code = run_pipeline(read_json(args.payload), read_json(args.context), args.output_dir,
                                      args.browser_path, args.no_pdf, args.overwrite)
    except (ContractError, ValueError, OSError, KeyError, TypeError) as exc:
        print(f"报告生成失败: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return code


if __name__ == "__main__":
    sys.exit(main())
