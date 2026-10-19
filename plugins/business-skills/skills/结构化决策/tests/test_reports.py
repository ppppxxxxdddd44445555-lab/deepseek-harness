from copy import deepcopy
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from contracts import ContractError, read_json, validate_inputs
import decision_block
from export_pdf import PDFExportError
import report_pipeline as pipeline


class InspectHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.remote_resources = []
        self.sections = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("script", "img", "iframe", "link", "object"):
            for key in ("src", "href", "data"):
                if attrs.get(key, "").startswith(("http:", "https:", "//")):
                    self.remote_resources.append(attrs[key])
        if tag == "section":
            self.sections.append(attrs.get("id"))


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.payload = read_json(ROOT / "examples/mp-players.findings.json")
        self.context = read_json(ROOT / "examples/mp-players.report-context.json")
        self.minimal = {"version": "1.0", "title": "另一产品的实际分析", "summary": "此报告使用本次输入。"}

    def test_schema_and_all_seven_sections(self):
        validate_inputs(self.payload, self.context, ROOT / "references")
        html = pipeline.render_html(self.payload, self.context, decision_block.process(deepcopy(self.payload)))
        parsed = InspectHTML()
        parsed.feed(html)
        self.assertEqual(parsed.sections, [f"section-{i}" for i in range(1, 8)])
        self.assertEqual(parsed.remote_resources, [])
        self.assertIn("样例重建", html)
        self.assertIn("71.5", html)
        self.assertIn("82%", html)
        self.assertIn("44.8%", html)
        self.assertIn("54.2%", html)
        self.assertIn("原报告行动日期与生成日期不一致", html)
        self.assertIn("距上次扫描超过14天", html)

    def test_different_inputs_produce_different_results_and_reports(self):
        observed = []
        for score, completeness, expected, label in ((9.2, 0.94, 92.0, "推荐进入"), (3.2, 0.53, 32.0, "不推荐")):
            payload = deepcopy(self.payload)
            for dim in payload["dimensions"]:
                dim["score"] = score
            payload["upstream_summary"]["data_completeness"] = completeness
            result = decision_block.process(deepcopy(payload))
            self.assertEqual(result["json"]["overall_score"], expected)
            self.assertEqual(result["json"]["confidence"], completeness)
            self.assertEqual(result["json"]["verdict_text"], label)
            html = pipeline.render_html(payload, self.minimal, result)
            self.assertIn(f"{expected:.1f}", html)
            self.assertIn(f"{round(completeness * 100)}%", html)
            self.assertNotIn("71.5", html)
            self.assertNotIn("82%", html)
            observed.append(result["json"]["overall_score"])
        self.assertNotEqual(*observed)

    def test_context_cannot_override_engine(self):
        for field, value in (("overall_score", 100), ("confidence", 1), ("verdict", "🟢")):
            context = {**self.context, field: value}
            with self.assertRaises(ContractError):
                validate_inputs(self.payload, context, ROOT / "references")

    def test_html_and_script_injection_is_text(self):
        context = deepcopy(self.minimal)
        context["summary"] = '<script src="https://bad.invalid/x.js">bad()</script> & $1 \\g<1>'
        context["title"] = "{{CONTENT}} <img src=https://bad.invalid/x>"
        html = pipeline.render_html(self.payload, context, decision_block.process(deepcopy(self.payload)))
        parsed = InspectHTML()
        parsed.feed(html)
        self.assertEqual(parsed.remote_resources, [])
        self.assertIn("&lt;script", html)
        self.assertIn("{{CONTENT}} &lt;img", html)

    def test_missing_tool_empty_auth_and_short_history_are_disclosed(self):
        cases = [("1688找货源", "unavailable"), ("类目统计", "empty"), ("卖家精灵", "auth_failed"), ("Keepa历史", "partial")]
        for capability, status in cases:
            with self.subTest(status=status), tempfile.TemporaryDirectory() as out:
                context = deepcopy(self.minimal)
                context["source_checks"] = [{"capability": capability, "status": status, "detail": "这是缺口，不是零值。"}]
                manifest, code = pipeline.run_pipeline(self.payload, context, out, no_pdf=True)
                self.assertEqual(code, 0)
                self.assertEqual(manifest["data_status"], "partial")
                self.assertEqual(manifest["monitoring"], "not_created")
                html = (Path(out) / "report.html").read_text(encoding="utf-8")
                summary = (Path(out) / "summary.md").read_text(encoding="utf-8")
                self.assertIn(pipeline.STATUS[status], html)
                self.assertIn(capability, summary)
                self.assertIn("这是缺口，不是零值。", summary)

    def test_pdf_failure_keeps_other_artifacts_and_no_false_link(self):
        with tempfile.TemporaryDirectory() as out, patch.object(pipeline, "export_pdf", side_effect=PDFExportError("浏览器缺失")):
            manifest, code = pipeline.run_pipeline(self.payload, self.context, out)
            self.assertEqual(code, 3)
            self.assertEqual(manifest["status"], "partial_pdf_failed")
            self.assertTrue((Path(out) / "report.html").is_file())
            self.assertTrue((Path(out) / "decision.json").is_file())
            self.assertFalse((Path(out) / "report.pdf").exists())
            self.assertNotIn("[PDF](report.pdf)", (Path(out) / "summary.md").read_text(encoding="utf-8"))

    def test_pipeline_without_keys_or_network_and_preserves_input(self):
        before = deepcopy(self.payload)
        with tempfile.TemporaryDirectory() as out, patch.dict(os.environ, {}, clear=True), patch("socket.create_connection", side_effect=AssertionError("network forbidden")):
            manifest, code = pipeline.run_pipeline(self.payload, self.context, out, no_pdf=True)
            self.assertEqual(code, 0)
            self.assertEqual(manifest["status"], "complete_without_pdf")
            self.assertEqual(self.payload, before)
            self.assertEqual(read_json(Path(out) / "findings.json"), before)
            self.assertEqual(read_json(Path(out) / "decision.json")["overall_score"], 71.5)

    def test_existing_outputs_not_silently_overwritten(self):
        with tempfile.TemporaryDirectory() as out:
            pipeline.run_pipeline(self.payload, self.context, out, no_pdf=True)
            with self.assertRaises(ContractError):
                pipeline.run_pipeline(self.payload, self.context, out, no_pdf=True)

    def test_overwrite_removes_stale_pdf_on_failure(self):
        with tempfile.TemporaryDirectory() as out:
            (Path(out) / "report.pdf").write_bytes(b"old pdf")
            (Path(out) / "user-note.txt").write_text("keep", encoding="utf-8")
            with patch.object(pipeline, "export_pdf", side_effect=PDFExportError("failed")):
                manifest, code = pipeline.run_pipeline(self.payload, self.context, out, overwrite=True)
            self.assertEqual(code, 3)
            self.assertFalse((Path(out) / "report.pdf").exists())
            self.assertTrue((Path(out) / "user-note.txt").exists())
            self.assertNotIn("report.pdf", manifest["files"])

    def test_missing_metric_stays_missing_in_report(self):
        payload = deepcopy(self.payload)
        del payload["key_aggregates"]["cr3"]
        rows = pipeline.constraint_rows(payload, self.context)
        self.assertIsNone(rows[1]["actual"])
        self.assertEqual(rows[1]["status"], "待核验（缺数据）")
        html = pipeline.render_html(payload, self.context, decision_block.process(deepcopy(payload)))
        self.assertIn("待核验（缺数据）", html)

    def test_constraints_display_old_behavior_without_recomputing_verdict(self):
        payload = deepcopy(self.payload)
        payload["key_aggregates"]["cr3"] = 75
        self.assertTrue(pipeline.constraint_rows(payload, self.context)[1]["passed"])
        html = pipeline.render_html(payload, self.context, decision_block.process(deepcopy(payload)))
        self.assertIn("已知阈值及边界问题未修复", html)

    def test_nonfinite_and_missing_required_data_rejected(self):
        for change in ("score", "evidence"):
            payload = deepcopy(self.payload)
            if change == "score":
                payload["dimensions"][0]["score"] = float("nan")
            else:
                payload["dimensions"][0]["evidence"] = []
            with self.assertRaises(ContractError):
                validate_inputs(payload, self.context, ROOT / "references")

    def test_chart_data_escaped_and_length_checked(self):
        context = deepcopy(self.context)
        context["charts"] = [{"kind": "bar", "title": "真实样本", "section": 2, "source": "pdf",
                              "labels": ["</script><img src=x>"], "series": [{"label": "数量", "data": [2]}]}]
        validate_inputs(self.payload, context, ROOT / "references")
        html = pipeline.render_html(self.payload, context, decision_block.process(deepcopy(self.payload)))
        self.assertIn("\\u003c/script>", html)
        context["charts"][0]["series"][0]["data"].append(3)
        with self.assertRaises(ContractError):
            validate_inputs(self.payload, context, ROOT / "references")

    def test_no_external_assets_or_runtime_gateway(self):
        for directory in ("scripts", "assets"):
            for path in (ROOT / directory).iterdir():
                if path.suffix not in (".py", ".html", ".css", ".js"):
                    continue
                text = path.read_text(encoding="utf-8")
                self.assertNotRegex(text, r"https?://[^\s\"']*linkfox\.")
                self.assertNotIn("LINKFOX_AGENT_API_KEY", text)
                self.assertNotIn("postMessage", text)
                self.assertNotRegex(text, r"@import\s|url\(\s*['\"]?https?://")


if __name__ == "__main__":
    unittest.main()
